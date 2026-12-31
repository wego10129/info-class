// FC-I6 每一個打字、按鍵遊戲，電腦照正常速度打，都要玩得到結果畫面，紀錄要存得住；放著不動也要能結束。
// 跑法：node checks/FC-I6-play-through.js [名稱裡的字]   只跑一部分；V=1 會印出每一局
const L = require('./lib'), T = require('./play');
const NAME = '每個遊戲都玩得完、紀錄有存';
const only = process.argv[2] || '', cases = [];
const add = function (name, page, start, bot, done, more) {
  if (!name.includes(only)) return;
  cases.push(Object.assign({name: name, page: page, setup: start, step: bot, done: done, ms: 200, max: 3000}, more || {}));
};
// 簽到：三年一班 1 號（測試用的號碼）
const SIGN = "(() => { const c = document.getElementById('sCode'); if (!vis(c)) return true; c.value = '30101'; c.dispatchEvent(new Event('input')); document.getElementById('signForm').requestSubmit(); return true; })()";
// restGo＝勇者以上中途的「休息站」，休息完要按繼續
const NEXT = {   // 下一個要打的字（和 tools/record-previews.js 同一套想法）
  drill: "(D && !D.locked && !D.over) ? (D.word || '').slice(document.getElementById('tin').value.length) : ''",
  ninja: "(() => { if (!N || N.locked || N.over) return ''; const v = document.getElementById('tin').value, es = N.es.filter(e => !e.dead).sort((a, b) => a.start - b.start), e = es.find(e => v && e.word.startsWith(v)) || (v ? null : es[0]); return e ? e.word.slice(v.length) : ''; })()",
  race:  "(RC && !RC.locked && !RC.over) ? (RC.chunks[RC.ci] || '').slice(RC.got) : ''",
  boss:  "(B && !B.locked && !B.over && B.q) ? B.q.ans.slice(B.got) : ''",
  virus: "(N && !N.locked && !N.over && N.es[0]) ? N.es[0].tok : ''",
  hurdle: "(() => { const cd = document.getElementById('cd'), h = document.querySelector('#hurdles .hurdle.now .tag2'); if (!cd.hidden && !/GO/.test(cd.textContent) || !h) return ''; const ok = h.querySelector('.ok'); return h.textContent.slice(ok ? ok.textContent.length : 0).toLowerCase(); })()",
  fireworks: "(() => { const cd = document.getElementById('cd'), w = document.getElementById('word'); if (!cd.hidden || document.getElementById('scGame').hidden) return ''; const ok = w.querySelector('.ok'); return w.textContent.slice(ok ? ok.textContent.length : 0).toLowerCase(); })()",
  gulu: "(() => { const cd = document.getElementById('cd'), w = document.getElementById('word'); if (document.getElementById('scGame').hidden || !cd.hidden) return ''; const ok = w.querySelector('.ok').textContent; return w.textContent.slice(ok.length); })()",
  maze: `(() => { const G = MAZE_TEST.G; if (!G || G.locked || G.walking || G.done || !G.labels.length) return '';
    const m = G.mp.m, D4 = [[-1,0],[0,1],[1,0],[0,-1]], goal = (r, c) => G.gems.length ? G.gems.some(g => g[0] === r && g[1] === c) : m[r][c] === 'E';
    const seen = {}, q = []; G.labels.forEach(l => { const r = G.pos[0] + D4[l.dir][0], c = G.pos[1] + D4[l.dir][1]; q.push([r, c, l]); seen[r + ',' + c] = 1; });
    seen[G.pos[0] + ',' + G.pos[1]] = 1;
    while (q.length){ const [r, c, l] = q.shift(); if (goal(r, c)) return l.txt.slice(G.typed.length);
      D4.forEach(d => { const nr = r + d[0], nc = c + d[1]; if (m[nr] && m[nr][nc] && m[nr][nc] !== '#' && !seen[nr + ',' + nc]){ seen[nr + ',' + nc] = 1; q.push([nr, nc, l]); } }); }
    return G.labels[0].txt.slice(G.typed.length); })()`
};
// 注音第一次的一聲示範：照亮燈的鍵按完；接著選夥伴、道具說明都按過去
const TRY = 'const s = document.querySelector("#mateWrap:not([hidden]) #sdKb .glow"); if (s) return type(s.dataset.k), 0; if (document.querySelector("#mateWrap:not([hidden]) #sdKb")) return 0; tap("#mateGo"); tap("#gSkip"); ';
const bot = function (k) { return '(() => { tap("#restGo"); ' + TRY + 'const w = [...' + NEXT[k] + '][0]; if (w) type(w); return 0; })()'; };
const RES = "screen === 'result'";
const wait = "(tap('#sdSkip') || tap('#gSkip'), 0)";   // 放著不動（只把說明按掉）

// 英文打字、標點符號、鍵盤小勇士（同一套程式）
const EN = 'games/ninja/typing-ninja.html#classes=20&seats=40&lv=l1,l2,w,m,n,race&keys=asdfghjkl', PU = 'games/ninja/punctuation.html#keys=' + encodeURIComponent('，。？！'), KE = 'games/ninja/keyboard-hero.html#keys=' + encodeURIComponent('⎋⇥⇪⇧␣⌫⌦⏎');
const LV = [['novice', '新手'], ['brave', '勇者'], ['master', '大師']];
const go = function (js) { return [SIGN, "(loadSet('cus'), P.unlock = true, " + js + ', true)', "(tap('#gSkip'), true)"]; };   // 勇者以上先有道具說明，按「略過」
const won = function (md) { return "document.querySelector('[data-screen=result]').textContent.match(/通關|過關|成功|打敗/) ? '' : '每題都打對，結果卻不是通關'"; };
[['英文打字', EN, [['w', '打地鼠'], ['m', '流星雨'], ['n', '打字忍者']], 'ninja'], ['標點符號', PU, [['n', '忍者']], 'ninja'], ['鍵盤小勇士', KE, [['n', '病毒來襲']], 'virus']].forEach(function (g) {
  add(g[0] + ' 第一關', g[1], go('startDrill(1)'), bot('drill'), RES);
  (g[0] === '鍵盤小勇士' ? [0] : [0, 1, 2]).forEach(function (s) { add(g[0] + ' 第二關 ' + (s + 1), g[1], go('startDrill(2, ' + s + ')'), bot('drill'), RES); });
  g[2].forEach(function (m) {
    LV.forEach(function (l) { add(g[0] + ' ' + m[1] + ' ' + l[1], g[1], go("startNinja('" + l[0] + "', '" + m[0] + "')"), bot(g[3]), RES, {after: won()}); });
    add(g[0] + ' ' + m[1] + ' 放著不動', g[1], go("startNinja('novice', '" + m[0] + "')"), wait, RES, {ms: 1000});
    if (g[0] === '英文打字') add(g[0] + ' ' + m[1] + ' 隱藏關放著不動', g[1], go("startNinja('crisis', '" + m[0] + "')"), wait, RES, {ms: 1000});
  });
});
LV.forEach(function (l) { add('英文打字 影子賽車 ' + l[1], EN, go("startRace('" + l[0] + "')"), bot('race'), RES); });
add('標點符號 魔王', PU, go('startBoss()'), bot('boss'), RES, {after: won()});
add('標點符號 魔王 放著不動', PU, go('startBoss()'), wait, RES, {ms: 1000});

// 注音打字：每一級都玩得完；第一次打過新手會遇到彩蛋，打完名字要多一位夥伴；帶每一位夥伴都玩得完；生命用完按「再試一次」能接著玩
const zyPage = function (k) { return 'games/ninja/zhuyin.html#classes=20&seats=40&lv=l1,l2,w,m,n,race&keys=' + encodeURIComponent(k); };
const ZY = zyPage('ㄐㄑㄒㄧㄨㄩㄍㄎㄏㄚㄛㄜㄝˊˇˋ˙'), EGGS = ['goo', 'horn'], ALL_MATES = ['ya', 'pao', 'liang', 'ke', 'spike', 'tuan'].concat(EGGS);
const mate = function (p) { return {seed: {zhuyintype1_mates: JSON.stringify({got: EGGS, pick: p, eggs: 1, nPick: p, nEgg: 1})}}; };
const zyGo = function (js) { return go(js).slice(0, 2).concat(["(tap('#mateGo'), true)", "(tap('#gSkip'), true)"]); };
const zyBot = '(() => { ' + TRY + 'tap("#restGo"); tap("#zyRe"); const w = ZYX.eggNext() || [...' + NEXT.ninja + '][0]; if (w) type(w); return 0; })()';
add('注音打字 第一關', ZY, go('startDrill(1)'), bot('drill'), RES);
[0, 1, 2].forEach(function (s) { add('注音打字 第二關 ' + (s + 1), ZY, go('startDrill(2, ' + s + ')'), bot('drill'), RES); });
[['w', '打地鼠'], ['m', '流星雨'], ['n', '忍者']].forEach(function (m) {
  LV.forEach(function (l) { add('注音打字 ' + m[1] + ' ' + l[1], ZY, go("startNinja('" + l[0] + "', '" + m[0] + "')"), zyBot, RES, {after: l[0] === 'novice' ? won() + " || ((GOT_N) || ZYX.mates().got.some(id => GOT_S.includes(id)) ? '' : '打完彩蛋的名字，夥伴沒有加入')".replace('GOT_N', m[0] === 'n' ? "ZYX.mates().nEgg === 1 && !ZYX.mates().eggs" : 'false').replace('GOT_S', m[0] === 'n' ? '[]' : JSON.stringify(EGGS)) : won()}); });
  add('注音打字 ' + m[1] + ' 放著不動', ZY, go("startNinja('novice', '" + m[0] + "')"), wait, RES, {ms: 1000});
  add('注音打字 ' + m[1] + ' 隱藏關放著不動', ZY, go("startNinja('crisis', '" + m[0] + "')"), wait, RES, {ms: 1000});
});
LV.forEach(function (l) { add('注音打字 影子賽車 ' + l[1], ZY, go("startRace('" + l[0] + "')"), bot('race'), RES); });
[['ya', 'wm'], ['goo', 'wm'], ['shadow', 'n'], ['moon', 'n'], ['sakura', 'n']].forEach(function (x) { [...x[1]].forEach(function (m) {   // 忍者關派影丸小隊，其他遊戲帶一般夥伴
  add('注音打字 帶夥伴 ' + x[0] + ' ' + m, x[0] === 'moon' ? zyPage('ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙㄧㄨㄩㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥㄦˊˇˋ˙') : ZY, zyGo("startNinja('brave', '" + m + "')"), zyBot, RES, Object.assign({after: won() + " || (N && N.mate.id !== '" + x[0] + "' ? '帶的不是選的那一位：' + N.mate.id : '')"}, mate(x[0]))); }); });
add('注音打字 生命用完再試一次', ZY, go("startNinja('brave', 'm')"), '(() => { if (N && !N.re) { tap("#zyRe"); return 0; } return ' + zyBot + '; })()', RES, {after: won()});
[['只有聲調', 'ˊˇˋ˙'], ['只有兩個鍵', 'ㄅㄆ'], ['第 1 週', 'ㄐㄑㄒㄧㄨㄩ']].forEach(function (k) {   // 拼不出音的時候也不能卡住
  [0, 1, 2].forEach(function (s) { add('注音打字 ' + k[0] + ' 第二關 ' + (s + 1), zyPage(k[1]), go('startDrill(2, ' + s + ')'), bot('drill'), RES); });
  add('注音打字 ' + k[0] + ' 流星雨大師', zyPage(k[1]), go("startNinja('master', 'm')"), zyBot, RES, {after: won()});
  add('注音打字 ' + k[0] + ' 影子賽車', zyPage(k[1]), go("startRace('master')"), bot('race'), RES);
});

// 打字運動會、煙火大會、字母迷宮
['1', '2', '3', 'w'].forEach(function (t) { add('打字運動會 ' + t, 'games/race/race.html#keys=asdfghjkl&t=' + t, ["tap('#goBtn')"], bot('hurdle'), "vis(document.getElementById('againBtn'))"); });
['1', '2', '3', '4', 'w'].forEach(function (n) { [0, 7].forEach(function (st) {   // 第 8 站：先放「前 7 站都點亮」的紀錄，打開就會停在第 8 站
  add('煙火大會 ' + n + ' 第' + (st + 1) + '站', 'games/fireworks/fireworks.html#keys=asdfghjkl', ["tap('[data-len=\"" + n + "\"]')", "document.getElementById('side').textContent.includes('第 " + (st + 1) + " 站')", "tap('#goBtn')"],
    bot('fireworks'), "vis(document.getElementById('scRes'))", st ? {seed: {'syups.fireworks.v1': JSON.stringify({done: Object.fromEntries(['tpe', 'dxb', 'lon', 'nyc', 'akl', 'syd', 'tyo'].map(function (x) { return [x, {1: 1}]; }))})}} : {}); }); });
// 咕嚕小隊：第一次玩（單字→一句→大招→恭喜解鎖；鍵盤教學在 FC-I8 測）、再玩一次、第二組題目、句子試煉
const GU = 'games/gulu/gulu.html', GUBOT = '(() => { tap("#gift[open] .x"); const w = [...' + NEXT.gulu + '][0]; if (w) type(w); return 0; })()', GURES = "vis(document.getElementById('homeBtn')) && !document.getElementById('gift').open";
const guSeed = function (n) { const o = {intro: 2, saved: {}, medal: {}, runs: {}, king: {stars: {}}}; ['wave', 'rainbow', 'crayon', 'block', 'jam'].slice(0, n).forEach(function (k) { o.saved[k] = 1; o.medal[k] = 2; }); return {seed: {'syups.gulu.v1': JSON.stringify(o)}}; };
['wave', 'rainbow', 'crayon', 'block', 'jam'].forEach(function (k) { add('咕嚕小隊 第一次 ' + k, GU, ["tap('#skipBtn')", "tap('[data-i=" + k + "]')", "tap('[data-go=" + k + "]')"], GUBOT, GURES, {seed: {'syups.gulu.v1': '{"intro":1}'}, after: "JSON.parse(localStorage['syups.gulu.v1']).saved." + k + " ? '' : '救回隊員沒有存'"}); });
add('咕嚕小隊 再玩一次', GU, ["tap('[data-i=wave]')", "tap('[data-go=wave]')"], GUBOT, GURES, guSeed(1));
add('咕嚕小隊 換一組題目', GU, ["tap('[data-i=wave]')", "tap('[data-set=b]')"], GUBOT, GURES, guSeed(1));
add('咕嚕小隊 句子試煉', GU, ["tap('[data-i=king]')", "tap('#trialBtn')"], GUBOT, GURES, Object.assign({after: "Object.keys(JSON.parse(localStorage['syups.gulu.v1']).king.stars).length === 3 ? '' : '全部自己打對，卻沒有三顆星'"}, guSeed(5)));
[0, 1, 2].forEach(function (i) { add('字母迷宮 地圖' + (i + 1), 'games/maze/maze.html#keys=asdfghjkl', ['(MAZE_TEST.startMap(MAZE_TEST.LEVELS[0], ' + i + '), true)'], bot('maze'), "vis(document.getElementById('resWrap'))"); });

// 影片闖關（不存紀錄）：從第一個選項開始試，答錯再選，8 題都要能完成
[3, 4].forEach(function (g) { add('影片闖關 ' + g + '年級', 'games/quiz/quiz.html#g=' + g, [], "(tap('#next') || tap('#opts button'), 0)", "vis(document.getElementById('done'))", {nosave: true}); });

// 重要語詞：打對自動送出（電腦直接放整個語詞，等於選好字送出）
const WORD = "(() => { if (G && !G.done){ const t = document.getElementById('tin'); if (key('Unidentified')){ t.value = G.w; t.dispatchEvent(new InputEvent('input', {bubbles:true})); } } return 0; })()";
['num', 'city'].forEach(function (k) { [1, 2].forEach(function (lv) { add('重要語詞 ' + k + ' 第' + lv + '關', 'games/words/words.html#sets=num,city', [SIGN, "(start('" + k + "', " + lv + '), true)'], WORD, "vis(document.getElementById('result'))", {ms: 900}); }); });
add('重要語詞 第2關 放著不動', 'games/words/words.html#sets=num', [SIGN, "(start('num', 2), true)"], wait, "vis(document.getElementById('result'))", {ms: 1000});

// 每週鍵盤練習三頁
const press = function (v) { return "(() => { const x = peek('" + v + "'); if (x && !x.locked && !x.over) key(peek('codesOf(" + v + ".id)[0]')); return 0; })()"; };
[1, 2, 3].forEach(function (w) {
  const pg = 'games/weekly-keys/keyboard-w' + w + '.html#student', open = "(peek('P.unlock = true; save(); renderHome()'), true)", res = "peek('screen') === 'result'";
  if (w === 3) add('每週鍵盤 w3 熱身', pg, ["tap('[data-warm]')"], press('W'), "vis(document.getElementById('wNext'))");
  else add('每週鍵盤 w' + w + ' 試按', pg, ["tap('[data-review]')"], "(() => { const c = peek('SIDES[rvSide].topics.flatMap(t => t === \"arrow\" ? ARROWS : [t]).map(t => codesOf(t)[0])'); window.__i = (window.__i || 0) + 1; key(c[window.__i % c.length]); return 0; })()", "vis(document.getElementById('rvDone'))");
  [0, 1, 2, 3].forEach(function (l) { add('每週鍵盤 w' + w + ' 救援隊 ' + (l + 1), pg, [open, "tap('[data-lv=\"" + l + "\"]')"], press('G'), res); });
  ['mini', 'crisis'].forEach(function (v) { add('每週鍵盤 w' + w + ' 病毒 ' + v, pg, [open, "tap('[data-virus=\"" + v + "\"]')"], press('V'), res); });
  add('每週鍵盤 w' + w + ' 病毒 放著不動', pg, [open, "tap('[data-virus=mini]')"], wait, res, {ms: 1000});
});

(async function () {
  const browser = await L.launch(), web = await T.serve(), queue = cases.slice();
  await Promise.all(Array.from({length: 8}, async function () {
    for (let c; (c = queue.shift());) {
      const t = Date.now(), m = await T.play(browser, web.url, c);
      if (m) L.fail(c.name + '：' + m);
      if (process.env.V) console.log((m ? '✗ ' : '✓ ') + c.name + '  ' + (Date.now() - t) + 'ms');
    }
  }));
  await browser.close(); web.close();
  L.finish('FC-I6', NAME + '（' + cases.length + ' 局）');
})();
