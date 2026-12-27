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
      startDrill(2, 2); clearInterval(cdTimer); document.getElementById('dCover').hidden = true;
      D.word = 'ㄒㄧㄠˇ'; drawTarget();
      const r = s => document.querySelector(s).getBoundingClientRect(), t = r('#target .t'), c = r('#target .c'), st = r('[data-screen=drill] .stage'), sc = r('.scroll'), kbr = r('#kbZone');
      if (t.left < c.right - 1 || t.bottom < c.top + c.height * .4) out.add('聲調沒有排在注音右邊');
      if (sc.top < st.top || sc.bottom > st.bottom) out.add('題目卡超出畫面');
      if (kbr.height < 100 || kbr.bottom > innerHeight + 1) out.add('注音鍵盤沒有完整顯示');
      return [...out];
    }, keys);
    bad.forEach(function (m) { L.fail(keys + '：' + m); });
    await pg.close();
  }));
  const pg = await b.newPage(); await pg.route(/^https?:/, function (r) { r.abort(); });
  await pg.goto(page('teacher/zhuyin-setup.html'));
  if (!await pg.isDisabled('#shortcut')) L.fail('沒選關卡也能下載捷徑檔');
  await pg.click('#lvGo'); await pg.waitForSelector('#stages .st');
  if (!await pg.isDisabled('#done')) L.fail('關卡安排一關都沒勾也能按完成');
  for (const x of ['l1', 'l2', 'w', 'm', 'n', 'race']) await pg.click('[data-on=' + x + ']');
  await pg.click('#done'); await pg.waitForSelector('#shortcut');
  if (await pg.isDisabled('#shortcut') || !/lv=l1/.test(decodeURIComponent(await pg.textContent('#link')))) L.fail('選好關卡後，連結沒有寫出 lv');
  await b.close();
  L.finish('FC-I7', '注音打字的鍵位、題目、直式注音、鍵盤、關卡安排');
})();
