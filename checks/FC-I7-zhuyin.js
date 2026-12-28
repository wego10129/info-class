// FC-I7 注音打字：41 個鍵都對得到、題目只用選到的注音而且是真的音、聲調一定排在注音右邊（直式）、
//       四排鍵盤在矮螢幕也完整看得到；老師沒選關卡時不能發給學生。
const L = require('./lib'), url = require('url'), path = require('path');
const page = function (p, h) { return url.pathToFileURL(path.join(L.ROOT, p)).href + (h ? '#' + h : ''); };
const SETS = ['ㄐㄑㄒㄧㄨㄩ', 'ㄐㄑㄒㄧㄨㄩㄍㄎㄏㄚㄛㄜㄝˊˇˋ˙', 'ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙㄧㄨㄩㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥㄦˊˇˋ˙', 'ˊˇˋ˙', 'ㄅㄆ', 'ㄦˊ', 'ㄓㄔㄕㄖㄗㄘㄙ'];
(async function () {
  const b = await L.launch();
  await Promise.all(SETS.map(async function (keys, i) {
    const pg = await b.newPage({viewport: i % 2 ? {width: 1280, height: 600} : {width: 1366, height: 640}});
    pg.on('pageerror', function (e) { L.fail(keys + ' 程式錯誤：' + e.message); });
    await pg.route(/^https?:/, function (r) { r.abort(); });
    await pg.goto(page('games/ninja/zhuyin.html', 'lv=l1,l2,m&keys=' + encodeURIComponent(keys)));
    const bad = await pg.evaluate(function (keys) {
      const out = new Set(), S = new Set(keys), real = ZYX.pool('real', 2, 4).length;
      document.getElementById('signWrap').hidden = true;
      if (Object.keys(ZYX.CODE).length !== 41 || new Set(Object.values(ZYX.CODE)).size !== 41) out.add('鍵位不是 41 個');
      const see = function (w, max, who) {
        if (!w || w.length > max || [...w].some(c => !S.has(c))) out.add(who + ' 出了不對的題目「' + w + '」');
        else if (real >= 3 && w.length > 1 && !ZYX.isSyl(w)) out.add(who + ' 出了不是音的組合「' + w + '」'); };
      for (let i = 0; i < 300; i++) {
        [1, 2, 3, 4].forEach(n => see(ZYX.word(n), n, '遊戲'));
        [0, 1, 2].forEach(s => ['near', 'cross', 'jump'].forEach(p => see(ZYX.drill(s, p), [3, 3, 4][s], '第二關 ' + (s + 1))));
      }
      ['novice', 'brave', 'master'].forEach(id => { const n = ZYX.raceChunks(RACE[id]).join('').length; if (n !== RACE[id].len) out.add('影子賽車長度不對 ' + n); });
      ['ㄍㄢˋ', 'ㄋㄧㄠˋ', 'ㄕˇ', 'ㄆㄧˋ', 'ㄙˇ', 'ㄘㄠˋ', 'ㄉㄧㄠˇ'].forEach(w => { if (ZHUYIN.syl.includes(w)) out.add('題庫有容易起鬨的音「' + w + '」'); });
      startDrill(2, 2); clearInterval(cdTimer); document.getElementById('dCover').hidden = true;
      D.word = 'ㄒㄧㄠˇ'; drawTarget();
      const r = s => document.querySelector(s).getBoundingClientRect(), t = r('#target .t'), c = r('#target .c'), st = r('[data-screen=drill] .stage'), sc = r('.scroll'), kbr = r('#kbZone');
      if (t.left < c.right - 1 || t.bottom < c.top + c.height * .4) out.add('聲調沒有排在注音右邊');
      if (sc.top < st.top || sc.bottom > st.bottom) out.add('題目卡超出畫面');
      if (kbr.height < 100 || kbr.bottom > innerHeight + 1) out.add('注音鍵盤沒有完整顯示');
      stopAll(); show('home');
      if ([...document.querySelectorAll('#entries h2')].some(h => /2.3/.test(h.textContent))) out.add('玩過 2-3 之後，第二關卡片的標題變成 2-3');
      return [...out];
    }, keys);
    bad.forEach(function (m) { L.fail(keys + '：' + m); });
    await pg.close();
  }));
  // 彩蛋、「再試一次」畫面按很多錯的鍵：不能跳出「不可以亂敲鍵盤」；真的在打敵人時亂敲還是要擋
  await Promise.all(['egg', 'retry', 'play'].map(async function (when) {
    const pg = await b.newPage(); await pg.route(/^https?:/, function (r) { r.abort(); });
    pg.on('pageerror', function (e) { if (!/aborted a request/.test(e.message)) L.fail('亂敲偵測 ' + when + ' 程式錯誤：' + e.message); });
    await pg.goto(page('games/ninja/zhuyin.html', 'lv=l1,l2,m&keys=' + encodeURIComponent('ㄐㄑㄒㄧㄨㄩ')));
    await pg.evaluate(function () { document.getElementById('signWrap').hidden = true; loadSet('cus'); P.unlock = true; startNinja('novice', 'm'); });
    await pg.waitForFunction(function () { return N && !N.locked && N.es.length; }, null, {timeout: 15000});
    await pg.evaluate(function (when) { if (when === 'play') return; N.es.forEach(e => e.el.remove()); N.es = []; if (when === 'egg') ZYX.eggShow(N, function () {}); else { N.locked = true; ZYX.outOf(N); } }, when);
    for (let i = 0; i < 24; i++) { await pg.evaluate(function () { const want = ZYX.eggNext(), code = Object.keys(ZYX.CODE).find(c => ZYX.CODE[c] !== want && !(N && N.es.some(e => e.word.includes(ZYX.CODE[c]))));
      document.body.dispatchEvent(new KeyboardEvent('keydown', {code: code, key: 'Process', bubbles: true, cancelable: true})); }); await pg.waitForTimeout(40); }
    if (when === 'egg') { await pg.evaluate(function () { for (let i = 0; i < 20 && ZYX.eggNext(); i++) { const w = ZYX.eggNext(); document.body.dispatchEvent(new KeyboardEvent('keydown', {code: Object.keys(ZYX.CODE).find(c => ZYX.CODE[c] === w), key: 'Process', bubbles: true, cancelable: true})); } }); await pg.waitForTimeout(4300); }
    if (when === 'retry') { await pg.evaluate(function () { document.getElementById('zyRe').click(); }); await pg.waitForFunction(function () { return MashGuard.busy || !N.locked; }, null, {timeout: 15000}); await pg.waitForTimeout(300); }
    const busy = await pg.evaluate(function () { return MashGuard.busy; });
    if (busy !== (when === 'play')) L.fail(when === 'play' ? '打敵人時亂敲沒有擋下' : (when === 'egg' ? '彩蛋' : '再試一次') + '畫面按錯幾下，被當成亂敲鍵盤');
    await pg.close();
  }));
  const pg = await b.newPage(); await pg.route(/^https?:/, function (r) { r.abort(); });
  await pg.goto(page('teacher/zhuyin-setup.html'));
  const pre = await pg.evaluate(function () { return [...document.querySelectorAll('[data-p]')].map(b => b.dataset.p); });
  ['ㄧㄨㄩㄐㄑㄒ', 'ㄅㄆㄇㄈㄚㄛ', 'ㄉㄊㄋㄌㄜㄝ', 'ㄍㄎㄏㄞㄟㄠㄡ', 'ㄓㄔㄕㄖㄗㄘㄙ', 'ㄢㄣㄤㄥㄦ'].forEach(function (k, i) { if (pre[i] !== k) L.fail('快速選第 ' + (i + 1) + ' 個不是課本 0-' + (i + 1) + ' 的「' + k + '」'); });
  if (!await pg.isDisabled('#shortcut')) L.fail('沒選關卡也能下載捷徑檔');
  await pg.click('#lvGo'); await pg.waitForSelector('#stages .st');
  if (!await pg.isDisabled('#done')) L.fail('關卡安排一關都沒勾也能按完成');
  for (const x of ['l1', 'l2', 'w', 'm', 'n', 'race']) await pg.click('[data-on=' + x + ']');
  await pg.click('#done'); await pg.waitForSelector('#shortcut');
  if (await pg.isDisabled('#shortcut') || !/lv=l1/.test(decodeURIComponent(await pg.textContent('#link')))) L.fail('選好關卡後，連結沒有寫出 lv');
  await b.close();
  L.finish('FC-I7', '注音打字的鍵位、題目、直式注音、鍵盤、關卡安排');
})();
