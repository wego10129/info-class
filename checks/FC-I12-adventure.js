// FC-I12 星光大冒險第 1 關：暖身、跑跳、六個滑鼠機關、打字任務都玩得完、紀錄存得住；用錯方法不能過關；
// 每個特殊任務先跳說明視窗（一頁一件事）；掉進小溝不能卡住；
// 錯 3 次要放示範、錯 6 次要能先往前走；放著不動也會有幫助；切到別的視窗要暫停、倒數 3 秒；四種桌機尺寸按鈕不能被切掉
const L = require('./lib'), T = require('./play');
const KEY = 'syups.adventure.v1', PAGE = 'games/adventure/adventure.html';
const ok = function (c, m) { if (!c) L.fail(m); };
const AT = [[800, 414], [1710, 440], [2400, 490], [4340, 414]], BIN = {bat: 5910, gear: 6090};
const SIZES = [[1366, 768], [1280, 720], [1280, 600], [1920, 1080]];

(async function () {
  const browser = await L.launch(), web = await T.serve();
  async function open(hash, w, h) {
    const ctx = await browser.newContext({viewport: {width: w || 1366, height: h || 768}}), p = await ctx.newPage(); p.setDefaultTimeout(6000);
    p.on('pageerror', function (e) { L.fail('程式錯誤：' + e.message); });
    await ctx.route(function (u) { return u.hostname !== '127.0.0.1'; }, function (r) { r.abort(); });
    await p.clock.install({time: 0}); await p.goto(web.url + PAGE + (hash || '')); await p.clock.pauseAt(60000); await p.clock.runFor(200);   // 時間只由檢查往前推，電腦忙的時候結果也一樣
    const o = {p: p, run: function (ms) { return p.clock.runFor(ms); }, get: function () { return p.evaluate(function () { return ADV_TEST.get(); }); },
      at: function (x, y) { return p.evaluate(function (a) { return ADV_TEST.at(a[0], a[1]); }, [x, y]); },
      rec: function () { return p.evaluate(function (k) { return JSON.parse(localStorage.getItem(k) || '{}'); }, KEY); },
      skip: function () { return p.locator('[data-a=skip]').count(); }};
    o.move = async function (x, y) { const q = await o.at(x, y); await p.mouse.move(q[0], q[1]); };
    o.until = async function (mode, max) { for (let i = 0; i < (max || 40); i++) { if ((await o.get()).mode === mode) return true; await o.run(200); } return false; };
    // 按住 →，到小溝前面跳：像學生一樣跑到下一個任務
    o.runTo = async function () {
      await p.keyboard.down('ArrowRight');
      for (let n = 0; n < 160; n++) { const s = await o.get(); if (s.mode === 'pop') break; if (s.mode === 'fall') { L.fail('在溝邊跳，還是掉下去：' + s.x); break; }
        if (!s.y && await p.evaluate(function (x) { return ADV_TEST.pits.some(function (q) { return x > q[0] - 60 && x < q[0] + 10; }); }, s.x)) await p.keyboard.press('Space'); await o.run(80); }
      await p.keyboard.up('ArrowRight');
    };
    o.pages = async function (want, tag) { let n = 0; ok((await o.get()).pop, tag + '沒有跳出說明視窗');
      for (; (await o.get()).pop && n < 5; n++) { const one = await p.evaluate(function () { const q = function (s) { return document.querySelectorAll('#popDlg ' + s).length; }; return q('h2') === 1 && q('#popPic svg') === 1 && q('p') === 0 && document.getElementById('popT').textContent.length <= 14; }); ok(one, tag + '一頁說明只能有一句話和一張圖'); if (o.onPop) await o.onPop(tag); await p.keyboard.press('Enter'); await o.run(60); }
      ok(n === want, tag + '說明應該有 ' + want + ' 頁，實際 ' + n + ' 頁'); };
    o.go = async function () { const i = (await o.get()).i; await p.mouse.move(3, 300); if (i % 3 === 0) await o.runTo(); else ok(await o.until('pop'), '第 ' + (i + 1) + ' 個任務沒有自動走過去');
      await o.pages(i % 3 ? 1 : 2, '第 ' + (i + 1) + ' 個任務：'); ok(await o.until('mouse'), '走不到第 ' + (i + 1) + ' 個機關'); await o.run(900); };
    // 做完機關以後：三招連著做；第 3、6 招做完才換回鍵盤
    o.next = async function (i) { if (i === 2 || i === 5) { ok(await o.until('pop'), '第 ' + (i + 1) + ' 招做完，沒有請學生把手放回鍵盤'); await o.pages(i === 2 ? 1 : 2, '換回鍵盤：'); ok(await o.until(i === 2 ? 'walk' : 'type'), '第 ' + (i + 1) + ' 招做完，不能繼續'); } else { for (let n = 0; n < 40 && (await o.get()).mode === 'show'; n++) await o.run(200); ok((await o.get()).i === i + 1, '第 ' + (i + 1) + ' 個機關做完，不能繼續走'); } };
    o.robot = async function () { for (const c of 'robot') { await p.keyboard.press(c); await o.run(120); } ok((await o.get()).mode === 'show', '打完 robot，鐵罐沒有醒'); await o.run(3200); ok((await o.get()).screen === 'end', '最後任務做完，沒有出現完成畫面'); };
    // 用正確的方法做機關 i
    o.solve = async function (i) {
      if (i < 4) await o.move(AT[i][0], AT[i][1]);
      if (i === 0) await p.mouse.dblclick.apply(p.mouse, await o.at(AT[0][0], AT[0][1]));
      if (i === 1) await o.run(1700);
      if (i === 2) { await p.mouse.down(); await o.run(1700); await p.mouse.up(); }
      if (i === 3) { await p.mouse.down({button: 'right'}); await p.mouse.up({button: 'right'}); await p.click('[data-m=open]'); }
      if (i === 4) { const r = await p.locator('#list').boundingBox(); await p.mouse.move(r.x + 60, r.y + 60); await p.mouse.wheel(0, 3000); await p.waitForFunction(function () { return document.getElementById('list').scrollTop > 100; }); await p.click('[data-t=key]'); }
      if (i === 5) for (const n of [0, 1, 2, 3]) { const q = (await o.get()).parts[n]; if (q.in) continue; await o.move(q.x, q.y); await p.mouse.down(); await o.move(BIN[q.k], 480); await p.mouse.up(); await o.run(300); }
      ok((await o.get()).mode === 'show', '第 ' + (i + 1) + ' 個機關做對了，卻沒過');
      await p.mouse.move(3, 300); await o.next(i);
    };
    return o;
  }
  // 按鈕、任務卡都要在畫面裡，按鈕至少 44px 高
  async function fits(o, tag) {
    const bad = await o.p.evaluate(function () { return Array.from(document.querySelectorAll('button, a.btn, #card, #type, #kb, #tools, #end, #menu, #popDlg, #popPic svg, #popTag')).filter(function (e) { return e.getClientRects().length && !e.closest('#list'); }).map(function (e) { const r = e.getBoundingClientRect(); return r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 ? '「' + e.textContent.slice(0, 12) + '」超出畫面' : /^(BUTTON|A)$/.test(e.tagName) && r.height < 44 ? '「' + e.textContent + '」太小' : ''; }).filter(Boolean); });
    bad.forEach(function (b) { L.fail(tag + '：' + b); });
    ok(await o.p.evaluate(function () { const e = ['card', 'type'].map(function (k) { return document.getElementById(k); }).filter(function (x) { return x.getClientRects().length && !x.classList.contains('top'); })[0]; if (!e) return true; const c = e.getBoundingClientRect(); return c.top >= ADV_TEST.at(0, 562)[1] - 2; }), tag + '：任務卡蓋住咕嚕的腳');
    ok(await o.p.evaluate(function () { const m = document.getElementById('menu'), c = document.getElementById('card'); return m.hidden || !c.getClientRects().length || m.getBoundingClientRect().bottom <= c.getBoundingClientRect().top + 1; }), tag + '：右鍵選單蓋住任務卡');
  }

  await Promise.all([
    async function full() {   // 暖身 → 六個機關 → 完成 → 紀錄
      const o = await open(), p = o.p; await p.click('#goBtn'); await o.run(200); ok((await o.get()).kind === 'warm', '第一次玩沒有先暖身');
      const hop = async function (ms) { await p.keyboard.down('ArrowRight'); await o.run(ms); await p.keyboard.press('Space'); await o.run(500); await p.keyboard.up('ArrowRight'); await o.run(1300); };
      await p.keyboard.down('ArrowRight'); await o.run(1300); await p.keyboard.up('ArrowRight'); await o.run(1000); ok((await o.get()).w === 1, '暖身：走到星星沒有過');
      await hop(450); ok((await o.get()).w === 2, '暖身：跳起來拿星星沒有過');
      const x2 = (await o.get()).x; await p.keyboard.down('ArrowRight'); await o.run(300); await p.keyboard.up('ArrowRight'); ok(Math.abs((await o.get()).x - x2) < 1, '暖身雙擊步驟不該被方向鍵走開');
      const q = await o.at(1010, 436); await p.mouse.dblclick(q[0], q[1]); await o.run(1200); ok((await o.get()).w === 3, '暖身：雙擊沒有過');
      await hop(1050); ok((await o.get()).kind === 's1' && (await o.rec()).warm === 1, '暖身小測驗過了，沒有進第 1 關或沒存');
      for (let i = 0; i < 6; i++) { await o.go(); if (i === 4) { await o.move(5150, 440); await p.mouse.wheel(0, 600); await o.run(100); ok(await p.evaluate(function () { return document.getElementById('list').scrollTop > 0; }), '滑鼠停在井口轉滾輪，工具清單不會捲動'); } await o.solve(i); if (i === 1) ok((await o.rec()).hats.cloud === 1, '救回棉棉沒有馬上存'); }
      await p.keyboard.press('x'); await o.run(100); ok((await o.get()).typed === 0, '打錯字也往前跳'); await o.robot();
      const r = await o.rec(); ok(r.done['1'] === 1 && r.hats.robot === 1, '第 1 關完成，紀錄沒存好');
      ok(Object.keys(r).sort().join() === 'done,hat,hats,warm', '紀錄多存了沒說好的東西：' + Object.keys(r));
      await p.click('[data-hat=cloud]'); await p.click('[data-a=map]'); await p.reload(); await o.run(200); ok((await o.rec()).hat === 'cloud', '選的帽子沒存');
      await p.click('#goBtn'); await o.run(200); ok((await o.get()).kind === 's1', '做過暖身，又要再做一次');
    }(),
    async function wrong() {   // 用錯方法不能過；3 次放示範、6 次能先走（含雙擊慢按 750ms）
      const o = await open('#stage=1'), p = o.p;
      const bad = [
        async function () { await o.move(800, 414); await p.mouse.down(); await p.mouse.up(); await o.run(750); },               // 慢按或只點一下（750ms > 600ms 要記錯）
        async function () { await o.move(1710, 440); await o.run(700); await p.mouse.move(3, 300); await o.run(300); },           // 太早移開
        async function () { await o.move(2400, 490); await p.mouse.down(); await o.run(600); await p.mouse.up(); await o.run(300); },   // 太早放開
        async function () { await o.move(4340, 414); await p.mouse.down(); await p.mouse.up(); await o.run(300); },              // 按成左鍵
        async function () { await p.click('[data-t=hammer]'); await o.run(300); },                                              // 拿錯工具
        async function () { const q = (await o.get()).parts[0]; await o.move(q.x, q.y); await p.mouse.down(); await o.move(BIN.gear, 480); await p.mouse.up(); await o.run(400); }   // 放錯箱子
      ];
      for (let i = 0; i < 6; i++) {
        await o.go();
        for (let n = 1; n <= 3; n++) { await bad[i](); const s = await o.get(); ok(s.i === i && s.mode !== 'show' && s.miss === n, '第 ' + (i + 1) + ' 個機關用錯方法，結果不對（第 ' + n + ' 次，記成 ' + s.miss + '）'); }
        await p.mouse.move(3, 300); ok(await o.until('demo', 8), '第 ' + (i + 1) + ' 個機關錯 3 次，沒有放示範'); ok(await o.until('mouse'), '示範放完，不能繼續玩'); ok(!(await o.skip()), '才錯 3 次就出現「先往前走」');
        for (let n = 0; n < 3; n++) { await bad[i](); if (i === 0) await o.run(400); } ok(await o.skip(), '第 ' + (i + 1) + ' 個機關錯 6 次，沒有「先往前走」');
        await p.click('[data-a=skip]'); await p.mouse.move(3, 300); await o.next(i);
      }
      for (let n = 0; n < 3; n++) { await p.keyboard.press('x'); await o.run(400); } ok(await p.isVisible('#kb'), '同一個字母按錯 3 次，沒有出現鍵盤圖'); ok(!(await p.locator('[data-a=tskip]').count()), '打錯 3 次就能跳過');
      for (let n = 0; n < 3; n++) { await p.keyboard.press('x'); await o.run(400); } await p.click('[data-a=tskip]'); await o.run(3200); ok((await p.locator('.six .no').count()) === 7, '跳過的動作，完成畫面沒有寫「再練」');
    }(),
    async function idle() {   // 放著不動、暫停、離開、老師清除
      const o = await open('#stage=1'), p = o.p; await o.go(); ok(await o.until('demo', 150), '放著不動，沒有放示範'); await o.until('mouse');
      for (let i = 0; i < 150 && !(await o.skip()); i++) await o.run(200); ok(await o.skip(), '一直放著不動，沒有「先往前走」');
      await p.click('[data-a=skip]'); await o.next(0); await o.go();
      await o.move(1710, 440); await o.run(500); await p.evaluate(function () { window.dispatchEvent(new Event('blur')); }); await o.run(5000);
      ok((await o.get()).paused && await p.isVisible('#pause') && (await o.get()).i === 1, '切到別的視窗，遊戲沒有停住');
      await p.click('#pause'); await o.run(2500); ok((await o.get()).paused, '回來沒有倒數 3 秒'); await o.run(800); ok(!(await o.get()).paused, '倒數完沒有繼續');
      await p.click('#leaveBtn'); ok((await o.get()).screen === 'game', '按一下就離開了（要連按兩下）'); await p.click('#leaveBtn'); ok((await o.get()).screen === 'map', '連按兩下沒有回地圖');
      await p.evaluate(function (k) { localStorage.setItem(k, '{"warm":1}'); }, KEY); for (let i = 0; i < 5; i++) await p.click('#title'); await p.click('#tReset'); ok((await o.rec()).warm === 1, '清除紀錄按一下就清掉了'); await p.click('#tReset'); await o.run(300); ok(!(await o.rec()).warm, '老師清除紀錄沒有清掉');
    }(),
    async function pit() {   // 掉進小溝：彈回起跳的那一邊、不會連續掉；3 次出現「幫我跳過去」，按了真的過得去；放著不動也有幫忙；亂按空白鍵不能把說明按掉
      const o = await open('#stage=1'), p = o.p, a = (await p.evaluate(function () { return ADV_TEST.pits; }))[0]; ok(!(await p.locator('[data-a=auto]').count()), '還沒掉下去，就能叫電腦幫忙走');
      for (let n = 1; n <= 3; n++) { await p.keyboard.down('ArrowRight'); for (let k = 0; k < 60 && (await o.get()).falls < n; k++) await o.run(100); ok((await o.get()).falls === n, '走進小溝沒有掉下去'); await o.run(2500); const s = await o.get(); ok(/→.*空白鍵/.test(await p.textContent('#cIcon')), '掉下去以後的提示沒有同時寫 → 和空白鍵'); ok(s.falls === n && s.mode === 'walk' && s.x < a[0] - 40 && s.y === 0, '掉下去沒有彈回起跳的那一邊，或一直按著 → 又掉下去：' + s.x); await p.keyboard.up('ArrowRight'); ok((await p.locator('[data-a=auto]').count()) === (n === 3 ? 1 : 0), '掉第 ' + n + ' 次，「幫我跳過去」出現的時機不對'); }
      await p.keyboard.down('ArrowLeft'); await o.run(1400); await p.keyboard.up('ArrowLeft'); await p.keyboard.down('ArrowRight'); await o.run(500); await p.keyboard.up('ArrowRight'); ok(/→.*空白鍵/.test(await p.textContent('#cIcon')), '小溝前的提示沒有同時寫 → 和空白鍵'); ok(await p.locator('[data-a=auto]').count(), '掉 3 次後往後退助跑再回來，「幫我跳過去」不見了');
      await p.click('[data-a=auto]'); ok(await o.until('pop', 60), '按「幫我跳過去」，沒有走到第一個任務'); ok((await o.get()).falls === 3, '幫忙跳的時候也掉下去');
      await p.keyboard.down('Space'); await o.run(100); await p.keyboard.up('Space'); await p.keyboard.press('ArrowRight'); ok((await o.get()).pop && (await p.textContent('#popT')) === '換滑鼠', '跳躍的空白鍵把說明按掉了');
      await p.click('#popDlg .x'); ok(await o.until('mouse'), '按 × 沒有直接開始');
      const w = await open('#stage=1'); for (let k = 0; k < 150 && !(await w.p.locator('[data-a=auto]').count()); k++) await w.run(200); ok(await w.p.locator('[data-a=auto]').count(), '跑跳時一直沒動，沒有出現幫忙');
    }(),
    async function mash() {   // 打字任務亂敲鍵盤要擋；走路時按著方向鍵、連按空白鍵不能被當成亂敲
      const o = await open('#demo'), p = o.p; await p.click('#goBtn'); await o.run(200); for (let n = 0; n < 16; n++) { await p.keyboard.press('Space'); await o.run(60); } ok(!(await p.locator('#mashCover:visible').count()), '跳躍被當成亂敲鍵盤');
      await o.run(1000); for (let i = 0; i < 6; i++) { await p.click('#nextBtn'); for (let k = 0; k < 40 && !/walk|type/.test((await o.get()).mode); k++) await o.run(200); }
      for (let n = 0; n < 14; n++) { await p.keyboard.press('qwxz'[n % 4]); await o.run(60); } ok(await p.isVisible('#mashCover'), '打字任務亂敲鍵盤，沒有擋下來');
    }(),
    async function demo() { const o = await open('#demo'), p = o.p; await p.click('#goBtn'); await o.run(200); for (let i = 0; i < 6; i++) { await p.click('#nextBtn'); for (let k = 0; k < 40 && !/walk|type/.test((await o.get()).mode); k++) await o.run(200); } ok((await o.get()).mode === 'type', '老師示範沒有到打字任務'); for (let k = 0; k < 60; k++) await o.run(994); await p.click('#nextBtn'); await o.run(3200); ok((await o.get()).screen === 'end' && !Object.keys(await o.rec()).length, '老師示範跳不完機關，或存了紀錄'); await p.click('[data-a=map]'); for (let i = 0; i < 5; i++) await p.click('#title'); ok(!/\b60 秒/.test(await p.textContent('#tTime')), '老師時間表出現 60 秒（未進位成 1 分 0 秒）'); }()
  ].concat(SIZES.map(async function (z) {
    const tag = z.join('×'), o = await open('', z[0], z[1]); await fits(o, tag + ' 地圖'); await o.p.click('#goBtn'); await o.run(300); await fits(o, tag + ' 暖身');
    const g = await open('#stage=1', z[0], z[1]); await fits(g, tag + ' 跑跳'); g.onPop = function (t) { return fits(g, tag + ' 說明 ' + t); };
    for (let i = 0; i < 6; i++) { await g.go(); await fits(g, tag + ' 機關 ' + (i + 1)); if (i === 3) { await g.move(4340, 480); await g.p.mouse.down({button: 'right'}); await g.p.mouse.up({button: 'right'}); await fits(g, tag + ' 右鍵選單'); } await g.solve(i); }
    for (let n = 0; n < 6; n++) { await g.p.keyboard.press('x'); await g.run(400); } await fits(g, tag + ' 打字'); await g.robot(); await fits(g, tag + ' 完成畫面');
  })));
  await browser.close(); web.close();
  L.finish('FC-I12', '星光大冒險第 1 關玩得完、做錯有幫助、不會卡住');
})().catch(function (e) { console.error(e); process.exit(1); });
