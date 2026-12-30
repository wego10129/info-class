/* 咕嚕小隊・果凍大救援（老師 2026-12-30 拍板）。題庫在 data/gulu-data.js，圖在 art.js */
(function(){
/* ---------- 可以調整的數字（都是估計值，試玩後再調） ---------- */
const QN = 8;                        /* 每座島幾個單字（老師 2026-12-30） */
const PER = [3.2, 2.55];             /* 銀、金：平均每個字母幾秒，和煙火大會三年級單字相同 */
const HINT_MS = 8000;                /* 停多久「看提示」按鈕會亮（只亮按鈕，不自動出答案） */
const TRIAL_N = 5, STAR_N = 4;       /* 句子試煉幾句、幾句自己打對就得星 */
const KING_AT = 3;                   /* 救回幾位，金冠王才出現；在那之前畫面上不可以提到他 */

const $ = s => document.querySelector(s), A = GuluArt, IDS = A.ORDER;
const Q = new URLSearchParams(location.hash.replace(/^#/, '')), DEMO = Q.has('demo');
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const MEDAL = ['銅牌', '銀牌', '金牌'];
const FMT = {cap:'句首大寫', sp:'單字中間空一格', dot:'句尾標點'}, FK = ['cap', 'sp', 'dot'];
$('#defs').innerHTML = A.DEFS;

/* ---------- 紀錄（只存在這台電腦；老師 2026-12-30 同意 syups.gulu.v1；老師示範不保存） ----------
   {intro:1 看過開場, pick:隊長 id, saved:{<隊員>:1}, medal:{<島>:0 銅／1 銀／2 金},
    runs:{'<島>-a'／'<島>-b':{last:{ms, splits:[每題完成的毫秒]}, best:{ms}, list:[最近 5 次的毫秒]}}, king:{stars:{cap, sp, dot}}}
   有 medal、沒有 saved ＝ 單字打完了，只差一句 */
const STORE = 'syups.gulu.v1';
const obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
const P = (() => {
  let p = {}; if (!DEMO) try{ p = obj(JSON.parse(localStorage.getItem(STORE) || '{}')); }catch(e){}
  p = {intro:p.intro ? 1 : 0, pick:p.pick, saved:obj(p.saved), medal:obj(p.medal), runs:obj(p.runs), king:{stars:obj(obj(p.king).stars)}};
  if (DEMO){ p.intro = 1; IDS.forEach(i => { p.saved[i] = 1; p.medal[i] = 2; }); p.king.stars = {cap:1, sp:1, dot:1}; }
  return p;
})();
const save = () => { if (!DEMO) try{ localStorage.setItem(STORE, JSON.stringify(P)); }catch(e){} };
const med = i => i in P.medal ? +P.medal[i] : -1;
const got = () => IDS.filter(i => P.saved[i]);
const lead = () => P.pick !== 'goo' && P.saved[P.pick] ? P.pick : 'goo';
const lvOf = k => k === 'goo' ? Math.max(-1, ...IDS.map(med)) : med(k);   /* 原味咕嚕：任一座島拿到就有 */
const geared = () => ['goo'].concat(IDS).filter(k => lvOf(k) >= 1);
const kingOn = () => got().length >= KING_AT;
const stars = () => FK.map(k => !!P.king.stars[k]);

/* ---------- 題目：第二組先出第一組沒用到的字，不夠再用第一組補 ---------- */
const wordsOf = (i, set) => (set === 'b' ? GULU[i].more.concat(GULU[i].words.slice().reverse()) : GULU[i].words).slice(0, QN);
const hasB = i => GULU[i].more.length > 0 && med(i) === 2 && !!P.saved[i];
const limit = (list, j) => Math.round(PER[j] * list.reduce((n, w) => n + w[0].length, 0));

const Sound = {
  ac:null,
  init(){ if (!this.ac){ try{ this.ac = new (window.AudioContext || window.webkitAudioContext)(); }catch(e){} } try{ if (this.ac && this.ac.state === 'suspended') this.ac.resume(); }catch(e){} },
  tone(f, d, type, when, vol, to){ const ac = this.ac; if (!ac) return; try{
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (when || 0);
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(vol || .1, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + .03); }catch(e){} },
  key(){ this.tone(700, .07, 'triangle'); },
  grow(){ this.tone(260, .28, 'triangle', 0, .12, 620); },
  bad(){ this.tone(170, .2, 'square', 0, .05); },
  tick(){ this.tone(660, .1, 'sine', 0, .08); },
  go(){ this.tone(990, .25, 'triangle', 0, .12); },
  slap(){ this.tone(150, .3, 'square', 0, .12, 60); this.tone(1200, .12, 'triangle', .02, .1); },
  wind(){ this.tone(220, 1.4, 'triangle', 0, .07, 520); },
  win(){ [523, 659, 784, 1047].forEach((f, i) => this.tone(f, .22, 'triangle', i * .11)); }
};

/* ---------- 畫面切換 ---------- */
let screen = 'menu', R = null, paused = null, raf = 0, armT = 0;
const SCR = {menu:'#scMenu', game:'#scGame', show:'#scShow', res:'#scRes'};
function show(s){ screen = s; Object.keys(SCR).forEach(k => { $(SCR[k]).hidden = k !== s; }); if (s === 'menu') renderMenu(); }

/* ---------- 營地 ---------- */
function renderMenu(){
  const k = kingOn();
  $('#camp').innerHTML = A.camp({saved:got(), props:IDS.filter(i => med(i) >= 0), lead:lead(), gear:geared(), king:k ? stars() : null});
  $('#leadBtn').hidden = !got().length;
  $('#isles').innerHTML = IDS.map(i => { const m = med(i), half = m >= 0 && !P.saved[i], w = wordsOf(i, 'a');
    const st = half ? '<span class="st need">只差一句，去救人！</span>' : m < 0 ? '<span class="st">有人等你去救</span>' : `<span class="medals"><span class="on${m}">${MEDAL[m]}</span></span>`;
    const goal = half ? '單字已經打完了' : m < 0 ? `${QN} 個單字＋1 句` : m < 2 ? `${MEDAL[m + 1]}：${limit(w, m)} 秒內` : '再快一點，刷新紀錄';
    return `<div class="isl" style="--c:${A.M[i].c}"><button type="button" data-go="${i}"><b>${GULU[i].name}</b>${st}<span>${goal}</span></button>${hasB(i) ? `<button type="button" class="btn" data-go="${i}" data-set="b">換一組題目</button>` : ''}</div>`; }).join('') +
    (k ? `<div class="isl" style="--c:#FFC928"><button type="button" id="trialBtn"><b>金冠王的句子</b><span class="st">${stars().map(s => s ? '★' : '☆').join(' ')}</span><span>${TRIAL_N} 句，不計時</span></button></div>` : '');
}
$('#isles').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'trialBtn') startTrial(); else open(b.dataset.go, b.dataset.set || 'a'); });
$('#camp').addEventListener('click', e => { const g = e.target.closest('[data-isle]'); if (g) open(g.dataset.isle, 'a'); });
function open(i, set){ Sound.init(); if (med(i) >= 0 && !P.saved[i]) startSentence(i); else startWords(i, set); }

/* ---------- 視窗：×、Esc、點旁邊都能關 ---------- */
document.querySelectorAll('dialog').forEach(d => {
  const x = d.querySelector('.x');
  x.addEventListener('click', () => d.close());
  d.addEventListener('click', e => { if (e.target === d && !x.disabled) d.close(); });
  d.addEventListener('cancel', e => { if (x.disabled) e.preventDefault(); });
});
$('#leadBtn').addEventListener('click', () => {
  $('#leads').innerHTML = ['goo'].concat(got()).map(k => `<button type="button" data-k="${k}" aria-pressed="${k === lead()}">${A.figure(k, lvOf(k) >= 1 ? 2 : 1, k === lead() ? 'joy' : '')}${A.M[k].n}</button>`).join('');
  $('#leadDlg').showModal();
});
$('#leads').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; P.pick = b.dataset.k; save(); $('#leadDlg').close(); renderMenu(); });
$('#howBtn').addEventListener('click', () => $('#howDlg').showModal());
$('#introBtn').addEventListener('click', () => { $('#howDlg').close(); Sound.init(); playIntro(); });

/* ---------- 演出：開場、大招 ---------- */
let showId = 0;
function perform(draw, len, opt, done){
  const id = ++showId, el = $('#show'), t0 = performance.now(), rate = opt.rate || 1; let hit = false;
  const end = () => { if (id !== showId) return; showId++; done(); };
  show('show'); el.classList.remove('boom'); $('#skipBtn').hidden = !opt.skip; $('#skipBtn').onclick = end; if (opt.skip) $('#skipBtn').focus();
  if (CALM){ el.innerHTML = draw(len); setTimeout(end, 1800); return; }
  const step = () => { if (id !== showId) return;
    const t = Math.min(len, (performance.now() - t0) / 1000 * rate); el.innerHTML = draw(t);
    if (opt.hit && !hit && t > 1.05){ hit = true; Sound.slap(); if (opt.shake) el.classList.add('boom'); }
    if (t < len) requestAnimationFrame(step); else setTimeout(end, 500); };
  step();
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && screen === 'show' && !$('#skipBtn').hidden) $('#skipBtn').click(); });
function playIntro(){ setTimeout(() => { if (screen === 'show') Sound.wind(); }, 900); perform(A.intro, 4, {skip:true}, () => { P.intro = 1; save(); show('menu'); }); }

/* ---------- 開始一局 ---------- */
function begin(r){
  R = Object.assign({qi:0, typed:'', t0:0, pauseMs:0, locked:true, done:false, splits:[], arm:0, armTo:0, gold:lvOf(lead()) === 2}, r);
  paused = null; disarm(); MashGuard.round(); $('#cd').hidden = true; $('#shiftDemo').hidden = true; show('game'); return R;
}
function startWords(i, set){
  const qs = wordsOf(i, set), key = i + '-' + set, old = obj(obj(P.runs[key]).last).splits;
  begin({mode:'word', i, set, key, qs, ghost:Array.isArray(old) && old.length === qs.length ? old : null});
  $('#field').innerHTML = A.field(i, lead(), lvOf(lead()) >= 1 ? 2 : 1, P.saved[i] ? null : 0);
  $('#help').hidden = true; drawQ(); drawArm();
  countdown(`${GULU[i].name}・${QN} 個單字`, R.ghost ? '這次和上一次的你比比看！' : '打對一個，手臂就長一截！');
}
function countdown(title, sub){
  const r = R, cd = $('#cd'); let n = 3;
  const draw = () => { cd.innerHTML = `<p>${title}</p><div class="n">${n}</div><p>${sub}</p>`; };
  cd.hidden = false; draw(); Sound.tick();
  const t = setInterval(() => { if (R !== r){ clearInterval(t); return; }
    n--; if (n > 0){ draw(); Sound.tick(); return; }
    clearInterval(t); cd.hidden = true; Sound.go(); unlock(); }, 1000);
}
function unlock(){ R.locked = false; R.idle = performance.now(); focusTin(); cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
function startSentence(i, res){
  begin({mode:'save', i, res, qs:[GULU[i].sents[0]], arm:1, armTo:1});
  $('#field').innerHTML = A.field(i, lead(), lvOf(lead()) >= 1 ? 2 : 1, 0); drawArm(); sentenceUI();
}
let trialNo = 0;
function startTrial(){
  Sound.init(); trialNo++;
  const qs = IDS.map((i, k) => { const s = GULU[i].sents; return s[(trialNo + k) % s.length]; }).slice(0, TRIAL_N);   /* 五座島各出一句；每次換一句 */
  begin({mode:'trial', qs, had:stars(), good:{cap:0, sp:0, dot:0}});
  $('#field').innerHTML = A.throne(stars()); sentenceUI();
}
function sentenceUI(){
  $('#help').hidden = false; newSentence(); drawQ();
  if (R.mode === 'save' && !got().length) shiftDemo(); else unlock();
}
function newSentence(){ R.bad = {}; R.hint = false; }

/* 第一次遇到大寫：親手按一次 Shift（可以跳過） */
function shiftDemo(){
  const r = R, el = $('#shiftDemo'), ch = r.qs[0][0][0]; let step = 0, over = false;
  const draw = () => { el.innerHTML = `<h2>第一個字母要大寫</h2><p>伸出手，跟著按一次！</p><div class="steps">${[['按住不放', 'Shift'], ['再按字母', ch], ['兩個都放開', '完成']].map((s, k) => `<div class="${k < step ? 'ok' : k === step ? 'now' : ''}">${s[0]}<kbd>${s[1]}</kbd></div>`).join('')}</div><button type="button" class="btn" id="sdSkip">${step > 2 ? '開始打句子' : '我會了，跳過'}</button>`; $('#sdSkip').onclick = end; };
  const down = e => { if (R !== r) return off();
    if (e.key === 'Shift'){ if (step === 0){ step = 1; draw(); Sound.key(); } }
    else if (step === 1 && e.shiftKey && e.code === 'Key' + ch){ e.preventDefault(); step = 2; draw(); Sound.key(); } };
  const up = e => { if (R !== r) return off();
    if (step === 1 && e.key === 'Shift'){ step = 0; draw(); }
    else if (step === 2 && !e.shiftKey){ step = 3; draw(); Sound.go(); setTimeout(end, 700); } };
  const off = () => { document.removeEventListener('keydown', down, true); document.removeEventListener('keyup', up, true); };
  const end = () => { if (over) return; over = true; off(); if (R !== r) return; el.hidden = true; unlock(); };
  el.hidden = false; draw(); document.addEventListener('keydown', down, true); document.addEventListener('keyup', up, true);
}

/* ---------- 每一格畫面 ---------- */
const elapsed = () => R.t0 ? (paused != null ? paused : performance.now()) - R.t0 - R.pauseMs : 0;   /* 打第一個鍵才開始計時 */
const sec = ms => (ms / 1000).toFixed(1);
function ghostAt(t, s){ const n = s.findIndex(x => x > t); if (n < 0) return 1; const a = n ? s[n - 1] : 0; return (n + (t - a) / (s[n] - a || 1)) / s.length; }
function drawArm(){ const el = $('#armG'); if (el) el.innerHTML = (R.mode === 'word' && R.ghost && R.t0 ? A.reach(ghostAt(elapsed(), R.ghost), lead(), 0, true) : '') + A.reach(R.arm, lead(), R.gold); }
function tick(){
  if (!R || R.done || screen !== 'game') return; raf = requestAnimationFrame(tick);
  if (paused != null) return;
  const move = Math.abs(R.armTo - R.arm) > .002;
  if (move) R.arm = CALM ? R.armTo : R.arm + (R.armTo - R.arm) * .14;
  if (R.mode !== 'trial' && (move || R.ghost && !R.locked)) drawArm();
  if (R.locked) return;
  if (R.mode === 'word') hud(); else if (!R.hint) $('#hintBtn').classList.toggle('glow', performance.now() - R.idle > HINT_MS);
}
function hud(){
  if (R.mode === 'word'){ $('#hudL').textContent = `${GULU[R.i].name}　第 ${R.qi + 1} 題，共 ${QN} 題`; $('#hudM').innerHTML = `<span class="k">${sec(elapsed())}</span> 秒`; }
  else { $('#hudL').textContent = R.mode === 'save' ? GULU[R.i].name : `第 ${R.qi + 1} 句，共 ${R.qs.length} 句`; $('#hudM').textContent = '不計時，慢慢打'; }
}
function drawQ(){
  const [q, zh] = R.qs[R.qi], n = R.typed.length, c = q[n] || '', w = $('#word');
  w.className = R.mode === 'word' ? '' : 'sent';
  w.innerHTML = `<span class="ok">${q.slice(0, n)}</span><span class="now${c === ' ' ? ' sp' : ''}">${c}</span><span class="rest">${q.slice(n + 1)}</span>`;
  $('#zh').textContent = zh; setHint(''); hud();
  $('#hintBtn').hidden = R.hint; $('#hintBtn').classList.remove('glow'); $('#keys').hidden = !R.hint;
}
function setHint(t){ const h = $('#hint'); h.textContent = t; h.classList.toggle('warn', !!t); }
const kindOf = n => { const q = R.qs[R.qi][0]; return n === 0 ? 'cap' : q[n] === ' ' ? 'sp' : n === q.length - 1 ? 'dot' : ''; };
/* 看提示：學生自己按才出現，只提示現在這一個鍵 */
$('#hintBtn').addEventListener('click', () => {
  if (!R || R.locked || R.mode === 'word') return;
  const n = R.typed.length, c = R.qs[R.qi][0][n], k = kindOf(n), key = x => `<kbd>${x}</kbd>`; if (k) R.bad[k] = true;
  $('#keys').innerHTML = c === ' ' ? key('空白鍵') : /[A-Z?]/.test(c) ? key('Shift') + '＋' + key(c) : key(c);
  R.hint = true; $('#hintBtn').hidden = true; $('#keys').hidden = false; focusTin();
});

/* ---------- 打字 ---------- */
const tin = $('#tin'), IME = '請切換成英文輸入法'; let noT = 0;
function wrong(msg){ Sound.bad(); const c = $('#card'); clearTimeout(noT); c.classList.remove('no'); void c.offsetWidth; c.classList.add('no'); noT = setTimeout(() => c.classList.remove('no'), 400); if (msg) setHint(msg); }
tin.addEventListener('input', e => {
  if (!R || R.locked || R.done || paused != null){ if (R) tin.value = R.typed; return; }
  if (e.isComposing) return;
  let v = tin.value; const q = R.qs[R.qi][0], sent = R.mode !== 'word';
  if (/[^\x00-\x7f]/.test(v)){ tin.value = R.typed; setHint(IME); return; }
  if (!sent){ v = v.toLowerCase(); if (!R.t0) R.t0 = performance.now(); }
  R.idle = performance.now();
  if (!q.startsWith(v)){
    let msg = '';
    if (sent){ const n = R.typed.length, c = v[n] || '', k = kindOf(n);
      if (k) R.bad[k] = true; if (c === ' ') R.bad.sp = true;   /* 該空沒空、多按空白，都算空白沒過 */
      msg = c === ' ' ? '這裡不用空格' : k === 'sp' ? '單字中間要空一格' : c.toLowerCase() === q[n].toLowerCase() ? '看看是大寫還是小寫' : ''; }
    tin.value = R.typed; return wrong(msg);
  }
  const more = v.length > R.typed.length; R.typed = v; if (more){ MashGuard.ok(); Sound.key(); }
  R.hint = false;
  if (v === q) next(); else drawQ();
});
tin.addEventListener('compositionstart', () => { if (R && !R.locked) setHint(IME); });
tin.addEventListener('compositionend', () => { if (R && !R.locked){ tin.value = R.typed; setHint(IME); } });
document.addEventListener('keydown', e => {
  if (screen !== 'game' || !R || R.locked) return;
  if (e.key === 'Tab'){ e.preventDefault(); focusTin(); }
  if (R.mode !== 'word' && e.key !== 'CapsLock' && e.getModifierState && e.getModifierState('CapsLock')) setTimeout(() => { if (R && !R.locked) setHint('大寫鎖定開著，按一下 Caps Lock 關掉'); }, 0);
}, true);
function focusTin(){ if (screen === 'game' && R){ tin.value = R.typed; tin.focus({preventScroll:true}); } }
document.addEventListener('pointerup', () => { if (screen === 'game' && R && !R.locked) setTimeout(focusTin, 0); });

function next(){
  const r = R;
  if (r.mode === 'word'){ r.splits.push(Math.round(elapsed())); r.armTo = (r.qi + 1) / QN; Sound.grow(); }
  if (r.mode === 'trial') FK.forEach(k => { if (!r.bad[k]) r.good[k]++; });
  if (r.qi + 1 < r.qs.length){ r.qi++; r.typed = ''; tin.value = ''; if (r.mode !== 'word'){ newSentence(); Sound.win(); } drawQ(); return; }
  r.locked = true; drawQ(); tin.blur();
  if (r.mode === 'word') wordsDone(r); else if (r.mode === 'save') rescue(r); else trialDone(r);
}

/* ---------- 單字打完：馬上停錶、存檔 ---------- */
function wordsDone(r){
  const ms = r.splits[QN - 1], old = med(r.i), was = lvOf('goo'), run = obj(P.runs[r.key]), list = Array.isArray(run.list) ? run.list : [], best = obj(run.best).ms;
  const lim = [limit(r.qs, 0), limit(r.qs, 1)], m = ms <= lim[1] * 1000 ? 2 : ms <= lim[0] * 1000 ? 1 : 0;
  $('#hudM').innerHTML = `<span class="k">${sec(ms)}</span> 秒，碼錶停了`;
  P.medal[r.i] = Math.max(old, m);
  P.runs[r.key] = {last:{ms, splits:r.splits}, best:{ms:best ? Math.min(best, ms) : ms}, list:list.concat(ms).slice(-5)};
  save();
  const res = {i:r.i, set:r.set, ms, m, prev:list[list.length - 1], lim, gifts:gifts(r.i, old, med(r.i), was)};
  setTimeout(() => { if (R !== r) return; cancelAnimationFrame(raf);
    if (DEMO || !P.saved[r.i]) return startSentence(r.i, res);
    r.done = true; R = null;
    if (res.gifts.length) perform(t => A.ult(t, {who:r.i, lead:lead(), gold:r.gold, item:true}), 3.4, {rate:2, hit:true}, () => result(res)); else result(res); }, 1300);
}
/* 這次新得到的東西 */
function gifts(i, from, to, was){
  const g = [], now = lvOf('goo'), M = A.M;
  if (from < 0) g.push([A.prop(i), A.CAMP[i].n, '放在營地裡']);
  if (from < 1 && to >= 1) g.push([A.figure(i, 2, 'joy'), M[i].gear, M[i].n + '的銀牌裝備']);
  if (was < 1 && now >= 1) g.push([A.figure('goo', 2, 'joy'), M.goo.gear, '原味咕嚕的銀牌裝備']);
  if (from < 2 && to >= 2) g.push([A.armPic(i), '金牌手臂', M[i].n + '當隊長時用']);
  if (was < 2 && now >= 2) g.push([A.armPic('goo'), '金牌手臂', '原味咕嚕當隊長時用']);
  return g;
}

/* ---------- 救人 ---------- */
function rescue(r){
  const before = got().length, res = r.res || {i:r.i, gifts:gifts(r.i, -1, med(r.i), 9)}; P.saved[r.i] = 1; save();   /* 上次只差一句：這時才把東西拿給他看 */
  res.saved = true; res.gifts = [[A.figure(r.i, 1, 'joy'), A.M[r.i].n, '加入小隊']].concat(res.gifts);
  if (before < KING_AT && kingOn()) res.gifts.push([A.kingPic([0, 0, 0]), '金冠王', '帶著句子來找你']);
  setTimeout(() => { if (R !== r) return; r.done = true; R = null; cancelAnimationFrame(raf);
    perform(t => A.ult(t, {who:r.i, lead:lead(), gold:r.gold}), 3.4, {hit:true, shake:true}, () => { Sound.win(); result(res); }); }, 500);
}

/* ---------- 結算 ---------- */
function openGifts(list){
  if (!list.length) return;
  $('#gifts').innerHTML = list.map(g => `<div>${g[0]}<span>${g[1]}</span><small>${g[2]}</small></div>`).join('');
  const x = $('#gift .x'); x.disabled = true; $('#gift').showModal(); setTimeout(() => { x.disabled = false; x.focus(); }, 1000);   /* 1 秒後才能關，免得打字時誤按 */
}
function result(o){
  $('#resBg').innerHTML = A.field(o.i, lead(), 1, null);
  let mid = '';
  if (o.ms){
    const s = sec(o.ms), m = med(o.i), p = o.prev, up = p && sec(p) !== s && o.ms < p;
    const cmp = up ? `上一次 ${sec(p)} 秒 → 這次 ${s} 秒，快了 ${(sec(p) - s).toFixed(1)} 秒！` : p ? `最快紀錄是 ${sec(P.runs[o.i + '-' + o.set].best.ms)} 秒` : '這是第一次的紀錄，下次和自己比比看';
    const goal = m < 2 ? `<p>${MEDAL[m + 1]}要 ${o.lim[m]} 秒內，再快 ${(Math.ceil(o.ms / 100 - o.lim[m] * 10) / 10).toFixed(1)} 秒就到了</p>` : '';
    mid = `<p class="big">${QN} 個單字 <span class="k">${s}</span> 秒</p><div class="medals">${MEDAL.map((n, j) => `<span class="${j <= o.m ? 'on' + j : ''}">${j <= o.m ? '✓ ' : ''}${n}</span>`).join('')}</div><p>${cmp}</p>${goal}`;
  }
  const left = IDS.filter(i => !P.saved[i]).length;
  const again = `<button type="button" class="btn${o.saved ? '' : ' go'}" id="againBtn">再打一次，挑戰自己</button>`, home = `<button type="button" class="btn${o.saved ? ' go' : ''}" id="homeBtn">回營地</button>`;
  $('#res').innerHTML = `<h2>${o.saved ? A.M[o.i].n + '回家了！' : GULU[o.i].name + '完成！'}</h2><div class="pic">${A.figure(o.i, med(o.i) >= 1 ? 2 : 1, 'joy')}</div>${mid}${o.saved ? `<p>${left ? `還有 ${left} 位夥伴在等你` : '五位夥伴都回家了！'}</p>` : ''}<div class="row">${o.saved ? home + again : again + home}</div>`;
  show('res'); $('#againBtn').onclick = () => startWords(o.i, o.set || 'a'); $('#homeBtn').onclick = () => show('menu');
  openGifts(o.gifts);
}
function trialDone(r){
  FK.forEach(k => { if (r.good[k] >= STAR_N) P.king.stars[k] = 1; }); save();
  const n = stars().filter(Boolean).length, was = r.had.filter(Boolean).length, g = [];
  for (let j = was + 1; j <= n; j++) g.push([A.kingPic([1, j > 1, j > 2]), ['亮亮的王冠', '果凍權杖', '彩虹雲朵'][j - 1], `金冠王的第 ${j} 顆星`]);
  setTimeout(() => { if (R !== r) return; r.done = true; R = null; cancelAnimationFrame(raf); Sound.win();
    $('#resBg').innerHTML = A.throne(stars());
    $('#res').innerHTML = `<h2>${TRIAL_N} 句都打完了！</h2><div class="fmt">${FK.map(k => `<div>${A.starPic(P.king.stars[k])}<b>${FMT[k]}</b><span>自己打對 ${r.good[k]} 句</span></div>`).join('')}</div><p>${n === 3 ? '三顆星全亮，金冠王坐上彩虹雲朵了！' : `同一項自己打對 ${STAR_N} 句，就會亮一顆星。亮了就不會不見。`}</p><div class="row"><button type="button" class="btn go" id="againBtn">再試 ${TRIAL_N} 句</button><button type="button" class="btn" id="homeBtn">回營地</button></div>`;
    show('res'); $('#againBtn').onclick = startTrial; $('#homeBtn').onclick = () => show('menu'); openGifts(g); }, 700);
}

/* ---------- 離開、暫停 ---------- */
function disarm(){ clearTimeout(armT); armT = 0; const b = $('#leaveBtn'); b.classList.remove('go'); b.textContent = '← 回營地'; }
function leave(){ if (R) R.done = true; R = null; paused = null; cancelAnimationFrame(raf); disarm(); $('#pauseCover').hidden = true; show('menu'); }
$('#leaveBtn').addEventListener('click', () => {
  if (!R || R.done) return;
  if (armT) return leave();
  const b = $('#leaveBtn'), kept = R.mode === 'save' || R.splits.length === QN;
  b.textContent = kept ? '再按一次離開（單字成績存好了）' : '再按一次離開（這一局不算）'; b.classList.add('go'); armT = setTimeout(disarm, 3000); focusTin();
});
const goOn = () => { if (paused != null && R){ const d = performance.now() - paused; if (R.t0) R.pauseMs += d; R.idle += d; } paused = null; focusTin(); };
(function(){
  const cover = $('#pauseCover'); let cdT = 0;
  const off = () => { if (screen !== 'game' || !R || R.done) return; clearInterval(cdT); cdT = 0;
    if (MashGuard.busy) return;
    if (paused == null){ if (R.locked) return; paused = performance.now(); }
    cover.innerHTML = '<h2>遊戲暫停中</h2><p>時間已經停住了。<br>點一下這裡繼續（會先倒數 3 秒）</p>'; cover.hidden = false; };
  const on = () => { if (cover.hidden || cdT) return;
    let n = 3; const draw = () => { cover.innerHTML = `<p>準備好，要繼續囉！</p><div class="n">${n}</div>`; };
    draw(); Sound.tick();
    cdT = setInterval(() => { n--; if (n > 0){ draw(); Sound.tick(); return; } clearInterval(cdT); cdT = 0; cover.hidden = true; Sound.go(); goOn(); }, 1000); };
  window.addEventListener('blur', off); window.addEventListener('focus', on);
  cover.addEventListener('click', () => { window.focus(); on(); });
})();
MashGuard.init({
  active: () => screen === 'game' && !!R && !R.done && $('#shiftDemo').hidden,
  ready: () => paused == null && !R.locked,
  pause: () => { paused = performance.now(); },
  resume: goOn,
  quit: leave,
  face: () => { const k = lead(), e = A.M[k].eye; return {svg:A.figure(k), eyes:[e[0], e[2], e[1], e[2]]}; }
});

/* ---------- 老師隱藏設定：標題連點 5 下 ---------- */
(function(){
  let n = 0, t = 0, arm = 0; const b = $('#tReset');
  $('#title').addEventListener('click', () => { n++; clearTimeout(t); t = setTimeout(() => { n = 0; }, 2000); if (n >= 5){ n = 0; $('#tDlg').showModal(); } });
  b.addEventListener('click', () => {
    if (!arm){ b.textContent = '再按一次確認清除'; arm = setTimeout(() => { arm = 0; b.textContent = '清除這台電腦的紀錄'; }, 4000); return; }
    try{ localStorage.removeItem(STORE); }catch(e){} location.reload(); });
})();
if (DEMO) $('#demoBar').hidden = false;
if (Q.get('from') === 'en'){ const q = new URLSearchParams(Q); q.delete('from'); $('#backBtn').href = '../ninja/typing-ninja.html#' + q.toString(); $('#backBtn').textContent = '← 回到打字關卡'; }
if (P.intro) show('menu'); else playIntro();
})();
