// FC-I9 計時獎牌：畫面顯示的秒數（小數一位）在門檻內，就要拿到那面獎牌；顯示超過才算沒拿到。
// 做法：電腦真的玩一局，把時鐘固定在剛好壓線的毫秒數，再看存下來的獎牌。
const L = require('./lib'), T = require('./play');
const HURDLE = "(() => { const cd = document.getElementById('cd'), h = document.querySelector('#hurdles .hurdle.now .tag2'); if (!cd.hidden && !/GO/.test(cd.textContent) || !h) return ''; const ok = h.querySelector('.ok'); return h.textContent.slice(ok ? ok.textContent.length : 0).toLowerCase(); })()";
const FIRE = "(() => { const cd = document.getElementById('cd'), w = document.getElementById('word'); if (!cd.hidden || document.getElementById('scGame').hidden) return ''; const ok = w.querySelector('.ok'); return w.textContent.slice(ok ? ok.textContent.length : 0).toLowerCase(); })()";
const GAMES = [
  {name: '打字運動會', page: 'games/race/race.html#keys=asdfghjkl&t=1', go: ["tap('#goBtn')"], next: HURDLE, n: 20, gold: 17,
    done: "vis(document.getElementById('againBtn'))", medal: "Math.max(...Object.values(JSON.parse(localStorage['syups.race.v1']).gear)) - 1", text: "document.body.innerText"},
  {name: '煙火大會', page: 'games/fireworks/fireworks.html#keys=asdfghjkl', go: ["tap('[data-len=\"1\"]')", "tap('#goBtn')"], next: FIRE, n: 10, gold: 12,
    done: "vis(document.getElementById('scRes'))", medal: "JSON.parse(localStorage['syups.fireworks.v1']).m.tpe['1']", text: "document.getElementById('res').innerText"}
];
(async function () {
  const b = await L.launch(), web = await T.serve();
  for (const g of GAMES) for (const over of [1, 49, 50, 51, 99]) {
    const ms = g.gold * 1000 + over, shown = (ms / 1000).toFixed(1), want = +shown <= g.gold ? 2 : 1;
    // 時鐘自己控制：每打一個字加 150 毫秒，最後一個字剛好停在 ms
    const step = '(() => { const w = [...' + g.next + '][0]; if (!w) return 0; window.__c = (window.__c || 0) + 1; __T = 1e6 + (__c === ' + g.n + ' ? ' + ms + ' : __c * 150); type(w); return 0; })()';
    const m = await T.play(b, web.url, {page: g.page, setup: ['(window.__T = 1e6, performance.now = () => __T, true)'].concat(g.go), step: step, done: g.done, max: 400,
      after: "(() => { const got = " + g.medal + ", t = " + g.text + "; return got !== " + want + " ? '畫面 " + shown + " 秒、金牌 " + g.gold + " 秒，應該拿到第 " + want + " 級，卻是 ' + got : !t.includes('" + shown + "') ? '結果沒有顯示 " + shown + " 秒' : " + (want === 1 ? "!/再快\\s*0\\.1\\s*秒/.test(t) ? '沒有寫再快 0.1 秒' : ''" : "''") + "; })()"});
    if (m) L.fail(g.name + ' ' + ms + ' 毫秒：' + m);
  }
  await b.close(); web.close();
  L.finish('FC-I9', '計時獎牌和畫面秒數一致');
})();
