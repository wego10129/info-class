// FC-I8 咕嚕小隊的規則：題目不重複又都在三年級題庫、三種桌機尺寸營地的按鈕和打字卡不超出畫面、
// 單字打完馬上存獎牌，中途離開回來只差一句；句子不影響秒數；沒按「看提示」不會自己出現答案；
// 救回 3 位以前，畫面上找不到金冠王；恭喜解鎖一開始不能誤關、之後關得掉；切到別的視窗時間會停
const fs = require('fs'), path = require('path');
const L = require('./lib'), T = require('./play');
const IDS = ['wave', 'rainbow', 'crayon', 'block', 'jam'], KEY = 'syups.gulu.v1';
const ok = function (c, m) { if (!c) L.fail(m); };

// 題庫
const win = {}; new Function('window', fs.readFileSync(path.join(L.ROOT, 'data/gulu-data.js'), 'utf8'))(win);
const fw = fs.readFileSync(path.join(L.ROOT, 'games/fireworks/fireworks.html'), 'utf8').match(/^\s*3:(\[\[.*?\]\])/m)[1];
const bank = {}; new Function('return ' + fw)().forEach(function (w) { bank[w[0]] = w[1]; });
const seen = {};
IDS.forEach(function (i) { const g = win.GULU[i];
  ok(g.words.length === 8, g.name + ' 第一組不是 8 題');
  g.words.concat(g.more).forEach(function (w) { ok(!seen[w[0]], '題目重複：' + w[0]); seen[w[0]] = 1; ok(bank[w[0]] === w[1], '不在三年級題庫，或中文不同：' + w.join(' ')); });
  ok(g.sents.length >= 2, g.name + ' 句子不到 2 句');
  g.sents.forEach(function (s) { ok(/^[A-Z][A-Za-z']*( [A-Za-z']+){2,4}[.?]$/.test(s[0]) && /[。？]$/.test(s[1]), '句子格式不對（句首大寫、3～5 個字、單字間一個空白、句尾標點）：' + s[0]); });
});

const seed = function (n, more) { const o = {intro: 1, saved: {}, medal: {}, runs: {}, king: {stars: {}}}; IDS.slice(0, n).forEach(function (k) { o.saved[k] = 1; o.medal[k] = 2; }); return JSON.stringify(Object.assign(o, more || {})); };
(async function () {
  const browser = await L.launch(), web = await T.serve();
  async function open(sd, size) {
    const ctx = await browser.newContext({viewport: size || {width: 1366, height: 768}}), p = await ctx.newPage(); p.setDefaultTimeout(8000);
    p.on('pageerror', function (e) { L.fail('程式錯誤：' + e.message); });
    await ctx.route(function (u) { return u.hostname !== '127.0.0.1'; }, function (r) { r.abort(); });
    await p.clock.install();
    await p.addInitScript(function (a) { if (!localStorage.getItem(a[0])) localStorage.setItem(a[0], a[1]); }, [KEY, sd]);
    await p.goto(web.url + 'games/gulu/gulu.html'); await p.clock.runFor(300); return p;
  }
  const typ = async function (p, t) { for (const c of t) { await p.keyboard.type(c); await p.clock.runFor(90); } };   // 一個一個打，太快會被當成亂敲
  const rec = function (p) { return p.evaluate(function (k) { return JSON.parse(localStorage.getItem(k)); }, KEY); };
  const text = function (p, s) { return p.locator(s).innerText(); };
  async function words(p, i) { await p.click('[data-go=' + i + ']'); await p.clock.runFor(3200); for (const w of win.GULU[i].words) { await typ(p, w[0]); await p.clock.runFor(400); } }

  await Promise.all([
    async function flow() {   // 中途離開、只差一句、秒數、提示、恭喜解鎖
      const p = await open(seed(0));
      await words(p, 'wave');
      const a = await rec(p); ok(a.medal.wave === 2 && !a.saved.wave, '單字打完，獎牌沒有馬上存好');
      await p.reload(); await p.clock.runFor(300);
      ok((await text(p, '[data-go=wave]')).includes('只差一句'), '中途離開後，小島沒有顯示「只差一句」');
      ok((await p.locator('[data-set=b]').count()) === 0, '還沒救回隊員，就出現「換一組題目」');
      await p.click('[data-go=wave]'); await p.clock.runFor(300);
      ok(await p.isVisible('#shiftDemo'), '第一次打大寫，沒有出現 Shift 示範'); await p.click('#sdSkip');
      await p.clock.runFor(30000);
      ok(!(await p.isVisible('#keys')), '沒按「看提示」，答案自己出現了');
      ok(await p.evaluate(function () { return document.getElementById('hintBtn').classList.contains('glow'); }), '停很久，「看提示」按鈕沒有亮');
      await p.click('#hintBtn'); ok((await text(p, '#keys')).includes('Shift'), '按「看提示」，沒有教怎麼打大寫');
      const s = win.GULU.wave.sents[0][0];
      await typ(p, s[0].toLowerCase()); ok((await text(p, '#word .ok')) === '', '句首打小寫也算對');
      await typ(p, s); await p.clock.runFor(700);
      const b = await rec(p); ok(b.saved.wave === 1, '打完句子，隊員沒有救回來');
      ok(JSON.stringify(b.runs) === JSON.stringify(a.runs), '打句子影響了單字的秒數');
      await p.clock.runFor(4300); ok(await p.isVisible('#gift'), '救回隊員，沒有出現恭喜解鎖');
      await p.keyboard.press('Escape'); ok(await p.isVisible('#gift'), '恭喜解鎖一出現就被按鍵關掉了');
      await p.clock.runFor(1200); await p.click('#gift .x'); ok(!(await p.isVisible('#gift')), '恭喜解鎖關不掉');
    },
    async function pause() {   // 打第一個鍵才計時；切到別的視窗時間要停
      const p = await open(seed(1)); await p.click('[data-go=wave]'); await p.clock.runFor(8000);
      ok((await text(p, '#hudM')).startsWith('0.0'), '還沒打第一個鍵，碼錶就在跑');
      await typ(p, 'ey'); await p.clock.runFor(2000);
      await p.evaluate(function () { window.dispatchEvent(new Event('blur')); }); await p.clock.runFor(20000);
      ok(await p.isVisible('#pauseCover'), '切到別的視窗，沒有暫停'); await p.click('#pauseCover'); await p.clock.runFor(3500);
      ok(parseFloat(await text(p, '#hudM')) < 4, '暫停的時間也算進秒數了');
    },
    async function king() {   // 救回 2 位：找不到金冠王；3 位：出現
      for (const n of [0, 2, 3]) { const p = await open(seed(n)); const t = (await text(p, 'body')) + (await p.evaluate(function () { return Array.from(document.querySelectorAll('#scMenu *')).map(function (e) { return e.textContent + (e.getAttribute('aria-label') || '') + (e.title || ''); }).join(' '); }));
        ok(t.includes('金冠王') === (n >= 3), '救回 ' + n + ' 位時，金冠王' + (n >= 3 ? '沒有出現' : '就先出現了')); }
    },
    async function trial() {   // 用了提示那一項不算；另外兩項照樣得星
      const p = await open(seed(5)); await p.click('#trialBtn'); await p.clock.runFor(200);
      for (let k = 0; k < 5; k++) { const q = await p.evaluate(function () { return document.getElementById('word').textContent; }); if (k < 2) await p.click('#hintBtn'); await typ(p, q); await p.clock.runFor(200); }
      await p.clock.runFor(2500); const st = (await rec(p)).king.stars; ok(!st.cap && st.sp && st.dot, '句子試煉的星星算錯：' + JSON.stringify(st));
    }
  ].map(function (f) { return f().catch(function (e) { L.fail(f.name + '：' + e.message.split('\n')[0]); }); })
  .concat([[1366, 768], [1280, 720], [1280, 600]].map(async function (z) {   // 版面
    const p = await open(seed(5), {width: z[0], height: z[1]}), at = z.join('×');
    const out = function (sel) { return p.evaluate(function (s) { return Array.from(document.querySelectorAll(s)).filter(function (e) { return e.getClientRects().length; }).filter(function (e) { const r = e.getBoundingClientRect(); return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }).map(function (e) { return e.id || e.textContent.slice(0, 12); }).join('、'); }, sel); };
    let o = await out('#scMenu button, #scMenu a'); ok(!o, at + ' 營地按鈕超出畫面：' + o);
    ok(await p.evaluate(function () { const b = document.getElementById('campBox').getBoundingClientRect(); return Array.from(document.querySelectorAll('#camp [data-isle]')).every(function (g) { const r = g.getBoundingClientRect(); return r.top >= b.top - 1 && r.bottom <= b.bottom + 1; }); }), at + ' 小島被切掉');
    const longest = IDS.reduce(function (m, i) { win.GULU[i].sents.forEach(function (s) { if (s[0].length > m.length) m = s[0]; }); return m; }, '');
    await p.click('#trialBtn'); await p.clock.runFor(200);
    ok(await p.evaluate(function (s) { document.querySelector('#word .rest').textContent = s.slice(1); const w = document.getElementById('word').getBoundingClientRect(), h = document.getElementById('help').getBoundingClientRect(), c = document.getElementById('card').getBoundingClientRect(); return w.left >= c.left && w.right <= h.left && document.getElementById('hint').getBoundingClientRect().bottom <= c.bottom; }, longest), at + ' 最長的句子放不進打字卡：' + longest);
    ok(await p.evaluate(function () { return document.documentElement.scrollWidth <= innerWidth; }), at + ' 出現橫向捲動');
  })));
  await browser.close(); web.close();
  L.finish('FC-I8', '咕嚕小隊：題庫、存檔、計時、提示、金冠王、版面');
})().catch(function (e) { console.error(e); process.exit(1); });
