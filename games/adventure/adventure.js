/* 咕嚕的星光大冒險：暖身＋第 1 關「晨霧工坊」。
   第 1 關（老師 2026-12-31 同意）：跑跳 → 雙擊、長按 → 跑跳、打 2 個字 → 長按、雙擊、拖曳 → 跑跳、打 3 個字。
   說明視窗只在每一招第一次出現時跳一次；之後的小提示貼在機關上面，不打斷遊戲。
   網址：#demo＝老師示範（不存紀錄、可以跳過機關）；#stage=1＝直接開第 1 關（不用暖身） */
(function(){
'use strict';
const A = AdvArt, $ = s => document.querySelector(s), STORE = 'syups.adventure.v1';
const Q = new URLSearchParams(location.hash.replace(/^#/, '')), DEMO = Q.has('demo');
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl = v => Math.max(0, Math.min(1, v)), ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, mix = (a, b, t) => a + (b - a) * t;

/* ---------- 可以調的數字（都是估計值，等學生試玩再改） ---------- */
const RULE = {
  dbl:[600, 1000],      /* 雙擊：兩下最多隔幾毫秒 [平常, 看過示範後] */
  hold:[1.5, 1],        /* 長按幾秒 */
  demoAt:3, skipAt:6,   /* 失敗幾次放示範、幾次出現「先往前走」 */
  fallAt:3, typeAt:3,   /* 掉進小溝幾次出現「幫我跳過去」、同一個字母按錯幾次放鍵盤圖 */
  hint:6,               /* 做到一半停住幾秒，機關上的小提示再出現 */
  idle:25               /* 幾秒沒有動作，也當作需要幫忙 */
};

/* ---------- 紀錄（老師 2026-12-31 同意）：warm 暖身做完、done 過了哪幾關、hats 有哪些帽子、hat 現在戴哪頂 ---------- */
const HATS = {cloud:'雲朵帽', robot:'天線帽'}, obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
const P = (() => { let p = {}; if (!DEMO) try{ p = obj(JSON.parse(localStorage.getItem(STORE) || '{}')); }catch(e){}
  const h = obj(p.hats), o = {warm:p.warm ? 1 : 0, done:obj(p.done), hats:{}, hat:''};
  Object.keys(HATS).forEach(k => { if (h[k] || DEMO) o.hats[k] = 1; }); if (o.hats[p.hat]) o.hat = p.hat; return o; })();
const save = () => { if (!DEMO) try{ localStorage.setItem(STORE, JSON.stringify(P)); }catch(e){} };

const Sound = {
  ac:null,
  init(){ if (!this.ac) try{ this.ac = new (window.AudioContext || window.webkitAudioContext)(); }catch(e){} try{ if (this.ac && this.ac.state === 'suspended') this.ac.resume(); }catch(e){} },
  tone(f, d, type, when, vol, to){ const ac = this.ac; if (!ac) return; try{
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (when || 0);
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .03); }catch(e){} },
  tap(){ this.tone(620, .07, 'triangle'); }, jump(){ this.tone(300, .22, 'triangle', 0, .1, 640); }, star(){ this.tone(880, .12, 'triangle'); this.tone(1320, .2, 'triangle', .09); },
  bad(){ this.tone(200, .18, 'triangle', 0, .08, 140); }, tick(){ this.tone(660, .1, 'sine', 0, .08); }, wind(){ this.tone(220, 1, 'triangle', 0, .07, 520); },
  win(){ [523, 659, 784, 1047].forEach((f, i) => this.tone(f, .22, 'triangle', i * .11)); }
};

/* ---------- 路線 ---------- */
const GY = 562, STAR_Y = 318;
/* 每個任務：t 種類、x 機關的位置、stop 咕嚕停下來的位置、land 做完後站的位置（沒寫就是原地）、cam 鏡頭（沒寫就是 stop - 420）、words 要打的字、pal 水晶裡關著棉棉。
   同一種的第一個會跳說明視窗，後面的只有小提示。做的順序：滑鼠的任務排在一起、打字的排在一起，不要一直換手 */
const HOLE = 35;   /* 腳離溝邊 HOLE 以內都算踩到地，讓三年級好跳一點 */
const S1 = {name:'第 1 關　晨霧工坊', start:-1160, left:-1600, robotX:A.SHOP - 225, pits:A.PITS, stars:[-760, -372, -298, 100, 2308, 2382, 6468, 6542].map(x => [x, STAR_Y]), gates:[
  {t:'dbl', x:800, stop:560}, {t:'hold', x:1500, stop:1370, land:1900, pal:true},
  {t:'type', x:3060, stop:2800, words:[['apple', '蘋果'], ['map', '地圖']]},
  {t:'hold', x:3700, stop:3570, land:4100}, {t:'dbl', x:4700, stop:4460}, {t:'drag', x:5840, stop:5500, cam:5220},
  {t:'type', x:7160, stop:6900, words:[['train', '火車'], ['bike', '腳踏車']]},
  {t:'wake', x:A.SHOP - 225, stop:A.SHOP - 450, words:[['robot', '機器人']]}
]};
/* 每一種任務：n 名字、b 用哪個鍵、hit 要點的地方（離機關多遠、半徑）、how 說明視窗的標題、tip 機關上的小提示、up 小提示的高度、T／S 示範時說的話 */
const KIND = {
  dbl:{n:'雙擊', b:'left', hit:[0, 414, 78], how:'對準蘋果，快快點兩下', tip:'快點兩下', up:338, T:'點兩下，打開蘋果門', S:'像心跳一樣：咚咚！'},
  hold:{n:'長按', b:'left', hit:[0, 480, 90], how:'按住水晶，等圓圈滿', tip:'按住不放', up:300, T:'按住水晶不放', S:'圓圈滿了，咕嚕就會彈過大石頭。'},
  menu:{n:'右鍵', b:'right', hit:[0, 414, 96], how:'按右鍵，選「打開電箱」', tip:'按右鍵', up:320, T:'在電箱上按右鍵', S:'右鍵用中指按。'},
  wheel:{n:'滾輪', b:'wheel', hit:[0, 440, 0], how:'轉滾輪，找星光鑰匙', tip:'轉滾輪', up:240, T:'轉滾輪往下找，點星光鑰匙', S:'滾輪在滑鼠中間，用食指往自己的方向轉。'},
  drag:{n:'拖曳', b:'left', hit:[0, 400, 0], how:'按住，拖進箱子再放開', tip:'拖進箱子', up:330, T:'把零件拖進箱子', S:'電池放藍色，齒輪放橘色。拖到了再放開。'},
  type:{n:'打字', how:'看字母，一個一個按'}, wake:{n:'打字'}
};
S1.gates.forEach((g, i, v) => { Object.assign(g, KIND[g.t]); if (g.hit) g.at = [g.x + g.hit[0], g.hit[1], g.hit[2]]; g.first = v.findIndex(q => q.t === g.t) === i && !!g.how; });
const byKey = g => !!g.words;   /* 用鍵盤的任務 */
const WARM = {name:'暖身', end:1290, pits:[], stars:[], gates:[]};
/* 零件和箱子：離機關多遠 */
const PARTS = [['bat', -250, 300], ['gear', -250, 420], ['gear', 245, 300], ['bat', 245, 420]], BIN = {bat:-90, gear:90}, bin = k => cur().x + BIN[k];
const TOOLS = [['hammer', '槌子'], ['saw', '鋸子'], ['brush', '刷子'], ['wrench', '扳手'], ['bucket', '水桶'], ['ruler', '尺'], ['rope', '繩子'], ['glove', '手套'], ['key', '星光鑰匙']];
const MENU = [['wash', '幫電箱洗澡'], ['open', '打開電箱'], ['hug', '抱抱電箱']];

/* ---------- 遊戲狀態 ---------- */
let G = null, screen = 'map', paused = false, last = 0, armT = 0, times = [];
/* 看過說明的招式。過關後重玩就不再跳視窗；換人玩時，重做暖身會再出現 */
let seen = P.done['1'] ? {dbl:1, hold:1, drag:1, type:1} : {};
const keys = {}, goo = {x:0, y:0, v:0, face:1, m:'', auto:false, script:false}, ptr = {x:-9999, y:0, on:false};
let tw = [];   /* 動畫排程：跟著遊戲時間走，暫停時會一起停 */
const anim = (d, f, end) => { tw.push({t:0, d, f, end}); };
const wait = (d, f) => anim(d, () => {}, f);
const put = (el, h) => { if (el._h !== h){ el._h = h; el.innerHTML = h; } };

function show(s){ screen = s; $('#scMap').hidden = s !== 'map'; $('#scGame').hidden = s !== 'game' && s !== 'end'; $('#scEnd').hidden = s !== 'end'; if (s === 'map') drawMap(); }
function drawMap(){
  const c = P.hats, W = (k, x, y, z, on) => A.who(k, x, y, z, on ? {m:'joy'} : {sil:1});
  $('#map').innerHTML = A.map() + A.who('goo', 78, 748, .82, {hat:P.hat, m:'joy'}) + W('cloud', 385, 745, .8, c.cloud) + W('robot', 530, 748, .8, c.robot) + W('spike', 690, 745, .8) + W('king', 850, 748, .8);
  $('#hatBtn').hidden = !Object.keys(c).length; $('#warmBtn').hidden = !P.warm && !DEMO;
}
function begin(kind){
  const r = kind === 'warm' ? WARM : S1;
  G = {kind, r, i:0, mode:'walk', cam:0, t:0, clock:0, idle:0, got:[], falls:0, tp:{w:0, n:0, bad:0}, hint:false, swap:null, st:r.gates.map(() => ({miss:0, ok:false, sec:0})), s:r.gates.map(g => ({pal:g.pal, n:g.words ? g.words.length : 0})), pals:[], w:0};
  tw = []; paused = false; Object.keys(keys).forEach(k => delete keys[k]); ptr.on = false; disarm();
  Object.assign(goo, {x:kind === 'warm' ? 200 : r.start, y:0, v:0, face:1, m:'', auto:false, script:false});
  ['gStar', 'gPals', 'gGoo', 'gTop', 'gHint', 'gGate'].forEach(k => put($('#' + k), ''));
  put($('#gSky'), A.W1.sky()); put($('#gFar'), A.W1.far()); put($('#gMid'), A.W1.mid()); put($('#gBack'), kind === 'warm' ? A.W1.warm() : A.W1.back());
  $('#gGate').innerHTML = r.gates.map((g, i) => `<g id="gt${i}"></g>`).join(''); $('#gGate')._h = null; r.gates.forEach((g, i) => drawGate(i));
  $('#hName').textContent = r.name; $('#menu').hidden = $('#tools').hidden = $('#type').hidden = $('#kb').hidden = true; $('#card').hidden = false; MashGuard.round(); $('#nextBtn').hidden = !DEMO || kind === 'warm';
  show('game'); if (kind === 'warm') warmStep(0); else walkCard(); hud();
}
const drawGate = i => { const el = $('#gt' + i); if (el) { const g = G.r.gates[i]; put(el, A.gate(g.t, g.x, G.s[i])); } };
function hud(){
  const warm = G.kind === 'warm', run = G.mode === 'walk' || G.mode === 'fall';
  $('#hStar').hidden = warm || !run; $('#hStar').textContent = `星星 ${G.got.length}／${G.r.stars.length}`;
  $('#hNo').hidden = !warm && run; $('#hNo').textContent = warm ? `暖身 ${G.w + 1}／4` : `任務 ${Math.min(G.i + 1, G.r.gates.length)}／${G.r.gates.length}`;
  $('#card').classList.toggle('top', !warm && run); cardVis();
}
/* 滑鼠任務平常不放任務卡，只有做錯、示範時才出現 */
function cardVis(){ $('#card').hidden = !(G.kind === 'warm' || G.mode === 'walk' || G.mode === 'fall' || G.mode === 'demo' || G.mode === 'mouse' && ($('#cS').textContent || $('#cB').children.length)); }
/* 任務卡 */
const kb = t => `<kbd>${t}</kbd>`, ms = b => `<svg viewBox="-34 -82 68 126" aria-hidden="true">${A.mouse(0, 0, 1, b)}</svg>`;
function card(icon, t, s, btns){ $('#cIcon').innerHTML = icon; $('#cT').textContent = t; say(s || ''); $('#cB').innerHTML = (btns || []).map(b => `<button type="button" class="btn${b[2] ? ' go' : ''}" data-a="${b[0]}">${b[1]}</button>`).join(''); }
function say(s, c){ $('#cS').textContent = s; $('#cS').className = c || ''; if (G) cardVis(); }
/* 跑跳時只說一件事：前面有小溝就說跳，沒有就說往前走 */
const RUNJUMP = kb('→') + kb('空白鍵');   /* 小溝要兩個鍵一起按，只寫空白鍵學生會放開 →，原地跳 */
function walkCard(){ const p = G.r.pits.find(p => goo.x < p[0] && p[0] - goo.x < 480), k = p ? 'pit' : 'go'; if (G.tip === k) return; G.tip = k;
  card(p ? RUNJUMP : kb('→'), p ? '按住 → 不放，再跳！' : '按住往前走', '', []); if (p && G.falls >= RULE.fallAt) helpWalk('幫我跳過去'); }
/* 幫忙：自動走，遇到小溝自動跳。掉 3 次或 25 秒沒動才出現 */
function helpWalk(t){ $('#cB').innerHTML = `<button type="button" class="btn go" data-a="auto">${t}</button>`; }

/* ---------- 說明視窗：每一招只在第一次出現，只有一頁。Enter、按鈕、× 都是開始 ---------- */
let popEnd = null;
function pop(g, end){ G.mode = 'pop'; ptr.on = false; goo.step = 0; Object.keys(keys).forEach(k => delete keys[k]); popEnd = end; seen[g.t] = 1;
  $('#popTag').textContent = g.n; $('#popT').textContent = g.how; $('#popPic').innerHTML = A.how(g.t); $('#popDlg').showModal(); $('#popGo').focus(); Sound.tick(); }
$('#popGo').addEventListener('click', () => { Sound.init(); $('#popDlg').close(); });
$('#popDlg').addEventListener('keydown', e => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); });   /* 一直按著 Enter，不會把說明跳掉 */
$('#popDlg').addEventListener('close', () => { const f = popEnd; popEnd = null; if (f && G) f(); });
const again = {left:'再試一次，用食指按左鍵。', right:'這是右鍵。改用食指按左鍵。'};

/* ---------- 走路、跳 ---------- */
const canWalk = () => G && G.mode === 'walk' && !goo.script && !(G.kind === 'warm' && G.w === 2);
function jump(){ if (!canWalk() || goo.y > 0 || G.kind === 'warm' && G.w === 0) return; goo.v = 800; goo.y = .1; goo.high = false; Sound.jump(); }
function walk(dt){
  const min = G.min || G.r.start || 60, g = G.r.gates[G.i], max = g ? g.stop : G.r.end, x0 = goo.x;
  let d = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0); if (d){ goo.auto = false; G.swap = null; } if (goo.auto) d = 1;
  if (d){ goo.x = Math.max(min, Math.min(max, goo.x + d * 340 * dt)); goo.face = d; G.idle = 0; }
  const hole = G.r.pits.find(p => goo.x > p[0] + HOLE && goo.x < p[1] - HOLE);
  if (goo.auto && !goo.y && G.r.pits.some(p => goo.x > p[0] - 45 && goo.x < p[0])) jump();
  if (goo.y > 0){ goo.v -= 2100 * dt; goo.y += goo.v * dt; if (goo.y <= 0){ goo.y = 0; goo.v = 0; if (G.kind === 'warm') warmLand(); } }
  if (hole && !goo.y) return fall(hole, x0);
  if (!goo.y && !hole) goo.safe = goo.x;
  goo.step = d && !goo.y ? (goo.step || 0) + dt * 13 : 0;
  G.r.stars.forEach((s, i) => { if (!G.got.includes(i) && Math.abs(goo.x - s[0]) < 62 && GY - goo.y - 128 < s[1] + 26){ G.got.push(i); Sound.star(); goo.m = 'joy'; wait(.6, () => { if (canWalk()) goo.m = ''; }); hud(); } });
  if (G.kind === 'warm') return warmWalk();
  walkCard(); if (G.idle > RULE.idle){ G.idle = 0; helpWalk('幫我走過去'); }
  if (goo.x >= max && goo.y === 0) arrive();
}
/* 掉進小溝：彈回起跳的那一邊，不扣命。救出棉棉以後由棉棉接住，之前是咕嚕自己彈回來 */
function fall(p, x0){
  const mid = (p[0] + p[1]) / 2, from = goo.safe == null ? x0 : goo.safe, back = from < mid ? p[0] - 100 : p[1] + 100, x = goo.x;
  G.mode = 'fall'; G.falls++; goo.auto = false; goo.v = 0; goo.step = 0; Object.keys(keys).forEach(k => delete keys[k]); G.dip = {x:mid, up:false};
  anim(.32, k => { goo.x = mix(x, mid, k); goo.y = -86 * k * k; }, () => { Sound.jump(); G.dip.up = true; goo.m = 'joy';
    anim(.8, k => { goo.x = mix(mid, back, k); goo.y = mix(-86, 0, k) + Math.sin(k * Math.PI) * 210; }, () => { goo.y = 0; goo.m = ''; goo.safe = back; G.dip = null; G.mode = 'walk'; G.idle = 0; G.tip = 'pit';
      card(RUNJUMP, '沒關係，再跳一次！', '', []); hud(); if (G.falls >= RULE.fallAt) helpWalk('幫我跳過去'); }); });
}
function script(x, d, h, end){ const x0 = goo.x; goo.script = true; goo.face = 1; anim(d, k => { goo.x = mix(x0, x, k); goo.y = Math.sin(k * Math.PI) * h; if (!h) goo.step = k * d * 13; }, () => { goo.y = 0; goo.step = 0; goo.script = false; end && end(); }); }

/* ---------- 機關 ---------- */
const cur = () => G.r.gates[G.i], st = () => G.st[G.i], gs = () => G.s[G.i], lim = k => RULE[k][st().miss >= RULE.demoAt ? 1 : 0];
/* quiet：老師示範按「下一個機關」，不跳說明視窗 */
function arrive(quiet){
  goo.auto = false; goo.m = ''; goo.step = 0; G.quiet = quiet === true; const g = cur();
  const prev = G.r.gates[G.i - 1], needSwap = !prev || byKey(prev) !== byKey(g);
  const start = () => { G.idle = 0; if (needSwap && !G.quiet) hand(byKey(g) ? 'key' : 'mouse'); if (byKey(g)) return startType(); G.mode = 'mouse'; G.hint = true; card(ms(g.b), g.T, '');
    if (g.t === 'wheel') openTools();
    if (g.t === 'drag') G.parts = PARTS.map(p => ({k:p[0], x:g.x + p[1], y:p[2], hx:g.x + p[1], hy:p[2], in:false}));
    hud(); };
  if (G.quiet || !g.first || seen[g.t] && !DEMO) return start();
  pop(g, start); hud();
}
/* 換手的小圖：冒出 2.5 秒，學生一動手就收起來 */
function hand(k){ const o = G.swap = {k}; wait(2.5, () => { if (G && G.swap === o) G.swap = null; }); }
/* 做完一個任務：下一個用同一隻手，咕嚕就自己走過去；要換手的，讓學生自己走 */
function after(){
  goo.m = ''; G.idle = 0; G.falls = 0; G.tip = ''; G.hint = false; const g = cur(), prev = G.r.gates[G.i - 1]; if (!g) return finish();
  if (G.quiet || byKey(prev) !== byKey(g)){ G.mode = 'walk'; goo.safe = goo.x; walkCard(); hud(); if (!byKey(prev)) hand('key'); return; }
  G.mode = 'go'; hud(); script(g.stop, Math.max(.4, (g.stop - goo.x) / 560), 0, arrive);
}
function miss(msg){
  const s = st(); s.miss++; Sound.bad(); $('#cT').textContent = cur().T; say(msg, 'warn'); G.idle = 0; G.hint = true;
  if (s.miss === RULE.demoAt) wait(.9, demo); else if (s.miss >= RULE.skipAt) offerSkip();
}
function offerSkip(){ if (!$('#cB [data-a=skip]')) $('#cB').innerHTML = '<button type="button" class="btn go" data-a="skip">先往前走</button>'; cardVis(); }
/* 放慢示範：電腦的游標做一次給學生看，做完換學生；之後時間放寬 */
function demo(){
  if (!G || G.mode !== 'mouse') return; const g = cur(), i = G.i, s = gs(); cancelAct(); G.mode = 'demo'; G.hint = false; $('#cT').textContent = '看我慢慢做一次'; say(g.S);
  const far = g.t === 'menu' ? 290 : 96;   /* 滑鼠圖不能擋到選單的字 */
  const [x, y] = g.at, top = $('#gTop'), cur1 = (cx, cy, b, down) => put(top, `<g transform="translate(${cx} ${cy}) scale(1.35)">${A.cursor}</g><circle cx="${cx + far}" cy="${cy + 10}" r="62" fill="#fff" stroke="#1B2836" stroke-width="5"/>${A.mouse(cx + far, cy + 22, .82, down ? b : '')}`);
  const ends = () => { s.k = 0; s.shake = 0; s.hot = ''; put(top, ''); $('#menu').hidden = true; $('#list').querySelectorAll('.hot').forEach(b => b.classList.remove('hot')); drawGate(i); G.mode = 'mouse'; G.hint = true; G.idle = 0; $('#cT').textContent = g.T; say('換你試試看，現在比較簡單了。', 'good'); };
  if (g.t === 'dbl') anim(2.6, k => { const t = k * 2.6, d = t > 1 && t < 1.2 || t > 1.5 && t < 1.7; if (d !== s.d){ s.d = d; if (d) Sound.tap(); } s.shake = d ? 10 : 0; cur1(mix(x + 160, x, ease(cl(t / .8))), mix(y + 90, y, ease(cl(t / .8))), 'left', d); }, ends);
  if (g.t === 'hold') anim(3, k => { const t = k * 3, on = t > .8; s.k = cl((t - .8) / 1.8); cur1(mix(x + 180, x, ease(cl(t / .8))), mix(y + 90, y, ease(cl(t / .8))), 'left', on); }, ends);
  if (g.t === 'menu') anim(3.6, k => { const t = k * 3.6, u = ease(cl((t - 1.6) / .8)); if (t > 1.1 && $('#menu').hidden) openMenu(x, y); $('#menu').querySelectorAll('button').forEach(b => b.classList.toggle('hot', t > 2.2 && b.dataset.m === 'open')); cur1(mix(x + 200, x, ease(cl(t / .8))) + u * 60, mix(y + 90, y, ease(cl(t / .8))) + u * 96, t < 1.5 ? 'right' : 'left', t > .9 && t < 1.3 || t > 2.6 && t < 2.9); }, ends);
  if (g.t === 'wheel'){ const L = $('#list'); $('#ud').hidden = false; anim(3.6, k => { const t = k * 3.6; L.scrollTop = (L.scrollHeight - L.clientHeight) * ease(cl(t < 2.6 ? t / 1.8 : (3.6 - t) / .9)); L.lastElementChild.classList.toggle('hot', t > 1.6 && t < 2.6); cur1(x - 40, y - 110, 'wheel', t < 1.8); }, ends); }
  if (g.t === 'drag'){ const p = G.parts.find(p => !p.in), bx = bin(p.k); s.hot = p.k; anim(3.4, k => { const t = k * 3.4, u = ease(cl((t - .9) / 1.3)), b = ease(cl((t - 2.6) / .7)); p.x = mix(mix(p.hx, bx, u), p.hx, b); p.y = mix(mix(p.hy, 500, u), p.hy, b); drawGate(i); cur1(p.x + 6, p.y + 8, 'left', t > .7 && t < 2.5); }, () => { p.x = p.hx; p.y = p.hy; ends(); s.hot = p.k; }); }
}
function solve(skip){
  if (!G || !['mouse', 'demo', 'type'].includes(G.mode)) return; const i = G.i, g = cur(), s = gs(); if (G.mode === 'demo') tw = [];
  cancelAct(); put($('#gTop'), ''); G.mode = 'show'; G.hint = false; G.swap = null; st().ok = !skip; s.k = 1; s.shake = 0; $('#menu').hidden = true; card('', '', '', []); hud(); goo.m = 'joy'; skip ? Sound.tick() : Sound.win();
  const next = () => { s.done = true; drawGate(i); G.min = goo.x - 40; G.i++; after(); };
  const step = (d, k, end) => anim(d, u => { s[k] = ease(u); drawGate(i); }, end);
  if (byKey(g)) $('#kb').hidden = true, $('#tB').innerHTML = '';
  if (g.t === 'dbl') step(.7, 'open', () => wait(.1, next));
  if (g.t === 'hold') anim(.5, u => { goo.script = true; goo.x = mix(g.stop, g.x, u); goo.y = 150 * u + Math.sin(u * Math.PI) * 70; }, () => { Sound.jump(); s.done = true;
    if (g.pal){ s.free = true; G.free = true; G.cx = g.x; G.cy = 500; shout('救出棉棉！', g.x, 260); gain('cloud'); }
    drawGate(i); anim(1.1, u => { goo.x = mix(g.x, g.land, u); goo.y = mix(150, 0, u) + Math.sin(u * Math.PI) * 330; }, () => { goo.script = false; goo.y = 0; next(); }); });
  if (g.t === 'menu'){ s.done = true; step(1, 'open', () => wait(.2, next)); }
  if (g.t === 'wheel'){ $('#tools').hidden = true; anim(1, u => put($('#gTop'), A.G(mix(g.x + 250, goo.x, ease(u)), mix(330, 370, u) - Math.sin(u * Math.PI) * 70, 1.5, A.pic.key)), () => wait(.4, () => { put($('#gTop'), ''); next(); })); }
  if (g.t === 'drag'){ G.parts.forEach(p => { p.in = true; }); s.nb = s.ng = 2; s.hot = ''; drawGate(i); wait(.6, next); }
  if (g.t === 'type'){ if (skip) for (let n = s.gone || 0; n < s.n; n++) boom(i); wait(.55, () => { $('#type').hidden = true; next(); }); }
  if (g.t === 'wake'){ G.robot = 1; sayT('鐵罐醒來了！', 'good'); gain('robot'); wait(2.4, next); }
}
/* 木箱散開：跟打字同時進行，不用等 */
function boom(i){ const s = G.s[i]; s.gone = (s.gone || 0) + 1; s.shake = 0; anim(.5, u => { s.pop = u; drawGate(i); }); }
function shout(w, x, y){ const o = G.say = {w, x, y}; wait(1.5, () => { if (G && G.say === o) G.say = null; }); }
/* ---------- 打字任務。看實際按鍵（code），中文輸入法、大寫鎖定開著也打得到。打對一個字母射一顆星星，打完一個字馬上換下一個 ---------- */
function startType(){ G.mode = 'type'; G.idle = 0; Object.assign(G.tp, {w:0, n:0, bad:0}); $('#type').hidden = false; $('#kb').hidden = true; $('#tB').innerHTML = ''; sayT(''); drawType(); hud(); }
const word = () => cur().words[G.tp.w];
function drawType(){ const w = word()[0], n = G.tp.n; $('#tZ').textContent = word()[1]; $('#tW').innerHTML = `<span class="ok">${w.slice(0, n)}</span><span class="now">${w[n] || ''}</span><span class="rest">${w.slice(n + 1)}</span>`; }
function sayT(s, c){ $('#tS').textContent = s; $('#tS').className = c || ''; }
function helpType(){ const c = word()[0][G.tp.n]; $('#kb').innerHTML = GuluArt.keyboard([c]); $('#kb').hidden = false; sayT('看上面的鍵盤，找黃色的 ' + c, 'warn'); }
function skipType(){ if (!$('#tB [data-a=tskip]')) $('#tB').innerHTML = '<button type="button" class="btn go" data-a="tskip">先往前走</button>'; }
function shoot(){
  const g = cur(), i = G.i, s = gs(), e = {}, y1 = g.t === 'wake' ? 420 : GY - (s.n - (s.gone || 0)) * 118 + 59, x = goo.x + 60; (G.shots = G.shots || []).push(e);
  anim(.3, k => { e.x = mix(x, g.x, k); e.y = mix(470, y1, k) - Math.sin(k * Math.PI) * 50; }, () => { G.shots.splice(G.shots.indexOf(e), 1); if (g.t === 'type') anim(.2, u => { s.shake = Math.sin(u * 12) * 7 * (1 - u); drawGate(i); }); });
}
function typeKey(c){
  const t = G.tp, w = word()[0]; G.idle = 0; G.swap = null;
  if (c === w[t.n]){ t.n++; t.bad = 0; MashGuard.ok(); Sound.tap(); $('#kb').hidden = true; sayT(''); drawType(); shoot(); if (t.n < w.length) return;
    if (cur().t === 'type') boom(G.i); if (t.w + 1 >= cur().words.length) return solve(); t.w++; t.n = 0; Sound.star(); drawType(); return; }
  const m = ++st().miss; t.bad++; Sound.bad(); if (t.bad >= RULE.typeAt) helpType(); else sayT('看清楚字母，再按一次。', 'warn'); if (m >= RULE.skipAt) skipType();
}
function typeTime(dt){ st().sec += dt; if (G.idle <= RULE.idle) return; G.idle = 0; $('#kb').hidden ? helpType() : skipType(); }
function gain(k){ if (!P.hats[k] || !DEMO){ G.newHats = (G.newHats || []).concat(k); P.hats[k] = 1; } P.hat = k; save(); Sound.star(); }

/* 右鍵選單：放在游標旁，不超出畫面也不蓋住任務卡 */
const toScreen = (x, y) => { const m = $('#field').getScreenCTM(); return [(x - G.cam) * m.a + m.e, y * m.d + m.f]; };
function openMenu(x, y){
  const m = $('#menu'), p = toScreen(x, y); m.innerHTML = MENU.map(a => `<button type="button" role="menuitem" data-m="${a[0]}">${a[1]}</button>`).join(''); m.hidden = false;
  const cr = $('#card').getBoundingClientRect(), bot = cr.height ? Math.min(innerHeight - 12, cr.top - 8) : innerHeight - 12;
  m.style.left = Math.max(8, Math.min(innerWidth - m.offsetWidth - 8, p[0] + 6)) + 'px'; m.style.top = Math.max(8, Math.min(bot - m.offsetHeight, p[1] + 6)) + 'px';
}
$('#menu').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || G.mode !== 'mouse') return; $('#menu').hidden = true; const s = gs(), i = G.i;
  if (b.dataset.m === 'open') return solve();
  if (b.dataset.m === 'wash'){ anim(1.1, u => { s.wash = u || .01; drawGate(i); }, () => { s.wash = 0; drawGate(i); }); return miss('電箱變香了，可是門沒開。再按一次右鍵。'); }
  anim(.6, u => { s.shake = Math.sin(u * 18) * 5; drawGate(i); }, () => { s.shake = 0; drawGate(i); }); miss('電箱好害羞，可是門沒開。再按一次右鍵。'); });

/* 工具清單 */
function openTools(){ $('#list').innerHTML = TOOLS.map(t => `<button type="button" data-t="${t[0]}"><svg viewBox="-44 -44 88 88" aria-hidden="true">${A.pic[t[0]]}</svg>${t[1]}</button>`).join(''); $('#tools').hidden = false; $('#list').scrollTop = 0; $('#ud').hidden = true; }
$('#list').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || G.mode !== 'mouse') return; if (b.dataset.t === 'key') solve(); else miss('這是' + b.textContent + '。星光鑰匙在最下面。'); });
$('#list').addEventListener('scroll', () => { if (G) G.idle = 0; });
$('#ud').addEventListener('click', e => { const b = e.target.closest('[data-d]'); if (b && G.mode === 'mouse') $('#list').scrollTop += b.dataset.d * 170; });
$('#scGame').addEventListener('wheel', e => { if (!G || paused || G.mode !== 'mouse' || !cur() || cur().t !== 'wheel' || e.target.closest('#list')) return; e.preventDefault(); $('#list').scrollTop += e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY; G.idle = 0; }, {passive:false});

/* ---------- 滑鼠 ---------- */
const act = {click:0, hold:false, part:null};
function cancelAct(){ act.click = 0; act.hold = false; if (act.part){ act.part.x = act.part.hx; act.part.y = act.part.hy; act.part = null; } goo.m = goo.m === 'joy' ? 'joy' : ''; }
const near = (a, p) => Math.hypot(p.x - a[0], p.y - a[1]) < a[2];
/* 記螢幕位置，再換成關卡裡的位置：滑鼠沒動、鏡頭在動時也要算對 */
function locate(){ const m = $('#field').getScreenCTM(); ptr.x = (ptr.sx - m.e) / m.a + (G ? G.cam : 0); ptr.y = (ptr.sy - m.f) / m.d; return ptr; }
function pos(e){ ptr.sx = e.clientX; ptr.sy = e.clientY; ptr.on = true; return locate(); }
$('#scGame').addEventListener('contextmenu', e => e.preventDefault());
$('#field').addEventListener('pointerdown', e => {
  Sound.init(); if (!G || paused) return; const p = pos(e), right = e.button === 2; if (e.button === 1) e.preventDefault();
  if (G.kind === 'warm') return warmClick(p, e.button);
  if (G.mode !== 'mouse') return; const g = cur(), s = gs(); G.idle = 0; G.swap = null; $('#menu').hidden = true;
  if (g.t === 'drag'){
    const q = G.parts.find(q => !q.in && Math.hypot(q.x - p.x, q.y - p.y) < 58); if (!q) return;
    if (e.button) return miss(again.right); G.hint = false; act.part = q; q.x = p.x; q.y = p.y; try{ $('#field').setPointerCapture(e.pointerId); }catch(x){} Sound.tap(); return; }
  if (!g.at[2] || !near(g.at, p)) return; G.hint = false;
  if (g.t === 'menu'){ if (right){ Sound.tap(); openMenu(p.x, p.y); say('左鍵點「打開電箱」。'); } else miss('這是左鍵。改用中指按右鍵。'); return; }
  if (e.button) return miss(right ? again.right : again.left);
  if (g.t === 'dbl') return dbl(() => solve(), s, () => drawGate(G.i));
  if (g.t === 'hold'){ act.hold = true; Sound.tap(); try{ $('#field').setPointerCapture(e.pointerId); }catch(x){} }
});
/* 雙擊：在目前限時內點兩下就過；超過目前限時立刻記錯，避免慢按連點時靜默卡住 */
function dbl(ok, s, redraw){
  Sound.tap(); const ms = G.kind === 'warm' ? RULE.dbl[G.wm >= RULE.demoAt ? 1 : 0] : lim('dbl'), msg = '只點到一下，或是點太慢了。快快點兩下！';
  if (act.click){ const dt = G.t - act.click; act.click = 0; if (dt <= ms / 1000) return ok(); return G.kind === 'warm' ? warmMiss(msg) : miss(msg); }
  const mine = act.click = G.t; anim(.25, u => { s.shake = Math.sin(u * 12) * 8 * (1 - u); redraw(); });
  wait(ms / 1000 + .05, () => { if (act.click !== mine || !G) return; act.click = 0; if (G.kind === 'warm') warmMiss(msg); else if (G.mode === 'mouse') miss(msg); });
}
$('#field').addEventListener('pointermove', e => { if (!G || paused) return; pos(e); if (act.part){ G.idle = 0; act.part.x = ptr.x; act.part.y = ptr.y; } });
$('#field').addEventListener('pointerleave', () => { ptr.on = false; });
window.addEventListener('pointerup', e => {
  if (!G || G.mode !== 'mouse') return;
  if (act.hold && e.button === 0){ act.hold = false; const s = gs(); s.k = 0; drawGate(G.i); goo.m = ''; miss('太早放開了。按住，等圓圈滿。'); }
  if (act.part && e.button === 0){ const p = act.part, s = gs(); act.part = null;
    const on = Object.keys(BIN).find(k => Math.abs(p.x - bin(k)) < 92 && p.y > 370 && p.y < 610);
    if (on === p.k){ p.in = true; s[p.k === 'bat' ? 'nb' : 'ng'] = (s[p.k === 'bat' ? 'nb' : 'ng'] || 0) + 1; s.hot = ''; drawGate(G.i); Sound.star(); say(''); if (G.parts.every(q => q.in)) solve(); return; }
    const x = p.x, y = p.y; anim(.25, u => { if (act.part === p) return; p.x = mix(x, p.hx, u); p.y = mix(y, p.hy, u); });
    miss(on ? (p.k === 'bat' ? '這是電池，要放藍色箱子。' : '這是齒輪，要放橘色箱子。') : '還沒到箱子就放開了。按住，拖到箱子上。'); }
});
window.addEventListener('pointercancel', cancelAct);
function mouse(dt){
  const g = cur(), s = gs(); if (G.mode === 'mouse' || G.mode === 'demo') st().sec += dt; if (G.mode !== 'mouse') return; if (ptr.on) locate();
  if (G.idle > RULE.hint && !act.hold && !act.part) G.hint = true;
  if (g.t === 'hold' && act.hold){ G.idle = 0;
    if (!near([g.at[0], g.at[1], g.at[2] + 40], ptr)){ act.hold = false; s.k = 0; return miss('滑鼠滑走了。停在水晶上，按住不放。'); }
    s.k = Math.min(1, (s.k || 0) + dt / lim('hold')); if (s.k >= 1) return solve(); }
  if (G.idle > RULE.idle){ G.idle = 0; const q = st(); if (q.miss < RULE.demoAt){ q.miss = RULE.demoAt; demo(); } else { q.miss = Math.max(q.miss, RULE.skipAt); offerSkip(); } }
}

/* ---------- 暖身：走、跳、雙擊，最後一題不給提示 ---------- */
const WS = [[640, 470], [860, STAR_Y], [1010, 400], [1210, STAR_Y]];
function warmStep(n){
  G.w = n; G.wm = 0; G.idle = 0; G.mode = 'walk'; goo.auto = false; if (n === 2) goo.y = goo.v = goo.step = 0; act.click = 0;
  const b = n < 3 ? [['quiz', '我會了，直接小測驗']] : [];
  if (n === 0) card(kb('←') + kb('→'), '按住 →，走到星星那裡', '走過頭了，可以按 ← 走回來。', b);
  if (n === 1) card(kb('→') + kb('空白鍵'), '走到星星下面，按空白鍵跳起來', '', b);
  if (n === 2) card(ms('left'), '左鍵快點兩下，打開果實', '像心跳一樣：咚咚！', b);
  if (n === 3){ if (goo.x > 1000) goo.x = 760; card('', '小測驗：自己拿到星星', '這次沒有提示，試試看！', b); }
  hud(); drawWarm();
}
let fruit = {shake:0};
function drawWarm(){
  const s = WS[G.w]; let h = '';
  if (G.w === 2) h = `<path d="M1010 556V486" stroke="#1B2836" stroke-width="16" stroke-linecap="round"/><path d="M1010 556V486" stroke="#3FA35A" stroke-width="7"/><path d="M1012 530Q1046 494 1070 512Q1054 544 1012 530ZM1008 540Q972 508 950 526Q966 556 1008 540Z" fill="#4DBF73" stroke="#1B2836" stroke-width="5"/><g transform="rotate(${fruit.shake} 1010 460)"><g transform="translate(1010 436)">${A.apple(1.3)}</g></g>`;
  else h = `<circle cx="${s[0]}" cy="${s[1]}" r="66" fill="url(#lite)"/>${A.star(s[0], s[1], 34)}`;
  put($('#gStar'), h);
}
function warmWin(){ Sound.star(); goo.m = 'joy'; put($('#gStar'), ''); say('做到了！', 'good'); $('#cB').innerHTML = ''; G.mode = 'show'; const n = G.w;
  wait(.9, () => { goo.m = ''; if (n < 3) return warmStep(n + 1); P.warm = 1; seen = {}; save(); begin('s1'); }); }
function warmWalk(){ if (G.w === 2) return; const s = WS[G.w];
  if (Math.abs(goo.x - s[0]) < 60 && (G.w === 0 || GY - goo.y - 128 < s[1] + 26)) warmWin();
  else if (G.idle > RULE.idle){ G.idle = 0; warmMiss(G.w === 0 ? '按住 →，走到星星那裡。' : '按住 → 走到星星下面，再按空白鍵。'); } }
function warmLand(){ if (G.w !== 1 && G.w !== 3 || G.mode !== 'walk') return; const d = WS[G.w][0] - goo.x; warmMiss(d > 0 ? '再往右邊走一點，才跳。' : '走過頭了，往左邊走一點。'); }
function warmMiss(m){ G.wm++; Sound.bad(); say(m, 'warn'); if (G.wm < RULE.demoAt) return;
  if (G.w === 3) $('#cIcon').innerHTML = kb('→') + kb('空白鍵');
  $('#cB').innerHTML = G.w === 3 ? '<button type="button" class="btn go" data-a="off">先出發，路上有提示</button>' : '<button type="button" class="btn go" data-a="wnext">先練下一個</button>'; }
function warmClick(p, b){ if (G.w !== 2 || G.mode !== 'walk') return; G.idle = 0; if (!near([1010, 440, 82], p)) return; if (b) return warmMiss(again.right); dbl(warmWin, fruit, drawWarm); }

/* ---------- 完成 ---------- */
function finish(){
  if (G.over) return; G.over = true; G.mode = 'show'; $('#type').hidden = true; goo.auto = false; goo.m = 'joy'; P.done['1'] = 1; save(); Sound.win();
  const V = G.r.gates, no2 = (g, i) => V.slice(0, i).some(q => q.n === g.n) ? ' 2' : '';
  times = V.map((g, i) => [g.words ? '打字 ' + g.words.map(w => w[0]).join('、') : g.n + no2(g, i), G.st[i].sec, G.st[i].miss, G.st[i].ok]).concat([['第 1 關全部', G.clock, '', true]]);
  const L = [...new Set(V.map(g => g.n))].map(n => [n, V.every((g, i) => g.n !== n || G.st[i].ok)]), no = L.filter(a => !a[1]).length;
  $('#end').innerHTML = `<h2>第 1 關完成！</h2><p>${no ? '黃色的動作，等一下再練一次。' : '滑鼠 3 招和 5 個單字，你都會了！'}星星 ${G.got.length}／${G.r.stars.length}</p><div class="six">${L.map(a => `<span class="${a[1] ? '' : 'no'}">${a[1] ? '✓ ' + a[0] : a[0] + '：再練'}</span>`).join('')}</div><p><b>救回棉棉和鐵罐。選一頂帽子戴！</b></p><div class="hats">${hatHtml()}</div><div class="row"><button type="button" class="btn" data-a="replay">再玩一次</button><button type="button" class="btn go" data-a="map">回世界地圖</button></div>`;
  show('end');
}
const hatHtml = () => ['', 'cloud', 'robot'].filter(k => !k || P.hats[k]).map(k => `<button type="button" data-hat="${k}" aria-pressed="${P.hat === k}">${A.card('goo', 'joy', k)}${k ? HATS[k] : '不戴帽子'}</button>`).join('');
document.addEventListener('click', e => { const b = e.target.closest('[data-hat]'); if (!b) return; P.hat = b.dataset.hat; save(); Sound.init(); Sound.star(); document.querySelectorAll('.hats').forEach(h => { if (h.children.length) h.innerHTML = hatHtml(); }); if (screen === 'map') drawMap(); });

/* ---------- 每一格畫面 ---------- */
function draw(){
  const g = cur(), want = G.kind === 'warm' ? 0 : g && !['walk', 'fall', 'go'].includes(G.mode) ? (g.cam || g.stop - 420) : Math.max(G.r.left, goo.x - 440);
  G.cam = G.snap ? mix(G.cam, want, CALM ? 1 : .09) : want; G.snap = true; if (Math.abs(G.cam - want) < .5) G.cam = want;
  ['#gCam', '#gTop', '#gHint'].forEach(k => $(k).setAttribute('transform', `translate(${-G.cam} 0)`)); $('#gFar').setAttribute('transform', `translate(${-G.cam * .25} 0)`); $('#gMid').setAttribute('transform', `translate(${-G.cam * .5} 0)`);
  const hop = goo.y || (goo.step ? Math.abs(Math.sin(goo.step)) * 13 : 0), sq = goo.y || goo.step || CALM ? 1 : 1 + Math.sin(G.t * 3) * .018;
  if (!$('#gGoo').firstChild) $('#gGoo').innerHTML = '<ellipse cy="567" rx="66" ry="9" fill="#0C1A24" opacity=".3"/><g></g>';
  const [sh, bd] = $('#gGoo').children, tall = goo.y > 0 && G.mode === 'show'; sh.setAttribute('cx', goo.x); sh.setAttribute('rx', Math.max(24, 66 - hop * .12)); sh.setAttribute('opacity', tall ? 0 : .3);
  bd.setAttribute('transform', `translate(${goo.x} ${GY - hop}) scale(${1.2 * goo.face} ${1.2 * sq})`); put(bd, A.body('goo', goo.m, P.hat));
  if (G.kind === 'warm') return;
  put($('#gStar'), G.r.stars.map((s, i) => G.got.includes(i) || s[0] < G.cam - 500 || s[0] > G.cam + 1900 ? '' : A.star(s[0], s[1] + (CALM ? 0 : Math.round(Math.sin(G.t * 3 + i) * 6)), 27)).join(''));
  /* 只畫畫面裡、會動的機關 */
  G.r.gates.forEach((q, i) => { const s = G.s[i]; if (i === G.i || i === G.i - 1){ if (!CALM && q.t === 'wheel') s.t = Math.round(G.t * 20) / 20; drawGate(i); } });
  const c = G.free, fl = CALM ? 0 : Math.sin(G.t * 2.2) * 8;
  if (c){ G.cx = G.cx == null ? goo.x - 190 : mix(G.cx, goo.x - 190, .07); G.cy = G.cy == null ? 410 : mix(G.cy, 410, .05); }
  const wake = !!G.robot, hopR = wake && !CALM ? Math.abs(Math.sin(G.t * 6)) * 16 : 0;
  let h = c ? `<g transform="translate(${G.cx.toFixed(1)} ${(G.cy + fl).toFixed(1)}) scale(.95)">${A.body('cloud', 'joy')}</g>` : '';
  if (G.dip){ if (c) h = `<g transform="translate(${G.dip.x} 672) scale(1.3 ${G.dip.up ? 1.2 : .85})">${A.body('cloud', 'joy')}</g>`; if (G.dip.up) h += A.shout(G.dip.x + 150, 470, '彈！'); }
  if (G.cam > G.r.robotX - 2400) h += A.who('robot', G.r.robotX, GY, 1.25, {m:wake ? 'joy' : 'sleep', air:hopR}) + (wake ? [0, 1, 2].map(i => { const r = 26 + (G.t * 60 + i * 26) % 78; return `<circle cx="${G.r.robotX}" cy="${405 - hopR}" r="${r}" fill="none" stroke="#FF6B7D" stroke-width="5" opacity="${1 - r / 104}"/>`; }).join('') : '');
  (G.shots || []).forEach(e => { if (e.x) h += A.star(e.x, e.y, 20); });
  put($('#gPals'), h);
  /* 小提示：貼在機關上面；換手的小圖冒在咕嚕頭上 */
  const bob = CALM ? 0 : Math.round(Math.sin(G.t * 4) * 5), sx = goo.x - (G.mode === 'mouse' && G.hint && g && g.x - goo.x < 180 ? 48 : 0);
  put($('#gHint'), (g && G.mode === 'mouse' && G.hint ? A.tip(g.x, g.up - (g.pal ? 60 : 0) + bob, g.b, g.tip) : '') + (G.swap && ['walk', 'mouse', 'type'].includes(G.mode) ? A.swap(sx, GY - 165 - hop, G.swap.k) : '') + (G.say ? A.shout(G.say.x, G.say.y, G.say.w) : ''));
  if (g && g.t === 'drag' && G.parts){ const d = act.part || G.mode === 'demo' && G.parts.find(p => p.x !== p.hx);
    const hand = act.part ? A.arm(goo.x + 48, GY - 62, act.part.x - 34, act.part.y) : '';
    const parts = G.parts.filter(p => !p.in).map(p => `<g transform="translate(${p.x} ${p.y}) scale(1.35)"><circle r="42" fill="#FFFDF4" stroke="#1B2836" stroke-width="4" opacity="${p === d ? 0 : 1}"/>${A.pic[p.k]}</g>`).join('');
    if (!G.pt){ const n = document.createElementNS('http://www.w3.org/2000/svg', 'g'); $('#gGoo').after(n); G.pt = n; } put(G.pt, hand + parts); }
  else if (G.pt){ G.pt.remove(); G.pt = null; }
}
function frame(now){
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (screen !== 'game' || paused || !G) return;
  G.t += dt; G.clock += dt; G.idle += dt;
  const run = tw; tw = []; run.forEach(a => { a.t += dt; const k = Math.min(1, a.t / a.d); a.f(k); if (k < 1) tw.push(a); else if (a.end) a.end(); });
  if (screen !== 'game') return;
  if (canWalk()) walk(dt); else if (G.mode === 'type') typeTime(dt); else if (G.kind === 's1' && cur()) mouse(dt);
  if (screen === 'game') draw();
}
requestAnimationFrame(frame);

/* ---------- 按鍵、按鈕 ---------- */
window.addEventListener('keydown', e => { if (screen !== 'game' || paused || e.ctrlKey || e.altKey || e.metaKey) return;
  if ($('#popDlg').open){ if (e.code === 'Space') e.preventDefault(); return; }   /* 說明視窗：跳躍的空白鍵不會把視窗按掉 */
  if (G.mode === 'type' && /^Key[A-Z]$/.test(e.code)){ e.preventDefault(); Sound.init(); if (!e.repeat) typeKey(e.code[3].toLowerCase()); return; }
  if (!/^(Arrow(Left|Right|Up|Down)|Space)$/.test(e.code)) return; e.preventDefault(); Sound.init(); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); if (!e.repeat) keys[e.code] = true; if (!canWalk()) return;
  if (e.code === 'Space' && !e.repeat){ G.idle = 0; jump(); } });
window.addEventListener('keyup', e => { delete keys[e.code]; if (screen === 'game' && e.code === 'Space') e.preventDefault(); });
const leaveText = () => '← 回世界地圖';
function disarm(){ clearTimeout(armT); armT = 0; $('#leaveBtn').classList.remove('go'); $('#leaveBtn').textContent = leaveText(); }
function toMap(){ if (G && G.pt) G.pt.remove(); G = null; tw = []; paused = false; $('#pause').hidden = true; disarm(); show('map'); }
$('#leaveBtn').addEventListener('click', () => { if (armT) return toMap(); $('#leaveBtn').textContent = '再按一次離開（要重新玩）'; $('#leaveBtn').classList.add('go'); armT = setTimeout(disarm, 3000); });
$('#nextBtn').addEventListener('click', () => { if (!G || goo.script) return; if (!cur() || !['walk', 'mouse', 'demo', 'type'].includes(G.mode)) return; if (G.mode === 'walk'){ goo.x = cur().stop; goo.y = goo.v = 0; arrive(true); } G.quiet = true; solve(true); });
$('#tB').addEventListener('click', e => { if (e.target.closest('[data-a=tskip]')) solve(true); });
$('#cB').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || !G) return; Sound.init(); const a = b.dataset.a;
  if (a === 'auto'){ goo.auto = true; G.idle = 0; $('#cB').innerHTML = ''; } if (a === 'skip') solve(true); if (a === 'quiz') warmStep(3); if (a === 'wnext') warmStep(G.w + 1); if (a === 'off'){ P.warm = 1; seen = {}; save(); begin('s1'); } b.blur(); });
$('#end').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; if (G.pt) G.pt.remove(); b.dataset.a === 'replay' ? begin('s1') : toMap(); });
$('#goBtn').addEventListener('click', () => { Sound.init(); begin(P.warm || DEMO ? 's1' : 'warm'); });
$('#warmBtn').addEventListener('click', () => { Sound.init(); begin('warm'); });
$('#hatBtn').addEventListener('click', () => { $('#hats').innerHTML = hatHtml(); $('#hatDlg').showModal(); });
document.querySelectorAll('dialog').forEach(d => { d.querySelector('.x').addEventListener('click', () => d.close()); if (d.id !== 'popDlg') d.addEventListener('click', e => { if (e.target === d) d.close(); }); });   /* 說明視窗點旁邊不關，免得還沒看就不見 */

/* ---------- 暫停：切到別的視窗就停，回來倒數 3 秒 ---------- */
(function(){
  const c = $('#pause'); let t = 0;
  window.addEventListener('blur', () => { Object.keys(keys).forEach(k => delete keys[k]); if (screen !== 'game' || !G || $('#popDlg').open || MashGuard.busy) return; clearInterval(t); t = 0; paused = true; if (G.mode === 'mouse'){ cancelAct(); const s = gs(); s.k = 0; } ptr.on = false; $('#menu').hidden = true; c.innerHTML = '<h2>遊戲暫停中</h2><p>時間停住了。點一下畫面，倒數 3 秒再繼續。</p>'; c.hidden = false; });
  const on = () => { if (c.hidden || t) return; let n = 3; const d = () => { c.innerHTML = `<p>準備好，要繼續囉！</p><div class="n">${n}</div>`; Sound.tick(); }; d();
    t = setInterval(() => { if (--n > 0) return d(); clearInterval(t); t = 0; c.hidden = true; paused = false; }, 1000); };
  window.addEventListener('focus', on); c.addEventListener('click', on);
})();

/* ---------- 老師專用：標題連點 5 下 ---------- */
(function(){
  let n = 0, t = 0, arm = 0; const b = $('#tReset');
  $('#title').addEventListener('click', () => { n++; clearTimeout(t); t = setTimeout(() => { n = 0; }, 2000); if (n < 5) return; n = 0;
    $('#tTime').innerHTML = times.length ? '<tr><td><b>剛才這一次</b></td><td><b>時間</b></td><td><b>失敗</b></td></tr>' + times.map(r => { const s = Math.round(r[1]); return `<tr><td>${r[0]}${r[3] ? '' : '（跳過）'}</td><td>${Math.floor(s / 60)} 分 ${s % 60} 秒</td><td>${r[2] === '' ? '' : r[2] + ' 次'}</td></tr>`; }).join('') : '<tr><td>玩完第 1 關，這裡會列出每個機關用的時間。</td></tr>'; $('#tDlg').showModal(); });
  b.addEventListener('click', () => { if (!arm){ b.textContent = '再按一次確認清除'; arm = setTimeout(() => { arm = 0; b.textContent = '清除這台電腦的紀錄'; }, 4000); return; } try{ localStorage.removeItem(STORE); }catch(e){} location.reload(); });
})();

/* 亂敲鍵盤：只在打字任務偵測 */
MashGuard.init({active:() => screen === 'game' && !!G && G.mode === 'type' && !paused, pause(){ paused = true; }, resume(){ paused = false; }, quit(){ toMap(); },
  face:() => { const e = GuluArt.M.goo.eye; return {svg:GuluArt.figure('goo'), eyes:[e[0], e[2], e[1], e[2]]}; }});

$('#defs').innerHTML = A.DEFS; $('#demoBar').hidden = !DEMO; disarm(); show('map');
if (Q.get('stage') === '1') begin('s1');
/* 檢查用：讀目前狀態、把關卡座標換成螢幕座標 */
window.ADV_TEST = {rule:RULE, get:() => ({screen, paused, kind:G && G.kind, mode:G && G.mode, i:G && G.i, w:G && G.w, x:goo.x, y:goo.y, cam:G && G.cam, stars:G && G.got.length, miss:G && G.st[G.i] && G.st[G.i].miss, parts:G && G.parts, falls:G && G.falls, typed:G && G.tp.n, word:G && G.mode === 'type' ? word()[0] : '', hint:!!$('#gHint').innerHTML, pop:$('#popDlg').open}), at:toScreen, pits:A.PITS, gates:S1.gates, bin:BIN};
})();
