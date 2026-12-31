// FC-I10 煙火大會獎牌：① 字多的獎牌，字少的也一起拿到；單字另外算。② 獎牌只看秒數：打得慢，打再多次也只有銅牌（老師 2026-12-31）。
//        ③ 拿到金牌那一場的回放，就是金牌煙火。④ 一次解鎖很多樣時，恭喜視窗和 × 都在畫面內；矮螢幕的「開始放煙火」不能被切掉。
// 做法：電腦把台北「4 個字」慢慢打 2 次（一鍵 4 秒），第 3 次打快（一鍵 1 秒），每次看紀錄和選單。
const L = require('./lib'), T = require('./play');
const NEXT = "(() => { const cd = document.getElementById('cd'), w = document.getElementById('word'); if (!cd.hidden || document.getElementById('scGame').hidden) return ''; const ok = w.querySelector('.ok'); return w.textContent.slice(ok ? ok.textContent.length : 0).toLowerCase(); })()";
const PAGE = 'games/fireworks/fireworks.html#keys=asdfghjkl';
const TABS = "[...document.querySelectorAll('#tabs [data-len] [role=img]')].map(e => e.getAttribute('aria-label')[0]).join('')";   // 1、2、3、4 個字、單字各拿到什麼
const STEP = "(() => { if (vis(document.getElementById('scRes'))){ const r = JSON.parse(localStorage['syups.fireworks.v1']), p = document.querySelector('#pop:not([hidden]) > div');"
  + " window.__log = (window.__log || []).concat(r.m.tpe['4'] + ':' + r.shows.tpe[0].m);"
  + " if (p) for (const e of [p, p.querySelector('.x')]){ const b = e.getBoundingClientRect(); if (b.top < 0 || b.left < 0 || b.bottom > innerHeight || b.right > innerWidth) window.__out = '恭喜視窗超出畫面'; }"
  + " __T += 5000; tap('#pop .x'); if (__log.length < 3) tap('[data-go=again]'); else { tap('[data-go=menu]'); window.__end = 1; } return __log.length; }"
  + " const w = [..." + NEXT + "][0]; if (w){ __T += (window.__log || []).length < 2 ? 4000 : 1000; type(w); } return 0; })()";
const eq = function (got, want, msg) { return "(() => { const g = " + got + "; return g === '" + want + "' ? '' : '" + msg + "，應該是 " + want + "，卻是 ' + g; })()"; };
const seed = function (m) { return {'syups.fireworks.v1': JSON.stringify({done: {tpe: Object.fromEntries(Object.keys(m).map(function (k) { return [k, 1]; }))}, m: {tpe: m}})}; };
(async function () {
  const b = await L.launch(), web = await T.serve();
  const see = function (name, m, want) { return {name: name, page: PAGE, seed: seed(m), nosave: true, setup: ["tap('#prev')"], step: '0', done: 'true', after: eq(TABS, want, '獎牌')}; };
  const GO = "(() => { for (const n of ['1', '2', '3', '4', 'w']){ tap('[data-len=\"' + n + '\"]'); const g = document.getElementById('goBtn').getBoundingClientRect(), s = document.getElementById('side').getBoundingClientRect(); if (g.bottom > Math.min(innerHeight, s.bottom)) return n + '：開始放煙火被切掉'; } return ''; })()";
  const low = function (m) { return {name: '矮螢幕 ' + JSON.stringify(m), page: PAGE, viewport: {width: 1280, height: 600}, seed: seed(m), nosave: true, setup: ["tap('#prev')"], step: '0', done: 'true', after: GO}; };
  const cases = [low({1: 0}), low({4: 0, w: 0}), low({4: 1, w: 1}),
    see('3 個字銀牌', {3: 1}, '銀銀銀還還'), see('4 個字金牌', {4: 2}, '金金金金還'), see('單字金牌', {w: 2}, '還還還還金'), see('1 個字金牌', {1: 2}, '金還還還還'), see('字少的比較好', {1: 2, 3: 0}, '金銅銅還還')
  ].concat([[1280, 600], [1366, 768]].map(function (v) { return {name: '慢 2 次、快 1 次 ' + v[0] + '×' + v[1], page: PAGE, viewport: {width: v[0], height: v[1]}, max: 900,
    setup: ['(window.__T = 1e6, performance.now = () => __T, true)', "tap('[data-len=\"4\"]')", "tap('#goBtn')"], step: STEP, done: '!!window.__end',
    after: "window.__out || " + eq("__log.join(' ')", '0:0 0:0 2:2', '每次的獎牌:回放') + " || " + eq(TABS, '金金金金還', '打完的獎牌')}; }));
  await Promise.all(cases.map(async function (c) { const m = await T.play(b, web.url, c); if (m) L.fail(c.name + '：' + m); }));
  await b.close(); web.close();
  L.finish('FC-I10', '煙火大會：字多的獎牌往下算、獎牌只看秒數');
})();
