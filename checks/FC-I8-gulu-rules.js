// FC-I8 咕嚕小隊的規則：題目不重複又都在三年級題庫、三種桌機尺寸營地的按鈕和打字卡不超出畫面、
// 單字打完馬上存獎牌，中途離開回來只差一句；句子不影響秒數；沒按「看提示」不會自己出現答案；
// 救回 5 位以前，畫面上找不到金冠王；恭喜解鎖一開始不能誤關、之後關得掉；切到別的視窗時間會停；
// 第一次打開先做鍵盤教學，要自己打對大寫、空白、標點才過關；打對的字不會被 Backspace 刪掉；獎牌看畫面秒數
const fs = require('fs'), path = require('path');
const L = require('./lib'), T = require('./play');
const IDS = ['wave', 'rainbow', 'crayon', 'block', 'jam'], KEY = 'syups.gulu.v1';
const ok = function (c, m) { if (!c) L.fail(m); };

// 題庫
const win = {}; new Function('window', fs.readFileSync(path.join(L.ROOT, 'data/gulu-data.js'), 'utf8'))(win);
// 三年級習作 Unit 1～4、複習 1～2 出現過的字（老師 2026-12-31：孩子確定學過）；咕嚕小隊和煙火大會三年級只能用這些
const LEARNED = 'birds cats dogs frogs bears lions turtles monkeys zebras squirrels giraffes elephants purple brown white pink orange black yellow green pencil crayon eraser ruler chair desk map notebook backpack computer doll robot train bike balloon park play friend flower photo apple banana carrot onion potato tomato cherry pear egg basket'.split(' ');
const fw = new Function('return ' + fs.readFileSync(path.join(L.ROOT, 'games/fireworks/fireworks.html'), 'utf8').match(/^\s*3:(\[\[.*?\]\])/m)[1])();
const bank = {}; fw.forEach(function (w) { ok(LEARNED.includes(w[0]), '煙火大會三年級有習作沒出現過的字：' + w[0]); bank[w[0]] = w[1]; });
const seen = {};
// 前 4 題小寫、後 4 題字首大寫；單字後面不加標點（英文老師 2026-12-31）
const shownWords = function (i) { return win.GULU[i].words.map(function (w, k) { const c = w[0].charAt(0).toUpperCase() + w[0].slice(1); return k < 4 ? w[0] : c; }); };
IDS.forEach(function (i) { const g = win.GULU[i];
  ok(g.words.length === 8, g.name + ' 第一組不是 8 題');
  g.words.concat(g.more).forEach(function (w) { ok(!seen[w[0]], '題目重複：' + w[0]); seen[w[0]] = 1; ok(LEARNED.includes(w[0]) && (!bank[w[0]] || bank[w[0]] === w[1]), '習作沒出現過，或和煙火大會的中文不同：' + w.join(' ')); });
  ok(g.sents.length >= 2, g.name + ' 句子不到 2 句');
  g.sents.forEach(function (s) { ok(/^[A-Z][A-Za-z']*( [A-Za-z']+){2,4}[.?]$/.test(s[0]) && /[。？]$/.test(s[1]), '句子格式不對（句首大寫、3～5 個字、單字間一個空白、句尾標點）：' + s[0]); });
});

const seed = function (n, more) { const o = {intro: 2, saved: {}, medal: {}, runs: {}, king: {stars: {}}}; IDS.slice(0, n).forEach(function (k) { o.saved[k] = 1; o.medal[k] = 2; }); return JSON.stringify(Object.assign(o, more || {})); };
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
  const go = async function (p, i) { await p.click('[data-i=' + i + ']'); await p.click('[data-go=' + i + ']:not([data-set])'); };
  async function words(p, i) { await go(p, i); await p.clock.runFor(3200); for (const w of shownWords(i)) { ok((await text(p, '#word')) === w, i + ' 單字題應該是 ' + w); await typ(p, w); await p.clock.runFor(400); } }

  await Promise.all([
    async function flow() {   // 中途離開、只差一句、秒數、提示、恭喜解鎖
      const p = await open(seed(0));
      await words(p, 'wave');
      const a = await rec(p); ok(a.medal.wave === 2 && !a.saved.wave, '單字打完，獎牌沒有馬上存好');
      await p.reload(); await p.clock.runFor(300);
      ok((await text(p, '#fMain')).includes('只差一句') && (await text(p, '[data-i=wave]')).includes('只差一句'), '中途離開後，小島沒有顯示「只差一句」');
      ok((await p.locator('[data-set=b]').count()) === 0, '還沒救回隊員，就出現「換一組題目」');
      ok(!/戲水池|衝浪板/.test(await text(p, '#scMenu')), '還沒救回隊員，就寫出獎勵的名字');
      await go(p, 'wave'); await p.clock.runFor(300);
      await p.clock.runFor(30000);
      ok(!(await p.isVisible('#keys')), '沒按「看提示」，答案自己出現了');
      ok(await p.evaluate(function () { return document.getElementById('hintBtn').classList.contains('glow'); }), '停很久，「看提示」按鈕沒有亮');
      await p.click('#hintBtn'); ok((await text(p, '#keys')).includes('Shift'), '按「看提示」，沒有教怎麼打大寫');
      const s = win.GULU.wave.sents[0][0];
      await typ(p, s[0].toLowerCase()); ok((await text(p, '#word .ok')) === '', '句首打小寫也算對');
      await typ(p, s.slice(0, 5)); await p.keyboard.press('Backspace'); await p.clock.runFor(100); ok((await text(p, '#word .ok')).trim() === s.slice(0, 5).trim(), '打對的字被 Backspace 刪掉了');
      await typ(p, s.slice(5, -1)); await typ(p, ','); ok((await text(p, '#hint')).includes('句號'), '句尾打錯，沒有提醒要打句號'); await typ(p, s.slice(-1)); await p.clock.runFor(700);
      const b = await rec(p); ok(b.saved.wave === 1, '打完句子，隊員沒有救回來');
      ok(JSON.stringify(b.runs) === JSON.stringify(a.runs), '打句子影響了單字的秒數');
      await p.clock.runFor(4300); ok(await p.isVisible('#gift'), '救回隊員，沒有出現恭喜解鎖');
      ok(/原味咕嚕的銀牌裝備/.test(await text(p, '#gifts')), '只差一句再回來，原味咕嚕的裝備沒有出現在恭喜解鎖');
      await p.keyboard.press('Escape'); ok(await p.isVisible('#gift'), '恭喜解鎖一出現就被按鍵關掉了');
      await p.clock.runFor(1200); await p.click('#gift .x'); ok(!(await p.isVisible('#gift')), '恭喜解鎖關不掉');
    },
    async function replay() {   // 救過的島再玩：最後也打一句，兩次不同句；句子不影響秒數；打完有結算畫面
      const p = await open(seed(1)), said = [];
      for (let k = 0; k < 2; k++) { if (k) { await p.click('#homeBtn'); await p.clock.runFor(200); } await words(p, 'wave'); await p.clock.runFor(1500);
        const q = await text(p, '#word'), a = JSON.stringify((await rec(p)).runs); said.push(q);
        ok(win.GULU.wave.sents.some(function (s) { return s[0] === q; }), '救過的島再玩，最後沒有出現句子：' + q);
        await typ(p, q); await p.clock.runFor(4500); ok(await p.isVisible('#scRes'), '再玩一次，打完句子沒有結算畫面');
        ok(JSON.stringify((await rec(p)).runs) === a, '再玩一次的句子影響了單字秒數'); }
      ok(said[0] !== said[1], '再玩兩次，出現同一句');
    },
    async function caps() {   // 單字題：小寫題大小寫都算對；大寫題打小寫不算，而且要說怎麼按
      const p = await open(seed(1)), w = shownWords('wave'); await go(p, 'wave'); await p.clock.runFor(3200);
      await typ(p, w[0].toUpperCase()); for (const x of w.slice(1, 4)) await typ(p, x);
      ok((await text(p, '#hint')).includes('Shift'), '單字字首大寫，沒有寫出怎麼按');
      await typ(p, w[4][0].toLowerCase()); ok((await text(p, '#word .ok')) === '' && (await text(p, '#hint')).includes('Shift'), '單字字首打小寫也算對，或沒有提醒');
      await typ(p, w[4][0] + w[4][1].toUpperCase()); ok((await text(p, '#hint')).includes('放開 Shift'), '第二個字母打成大寫，沒有提醒放開 Shift');
    },
    async function pause() {   // 打第一個鍵才計時；切到別的視窗時間要停
      const p = await open(seed(1)); await go(p, 'wave'); await p.clock.runFor(8000);
      ok((await text(p, '#hudM')).startsWith('0.0'), '還沒打第一個鍵，碼錶就在跑');
      await typ(p, 'bi'); await p.clock.runFor(2000);
      await p.evaluate(function () { window.dispatchEvent(new Event('blur')); }); await p.clock.runFor(20000);
      ok(await p.isVisible('#pauseCover'), '切到別的視窗，沒有暫停'); await p.click('#pauseCover'); await p.clock.runFor(3500);
      ok(parseFloat(await text(p, '#hudM')) < 4, '暫停的時間也算進秒數了');
    },
    async function king() {   // 救回 4 位：找不到金冠王；5 位：出現
      for (const n of [0, 4, 5]) { const p = await open(seed(n)); const t = (await text(p, 'body')) + (await p.evaluate(function () { return Array.from(document.querySelectorAll('#scMenu *')).map(function (e) { return e.textContent + (e.getAttribute('aria-label') || '') + (e.title || ''); }).join(' '); }));
        ok(t.includes('金冠王') === (n >= 5), '救回 ' + n + ' 位時，金冠王' + (n >= 5 ? '沒有出現' : '就先出現了')); }
    },
    async function trial() {   // 用了提示那一項不算；另外兩項照樣得星
      const p = await open(seed(5)); await p.click('[data-i=king]'); await p.click('#trialBtn'); await p.clock.runFor(200);
      for (let k = 0; k < 5; k++) { const q = await p.evaluate(function () { return document.getElementById('word').textContent; }); if (k < 2) await p.click('#hintBtn'); await typ(p, q); await p.clock.runFor(200); }
      await p.clock.runFor(2500); const st = (await rec(p)).king.stars; ok(!st.cap && st.sp && st.dot, '句子試煉的星星算錯：' + JSON.stringify(st));
    },
    async function boundary() {   // 顯示 123.0 秒，就要拿到 123 秒的金牌；顯示 123.1 秒才沒有
      await Promise.all([[123050, 2], [123051, 1]].map(async function (z) { const p = await open(seed(1, {medal: {}})); await p.evaluate(function () { window.__T = 1e6; performance.now = function () { return __T; }; });
        await go(p, 'wave'); await p.clock.runFor(3200); const all = shownWords('wave').join('');
        for (let k = 0; k < all.length; k++) { await p.evaluate(function (a) { __T = a; }, k ? (k === all.length - 1 ? 1e6 + z[0] : 1e6 + k * 200) : 1e6); await p.keyboard.type(all[k]); await p.clock.runFor(20); }
        const r = await rec(p), shown = (z[0] / 1000).toFixed(1); ok(r.runs['wave-a'].last.ms === z[0] && r.medal.wave === (+shown <= 123 ? 2 : 1), z[0] + ' 毫秒（顯示 ' + shown + ' 秒）獎牌不對：' + JSON.stringify(r.medal)); }));
    },
    async function teach() {   // 第一次打開：先教學，一步一步做完才看開場；有打錯就要再試；過關後不再出現
      const p = await open('{}'), has = async function (s, m) { ok((await text(p, '#tMain')).includes(s), '鍵盤教學：' + m + '（畫面沒有「' + s + '」）'); };
      const a = async function (cap, sh) { await p.evaluate(function (z) { document.dispatchEvent(new KeyboardEvent('keydown', {key: 'a', code: 'KeyA', shiftKey: z[1], modifierCapsLock: z[0]})); }, [cap, sh]); await p.clock.runFor(100); };
      ok(await p.isVisible('#scTeach') && !(await p.isVisible('#scMenu')), '第一次打開，沒有先出現鍵盤教學');
      const lamp = async function (v) { await p.click('[data-lamp="' + v + '"]'); await p.clock.runFor(100); }, out = function () { return p.evaluate(function () { const e = document.querySelector('#tMain .out b'); return e ? e.textContent : null; }); };
      const one = async function (m) { ok(await p.evaluate(function () { const q = function (s) { return document.querySelectorAll('#tMain ' + s).length; }; return q('h2') === 1 && !q('table') && q('.kbd') + q('.lampb') + q('.go') === 1 && document.querySelectorAll('#tSteps span').length === 4; }), '鍵盤教學一個畫面要只做一件事（一個標題、一張圖或一個下一步、沒有表格）：' + m); };
      await has('Caps Lock 燈有沒有亮', '一進來沒有先請學生檢查燈'); ok(!(await p.textContent('.lampb')).includes('亮著'), '還沒回答，圖就先說燈亮著'); await one('看燈');
      await a(false, false); await has('先看鍵盤右上角', '還沒看燈就能按 a 往下'); await lamp('1'); await has('按一下 Caps Lock', '燈亮著，沒有請學生關掉'); await lamp('off'); await one('按 a'); ok(await out() === '', '還沒按，就先出現打出來的字');
      await a(true, false); await has('還開著', '看錯燈（其實亮著），沒有請學生回去再看'); await lamp('off'); await a(false, false); ok(await out() === 'a', '按 a 沒有出現小寫 a'); await one('打出 a'); await lamp('next');
      await p.keyboard.press('Shift'); await has('太快放開', 'Shift 沒按住，沒有提醒'); await a(false, false); await has('要按住不放', '沒按 Shift，沒有提醒'); await a(false, true); ok(await out() === 'A', '按住 Shift 再按 a，沒有出現大寫 A'); await p.keyboard.press('Enter'); await p.clock.runFor(100);
      await has('燈亮了嗎', '打開 Caps Lock 後，沒有請學生再看燈'); await one('打開'); await lamp('0'); await has('再按一下 Caps Lock', '燈沒亮，沒有請學生再按一次'); await lamp('1'); await a(false, false); await has('沒有打開', '看錯燈（其實沒亮），沒有請學生回去再看');
      await lamp('1'); await a(true, false); ok(await out() === 'A', '燈亮著按 a，沒有出現大寫 A'); await lamp('next'); await has('燈亮著', '最後沒有請學生關掉 Caps Lock'); await lamp('off'); await a(true, false); await has('還開著', 'Caps Lock 沒關就能往下'); await lamp('off'); await a(false, false); await lamp('next');
      await has('空白鍵', '沒有教空白鍵'); await typ(p, 'a map'); await has('句號', '沒有教句號'); await typ(p, '.'); await has('問號', '沒有教問號'); await typ(p, '?');
      await has('小測驗', '沒有小測驗'); await typ(p, 'i'); await has('要大寫', '小測驗打小寫，沒有提醒'); await typ(p, 'I am Goo.'); await has('換一句再試', '小測驗有打錯，卻直接過關');
      await typ(p, 'It is a map.'); await has('問句', '句號句打對，沒有換成問句'); ok(!(await rec(p)).intro, '小測驗還沒過，就記成學會了');
      await typ(p, 'Is it a bag?'); await has('都會了', '兩句都打對，沒有過關'); await p.click('#tJump'); await p.clock.runFor(200);
      ok((await rec(p)).intro === 1 && await p.isVisible('#scShow'), '教學過關後，沒有接著播開場'); await p.click('#skipBtn'); await p.clock.runFor(200); await p.reload(); await p.clock.runFor(300);
      ok(await p.isVisible('#scMenu') && !(await p.isVisible('#scTeach')), '教學過關後，重新整理又出現一次');
      await p.click('#howBtn'); await p.click('#teachBtn'); ok(await p.isVisible('#scTeach') && await p.isVisible('#tOut'), '「怎麼玩」裡不能再練一次，或沒有離開的按鈕');
    }
  ].map(function (f) { return f().catch(function (e) { L.fail(f.name + '：' + e.message.split('\n')[0]); }); })
  .concat([[1366, 768], [1280, 720], [1280, 600], [1920, 1080]].map(async function (z) {   // 版面
    const p = await open(seed(5), {width: z[0], height: z[1]}), at = z.join('×');
    const out = function (sel) { return p.evaluate(function (s) { return Array.from(document.querySelectorAll(s)).filter(function (e) { return e.getClientRects().length; }).filter(function (e) { const r = e.getBoundingClientRect(); return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }).map(function (e) { return e.id || e.textContent.slice(0, 12); }).join('、'); }, sel); };
    let o = await out('#scMenu button, #scMenu a'); ok(!o, at + ' 營地按鈕超出畫面：' + o);
    for (const i of IDS.concat('king')) { await p.click('[data-i=' + i + ']');
      const bad = await p.evaluate(function () { const f = document.getElementById('focus').getBoundingClientRect(), o = []; document.querySelectorAll('#fMain > *').forEach(function (e) { const r = e.getBoundingClientRect(); if (r.top < f.top + 4 || r.bottom > f.bottom - 12 || r.left < f.left || r.right > f.right) o.push('超出卡片 ' + e.tagName); });
        document.querySelectorAll('#scMenu button, #scMenu a').forEach(function (e) { if (e.getClientRects().length && e.getBoundingClientRect().height < 44) o.push('矮於 44px ' + e.textContent.slice(0, 8)); }); return o.join('、'); });
      ok(!bad, at + ' ' + i + ' 的卡片：' + bad); }
    await p.keyboard.press('ArrowDown'); ok(await p.locator('[data-i=wave][aria-pressed=true]').count() === 1, '方向鍵不能換島');
    const t = await open('{}', {width: z[0], height: z[1]});   // 鍵盤教學每一步都放得進畫面
    const fit = async function (m) { const bad = await t.evaluate(function () { return Array.from(document.querySelectorAll('#scTeach .main > *, #scTeach .btn, #scTeach table')).filter(function (e) { return e.getClientRects().length; }).some(function (e) { const r = e.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight; }) || (function () { const b = document.querySelector('#tMain').getBoundingClientRect(); return Array.from(document.querySelectorAll('#tMain > *')).some(function (e) { const r = e.getBoundingClientRect(); return r.top < b.top + 4 || r.bottom > b.bottom - 4 || r.left < b.left || r.right > b.right; }) || document.querySelector('#tGoo').getBoundingClientRect().right > b.left + 24; })(); }); ok(!bad, at + ' 鍵盤教學超出畫面：' + m); };
    const ta = function (cap, sh) { return t.evaluate(function (q) { document.dispatchEvent(new KeyboardEvent('keydown', {key: 'a', code: 'KeyA', shiftKey: q[1], modifierCapsLock: q[0]})); }, [cap, sh]); };
    await fit('看燈');
    for (const q of ['1', 'off', [true, false], 'off', [false, false], 'next', [false, true], 'next', '0', '1', [true, false], 'next', 'off', [false, false], 'next']) { if (Array.isArray(q)) await ta(q[0], q[1]); else await t.click('[data-lamp="' + q + '"]'); await fit('大小寫 ' + q); }
    await typ(t, 'a map'); await fit('句號'); await typ(t, '.'); await fit('問號'); await typ(t, '?'); await typ(t, 'i'); await fit('小測驗'); await typ(t, 'I am Goo.It is a map.Is it a bag?'); await t.clock.runFor(200); await fit('過關');
    await p.click('[data-i=king]');
    const longest = IDS.reduce(function (m, i) { win.GULU[i].sents.forEach(function (s) { if (s[0].length > m.length) m = s[0]; }); return m; }, '');
    await p.click('#trialBtn'); await p.clock.runFor(200);
    ok(await p.evaluate(function (s) { document.querySelector('#word .rest').textContent = s.slice(1); const w = document.getElementById('word').getBoundingClientRect(), h = document.getElementById('help').getBoundingClientRect(), c = document.getElementById('card').getBoundingClientRect(); return w.left >= c.left && w.right <= h.left && document.getElementById('hint').getBoundingClientRect().bottom <= c.bottom; }, longest), at + ' 最長的句子放不進打字卡：' + longest);
    ok(await p.evaluate(function () { return document.documentElement.scrollWidth <= innerWidth; }), at + ' 出現橫向捲動');
  })));
  await browser.close(); web.close();
  L.finish('FC-I8', '咕嚕小隊：題庫、存檔、計時、提示、金冠王、版面');
})().catch(function (e) { console.error(e); process.exit(1); });
