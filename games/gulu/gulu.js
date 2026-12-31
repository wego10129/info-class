/* 咕嚕小隊・果凍大救援（老師 2026-12-30 拍板）。題庫在 data/gulu-data.js，圖在 art.js */
(function(){
/* ---------- 可以調整的數字（都是估計值，試玩後再調） ---------- */
const QN = 8;                        /* 每座島幾個單字（老師 2026-12-30） */
const PER = [3.2, 2.55];             /* 銀、金：平均每個字母幾秒，和煙火大會三年級單字相同 */
const EXTRA = [6, 4];                /* 銀、金：每一個大寫再多給幾秒（老師 2026-12-31：還不熟悉，秒數放寬） */
const HINT_MS = 8000;                /* 停多久「看提示」按鈕會亮（只亮按鈕，不自動出答案） */
const TRIAL_N = 5, STAR_N = 4;       /* 句子試煉幾句、幾句自己打對就得星 */
const KING_AT = 5;                   /* 救回幾位，金冠王才出現；在那之前畫面上不可以提到他 */

const $ = s => document.querySelector(s), A = GuluArt, IDS = A.ORDER;
const Q = new URLSearchParams(location.hash.replace(/^#/, '')), DEMO = Q.has('demo');
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const MEDAL = ['銅牌', '銀牌', '金牌'];
const IME = '請切換成英文輸入法', DOT_MSG = {'.':'最後要打句號 .', '?':'問號要按住 Shift 不放，再按 / 那一顆'};
const FMT = {cap:'大寫', sp:'單字中間空一格', dot:'句尾標點'}, FK = ['cap', 'sp', 'dot'];
$('#defs').innerHTML = A.DEFS;

/* ---------- 紀錄（只存在這台電腦；老師 2026-12-30 同意 syups.gulu.v1；老師示範不保存） ----------
   {intro:1 做完鍵盤教學、2 也看過開場, pick:隊長 id, saved:{<隊員>:1}, medal:{<島>:0 銅／1 銀／2 金},
    runs:{'<島>-a'／'<島>-b':{last:{ms, splits:[每題完成的毫秒]}, best:{ms}, list:[最近 5 次的毫秒]}}, king:{stars:{cap, sp, dot}}}
   有 medal、沒有 saved ＝ 單字打完了，只差一句 */
const STORE = 'syups.gulu.v1';
const obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
const P = (() => {
  let p = {}; if (!DEMO) try{ p = obj(JSON.parse(localStorage.getItem(STORE) || '{}')); }catch(e){}
  p = {intro:Math.min(2, +p.intro || 0), pick:p.pick, saved:obj(p.saved), medal:obj(p.medal), runs:obj(p.runs), king:{stars:obj(obj(p.king).stars)}};
  if (DEMO){ p.intro = 2; IDS.forEach(i => { p.saved[i] = 1; p.medal[i] = 2; }); p.king.stars = {cap:1, sp:1, dot:1}; }
  return p;
})();
const save = () => { if (!DEMO) try{ localStorage.setItem(STORE, JSON.stringify(P)); }catch(e){} };
const med = i => i in P.medal ? +P.medal[i] : -1;
const got = () => IDS.filter(i => P.saved[i]);
const lead = () => P.pick !== 'goo' && P.saved[P.pick] ? P.pick : 'goo';
const lvOf = k => k === 'goo' ? Math.max(-1, ...got().map(med)) : med(k);   /* 原味咕嚕：任一座救回的島拿到就有；只差一句的島先不算，救回時才一起恭喜 */
const gearOf = () => lvOf(lead()) >= 1 ? 2 : 1;   /* 隊長有沒有銀牌裝備 */
const geared = () => ['goo'].concat(IDS).filter(k => lvOf(k) >= 1);
const kingOn = () => got().length >= KING_AT;
const stars = () => FK.map(k => !!P.king.stars[k]);

/* ---------- 題目：第二組先出第一組沒用到的字，不夠再用第一組補 ---------- */
/* 前 4 題小寫、後 4 題字首大寫（老師 2026-12-31：教過大寫，單字也要用到）。單字後面不加標點：英文老師說不要這樣加，標點留在句子練 */
const dress = ([w, zh], k) => k < 4 ? [w, zh] : [w[0].toUpperCase() + w.slice(1), zh];
const wordsOf = (i, set) => (set === 'b' ? GULU[i].more.concat(GULU[i].words.slice().reverse()) : GULU[i].words).slice(0, QN).map(dress);
const hasB = i => GULU[i].more.length > 0 && med(i) === 2 && !!P.saved[i];
const count = (list, re) => list.reduce((n, w) => n + (w[0].match(re) || []).length, 0);
const limit = (list, j) => Math.round(PER[j] * count(list, /[a-z]/gi) + EXTRA[j] * count(list, /[A-Z]/g));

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
const SCR = {teach:'#scTeach', menu:'#scMenu', game:'#scGame', show:'#scShow', res:'#scRes'};
function show(s){ screen = s; Object.keys(SCR).forEach(k => { $(SCR[k]).hidden = k !== s; }); if (s === 'menu') renderMenu(); }

/* ---------- 營地：左邊營地，右邊選中的小島，下面是進度 ---------- */
let foc = '';
const tabs = () => kingOn() ? IDS.concat('king') : IDS;
const nextIsle = () => IDS.find(i => med(i) >= 0 && !P.saved[i]) || IDS.find(i => !P.saved[i]) || '';   /* 先帶到「只差一句」的島，再來是還沒去過的島 */
const starTxt = () => stars().map(s => s ? '★' : '☆').join(' ');
function renderMenu(){
  const k = kingOn(), home = got();
  if (!tabs().includes(foc) || nextIsle() && P.saved[foc]) foc = nextIsle() || IDS[0];
  $('#camp').innerHTML = A.camp({saved:home, props:home, lead:lead(), gear:geared(), king:k ? stars() : null});
  $('#leadBtn').hidden = !home.length; drawFocus();
}
function drawFocus(){
  const f = foc, m = med(f), half = m >= 0 && !P.saved[f], run = obj(obj(P.runs[f + '-a']).best).ms;
  $('#focus').style.setProperty('--c', A.M[f].c);
  $('#fMain').innerHTML = f === 'king' ? `${A.kingPic(stars())}<h2>金冠王的句子</h2><p style="font-size:26px">${starTxt()}</p><p>${stars().every(Boolean) ? '三顆星全亮了！' : `同一項自己打對 ${STAR_N} 句，就亮一顆星`}</p><button type="button" class="btn go" id="trialBtn">出發！打 ${TRIAL_N} 句（不計時）</button>`
    : `${A.islePic(f, P.saved[f] ? null : 0)}<h2>${GULU[f].name}</h2>${half ? '<p class="need">單字打完了，只差一句就能救回夥伴！</p>' : m < 0 ? `<p>有人等你去救：${QN} 個單字＋1 句</p>` : ''}
      <div class="medals">${MEDAL.map((x, j) => `<span class="${j <= m ? 'on' + j : ''}">${j <= m ? '✓ ' : ''}${x} ${j ? limit(wordsOf(f, 'a'), j - 1) + ' 秒' : '打完就有'}</span>`).join('')}</div>${run ? `<p>最快紀錄 <b class="k">${sec(run)}</b> 秒${m === 2 ? '，挑戰更快！' : ''}</p>` : ''}
      <div class="row"><button type="button" class="btn go" data-go="${f}">${half ? '打一句，去救人！' : m < 0 ? '出發！' : '再打一次'}</button>${hasB(f) ? `<button type="button" class="btn" data-go="${f}" data-set="b">換一組題目</button>` : ''}</div>`;
  $('#bar').innerHTML = tabs().map(i => { const n = med(i), h = n >= 0 && !P.saved[i];
    return `<button type="button" data-i="${i}" aria-pressed="${i === f}" style="--c:${A.M[i].c}"><b>${i === 'king' ? '金冠王' : GULU[i].name}</b>${i === 'king' ? `<span>${starTxt()}</span>` : h ? '<span class="need">只差一句</span>' : n < 0 ? '<span>有人等你</span>' : `<span class="tag on${n}">${MEDAL[n]}</span>`}</button>`; }).join('');
}
function move(d){ const l = tabs(); foc = l[(l.indexOf(foc) + d + l.length) % l.length]; Sound.init(); Sound.key(); drawFocus(); }
$('#bar').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; foc = b.dataset.i; drawFocus(); $(`#bar [data-i=${foc}]`).focus({preventScroll:true}); });
$('#fNav').addEventListener('click', e => { const b = e.target.closest('button'); if (b) move(+b.dataset.d); });
$('#fMain').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'trialBtn') startTrial(); else open(b.dataset.go, b.dataset.set || 'a'); });
/* 方向鍵換島，換完按 Enter 就出發 */
document.addEventListener('keydown', e => { const d = {ArrowUp:-1, ArrowLeft:-1, ArrowDown:1, ArrowRight:1}[e.key]; if (!d || screen !== 'menu' || document.querySelector('dialog[open]')) return; e.preventDefault(); move(d); $('#fMain .go').focus({preventScroll:true}); });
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
function playIntro(){ setTimeout(() => { if (screen === 'show') Sound.wind(); }, 900); perform(A.intro, 4, {skip:true}, () => { P.intro = 2; save(); show('menu'); }); }

/* ---------- 鍵盤教學（老師 2026-12-31：放在整個遊戲最前面，要確定學會大小寫、空白鍵、標點才出發） ----------
   一個畫面只做一件事（老師 2026-12-31：四個步驟塞在同一頁太亂）。step 0 大小寫，裡面再分頁（sub）；1 空白鍵；2 標點；
   3 小測驗：句號句、問句各要有一句「大寫、空白、標點」全部自己打對。
   燈有沒有亮由學生看鍵盤回答；看錯也沒關係，下一頁按 a 時程式讀得到真正的狀態，會請他回去再看一次燈
   答錯會說明再換一句；同一種試 3 次還沒過，也可以先出發，不會卡住 */
const T_NAME = ['大小寫', '空白鍵', '標點符號', '小測驗'], T_TRY = 3;
const T_DOT = [['I am Goo.', '我是咕嚕。'], ['It is a map.', '這是一張地圖。'], ['I can go.', '我可以出發。']], T_ASK = [['Is it a bag?', '這是袋子嗎？'], ['Can I go?', '我可以出發嗎？'], ['Are you Goo?', '你是咕嚕嗎？']];
let TE = null;
const tt = $('#tt');
function startTeach(at){ Sound.init(); TE = {step:at || 0, sub:at ? 0 : 'look', ret:'low', done:false, msg:'', typed:'', bad:false, ask:0, tries:0, pass:false, stuck:false}; show('teach'); $('#tBg').innerHTML = A.beach(); $('#tOut').hidden = !(DEMO || P.intro); drawTeach(); focusTeach(); }
const focusTeach = () => { if (screen === 'teach'){ tt.value = TE.typed; tt.focus({preventScroll:true}); } };
const tText = () => TE.step === 1 ? ['a map', '一張地圖'] : TE.step === 2 ? [TE.sub ? '?' : '.', ''] : (TE.ask ? T_ASK : T_DOT)[TE.tries % 3];
const kb = (k, s) => `<div><kbd>${k}</kbd>${s}</div>`, HOLD = kb('Shift', '按住不放') + '＋';
/* 大小寫的分頁：look 看燈 → low 按 a → shift 按住 Shift → on 打開 → cap 按 a → off 關掉 → low2 再按 a；燈亮著就先到 off，關掉後回到 ret */
const T_KEY = {low:['按一下 a', kb('a', '按一下'), 'a', '小寫 a！'], shift:['按住 Shift 不放，再按 a', kb('Shift', '按住不放') + '<i>＋</i>' + kb('a', '按一下'), 'A', '大寫 A！'], cap:['燈亮著，按一下 a', kb('a', '按一下'), 'A', '大寫 A！燈亮著，就會變大寫。'], low2:['燈熄了，再按一下 a', kb('a', '按一下'), 'a', '變回小寫 a！']};
const T_NEXT = {low:'shift', shift:'on', cap:'off', low2:''};
const T_LAMP = {look:['看鍵盤：Caps Lock 燈有沒有亮？', '燈在鍵盤的右上角。'], on:['按一下 Caps Lock，燈亮了嗎？', '按一下就放開，再看右上角的燈。'], off:['燈亮著！按一下 Caps Lock', '按一下，燈就會熄掉。']};
const lampBtn = (v, on, s) => `<button type="button" class="btn big" data-lamp="${v}"><i class="lamp${on ? ' on' : ''}"></i>${s}</button>`;
function drawCase(t){
  const L = T_LAMP[t.sub], sub = s => `<p class="${t.msg ? 'warn' : ''}">${t.msg || s}</p>`;
  if (L) return `<div class="one"><h2>${L[0]}</h2>${sub(L[1])}${A.lampBoard(t.sub)}<div class="row">${t.sub === 'off' ? lampBtn('off', 0, '燈熄掉了') : lampBtn('0', 0, '沒有亮') + lampBtn('1', 1, t.sub === 'on' ? '亮了' : '亮著')}</div></div>`;
  const [hd, ks, out, yes] = T_KEY[t.sub];
  return `<div class="one"><h2>${hd}</h2>${t.done ? `<p class="yes">${yes}</p>` : sub('看看會打出什麼字。')}<div class="ks big">${ks}<i>→</i><div class="out"><b>${t.done ? out : ''}</b>打出來的字</div></div>${t.done ? '<button type="button" class="btn big go" data-lamp="next">下一步</button>' : A.keyboard(['a'], t.sub === 'shift' ? 'Shift' : '')}</div>`;
}
function goCase(sub, msg){ Object.assign(TE, {sub, msg:msg || '', done:false}); }
$('#tMain').addEventListener('click', e => { const b = e.target.closest('[data-lamp]'); if (b && TE) lampAnswer(b.dataset.lamp); });
function lampAnswer(v){
  const t = TE; Sound.init(); let bad = false;
  if (v === 'next'){ if (T_NEXT[t.sub]){ if (t.sub === 'cap') t.ret = 'low2'; goCase(T_NEXT[t.sub]); } else Object.assign(t, {step:1, sub:0, msg:'', done:false}); }
  else if (v === 'off') goCase(t.ret);
  else if (t.sub === 'look') goCase(v === '1' ? 'off' : 'low');
  else if (v === '1') goCase('cap'); else { bad = true; t.msg = '再按一下 Caps Lock，再看一次燈。'; }
  bad ? Sound.bad() : Sound.key(); drawTeach(); focusTeach();
}
function drawTeach(){
  const t = TE; let h = '';
  $('#tSteps').innerHTML = T_NAME.map((n, i) => `<span class="${t.pass || i < t.step ? 'ok' : i === t.step ? 'now' : ''}">${t.pass || i < t.step ? '✓' : i + 1} ${n}</span>`).join('');
  $('#tJump').hidden = t.step === 3 && !t.stuck && !t.pass; $('#tJump').textContent = t.pass ? '出發！' : t.stuck ? '先出發，等一下再練' : '我會了，直接小測驗'; $('#tJump').classList.toggle('go', t.pass);
  if (t.pass) h = `<div class="one"><h2>大小寫、空白、標點都會了！</h2><div style="width:260px">${A.figure('goo', 1, 'joy')}</div><p>按「出發！」，去找咕嚕小隊。</p></div>`;
  else if (!t.step) h = drawCase(t);
  else {
    const [q, zh] = tText(), n = t.typed.length, c = q[n] || '', test = t.step === 3;
    const say = `<div class="say"><span class="ok">${q.slice(0, n)}</span><span class="now${c === ' ' ? ' sp' : ''}">${c}</span><span class="rest">${q.slice(n + 1)}</span></div>`;
    h = t.step === 1 ? `<div class="one"><h2>兩個單字中間，按一下空白鍵</h2><div class="cmp"><span>✗ amap（黏在一起）</span><span>✓ a map（分開了）</span></div><div class="duo">${say}<div class="ks">${c === ' ' ? kb('空白鍵', '大拇指按一下') : kb(c, '按一下')}</div></div>`
      : t.step === 2 ? `<div class="one"><h2>${t.sub ? '問別人問題，最後打問號' : '一句話說完了，最後打句號'}</h2><div class="cmp"><span>${t.sub ? 'Can I go<b>?</b>　我可以出發嗎？' : 'I can go<b>.</b>　我可以出發。'}</span></div><div class="duo">${say}<div class="ks">${t.sub ? HOLD + kb('/ ?', '按一下') : kb('.', '按一下')}</div></div>`
      : `<div class="one"><h2>小測驗 ${t.ask + 1}／2：${t.ask ? '打一句問句' : '打一句話'}</h2>${say}<p>${zh}</p><p>大寫、空白、標點都自己打對，就過關！</p>`;
    h += `<p class="warn">${t.msg}</p></div>${test ? '' : A.keyboard([c === ' ' ? '空白鍵' : c === '?' ? '/' : c], c === '?' ? 'Shift' : '')}`;
  }
  $('#tMain').innerHTML = h; $('#tGoo').innerHTML = t.pass ? '' : A.figure('goo', 1, t.msg ? '' : t.step || t.done ? 'joy' : '');
}
/* 大小寫：看實際按鍵（code）和大寫鎖定的狀態，不靠鍵盤燈號 */
let tapShift = false;
document.addEventListener('keydown', e => {
  if (screen !== 'teach' || !TE || TE.pass || document.querySelector('dialog[open]')) return; const t = TE; Sound.init();
  if (e.key === 'Tab' && t.step === 3 && !t.stuck) e.preventDefault();
  if (t.step){ if (e.key !== 'CapsLock' && e.getModifierState('CapsLock')) setTimeout(() => { if (TE === t && !t.pass){ t.msg = '大寫鎖定開著，按一下 Caps Lock 關掉'; drawTeach(); } }, 0); return; }
  if (e.key === 'Process' || e.keyCode === 229){ t.msg = IME; return drawTeach(); }
  if (t.done){ if (e.key === 'Enter'){ e.preventDefault(); if (!e.repeat) lampAnswer('next'); } return; }
  if (e.key === 'Shift'){ tapShift = true; return; }
  if (e.code !== 'KeyA' || e.repeat) return;
  tapShift = false; e.preventDefault();
  const cap = e.getModifierState('CapsLock'), sh = e.shiftKey, hold = t.sub === 'shift'; t.msg = '';
  if (T_LAMP[t.sub]) t.msg = '先看鍵盤右上角的燈，再按下面的按鈕。';
  else if (cap && t.sub !== 'cap'){ t.ret = t.sub; goCase('off', '大寫鎖定還開著，再看一次右上角的燈。'); }
  else if (!cap && t.sub === 'cap') goCase('on', '大寫鎖定沒有打開，再看一次右上角的燈。');
  else if (hold !== sh) t.msg = hold ? 'Shift 要按住不放，再按 a。' : '先不要按 Shift，直接按 a。';
  else t.done = true;
  if (t.done) Sound.grow(); else Sound.bad();
  drawTeach();
});
document.addEventListener('keyup', e => { if (screen !== 'teach' || !TE || e.key !== 'Shift' || !tapShift) return; tapShift = false;
  if (TE.sub === 'shift' && !TE.done){ TE.msg = '太快放開了。Shift 要按住不放，再按 a。'; Sound.bad(); drawTeach(); } });
/* 空白鍵、標點、小測驗：真的打字 */
tt.addEventListener('input', e => {
  const t = TE; if (!t) return; if (!t.step || t.pass){ if (!e.isComposing) tt.value = ''; return; }
  if (e.isComposing) return;
  const v = tt.value, q = tText()[0], n = t.typed.length, c = v[n] || '', w = q[n];
  if (/[^\x00-\x7f]/.test(v)){ tt.value = t.typed; t.msg = IME; return drawTeach(); }
  if (v.length < n || !c){ tt.value = t.typed; return; }
  if (!q.startsWith(v)){ tt.value = t.typed; Sound.bad();
    const cs = c.toLowerCase() === w.toLowerCase(), form = /[A-Z .?]/.test(w) || c === ' ' || cs;
    if (form) t.bad = true;
    t.msg = cs ? (/[A-Z]/.test(w) ? '這裡要大寫：按住 Shift 不放，再按字母' : '這裡是小寫：放開 Shift 再按') : w === ' ' ? '單字中間要空一格：按空白鍵' : c === ' ' ? '這裡不用空格' : w === '.' ? DOT_MSG['.'] : w === '?' ? DOT_MSG['?'] : '看清楚字母，再打一次'; return drawTeach(); }
  t.typed = v; t.msg = ''; Sound.key();
  if (v === q){ t.typed = ''; tt.value = '';
    if (t.step === 1){ t.step = 2; t.sub = 0; Sound.grow(); }
    else if (t.step === 2){ if (t.sub){ toTest(); } else t.sub = 1; Sound.grow(); }
    else if (t.bad){ t.tries++; t.bad = false; t.msg = '打完了！剛剛有地方打錯，換一句再試一次。'; if (t.tries >= T_TRY) t.stuck = true; }
    else { Sound.win(); if (t.ask){ t.pass = true; } else { t.ask = 1; t.tries = 0; t.stuck = false; t.msg = '全部打對！再來一句問句。'; } } }
  drawTeach(); if (t.pass) $('#tJump').focus();
});
tt.addEventListener('compositionstart', () => { if (TE){ TE.msg = IME; drawTeach(); } });
tt.addEventListener('compositionend', () => { if (TE){ tt.value = TE.typed; TE.msg = IME; drawTeach(); } });
function toTest(){ Object.assign(TE, {step:3, sub:0, done:false, typed:'', msg:'', bad:false, ask:0, tries:0, stuck:false}); }
function endTeach(){ TE = null; if (!P.intro){ P.intro = 1; save(); } if (P.intro < 2) playIntro(); else show('menu'); }
$('#tJump').addEventListener('click', () => { if (TE.pass || TE.stuck) return endTeach(); toTest(); drawTeach(); focusTeach(); });
$('#tOut').addEventListener('click', () => { TE = null; show('menu'); });
$('#teachBtn').addEventListener('click', () => { $('#howDlg').close(); startTeach(); });
document.addEventListener('pointerup', () => { if (screen === 'teach' && TE && !TE.pass) setTimeout(focusTeach, 0); });

/* ---------- 開始一局 ---------- */
function begin(r){
  R = Object.assign({qi:0, typed:'', t0:0, pauseMs:0, locked:true, done:false, splits:[], arm:0, armTo:0, gold:lvOf(lead()) === 2}, r);
  paused = null; disarm(); MashGuard.round(); $('#cd').hidden = true; show('game'); return R;
}
function startWords(i, set){
  const qs = wordsOf(i, set), key = i + '-' + set, old = obj(obj(P.runs[key]).last).splits;
  begin({mode:'word', i, set, key, qs, ghost:Array.isArray(old) && old.length === qs.length ? old : null});
  $('#field').innerHTML = A.field(i, lead(), gearOf(), P.saved[i] ? null : 0);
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
let sayNo = 0;
function startSentence(i, res){
  const again = !DEMO && !!P.saved[i], s = GULU[i].sents;   /* 救過的島再玩，最後也打一句，輪流換（老師 2026-12-31） */
  begin({mode:'save', i, res, again, qs:[again ? s[++sayNo % s.length] : s[0]], arm:1, armTo:1});
  $('#field').innerHTML = A.field(i, lead(), gearOf(), again ? null : 0); drawArm(); sentenceUI();
}
let trialNo = 0;
function startTrial(){
  Sound.init(); trialNo++;
  const qs = IDS.map((i, k) => { const s = GULU[i].sents; return s[(trialNo + k) % s.length]; }).slice(0, TRIAL_N);   /* 五座島各出一句；每次換一句 */
  begin({mode:'trial', qs, had:stars(), good:{cap:0, sp:0, dot:0}});
  $('#field').innerHTML = A.throne(stars()); sentenceUI();
}
function sentenceUI(){
  $('#help').hidden = false; newSentence(); drawQ(); unlock();
}
function newSentence(){ R.bad = {}; R.hint = false; }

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
  $('#zh').textContent = zh; setHint(R.mode === 'word' ? wordTip(n) : ''); hud();
  $('#hintBtn').hidden = R.hint; $('#hintBtn').classList.remove('glow'); $('#keys').hidden = !R.hint;
}
function setHint(t){ const h = $('#hint'); h.textContent = t; h.classList.toggle('warn', !!t); }
const kindOf = n => { const q = R.qs[R.qi][0]; return /[A-Z]/.test(q[n]) ? 'cap' : q[n] === ' ' ? 'sp' : /[.?]/.test(q[n]) ? 'dot' : ''; };
/* 單字題有計時，輪到大寫就直接寫出怎麼按 */
const wordTip = n => { const c = R.qs[R.qi][0][n], k = kindOf(n); return k === 'cap' ? `大寫 ${c}：按住 Shift 不放，再按 ${c}` : ''; };
/* 看提示：學生自己按才出現，只提示現在這一個鍵 */
$('#hintBtn').addEventListener('click', () => {
  if (!R || R.locked || R.mode === 'word') return;
  const n = R.typed.length, c = R.qs[R.qi][0][n], k = kindOf(n), key = x => `<kbd>${x}</kbd>`; if (k) R.bad[k] = true;
  $('#keys').innerHTML = c === ' ' ? key('空白鍵') : /[A-Z?]/.test(c) ? key('Shift') + '＋' + key(c) : c === '.' ? key(c) + ' 句號' : key(c);
  R.hint = true; $('#hintBtn').hidden = true; $('#keys').hidden = false; focusTin();
});

/* ---------- 打字 ---------- */
const tin = $('#tin'); let noT = 0;
function wrong(msg){ Sound.bad(); const c = $('#card'); clearTimeout(noT); c.classList.remove('no'); void c.offsetWidth; c.classList.add('no'); noT = setTimeout(() => c.classList.remove('no'), 400); if (msg) setHint(msg); }
tin.addEventListener('input', e => {
  if (!R || R.locked || R.done || paused != null){ if (R) tin.value = R.typed; return; }
  if (e.isComposing) return;
  let v = tin.value; const q = R.qs[R.qi][0], sent = R.mode !== 'word', strict = /[A-Z]/.test(q);   /* 全部小寫的單字，大小寫都算對 */
  if (/[^\x00-\x7f]/.test(v)){ tin.value = R.typed; setHint(IME); return; }
  if (v.length < R.typed.length){ tin.value = R.typed; return; }   /* 打對的字不會被 Backspace 刪掉 */
  if (!sent){ if (!strict) v = v.toLowerCase(); if (!R.t0) R.t0 = performance.now(); }
  R.idle = performance.now();
  if (!q.startsWith(v)){
    let msg = '';
    if (strict){ const n = R.typed.length, c = v[n] || '', k = kindOf(n);
      if (sent && k) R.bad[k] = true; if (sent && c === ' ') R.bad.sp = true;   /* 該空沒空、多按空白，都算空白沒過 */
      msg = c === ' ' ? '這裡不用空格' : k === 'sp' ? '單字中間要空一格' : c.toLowerCase() === q[n].toLowerCase() ? (sent ? '看看是大寫還是小寫' : k ? wordTip(n) : '這裡是小寫：放開 Shift 再按') : k === 'dot' ? DOT_MSG[q[n]] : ''; }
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
  if (/[A-Z]/.test(R.qs[R.qi][0]) && e.key !== 'CapsLock' && e.getModifierState && e.getModifierState('CapsLock')) setTimeout(() => { if (R && !R.locked) setHint('大寫鎖定開著，按一下 Caps Lock 關掉'); }, 0);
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
  const lim = [limit(r.qs, 0), limit(r.qs, 1)], m = +sec(ms) <= lim[1] ? 2 : +sec(ms) <= lim[0] ? 1 : 0;   /* 用畫面上看到的秒數判定 */
  $('#hudM').innerHTML = `<span class="k">${sec(ms)}</span> 秒，碼錶停了`;
  P.medal[r.i] = Math.max(old, m);
  P.runs[r.key] = {last:{ms, splits:r.splits}, best:{ms:best ? Math.min(best, ms) : ms}, list:list.concat(ms).slice(-5)};
  save();
  const res = {i:r.i, set:r.set, ms, m, prev:list[list.length - 1], lim, gifts:gifts(r.i, old, med(r.i), was)};
  setTimeout(() => { if (R !== r) return; cancelAnimationFrame(raf);
    startSentence(r.i, res); }, 1300);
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
  if (r.again){ const res = r.res;
    return setTimeout(() => { if (R !== r) return; r.done = true; R = null; cancelAnimationFrame(raf); Sound.win();
      if (res.gifts.length) perform(t => A.ult(t, {who:r.i, lead:lead(), gold:r.gold, gear:gearOf(), item:true}), 3.4, {rate:2, hit:true}, () => result(res)); else result(res); }, 500); }
  const before = got().length, was = lvOf('goo'), gear = gearOf(), res = r.res || {i:r.i}; P.saved[r.i] = 1; save();
  res.gifts = gifts(r.i, -1, med(r.i), was);   /* 救回來了，才把這座島的東西拿給他看 */
  res.saved = true; res.gifts = [[A.figure(r.i, 1, 'joy'), A.M[r.i].n, '加入小隊']].concat(res.gifts);
  if (before < KING_AT && kingOn()) foc = 'king', res.gifts.push([A.kingPic([0, 0, 0]), '金冠王', '帶著句子來找你']);
  setTimeout(() => { if (R !== r) return; r.done = true; R = null; cancelAnimationFrame(raf);
    perform(t => A.ult(t, {who:r.i, lead:lead(), gold:r.gold, gear}), 3.4, {hit:true, shake:true}, () => { Sound.win(); result(res); }); }, 500);
}

/* ---------- 結算 ---------- */
function openGifts(list){
  if (!list.length) return;
  $('#gifts').innerHTML = list.map(g => `<div>${g[0]}<span>${g[1]}</span><small>${g[2]}</small></div>`).join('');
  const x = $('#gift .x'); x.disabled = true; $('#gift').showModal(); setTimeout(() => { x.disabled = false; x.focus(); }, 1000);   /* 1 秒後才能關，免得打字時誤按 */
}
function result(o){
  $('#resBg').innerHTML = A.field(o.i, lead(), gearOf(), P.saved[o.i] ? null : 0);
  let mid = '';
  if (o.ms){
    const s = sec(o.ms), m = med(o.i), p = o.prev, up = p && sec(p) !== s && o.ms < p;
    const cmp = up ? `上一次 ${sec(p)} 秒 → 這次 ${s} 秒，快了 ${(sec(p) - s).toFixed(1)} 秒！` : p ? `最快紀錄是 ${sec(P.runs[o.i + '-' + o.set].best.ms)} 秒` : '這是第一次的紀錄，下次和自己比比看';
    const goal = m < 2 ? `<p>${MEDAL[m + 1]}要 ${o.lim[m]} 秒內，再快 ${(s - o.lim[m]).toFixed(1)} 秒就到了</p>` : '';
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
    cover.innerHTML = '<h2>遊戲暫停中</h2><p>時間已經停住了。<br>切回來會先倒數 3 秒再繼續</p>'; cover.hidden = false; };
  const on = () => { if (cover.hidden || cdT) return;
    let n = 3; const draw = () => { cover.innerHTML = `<p>準備好，要繼續囉！</p><div class="n">${n}</div>`; };
    draw(); Sound.tick();
    cdT = setInterval(() => { n--; if (n > 0){ draw(); Sound.tick(); return; } clearInterval(cdT); cdT = 0; cover.hidden = true; Sound.go(); goOn(); }, 1000); };
  window.addEventListener('blur', off); window.addEventListener('focus', on);
  cover.addEventListener('click', () => { window.focus(); on(); });
})();
MashGuard.init({
  active: () => screen === 'game' && !!R && !R.done,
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
if (Q.get('from') === 'en'){ const q = new URLSearchParams(Q); q.delete('from'); $('#backBtn').href = '../ninja/typing-ninja.html#' + q.toString(); $('#backBtn').textContent = '← 回到打字關卡'; $('#tBack').href = $('#backBtn').href; $('#tBack').textContent = '← 回到打字關卡'; }
if (DEMO || !P.intro) startTeach(); else if (P.intro < 2) playIntro(); else show('menu');
})();
