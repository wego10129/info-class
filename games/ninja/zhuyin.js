/* 注音打字專用（2026-12-28）：鍵位、出題、直式注音、按鍵、夥伴換裝、彩蛋、通用補命、再試一次。
   放在四個同步檔的主程式前面載入；只有 <html data-kind="zy"> 會用到，其他三頁載入但不動作。
   主程式的變數（N、D、RC、P、tin、kb…）在呼叫時才讀，所以可以先載入。
   題庫：data/zhuyin-data.js。樣式：games/ninja/zhuyin.css。 */
(function(){
  /* ---------- 可調整的數字（都是推估值，教室試玩後校正） ---------- */
  const HEAL_KEYS = 12,        /* 流星雨／忍者通用自動補命：累計按對幾個鍵自動補 1 格生命（按錯、被碰到都不歸零，不綁角色） */
        NEW_MUL = 2, HARD_MUL = 2,         /* 本課新注音、容易弄混的注音，出現的機會變成幾倍 */
        SUB_MIN = 10, TWO_MIN = 4,         /* 第二關的小關：有幾種不同的題目才開（2-1 只要 TWO_MIN 種） */
        EGG_MAX = 1, EGG_WAIT = 40, RETRY_WAIT = 60;   /* 每堂課最多遇見幾位彩蛋（避免第一週解鎖太多）、彩蛋與再試一次等待秒數 */

  /* ---------- 鍵位：讀實體按鍵（e.code），中文、英文輸入法都一樣 ---------- */
  const ROWS = [
    [0,    [['1','ㄅ','Digit1'],['2','ㄉ','Digit2'],['3','ˇ','Digit3'],['4','ˋ','Digit4'],['5','ㄓ','Digit5'],['6','ˊ','Digit6'],['7','˙','Digit7'],['8','ㄚ','Digit8'],['9','ㄞ','Digit9'],['0','ㄢ','Digit0'],['-','ㄦ','Minus']]],
    [.5,   [['Q','ㄆ'],['W','ㄊ'],['E','ㄍ'],['R','ㄐ'],['T','ㄔ'],['Y','ㄗ'],['U','ㄧ'],['I','ㄛ'],['O','ㄟ'],['P','ㄣ']]],
    [.75,  [['A','ㄇ'],['S','ㄋ'],['D','ㄎ'],['F','ㄑ'],['G','ㄕ'],['H','ㄘ'],['J','ㄨ'],['K','ㄜ'],['L','ㄠ'],[';','ㄤ','Semicolon']]],
    [1.25, [['Z','ㄈ'],['X','ㄌ'],['C','ㄏ'],['V','ㄒ'],['B','ㄖ'],['N','ㄙ'],['M','ㄩ'],[',','ㄝ','Comma'],['.','ㄡ','Period'],['/','ㄥ','Slash']]]];
  const CODE = {}, CAP = {};
  ROWS.forEach(([, ks]) => ks.forEach(([c, z, code]) => { CODE[code || 'Key' + c] = z; CAP[z] = c; }));
  const ALL = Object.values(CODE).join('');
  const SP = '␣';   /* 一聲：兩個注音以上、沒有聲調記號的題目，最後按空白鍵（老師 2026-12-28）；只有一個鍵的題目不用按 */
  CODE.Space = SP; CAP[SP] = '空白鍵';
  /* 學校課本（宏全資訊）0-1～0-6 */
  const LESSONS = ['ㄧㄨㄩㄐㄑㄒ','ㄅㄆㄇㄈㄚㄛ','ㄉㄊㄋㄌㄜㄝ','ㄍㄎㄏㄞㄟㄠㄡ','ㄓㄔㄕㄖㄗㄘㄙ','ㄢㄣㄤㄥㄦ'];
  /* 指法順序：食指 → 食指往中間伸 → 中指 → 無名指 → 小指 → 聲調；同一根手指由上到下 */
  const FLOW = 'ㄐㄑㄒㄧㄨㄩㄓㄔㄕㄖㄗㄘㄙㄍㄎㄏㄚㄛㄜㄝㄉㄊㄋㄌㄞㄟㄠㄡㄅㄆㄇㄈㄢㄣㄤㄥㄦˇˋˊ˙';
  const ROWNO = {}; ROWS.forEach(([, ks], y) => ks.forEach(k => ROWNO[k[1]] = y));
  const TONE = {'ˊ':'二聲', 'ˇ':'三聲', 'ˋ':'四聲', '˙':'輕聲'}, isTone = c => !!TONE[c];
  const FINGER = {}; [['左手小指','ㄅㄆㄇㄈ'],['左手無名指','ㄉㄊㄋㄌ'],['左手中指','ˇㄍㄎㄏ'],['左手食指','ˋㄐㄑㄒㄓㄔㄕㄖ'],['右手食指','ˊ˙ㄗㄘㄙㄧㄨㄩ'],['右手中指','ㄚㄛㄜㄝ'],['右手無名指','ㄞㄟㄠㄡ'],['右手小指','ㄢㄣㄤㄥㄦ']]
    .forEach(([f, s]) => [...s].forEach(c => FINGER[c] = f));
  const COLS = ['ㄅㄆㄇㄈ','ㄉㄊㄋㄌ','ㄍㄎㄏ','ㄐㄑㄒ','ㄓㄔㄕㄖ','ㄗㄘㄙ','ㄧㄨㄩ','ㄚㄛㄜㄝ','ㄞㄟㄠㄡ','ㄢㄣㄤㄥ','ˊˇˋ˙'];

  function buildKb(el){
    el.classList.add('zy');
    ROWS.forEach(([off, ks], y) => ks.forEach(([c, z], x) => {
      const d = document.createElement('div'); d.className = 'k' + (c === 'F' || c === 'J' ? ' home' : ''); d.dataset.k = z;
      d.style.left = ((off + x) / 11.25 * 100) + '%'; d.style.top = (y * 100 / 4.8) + '%';
      d.innerHTML = `<div class="cap"><small class="en">${c}</small><span class="lbl">${z}</span>${isTone(z) ? `<em>${TONE[z]}</em>` : ''}</div>`; el.appendChild(d); }));
    const d = document.createElement('div'); d.className = 'k space'; d.dataset.k = SP; d.innerHTML = '<div class="cap"><span class="lbl">空白鍵（一聲）</span></div>'; el.appendChild(d);
  }
  const how = w => w.length === 1 ? `${isTone(w) ? TONE[w] + '・' : ''}${FINGER[w]}・鍵盤的 ${CAP[w]}${w === 'ㄑ' || w === 'ㄨ' ? '（鍵上有凸起來的小橫線）' : ''}`
    : w.endsWith('˙') ? '輕聲寫在最上面，電腦要最後按 7' : isTone(w[w.length-1]) ? `最後按${TONE[w[w.length-1]]}` : '';   /* 一聲不先寫答案：等一下沒按才提醒（lamp） */

  /* ---------- 直式注音：左欄注音、右欄聲調；輕聲在最上面（但最後按） ----------
     cls(i)＝第 i 個鍵的樣式（ok／next／cur／bad）。一聲什麼都不畫（老師 2026-12-28：旁邊的 ␣ 像釘書針），用示範和亮燈教。拼不成音的組合（保底題）排成一橫排 */
  const Z = window.ZHUYIN || {base:[], syl:[]}, BASE = new Set(Z.base);
  const isTail = c => isTone(c) || c === SP, bodyOf = w => [...w].filter(c => !isTail(c)).join('');
  const seal = w => w.length > 1 && !isTail(w[w.length-1]) ? w + SP : w;   /* 兩個鍵以上、沒有聲調＝一聲，補上空白鍵 */
  const isSyl = w => { const b = bodyOf(w), t = w.slice(b.length); return !!b && w.startsWith(b) && t.length === 1 && (BASE.has(b) || (b.length === 1 && isTone(t))); };
  const units = w => w.match(/[^ˊˇˋ˙␣]+[ˊˇˋ˙␣]/g) || [w];
  function html(w, cls){
    cls = cls || (() => ''); const a = [...w], us = units(w), sp = (c, i, x) => `<span class="${x || ''} ${cls(i)}">${c}</span>`;
    if (us.length > 1 && us.join('') === w && us.every(isSyl)){ let at = 0; return `<span class="zy2">${us.map(u => { const o = at; at += u.length; return html(u, i => cls(o + i)); }).join('')}</span>`; }
    if (!isSyl(w)) return `<span class="zy row n${a.length}">${a.map((c, i) => c === SP ? '' : sp(c, i)).join('')}${a.length === 1 && isTone(w) ? `<em>${TONE[w]}</em>` : ''}</span>`;
    const L = a.length - 1, t = a[L], b = a.slice(0, L);
    return `<span class="zy n${b.length}"><span class="c">${t === '˙' ? sp('˙', L, 'nt') : ''}${b.map((c, i) => sp(c, i)).join('')}</span>${t !== SP && t !== '˙' ? sp(t, L, 't') : ''}</span>`;
  }

  /* ---------- 出題：只出真的音；選的注音拼不出來時才用保底題 ----------
     pool：one＝真的有一聲的音（最後加空白鍵）、tone＝有聲調的音、real＝兩種都算；lo～hi＝幾個注音（不算聲調、空白鍵） */
  const cache = {};
  function pool(kind, lo, hi, keys){
    const ks = [...(keys || KEYS())].join(''), id = [kind, lo, hi, ks].join(); if (cache[id]) return cache[id];
    const S = new Set(ks);
    return cache[id] = Z.syl.filter(w => { const t = isTone(w[w.length-1]), n = w.length - (t ? 1 : 0);
      return n >= (t ? lo : Math.max(2, lo)) && n <= hi && (kind === 'real' || (kind === 'tone') === t) && [...w].every(c => S.has(c)); }).map(seal);
  }
  /* 本課＝全部的鍵都選到的課裡面，最後面的那一課；湊不滿任何一課＝沒有 */
  const lessonOf = keys => { const S = new Set(keys); for (let i = LESSONS.length - 1; i >= 0; i--) if ([...LESSONS[i]].every(c => S.has(c))) return i; return -1; };
  const newKeys = () => LESSONS[lessonOf(KEYS())] || '';
  const HARD = /[ㄓㄔㄕㄗㄘㄙㄣㄥㄢㄤㄋㄌ]/;
  let last = [];
  function pick(list, hard){
    const c = list.filter(w => !last.includes(w)), l = c.length ? c : list.length > 1 ? list.filter(w => w !== last[last.length-1]) : list, nk = newKeys();
    const wt = w => [...w].reduce((s, k) => s + wOf(k), 0) / w.length * ([...w].some(k => nk.includes(k)) ? NEW_MUL : 1) * (hard && HARD.test(w) ? HARD_MUL : 1);
    let r = Math.random() * l.reduce((s, w) => s + wt(w), 0), o = l[l.length-1];
    for (const w of l){ r -= wt(w); if (r < 0){ o = w; break; } }
    last.push(o); if (last.length > 4) last.shift(); return o;
  }
  /* 好不好按：有幾個注音在最上排（數字）、最下排 */
  const reach = w => [...bodyOf(w)].filter(c => ROWNO[c] === 0 || ROWNO[c] === 3).length;
  const easy = (l, min) => { const e = l.filter(w => !reach(w)); return e.length >= min ? e : l.slice().sort((a, b) => reach(a) - reach(b)).slice(0, Math.max(min, e.length)); };
  /* 保底：同一直排上下連著打；沒有同一直排的就隨便排（只選聲調、只選兩三個鍵時） */
  function mix(len){
    const ks = KEYS(), cols = COLS.map(c => [...c].filter(k => ks.includes(k))).filter(c => c.length > 1), src = cols.length && Math.random() < .7 ? rnd(cols) : ks;
    let w = ''; const n = Math.max(2, Math.min(len, 4) - 1);
    for (let i = 0; i < n; i++) w += rnd(src.length > 1 ? src.filter(k => k !== w[i-1]) : src);
    return seal(w);
  }
  /* 遊戲用：最多 len 個鍵的題目（聲調、空白鍵都算一個鍵）；len 是 1＝只認鍵。
     小關越後面越難：第 1 小關先出好按的，第 2、3 小關加入最上排、最下排，第 4 小關起全部混在一起。max＝一定不可以超過幾個鍵（影子賽車） */
  function word(len, max){
    if (len <= 1) return pick(KEYS());
    const all = pool('real', 1, 3), fit = (a, b) => all.filter(w => w.length >= a && w.length <= b);
    let l = fit(len, len); if (l.length < 3) l = fit(2, max || Math.max(3, len));
    if (!l.length) return max && max < 3 ? pick(KEYS()) : mix(Math.max(3, len));
    const lv = N ? (N.stage < 2 ? 0 : N.stage < 4 ? 1 : 2) : RC ? NINJA_ORDER.indexOf(RC.id) : 0;
    if (lv === 0) return pick(easy(l, 4));
    if (lv === 1){ const m = l.filter(w => reach(w) < 2); return pick(m.length > 3 ? m : l); }
    return pick(l, true);
  }
  /* ---------- 第二關的小關：依選到的注音拼得出幾種題目決定（老師 2026-12-28：沒有新題目的小關不要出現） ----------
     two＝兩個注音、pair＝兩個音連著打、three＝三個注音、tone＝加上聲調。id 是紀錄的位置（a、b、c），不可改 */
  const SUB_TXT = {two:'兩個注音', pair:'兩個音連著打', three:'三個注音', tone:'加上聲調', mix:'按鍵組合'};
  function subsOf(keys, tiers){
    const n = (k, a, b) => pool(k, a, b, keys).length, two = n('one', 2, 2), kinds = [['a', two >= TWO_MIN ? 'two' : 'mix']];
    if (n('one', 3, 3) >= SUB_MIN) kinds.push(['b', 'three']); else if (two * (two - 1) >= SUB_MIN) kinds.push(['b', 'pair']);
    if (n('tone', 1, 3) >= SUB_MIN) kinds.push(['c', 'tone']);
    return kinds.map(([id, kind], i) => { const no = '2-' + (i + 1), sub = SUB_TXT[kind];
      return {id, kind, no, sub, name:`第二關 ${no}・${sub}`, tiers:tiers ? tiers([2, 4]).map(t => Object.assign(t, {pat:(kind === 'pair' ? 'p' : '') + t.pat})) : null}; });
  }
  /* 普通＝好按的（中間兩排）、玄人＝加上最上排和最下排、達人＝全部，容易弄混的多一點 */
  function drill(si, pat){
    const kind = (L2_SUBS[si] || L2_SUBS[0]).kind; if (kind === 'mix') return mix(3);
    if (kind === 'pair') return pair(pat);
    const l = kind === 'two' ? pool('one', 2, 2) : kind === 'three' ? pool('one', 3, 3) : pool('tone', 1, 3);
    if (pat === 'near') return pick(easy(l, 2));
    if (pat === 'cross'){ const m = l.filter(reach); return pick(m.length > 1 ? m : l); }
    return pick(l, true);
  }
  /* 兩個音連著打：普通＝只換一個注音（ㄐㄧ → ㄐㄩ）、玄人＝兩個都換（ㄐㄧ → ㄒㄩ）、達人＝全部（有選聲調就加進來） */
  function pair(pat){
    const l = pool(pat === 'pjump' ? 'real' : 'one', 2, 2), a = pick(l), A = bodyOf(a);
    const b = l.filter(w => { const B = bodyOf(w), d = (A[0] !== B[0]) + (A[1] !== B[1]); return pat === 'pnear' ? d === 1 : pat === 'pcross' ? d === 2 : d > 0; });
    return a + pick(b.length ? b : l.filter(w => w !== a));
  }
  const PAT = {near:'好按的音（中間兩排）', cross:'有最上排、最下排的音', jump:'全部混在一起', pnear:'只換一個注音', pcross:'兩個音都不一樣', pjump:'全部混在一起'};
  function raceChunks(C){   /* 全部加起來剛好 C.len 個鍵（影子車要比同樣的長度） */
    const out = []; let tot = 0;
    while (tot < C.len){ const left = C.len - tot, w = word(Math.min(ri(C.chunk[0], C.chunk[1]), left), left); out.push(w); tot += w.length; }
    return out;
  }
  /* 第一關出題（老師 2026-12-28：比照英文，要有指法順序）：第 1 次照手指順序、第 2 次左右手輪流、第 3 次起不熟的多出現 */
  function l1Queue(n, plays){
    const ks = KEYS(), nk = newKeys() || ks.filter(k => !isTone(k)).join('') || ks.join(''), by = (a, b) => FLOW.indexOf(a) - FLOW.indexOf(b), q = [];
    if (plays === 0){
      const base = 'ㄑㄨ'.split('').filter(k => ks.includes(k)), tones = ks.filter(k => isTone(k) && !nk.includes(k)).sort(by);
      let seq = [...nk].sort(by); if (seq.length + tones.length <= n) seq = seq.concat(tones);
      if (base.length === 2 && seq.length + 2 <= n) q.push(...base);
      q.push(...seq.slice(0, n - q.length)); if (base.length === 2 && q.length + 2 <= n) q.push(...base);
    } else if (plays === 1){
      const ord = [2, 1, 3, 0], fin = k => ['ㄐㄑㄒㄧㄨㄩ','ㄓㄔㄕㄖㄗㄘㄙ','ㄍㄎㄏㄚㄛㄜㄝ','ㄉㄊㄋㄌㄞㄟㄠㄡ','ㄅㄆㄇㄈㄢㄣㄤㄥㄦ'].findIndex(g => g.includes(k)) >>> 0;
      const all = ks.slice().sort((a, b) => nk.includes(b) - nk.includes(a) || fin(a) - fin(b) || ord.indexOf(ROWNO[a]) - ord.indexOf(ROWNO[b]));
      const L = all.filter(k => FINGER[k][0] === '左'), Rr = all.filter(k => FINGER[k][0] === '右'), A = L.length ? L : Rr, B = Rr.length ? Rr : L;
      if (A !== B) for (let i = 0; q.length < n; i++) q.push(A[i % A.length], B[i % B.length]);
      else for (let i = 0; q.length < n; i++) q.push(A[i % A.length]);
      q.length = Math.min(q.length, n);
    }
    while (q.length < n){ const c = ks.filter(k => k !== q[q.length-1]); q.push(pick(c.length ? c : ks)); }
    return q;
  }
  /* 沿用英文版的說明文字，把用詞換成注音版的 */
  const SAY = [[/在下面的打字欄位打出來/g, '在鍵盤上按出來'], [/在下面的打字欄位打出/g, '在鍵盤上按出'], [/在打字欄位依序打出/g, '從上到下，按出'], [/在打字欄位打出/g, '在鍵盤上按出'], [/（不用按 Enter）/g, ''],
    [/按 Backspace 刪掉(，再打一次|再打)?/g, '改按對的鍵'], [/按 Backspace 改正/g, '改按對的鍵'], [/沒有命了/g, '生命用完了'], [/條命/g, '格生命'], [/扣命/g, '扣生命'], [/打錯/g, '按錯'], [/字母/g, '注音']];
  const say = t => SAY.reduce((s, [a, b]) => s.replace(a, b), t);

  /* ---------- 按鍵：不用打字欄位，按錯改按對的就好 ---------- */
  const no = k => kb.els(k).forEach(x => { x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 350); });
  const SP_TIP = '沒有聲調記號就是一聲，最後按空白鍵';
  /* 最後一步最容易忘：一聲要按空白鍵、有聲調要按聲調 */
  function tip(want, k){ if (want === SP) remind(SP_TIP); else if (k === SP && isTone(want)) remind(`這個音有聲調，最後按${TONE[want]}`); }
  /* 等學生按空白鍵時的鷹架（老師 2026-12-28）：第二關和各遊戲的「新手」＝空白鍵亮燈，SP_WAIT 毫秒沒按再出文字；勇者、大師不亮，按錯才提醒（tip） */
  const SP_WAIT = 1800; let spAt = 0, spTold = false;
  function waitSp(){
    if (egg || paused != null) return false;
    const v = tin.value;
    if (screen === 'drill') return !!D && !D.locked && D.lv === 2 && !!v && D.word[v.length] === SP;
    if (screen === 'race') return !!RC && !RC.locked && !RC.over && RC.id === 'novice' && (RC.chunks[RC.ci] || '')[RC.got] === SP;
    if (screen !== 'ninja' || !N || N.locked || N.over || N.rest || !N.C.glow || !v) return false;
    const t = target(v); return !!t && t.word.startsWith(v) && t.word[v.length] === SP;
  }
  function lamp(){
    const on = waitSp(), now = performance.now();
    kb.els(SP).forEach(x => x.classList.toggle('wait', on)); $('#dojo').classList.toggle('waitsp', on && screen === 'drill');
    if (!on){ spAt = 0; spTold = false; return; }
    if (!spAt) spAt = now; else if (!spTold && now - spAt >= SP_WAIT){ spTold = true; remind(SP_TIP); }
  }
  if (document.documentElement.dataset.kind === 'zy') setInterval(lamp, 150);

  /* ---------- 第一次要按空白鍵之前：明確行動指令＋3 步打勾互動示範（老師 2026-12-28） ----------
     回傳 true＝不用示範，直接開始；false＝示範完（或跳過）會自己呼叫 go */
  let demoed = false, sd = null;
  function firstSp(go){
    const w = demoWord();
    if (demoed || !w.endsWith(SP) || Object.values(P.l2s).some(x => x.plays)) return true;
    demoed = true;
    const end = () => { if (!sd) return; clearTimeout(sd.t); clearTimeout(sd.nudge); sd = null; shut(); setTimeout(go, 0); };
    modal(`<h2>請伸出手，在鍵盤上跟著按一次！</h2>
      <p class="sd-sub">沒有聲調記號就是<b>一聲</b>，最後要按<b>空白鍵</b></p>
      <div class="sd-steps" id="sdSteps"></div>
      <div class="sd-row"><div class="target" id="sdWord"></div><div class="sd-msg"><p id="sdSay"></p><small class="sd-nudge" id="sdNudge"></small></div></div>
      <div class="kb-case"><div class="kb" id="sdKb"></div></div>
      <div class="sd-foot"><button class="btn sd-skip" type="button" id="sdSkip">先跳過（Esc）</button></div>`, '示範：一聲按空白鍵', () => {}, end);
    buildKb($('#sdKb')); $('#sdKb').querySelectorAll('.k').forEach(x => x.classList.toggle('in', w.includes(x.dataset.k)));
    /* 小孩拿滑鼠點虛擬鍵盤時友善提醒要按真實鍵盤 */
    $('#sdKb').addEventListener('click', () => { const el = $('#sdNudge'); if (el){ el.textContent = '不用滑鼠點，直接伸手按桌上的鍵盤喔！'; el.classList.add('on'); Sound.bad(); } });
    $('#sdSkip').onclick = end; sd = {w, pos:0, end, t:0, nudge:0}; sdDraw(); return false;
  }
  function sdDraw(){
    const {w, pos} = sd, a = [...w], k = a[pos], lbl = c => c === SP ? '空白鍵' : c;
    const nums = ['①','②','③','④'];
    $('#sdSteps').innerHTML = a.map((c, i) => `<span class="sd-st ${i < pos ? 'done' : i === pos ? 'now' : ''}">${i < pos ? '✓' : nums[i] || (i+1)} 按 ${lbl(c)}</span>`).join('<b class="sd-arr">→</b>');
    $('#sdWord').innerHTML = html(w, i => i < pos ? 'ok' : i === pos ? 'next' : '');
    $('#sdSay').innerHTML = !k ? '🎉 太棒了！你學會一聲怎麼按了！'
      : k === SP ? '👉 最後一步！按鍵盤上的 <b>空白鍵</b>！'
      : `👉 ${pos ? '很好！現在請按鍵盤上的' : '現在請按鍵盤上的'} <b>${k}</b>`;
    const nu = $('#sdNudge'); if (nu){ nu.textContent = ''; nu.classList.remove('on'); }
    clearTimeout(sd.nudge);
    if (k) sd.nudge = setTimeout(() => { if (!sd || sd.pos !== pos) return; const el = $('#sdNudge'); if (el){ el.textContent = `伸出手，真的按一下桌上的「${lbl(k)}」喔！`; el.classList.add('on'); } }, 3000);
    $('#sdKb').querySelectorAll('.k').forEach(x => x.classList.toggle('glow', x.dataset.k === k));
  }
  function sdKey(k){
    const x = $(`#sdKb [data-k="${k}"]`), ok = sd.w[sd.pos] === k; if (sd.pos >= sd.w.length) return;
    if (x){ x.classList.add(ok ? 'down' : 'no'); setTimeout(() => x.classList.remove('down', 'no'), 350); }
    if (!ok){ Sound.bad(); const nu = $('#sdNudge'); if (nu){ const want = sd.w[sd.pos]; nu.textContent = `不對喔，請找發亮的「${want === SP ? '空白鍵' : want}」按下去！`; nu.classList.add('on'); } return; }
    Sound.key(); sd.pos++; sdDraw(); if (sd.pos >= sd.w.length){ Sound.good(); sd.t = setTimeout(sd.end, 1100); }
  }
  function feed(k){
    if (N && N.C.speedrun) N.lastKeyAt = performance.now();   /* 還在按鍵（打錯也算）就不算放著不動 */
    if (sd) return sdKey(k);
    if (egg) return eggKey(k);
    const before = tin.value, v = before + k;
    if (k === SP && !before) return;   /* 還沒開始打這一題：多按的空白鍵不算錯 */
    if (screen === 'drill'){
      if (!D || D.locked) return;
      const ok = D.word.startsWith(v); tin.value = v; drillInput(v);
      if (!ok){ no(k); if (D && !D.locked){ tin.value = before; D.badLen = 0; } tip(D && D.word[before.length], k); }
    } else if (screen === 'race'){
      if (!RC || RC.locked) return;
      const ok = RC.chunks[RC.ci].startsWith(v); tin.value = v; raceInput(v);
      if (!ok){ no(k); if (RC && !RC.locked){ tin.value = before; RC.badLen = 0; tip(RC.chunks[RC.ci][before.length], k); } }
    } else if (screen === 'ninja'){
      const n = N; if (!n || n.locked || n.rest) return;
      const ok = n.es.some(e => e.word.startsWith(v));
      /* 換目標：這個鍵剛好是另一個敵人的第一個注音。只換目標，不算連對、不算進亂敲偵測的「打對」 */
      if (!ok && before && n.es.some(e => e.word.startsWith(k) && !e.word.startsWith(before))){ n.lastLen = 0; n.sw = true; tin.value = k; ninjaInput(k); n.sw = false; panel(); if (n.es.some(e => e.word === before + SP)) tip(SP, k); return; }
      if (ok) goodKey(n);
      tin.value = v; ninjaInput(v);
      if (!ok){ no(k); if (N === n && !n.over && tin.value){ tin.value = before; n.lastLen = before.length; n.badLen = 0; drawWords(); } panel(); const t = N === n && n.es.find(e => e.word.startsWith(before)); if (before && t) tip(t.word[before.length], k); }
    }
  }
  function clearTyped(){   /* Backspace、Esc：從這一題的第一個注音重打 */
    if (egg || !tin.value) return; tin.value = '';
    if (screen === 'drill' && D && !D.locked) drillInput(''); else if (screen === 'race' && RC && !RC.locked) raceInput('');
    else if (screen === 'ninja' && N && !N.locked){ N.lastLen = 0; ninjaInput(''); }
  }
  function onKey(e){
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const k = CODE[e.code] || (!e.code && FINGER[e.key] ? e.key : null);
    if (k || ['Tab', 'Backspace', 'ArrowUp', 'ArrowDown', 'Quote'].includes(e.code)) e.preventDefault();   /* 不要動到網頁 */
    if (k) kb.els(k).forEach(x => x.classList.add('down'));
    const a = document.activeElement; if (a && a !== document.body && !a.closest('.go-cover')) a.blur();   /* 空白鍵、Enter 不要按到畫面上的按鈕 */
    if (e.repeat) return; Sound.init();
    if (paused != null) return;
    if (k) return feed(k);
    if (e.code === 'Backspace' || e.code === 'Escape') return clearTyped();
    if (/^Numpad\d/.test(e.code)) remind('請按鍵盤上面那一排的數字鍵');
  }

  /* ---------- 夥伴（方案 B，老師 2026-12-28 定案：純造型＋關卡自動換裝＋木銅銀金裝備升階，不帶數值能力與 ↑ 絕招） ----------
     固定班底 6 位對應課本 0-1～0-6（依網址課本自動加入，不跨週也不用重解）；
     彩蛋 2 位（咕嚕、角角）每堂課最多遇見 1 位，避免第一週一次解鎖太多。
     注音忍者另外用「影丸小隊」（見下面 NINJAS），兩邊的夥伴不會混在一起。 */
  const INK = '#1B2836', PSTR = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const eyes = (x1, y1, x2, y2, r) => { const e = (x, y) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${x + r * .35}" cy="${y + 1}" r="${(r * .45).toFixed(1)}" fill="${INK}"/>`; return e(x1, y1) + e(x2, y2); };
  function spikes(fill, n, r1, r2, cy){
    let s = '';
    for (let i = 0; i < n; i++){ const a = Math.PI * (1.05 + i / (n - 1) * .9) - Math.PI / 2, w = .17, p = (r, t) => `${(50 + r * Math.cos(t)).toFixed(1)} ${(cy + r * Math.sin(t)).toFixed(1)}`;
      s += `<path d="M${p(r1, a - w)} L${p(r2, a)} L${p(r1, a + w)} Z" fill="${fill}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`; }
    return s;
  }
  const MATES = [
    {id:'ya', ls:0, name:'芽芽', tag:'課本 0-1', bio:'頭頂小嫩芽，陪你開始學注音！', head:{cx:50, t:30, w:60}, eyes:[39,54,61,54], g:`
      <path d="M50 34 Q48 20 50 12" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M50 34 Q48 20 50 12" stroke="#4CAF50" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M50 14 Q30 0 18 14 Q34 28 50 14Z M50 14 Q70 -2 84 12 Q66 28 50 14Z" fill="#7BC96F" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M18 66 Q18 32 50 32 Q82 32 82 66 Q82 94 50 94 Q18 94 18 66Z" fill="#F3D9A4" stroke="${INK}" stroke-width="4"/>
      <path d="M19 70 Q34 80 50 71 Q66 80 81 70 Q80 94 50 94 Q20 94 19 70Z" fill="#B9794A" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      ${eyes(39,54,61,54,6.5)}<path d="M45 64 Q50 68 55 64" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`},
    {id:'pao', ls:1, name:'泡泡', tag:'課本 0-2', bio:'愛吹透明泡泡的小魚夥伴！', head:{cx:49, t:30, w:52}, eyes:[36,57,56,57], g:`
      <circle cx="50" cy="54" r="42" fill="#CFF1FF" opacity=".55" stroke="${INK}" stroke-width="3"/><path d="M22 42 Q28 24 46 20" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M78 60 L94 48 L92 72 Z" fill="#FF9F7A" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <ellipse cx="50" cy="60" rx="30" ry="24" fill="#FFB38F" stroke="${INK}" stroke-width="4"/><path d="M44 37 Q52 26 62 38" fill="#FF9F7A" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      ${eyes(36,57,56,57,6.5)}<ellipse cx="45" cy="70" rx="4" ry="3" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`},
    {id:'liang', ls:2, name:'亮亮', tag:'課本 0-3', bio:'提著暖黃小燈籠的螢火蟲！', head:{cx:50, t:19, w:46}, eyes:[42,41,59,41], g:`
      <circle cx="50" cy="76" r="24" fill="#FFF3A3" opacity=".8"/>
      <path d="M34 48 Q2 26 10 58 Q18 72 36 60Z M66 48 Q98 26 90 58 Q82 72 64 60Z" fill="#E6F6FF" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M40 22 Q34 8 24 10 M60 22 Q66 8 76 10" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="23" cy="10" r="4" fill="#FFE066" stroke="${INK}" stroke-width="2.5"/><circle cx="77" cy="10" r="4" fill="#FFE066" stroke="${INK}" stroke-width="2.5"/>
      <path d="M32 62 Q32 96 50 96 Q68 96 68 62Z" fill="#FFD84D" stroke="${INK}" stroke-width="4"/><path d="M34 76 H66 M38 87 H62" stroke="${INK}" stroke-width="3"/>
      <circle cx="50" cy="42" r="23" fill="#3E5C8A" stroke="${INK}" stroke-width="4"/>${eyes(42,41,59,41,6.5)}<path d="M45 53 Q50 57 56 53" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`},
    {id:'ke', ls:3, name:'殼殼', tag:'課本 0-4', bio:'背著紫色大殼、穩紮穩打的小烏龜！', head:{cx:76, t:39, w:34}, eyes:[66,54,82,54], g:`
      <ellipse cx="30" cy="88" rx="9" ry="7" fill="#9BD27F" stroke="${INK}" stroke-width="3.5"/><ellipse cx="66" cy="88" rx="9" ry="7" fill="#9BD27F" stroke="${INK}" stroke-width="3.5"/>
      <circle cx="78" cy="58" r="17" fill="#B4E197" stroke="${INK}" stroke-width="4"/>
      <path d="M10 82 Q10 34 44 34 Q76 34 76 82 Z" fill="#7A6BD6" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M43 45 L56 54 L52 69 L34 69 L30 54Z" fill="#A79BEA" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M8 82 H78" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M9 82 H77" stroke="#F7E3A1" stroke-width="3" stroke-linecap="round"/>
      <circle cx="80" cy="54" r="5.5" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cx="82" cy="54" r="2.6" fill="${INK}"/><path d="M78 66 Q84 69 88 64" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`},
    {id:'spike', ls:4, name:'刺刺', tag:'課本 0-5', bio:'熱情滿滿的小太陽刺蝟！', head:{cx:50, t:30, w:58}, eyes:[40,58,60,58], g:`${spikes('#D97706', 12, 28, 42, 60)}
      <circle cx="50" cy="62" r="30" fill="#F59E0B" stroke="${INK}" stroke-width="4"/>
      ${eyes(40,58,60,58,7)}<path d="M40 74 Q50 80 60 74" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M54 76 L56 82 L58 75 Z" fill="#fff" stroke="${INK}" stroke-width="2"/>`},
    {id:'tuan', ls:5, name:'糰糰', tag:'課本 0-6', bio:'軟綿綿的粉紅麻糬小糰子！', head:{cx:50, t:34, w:62}, eyes:[37,64,63,64], g:`
      <path d="M10 78 Q8 36 50 34 Q92 36 90 78 Q88 95 50 95 Q12 95 10 78Z" fill="#FFC7D9" stroke="${INK}" stroke-width="4"/>
      <path d="M24 56 Q30 44 44 42" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M50 36 Q30 34 28 20 Q46 14 54 30 Q62 18 76 24 Q74 38 50 36Z" fill="#7BC96F" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      ${eyes(37,64,63,64,6.5)}<ellipse cx="25" cy="74" rx="6" ry="4" fill="#FF8FB1"/><ellipse cx="75" cy="74" rx="6" ry="4" fill="#FF8FB1"/>
      <path d="M44 75 Q50 80 56 75" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`},
    {id:'goo', egg:true, minL:0, call:['ㄍㄨ','ㄌㄨ'], name:'咕嚕', tag:'彩蛋夥伴', bio:'從打字運動會跑來玩的 Q 彈果凍！', head:{cx:50, t:28, w:56}, eyes:[38,62,62,62], g:`
      <path d="M14 94 Q10 48 50 30 Q90 48 86 94 Q68 88 50 94 Q32 88 14 94 Z" fill="#22C3A6" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M28 52 Q36 40 48 37" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>
      <path d="M50 30 Q46 18 54 10 Q58 22 50 30 Z" fill="#22C3A6" stroke="${INK}" stroke-width="3"/>
      ${eyes(38,62,62,62,9)}<path d="M42 78 Q50 85 58 78" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`},
    {id:'horn', egg:true, minL:1, call:['ㄐㄧㄠˇ','ㄐㄧㄠˇ'], name:'角角', tag:'彩蛋夥伴', bio:'從打字運動會跑來玩的小雷角！', head:{cx:50, t:28, w:58}, eyes:[42,52,58,52], g:`
      <ellipse cx="36" cy="90" rx="10" ry="6" fill="#9466EE" stroke="${INK}" stroke-width="3.5"/><ellipse cx="64" cy="90" rx="10" ry="6" fill="#9466EE" stroke="${INK}" stroke-width="3.5"/>
      <path d="M44 30 L50 6 L56 30 Z" fill="#FFE066" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <circle cx="50" cy="58" r="30" fill="#9466EE" stroke="${INK}" stroke-width="4"/>
      <circle cx="50" cy="54" r="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/><circle cx="54" cy="55" r="6.5" fill="${INK}"/><circle cx="56" cy="52" r="2" fill="#fff"/>
      <path d="M38 76 Q50 72 62 76 L58 80 L54 76 L50 80 L46 76 L42 80 Z" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`}];

  /* ---------- 影丸小隊（老師 2026-12-31 定案）：只在「注音忍者」出現，純造型、沒有能力差別 ----------
     影丸～銀月對應課本 0-1～0-6，依網址自動加入；桃櫻是第一次過忍者「新手」的驚喜。
     臉要溫和但酷：平眼皮的半月眼＋微笑，不用往內斜的尖眼和鋸齒嘴。star＝飛鏢（c＝裝備色）、color＝刀光 */
  const halfEye = (x, c) => `<path d="M${x-7} 60 H${x+7} Q${x+7.5} 72 ${x} 72 Q${x-7.5} 72 ${x-7} 60 Z" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="${x+1.2}" cy="65.2" rx="3.6" ry="4.4" fill="${c}"/><circle cx="${x+2.6}" cy="63.6" r="1.4" fill="#fff"/>`;
  const roundEye = (x, c) => `<circle cx="${x}" cy="65" r="7" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cx="${x+1}" cy="65.5" r="4.2" fill="${c}"/><circle cx="${x+2.6}" cy="63.6" r="1.5" fill="#fff"/>`;
  const two = (f, c) => f(41, c) + f(61, c);
  const smile = (d, c) => `<path d="${d}" stroke="${c}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`, SMIRK = 'M44 80 Q53 85 60 78', CALM = 'M46 80 Q51 83 56 80';
  const GRIN = `<path d="M43 78 Q51 81 60 77 Q58 87 51 87 Q45 87 43 78 Z" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
  const NINJAS = [
    {id:'shadow', nin:true, ls:0, name:'影丸', tag:'課本 0-1', bio:'冷靜可靠的隊長！', suit:'#2B3A55', band:'#E5484D', color:'#E5484D', eyes:[41,65,61,65],
      face:two(halfEye, '#1B2836') + smile(SMIRK, '#8FA3BF'),
      star:c => `<path d="M50 8 L60 40 L92 50 L60 60 L50 92 L40 60 L8 50 L40 40 Z" fill="#E5484D" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="50" r="10" fill="${c}" stroke="${INK}" stroke-width="4"/>`},
    {id:'red', nin:true, ls:1, name:'紅丸', tag:'課本 0-2', bio:'熱血滿滿，衝第一個！', suit:'#991B1B', band:'#F97316', color:'#F97316', eyes:[41,65,61,65],
      deco:`<path d="M50 22 Q43 32 46 39 Q50 35 54 39 Q58 32 50 22Z" fill="#F97316" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`,
      face:two(halfEye, '#7C2D12') + GRIN,
      star:c => `<circle cx="50" cy="50" r="34" fill="#F97316" stroke="${INK}" stroke-width="5"/><path d="M50 6 L58 22 L76 14 L72 32 L92 36 L78 50 L92 64 L72 68 L76 86 L58 78 L50 94 L42 78 L24 86 L28 68 L8 64 L22 50 L8 36 L28 32 L24 14 L42 22 Z" fill="#FB923C" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="50" cy="50" r="12" fill="${c}" stroke="${INK}" stroke-width="4"/>`},
    {id:'flash', nin:true, ls:2, name:'黃閃', tag:'課本 0-3', bio:'動作像閃電一樣快！', suit:'#EAB308', band:'#1E3A8A', color:'#EAB308', eyes:[41,65,61,65],
      deco:`<path d="M53 16 L43 33 L51 33 L47 45 L59 29 L51 29 Z" fill="#FDE047" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`,
      face:`<rect x="31" y="56" width="17" height="12" rx="4" fill="#38BDF8" stroke="${INK}" stroke-width="2.5"/><rect x="53" y="56" width="17" height="12" rx="4" fill="#38BDF8" stroke="${INK}" stroke-width="2.5"/><path d="M35 64 L39 59 M57 64 L61 59" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><line x1="48" y1="62" x2="53" y2="62" stroke="${INK}" stroke-width="2.5"/>` + GRIN,
      star:c => `<path d="M56 6 L24 54 L48 54 L42 94 L76 44 L52 44 Z" fill="#FACC15" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="50" r="9" fill="${c}" stroke="${INK}" stroke-width="3.5"/>`},
    {id:'wind', nin:true, ls:3, name:'蒼風', tag:'課本 0-4', bio:'像風一樣自由自在！', suit:'#0369A1', band:'#38BDF8', color:'#0EA5E9', eyes:[41,65,61,65],
      back:`<path d="M30 46 L4 52 L12 60 L6 70 L32 54 Z" fill="#BAE6FD" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
      hat:c => `<path d="M12 38 Q50 8 88 38 Q50 45 12 38 Z" fill="#E2C08D" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><ellipse cx="50" cy="24" rx="10" ry="5" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`,
      face:two(halfEye, '#0C4A6E') + smile(CALM, '#BAE6FD'),
      star:c => `<path d="M50 8 Q74 26 92 50 Q62 56 50 92 Q26 74 8 50 Q38 44 50 8 Z" fill="#38BDF8" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="50" r="10" fill="${c}" stroke="${INK}" stroke-width="4"/>`},
    {id:'leaf', nin:true, ls:4, name:'翠葉', tag:'課本 0-5', bio:'溫柔的森林小忍者！', suit:'#166534', band:'#4ADE80', color:'#22C55E', eyes:[41,65,61,65],
      back:`<path d="M30 56 Q10 72 8 94 L20 88 L28 95 L72 95 L80 88 L92 94 Q90 72 70 56 Z" fill="#86EFAC" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
      deco:`<path d="M50 38 Q32 24 34 15 Q48 16 50 34 Q54 16 68 18 Q68 30 50 38 Z" fill="#4ADE80" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`,
      face:two(roundEye, '#14532D') + smile(SMIRK, '#BBF7D0'),
      star:c => `<path d="M50 10 Q78 24 50 50 Q22 24 50 10 Z M50 90 Q78 76 50 50 Q22 76 50 90 Z M10 50 Q24 22 50 50 Q24 78 10 50 Z M90 50 Q76 22 50 50 Q76 78 90 50 Z" fill="#22C55E" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/><circle cx="50" cy="50" r="9" fill="${c}" stroke="${INK}" stroke-width="3.5"/>`},
    {id:'moon', nin:true, ls:5, name:'銀月', tag:'課本 0-6', bio:'月光下的神秘忍者！', suit:'#DCE3EE', band:'#7E22CE', color:'#A855F7', eyes:[41,65,61,65],
      deco:`<path d="M56 22 A11 11 0 1 0 56 38 A8 8 0 1 1 56 22 Z" fill="#FDE047" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`,
      face:two(halfEye, '#6B21A8') + smile(CALM, '#7E22CE'),
      star:c => `<path d="M74 10 C30 4 8 34 12 58 C16 88 50 100 76 86 C50 82 38 66 38 48 C38 30 52 16 74 10 Z" fill="#A855F7" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><circle cx="25" cy="52" r="8" fill="${c}" stroke="${INK}" stroke-width="3.5"/>`},
    {id:'sakura', nin:true, egg:true, call:['ㄊㄠˊ','ㄧㄥ'], name:'桃櫻', tag:'驚喜夥伴', bio:'笑咪咪的櫻花小忍者！', suit:'#DB2777', band:'#F9A8D4', color:'#EC4899', eyes:[41,65,61,65],
      deco:`<g transform="translate(68 33)"><circle cx="0" cy="-7" r="5" fill="#FBCFE8" stroke="${INK}" stroke-width="2"/><circle cx="7" cy="-2" r="5" fill="#FBCFE8" stroke="${INK}" stroke-width="2"/><circle cx="4" cy="6" r="5" fill="#FBCFE8" stroke="${INK}" stroke-width="2"/><circle cx="-4" cy="6" r="5" fill="#FBCFE8" stroke="${INK}" stroke-width="2"/><circle cx="-7" cy="-2" r="5" fill="#FBCFE8" stroke="${INK}" stroke-width="2"/><circle cx="0" cy="0" r="3.5" fill="#FACC15"/></g>`,
      face:`<path d="M34 65 Q41 58 48 65 M54 65 Q61 58 68 65" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>` + GRIN,
      star:c => `<g fill="#F472B6" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"><path d="M50 10 Q64 26 50 48 Q36 26 50 10Z"/><path d="M88 38 Q74 58 52 50 Q66 32 88 38Z"/><path d="M74 86 Q52 78 50 54 Q72 62 74 86Z"/><path d="M26 86 Q28 62 50 54 Q48 78 26 86Z"/><path d="M12 38 Q34 32 48 50 Q26 58 12 38Z"/></g><circle cx="50" cy="50" r="9" fill="${c}" stroke="${INK}" stroke-width="3.5"/>`}
  ];
  function ninjaPic(o, r){
    const [c] = METAL[r] || METAL.wood;
    const spark = r === 'gold' ? `<path d="M8 18 l3 6 6 3 -6 3 -3 6 -3 -6 -6 -3 6 -3Z M92 10 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z" fill="#FFE066" stroke="${INK}" stroke-width="1.5"/>` : '';
    return `<svg viewBox="-6 -4 112 108" aria-hidden="true"><ellipse cx="50" cy="96" rx="30" ry="4" fill="rgba(0,0,0,.22)"/>${o.back || ''}
      <path d="M30 40 L6 30 L12 44 L2 52 L30 50 Z" fill="${o.band}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M26 94 Q20 60 30 38 Q50 14 70 38 Q80 60 74 94 Z" fill="${o.suit}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <rect x="28" y="40" width="46" height="14" rx="7" fill="${o.band}" stroke="${INK}" stroke-width="3"/>${o.hat ? o.hat(c) : ''}
      <rect x="38" y="42" width="24" height="10" rx="3" fill="${c}" stroke="${INK}" stroke-width="2.5"/>${o.deco || ''}${o.face}${spark}</svg>`;
  }
  /* 飛鏢：n＝這一局（顏色中心跟著裝備） */
  const starPic = n => `<svg viewBox="0 0 100 100" aria-hidden="true">${n.mate.star((METAL[n.rank] || METAL.wood)[0])}</svg>`;
  /* 打倒敵人的刀光（一般打擊不震動畫面） */
  function slash(e){
    const stg = $('#nStage'), sr = stg.getBoundingClientRect(), r = (e.el.querySelector('svg') || e.el).getBoundingClientRect(), d = document.createElement('div');
    d.className = 'zy-slash'; d.style.cssText = `left:${r.left - sr.left + r.width/2}px;top:${r.top - sr.top + r.height/2}px;width:${r.width * 1.5}px;--sl:${N.mate.color}`;
    stg.appendChild(d); setTimeout(() => d.remove(), 220);
  }

  const MAIN_IDS = MATES.filter(m => m.ls != null).map(m => m.id);
  const by = id => MATES.find(m => m.id === id);
  const METAL = {wood:['#C08A52','#8A5A2E','木階'], copper:['#E08A4F','#A4552A','銅階'], silver:['#DCE5EE','#94A3B8','銀階'], gold:['#FFD23F','#D99A00','金階']};

  /* 依當堂課已過關的最高難度決定裝備色階（純造型，不存新鍵名） */
  function gearRank(){
    if (typeof P === 'undefined' || !P) return 'wood';
    const clr = lv => (typeof STAGES !== 'undefined' ? STAGES : ['w','m','n','race']).some(x => (typeof has === 'function' && has(x)) && (x === 'race' ? P.race : (typeof MODES !== 'undefined' && MODES[x] ? recOf(x) : null))?.[lv]?.cleared);
    if (clr('master')) return 'gold';
    if (clr('brave')) return 'silver';
    if (clr('novice')) return 'copper';
    return 'wood';
  }
  const rankLabel = r => (METAL[r] || METAL.wood)[2];

  /* 換裝 SVG：kind＝'m'(流星雨披風＋可旋轉魔法棒)／'w'(草帽＋可揮舞木槌)／'r'(賽車安全帽)／''(原貌) */
  function pic(o, kind, rank){
    const r = rank || gearRank(), [c, d] = METAL[r] || METAL.wood;
    if (o.nin) return ninjaPic(o, r);
    const {cx, t, w} = o.head || {cx:50, t:30, w:54}, h = w / 2;
    const spark = r === 'gold' ? `<path d="M6 20 l3 6 6 3 -6 3 -3 6 -3 -6 -6 -3 6 -3Z M98 4 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2Z" fill="#FFE066" stroke="${INK}" stroke-width="1.5"/>` : '';
    let body = o.g, vb = '0 0 100 100';
    if (kind === 'm'){
      vb = '-14 -14 148 122';
      /* 獨立可旋轉的魔法棒（支點在 (82, 66)，初始指向上右方約 -42 度；消除流星時轉向流星） */
      const wand = `<g class="zy-wand" data-px="82" data-py="66" transform="rotate(0 82 66)">
        <line x1="82" y1="66" x2="112" y2="26" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
        <line x1="82" y1="66" x2="112" y2="26" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M114 11 l4 9 10 1 -7 7 2 10 -9 -5 -9 5 2 -10 -7 -7 10 -1Z" fill="${r === 'wood' ? '#FFE066' : c}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
      </g>`;
      body = `<path d="M${cx - h + 4} ${t + 22} Q-6 74 2 97 Q50 86 98 97 Q106 74 ${cx + h - 4} ${t + 22}Z" fill="#4F6BD8" ${PSTR}/>${o.g}<path d="M${cx} 82 l3.5 7 8 1 -6 5.5 1.5 8 -7 -4.5 -7 4.5 1.5 -8 -6 -5.5 8 -1Z" fill="${c}" ${PSTR}/>${wand}${spark}`;
    } else if (kind === 'w'){
      vb = '-34 -18 148 124';
      /* 角色在洞口右側面向左邊地鼠，木槌在角色左側舉起，往左下方揮敲（pivot 在角色手部 (22, 66)） */
      const hammer = `<g class="zy-hammer" style="transform-origin:22px 66px">
        <rect x="18" y="24" width="7" height="44" rx="3" fill="#B07A45" ${PSTR}/>
        <rect x="6" y="10" width="31" height="19" rx="5" fill="${c}" ${PSTR}/>
        <path d="M13 10 V29 M30 10 V29" stroke="${d}" stroke-width="3"/>
      </g>`;
      body = `${o.g}<path d="M${cx - h * .62} ${t + 8} Q${cx} ${t - 24} ${cx + h * .62} ${t + 8}Z" fill="#F5D98B" ${PSTR}/><path d="M${cx - h * .6} ${t + 4} Q${cx} ${t + 11} ${cx + h * .6} ${t + 4}" stroke="#E5484D" stroke-width="5" fill="none"/><ellipse cx="${cx}" cy="${t + 9}" rx="${h + 6}" ry="6" fill="#F5D98B" ${PSTR}/>${hammer}${spark}`;
    } else if (kind === 'r'){
      vb = '-6 -16 112 120';
      body = `${o.g}<path d="M${cx - h - 2} ${t + 22} Q${cx - h} ${t - 14} ${cx} ${t - 14} Q${cx + h} ${t - 14} ${cx + h + 2} ${t + 22} Q${cx} ${t + 8} ${cx - h - 2} ${t + 22}Z" fill="${c}" ${PSTR}/><path d="M${cx - 6} ${t - 13} Q${cx - 9} ${t + 2} ${cx - 7} ${t + 14} L${cx + 7} ${t + 14} Q${cx + 9} ${t + 2} ${cx + 6} ${t - 13}Z" fill="${d}" ${PSTR}/>${spark}`;
    } else if (r !== 'wood'){
      vb = '-6 -8 112 114';
      body = `${o.g}${spark}`;
    }
    return `<svg viewBox="${vb}" aria-hidden="true"><ellipse cx="50" cy="96" rx="30" ry="4" fill="rgba(0,0,0,.22)"/>${body}</svg>`;
  }
  /* 影子賽車：玩家小車戴上安全帽夥伴 */
  function raceCar(color){
    const o = cur(), r = gearRank(), [c, d] = METAL[r] || METAL.wood;
    const {cx, t, w} = o.head || {cx:50, t:30, w:54}, h = w / 2;
    const rider = `<g transform="translate(36,-6) scale(.38)">${o.g}<path d="M${cx - h - 2} ${t + 22} Q${cx - h} ${t - 14} ${cx} ${t - 14} Q${cx + h} ${t - 14} ${cx + h + 2} ${t + 22} Q${cx} ${t + 8} ${cx - h - 2} ${t + 22}Z" fill="${c}" ${PSTR}/><path d="M${cx - 6} ${t - 13} Q${cx - 9} ${t + 2} ${cx - 7} ${t + 14} L${cx + 7} ${t + 14} Q${cx + 9} ${t + 2} ${cx + 6} ${t - 13}Z" fill="${d}" ${PSTR}/></g>`;
    return `<svg viewBox="0 -10 120 74" aria-hidden="true">${rider}<path d="M12 44 L22 22 Q28 16 40 16 L76 16 Q88 16 96 26 L110 30 Q116 32 116 40 L116 48 L8 48 L8 44 Z" fill="${color}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><rect x="8" y="42" width="108" height="7" rx="3" fill="${INK}"/><circle cx="30" cy="50" r="10" fill="#2B3A55" stroke="${INK}" stroke-width="4"/><circle cx="30" cy="50" r="4" fill="#fff"/><circle cx="90" cy="50" r="10" fill="#2B3A55" stroke="${INK}" stroke-width="4"/><circle cx="90" cy="50" r="4" fill="#fff"/></svg>`;
  }

  /* ---------- 固定班底（依網址課本 0-1～本課）＋ 當堂限量彩蛋（最多 1 位） ---------- */
  let S = null; const SKEY = 'zhuyintype1_mates';
  function lessonIdx(){ return Math.max(0, lessonOf(typeof KEYS === 'function' ? KEYS() : 'ㄧㄨㄩㄐㄑㄒ')); }
  function mainMateOf(keys){ const i = Math.max(0, lessonOf(keys)); return by(MAIN_IDS[i]) || by('ya'); }
  function baseIds(){ const L = lessonIdx(); return MAIN_IDS.slice(0, L + 1); }
  function st(){
    if (S) return S;
    S = Object.assign({got:[], pick:'', eggs:0, nPick:'', nEgg:0}, DEMO ? {got:['goo'], nEgg:1} : store.get(SKEY, {}));   /* nPick＝上次派的忍者、nEgg＝桃櫻加入了沒 */
    const eggIds = MATES.filter(m => m.egg).map(m => m.id);
    S.got = Array.isArray(S.got) ? S.got.filter(id => eggIds.includes(id)) : []; S.eggs = S.got.length;   /* 舊紀錄的影丸已經是忍者隊長，不佔彩蛋名額 */
    return S;
  }
  const keep = () => { if (!DEMO) store.set(SKEY, S); };
  /* 目前擁有的夥伴＝本週固定班底（0-1～本課）＋ 當堂已加入的彩蛋；注音忍者（md＝'n'）換成影丸小隊 */
  function mine(md){
    if (md === 'n') return NINJAS.filter(o => o.egg ? st().nEgg : o.ls <= lessonIdx());
    const base = baseIds(), extra = st().got;
    return MATES.filter(m => (base.includes(m.id) || extra.includes(m.id)));
  }
  function cur(md){
    const list = mine(md), p = md === 'n' ? st().nPick : st().pick;
    if (md === 'n') return list.find(m => m.id === p) || list[0];
    return list.find(m => m.id === p) || by(MAIN_IDS[lessonIdx()]) || list[0] || by('ya');
  }
  /* 舊介面保留空函式（不再透過玩 2-1 或過關解鎖一堆基礎夥伴，避免第一週開光） */
  function check(){}

  /* ---------- 夥伴的視窗：新夥伴加入、選要帶誰 ---------- */
  let wrap = null, wrapKey = null;
  function modal(inner, label, onEnter, onEsc){
    if (!wrap){ wrap = document.createElement('div'); wrap.id = 'mateWrap'; wrap.className = 'modal-wrap'; document.body.appendChild(wrap);
      wrap.addEventListener('click', e => { if (e.target === wrap && wrapKey) wrapKey.esc(); });
      document.addEventListener('keydown', e => { if (wrap.hidden || !wrapKey) return;
        if (e.key === 'Escape'){ e.preventDefault(); wrapKey.esc(); }
        else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('.x'))){ e.preventDefault(); e.stopPropagation(); if (!e.repeat) wrapKey.enter(); }
        else if (/^Arrow/.test(e.key) && wrapKey.move){ e.preventDefault(); wrapKey.move(e.key); } }, true); }
    wrap.innerHTML = `<div class="card mate-card" role="dialog" aria-modal="true" aria-label="${label}"><button class="x" type="button" aria-label="關閉">×</button>${inner}</div>`;
    wrap.hidden = false; wrapKey = {enter:onEnter, esc:onEsc}; wrap.querySelector('.x').onclick = () => wrapKey.esc();
  }
  const shut = () => { if (wrap) wrap.hidden = true; wrapKey = null; };
  function choose(title, btn, kind, info, done){
    let sel = cur(kind).id; const list = mine(kind), r = gearRank();
    const draw = () => { wrap.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === sel)); };
    const go = () => { st()[kind === 'n' ? 'nPick' : 'pick'] = sel; keep(); shut(); done(); };
    modal(`<h2>${title}</h2>
      <p class="gear-note">目前裝備：<b>${rankLabel(r)}</b>（新手過關→銅階・勇者→銀階・大師→金階，${kind === 'n' ? '護額和飛鏢會變色' : '進遊戲自動換裝'}！）</p>
      <div class="mate-grid">${list.map(o => `<button class="mate" type="button" data-m="${o.id}"><span class="mp">${pic(o, kind || '', r)}</span><b>${o.name}</b><small><i>${o.tag}</i>${o.bio}</small></button>`).join('')}</div>
      ${info ? `<p>${info}</p>` : ''}<button class="btn primary" type="button" id="mateGo">${btn}（Enter）</button>`, title, go, shut);
    wrapKey.move = k => { const i = list.findIndex(o => o.id === sel), d = k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : k === 'ArrowUp' ? -4 : 4; if (list[i + d]){ sel = list[i + d].id; draw(); Sound.tick(); } };
    wrap.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { sel = b.dataset.m; draw(); Sound.tick(); });
    wrap.querySelector('#mateGo').onclick = go; draw(); wrap.querySelector('#mateGo').focus();
  }
  /* 開始遊戲前：有 2 位以上夥伴才問要帶誰。回傳 true＝可以直接開始 */
  let okGo = false;
  function ready(id, md){
    if (okGo || mine(md).length < 2){ okGo = false; return true; }
    const C = id === 'crisis' ? crisisConf(md) : nConf(md, id);
    choose(md === 'n' ? '這一局派哪位忍者出動？' : '這一局要帶誰去？', '出發', md, md === 'n' ? `每學會課本新的一課，就會有新忍者加入！${C.lives ? `這一級有 ${C.lives} 格生命。` : ''}` : C.speedrun ? '每一位夥伴都能帶上場，敲滿目標比最快秒數！' : C.secs ? '每一位夥伴都能帶上場，時間內看你能敲幾隻！' : `這一級有 ${C.lives} 格生命；每累計按對 ${HEAL_KEYS} 個鍵，自動補 1 格生命。`, () => { okGo = true; startNinja(id, md); });
    return false;
  }
  function homeBar(){
    const r = gearRank(), list = mine();
    return `<div class="mates" style="grid-column:1/-1"><span>我的夥伴：</span>${list.map(o => `<span class="mt${o.id === cur().id ? ' on' : ''}">${pic(o, '', r)}${o.name}</span>`).join('')}<span class="gear-pill" title="新手過關→銅階、勇者→銀階、大師→金階">裝備：${rankLabel(r)}</span>${list.length > 1 ? '<button class="review-btn" type="button" id="mateBtn">換夥伴</button>' : ''}</div>`;
  }
  const homeBind = () => { const b = document.getElementById('mateBtn'); if (b) b.onclick = () => choose('選一位夥伴', '選好了', '', '', () => renderHome()); };

  /* ---------- 夥伴上場換裝、通用自動補命、魔法棒瞄準與打地鼠移動揮槌 ---------- */
  const say2 = (t, k) => fx($('#nFx'), k || 'ok', t);
  function start(n){
    n.mate = cur(n.md); n.rank = gearRank(); n.healCharge = 0; n.re = 0; n.stScore = 0; n.tms = 0; n.okKeys = 0; n.medal = 0;
    const pl = $('#player');
    pl.innerHTML = pic(n.mate, n.md, gearRank());
    pl.classList.remove('bubble', 'clone', 'mole-run');
    pl.style.left = ''; pl.style.top = ''; pl.style.bottom = '';
    if (n.md === 'w') moleIdle();
    panel();
  }
  function panel(){
    const el = $('#nMate'), n = N;
    if (!n || screen !== 'ninja' || n.C.speedrun || n.C.secs){ if (el) el.hidden = true; return; }
    const dots = (a, m) => `<span class="dots">${Array.from({length:m}, (_, i) => `<i class="${i < a ? 'on' : ''}"></i>`).join('')}</span>`;
    const full = n.healCharge >= HEAL_KEYS;
    const t = full ? '存好 1 格生命（扣生命時自動補）' : `再對 ${HEAL_KEYS - n.healCharge} 個鍵，自動補 1 格生命`;
    el.hidden = false; el.className = 'nmate' + (full ? ' on' : ''); el.innerHTML = `<b>♥ 補命能量</b><span>${t}</span>${dots(n.healCharge, HEAL_KEYS)}`;
  }
  function heal(n){
    if (n.lives >= n.C.lives) return;
    n.healCharge = 0; n.lives++; ninjaHud(); say2('自動補了 1 格生命！');
    [659,784,988].forEach((c, i) => Sound.tone(c, .2, 'triangle', i*.1, .1)); hop();
  }
  const hop = () => { const p = $('#player'); if (p && p.animate) p.animate([{transform:'translateY(0) scale(1)'}, {transform:'translateY(-22%) scale(1.1)'}, {transform:'translateY(0) scale(1)'}], {duration:380}); };
  function goodKey(n){   /* 流星雨／忍者每按對 1 個鍵，累計通用補命能量 */
    if (n.C.speedrun || n.C.secs) return;
    n.healCharge = Math.min(HEAL_KEYS, (n.healCharge || 0) + 1);
    if (n.healCharge >= HEAL_KEYS) heal(n);
    panel();
  }
  function hurt(n){ if (!n.C.speedrun && !n.C.secs && n.healCharge >= HEAL_KEYS) setTimeout(() => { if (N === n && !n.over && n.lives > 0) heal(n); }, 900); panel(); }
  function stage(n){ n.stScore = n.score; panel(); }
  function block(){ return false; }
  function mul(){ return 1; }
  function slow(){ return 1; }
  function tick(){}

  /* 流星雨魔法棒視角追蹤（老師 2026-12-28：偵測削掉流星的瞬間調整魔法棒方向並射出星光） */
  let wandReset = 0;
  function wandAim(e, burst){
    if (!e || !e.el || !N || N.md !== 'm') return;
    const wand = $('#player .zy-wand'), stg = $('#nStage');
    if (!wand || !stg) return;
    const sr = stg.getBoundingClientRect(), wr = wand.getBoundingClientRect(), er = (e.el.querySelector('svg') || e.el).getBoundingClientRect();
    const px = wr.left + wr.width * .25, py = wr.top + wr.height * .75;
    const ex = er.left + er.width / 2, ey = er.top + er.height * .55;
    /* 魔法棒在 SVG 裡原本指向上右方約 -53°（dx=+30, dy=-40），差值即旋轉角度 */
    const baseDeg = Math.atan2(-40, 30) * 180 / Math.PI;
    const targetDeg = Math.atan2(ey - py, ex - px) * 180 / Math.PI;
    const rot = Math.max(-85, Math.min(75, targetDeg - baseDeg));
    wand.setAttribute('transform', `rotate(${rot.toFixed(1)} 82 66)`);
    clearTimeout(wandReset);
    wandReset = setTimeout(() => { const w = $('#player .zy-wand'); if (w) w.setAttribute('transform', 'rotate(0 82 66)'); }, 520);
    if (burst){
      const x1 = px - sr.left, y1 = py - sr.top, x2 = ex - sr.left, y2 = ey - sr.top;
      const dist = Math.hypot(x2 - x1, y2 - y1), ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
      const b = document.createElement('div'); b.className = 'zy-beam';
      b.style.left = x1 + 'px'; b.style.top = y1 + 'px'; b.style.width = dist + 'px'; b.style.transform = `translateY(-50%) rotate(${ang.toFixed(1)}deg)`;
      stg.appendChild(b); setTimeout(() => b.remove(), 260);
    }
  }

  /* 打地鼠：角色拿著木槌移動到地鼠洞口旁揮槌敲擊（老師 2026-12-28） */
  function moleIdle(){
    const pl = $('#player'), stg = $('#nStage'); if (!pl || !stg) return;
    pl.classList.add('mole-run');
    pl.style.left = Math.max(8, stg.clientWidth * .06) + 'px';
    pl.style.bottom = '16%'; pl.style.top = '';
  }
  function moleAim(e){
    if (!e || !e.el) return;
    const pl = $('#player'), stg = $('#nStage'); if (!pl || !stg) return;
    const sr = stg.getBoundingClientRect(), r = (e.el.querySelector('svg') || e.el).getBoundingClientRect();
    const pw = pl.offsetWidth || 100;
    /* 站在地鼠右側（絕不擋住頭上的直式注音字卡），超出右界時稍微往內貼齊 */
    const left = Math.min(sr.width - pw - 6, Math.max(8, r.left - sr.left + r.width * .62));
    const bot = Math.max(8, sr.bottom - r.bottom - 4);
    pl.classList.add('mole-run');
    pl.style.left = left + 'px'; pl.style.bottom = bot + 'px'; pl.style.top = '';
  }
  let swingT = 0;
  function moleHit(e){
    moleAim(e);
    const pl = $('#player'); pl.classList.add('swing'); clearTimeout(swingT); swingT = setTimeout(() => pl.classList.remove('swing'), 300);   /* 揮槌時才站到最前面 */
    const hm = $('#player .zy-hammer'), stg = $('#nStage'); if (!stg) return;
    const sr = stg.getBoundingClientRect(), r = (e.el.querySelector('svg') || e.el).getBoundingClientRect();
    const x = r.left - sr.left + r.width / 2, y = r.top - sr.top + r.height * .32;
    let anim = null;
    if (hm && hm.animate){
      (hm.getAnimations ? hm.getAnimations() : []).forEach(a => a.cancel());
      anim = hm.animate([{transform:'rotate(8deg)', easing:'ease-out'}, {transform:'rotate(26deg)', offset:.28, easing:'cubic-bezier(.6,0,1,1)'},
        {transform:'rotate(-76deg)', offset:.54, easing:'ease-out'}, {transform:'rotate(-64deg)', offset:.7, easing:'ease-in-out'}, {transform:'rotate(8deg)'}], {duration:290});
    }
    const impact = () => {
      e.el.classList.add('poof'); Sound.tone(150, .09, 'square', 0, .14); Sound.tone(70, .14, 'sine', 0, .2);
      const w = document.createElement('div'); w.className = 'whack'; w.textContent = '✦'; w.style.left = x + 'px'; w.style.top = y + 'px';
      stg.appendChild(w); setTimeout(() => w.remove(), 360);
    };
    if (anim && anim.ready) anim.ready.then(() => setTimeout(impact, 150)); else setTimeout(impact, 150);
  }

  /* ---------- 這節課的進步（老師 2026-12-28）：越短越快，不受分數影響 ---------- */
  function clock(n, now, on){ const d = now - (n.clkAt || now); n.clkAt = now; if (on && n.es.some(e => !e.heart)) n.tms += Math.min(250, d); }
  const r2 = x => Math.round(x * 100) / 100, perKey = (sec, keys) => keys > 0 ? r2(sec / keys) : null;
  function progList(hist, o){ return hist.map((h, i) => ({h, i, v:o.val(h), ok:o.ok ? !!o.ok(h) : true})).filter(x => x.v != null); }
  const secTxt = (v, o) => o.total ? `${v.toFixed(1)} 秒` : `每鍵 ${v.toFixed(1)} 秒`;
  function progHtml(hist, o){
    const l = progList(hist, o), oks = l.filter(x => x.ok), best = Math.min(...oks.map(x => x.v)), mx = Math.max(...l.map(x => x.v)), me = l[l.length-1];
    if (!l.length) return '';
    const rows = l.map(x => `<div class="hist-row ${x === me && x.i === hist.length-1 ? 'now' : ''} ${x.ok && x.v === best ? 'best' : ''}"><span>${x === me && x.i === hist.length-1 ? '這次' : x.h.at}</span><span class="bar"><i style="width:${Math.round(x.v / mx * 100)}%"></i></span><span>${x.ok && x.v === best ? '🏅 ' : ''}${x.v.toFixed(1)} 秒</span><span class="hs">${x.ok ? '' : '未過關 '}${o.extra ? o.extra(x.h) : ''}</span></div>`).join('');
    let say = '';
    if (me.i === hist.length-1 && me.ok && oks.length > 1){ const a = oks[0], d = Math.round(a.v * 10) / 10 - Math.round(me.v * 10) / 10, nm = a.i === 0 && hist.length < HISTORY_MAX ? '第 1 次' : '前面的紀錄';
      say = `<p class="gain">${nm} ${secTxt(a.v, o)} → 這次 ${secTxt(me.v, o)}${d > .04 ? `，快了 ${d.toFixed(1)} 秒！` : d < -.04 ? '，再練一次，會更快！' : '，一樣穩！'}</p>`; }
    return `<b>這節課的紀錄（${o.total ? '全部打完' : '平均每個鍵'}幾秒，越短越快）</b>${rows}${say}`;
  }
  function progTrend(hist, o){
    const l = progList(hist, o).filter(x => x.ok), me = l[l.length-1]; if (!me || me.i !== hist.length-1) return null;
    const old = l.slice(0, -1); if (!old.length) return {cls:'first', text:'🚀 第一次挑戰！'};
    if (me.v < Math.min(...old.map(x => x.v))) return {cls:'best', text:'👍 最快的一次！'};
    const p = old[old.length-1].v; return me.v < p ? {cls:'up', text:'⬆ 比上一次快！'} : me.v <= p * 1.05 ? {cls:'flat', text:'💪 穩住了！'} : {cls:'again', text:'🔁 再挑戰一次？'};
  }
  /* 打地鼠定額競速獎牌（敲完＝銅牌過關，銀／金牌看總秒數；tMedals＝[Infinity, silverSec, goldSec]） */
  const MEDAL = ['🥉 銅牌', '🥈 銀牌', '🥇 金牌'];
  const tMedalOf = (C, sec) => !C.tMedals ? 0 : sec <= C.tMedals[2] ? 3 : sec <= C.tMedals[1] ? 2 : 1;
  const tMedalTxt = C => `敲滿 ${C.goal} 隻過關（🥈 ${C.tMedals[1]} 秒內・🥇 ${C.tMedals[2]} 秒內）`;

  /* 生命用完：可以從這一小關再試，過關一樣算 */
  let retry = null;
  function outOf(n){
    retry = n;
    const el = $('#nCover'); let s = RETRY_WAIT, t = 0;
    const stop = () => { retry = null; clearInterval(t); document.removeEventListener('keydown', key, true); el.hidden = true; };
    const end = () => { stop(); ninjaEnd(false); };
    const go = () => { stop();
      n.es.forEach(e => e.el.remove()); n.es = []; n.kills = Math.min(n.kills, stageEvery(n.C) * (n.stage - 1)); n.score = n.stScore; n.lives = n.C.lives; n.re++;
      n.heartDue = n.pickDue = false; n.first = null; n.healCharge = 0; n.frozenUntil = 0; n.combo = 0; $('#enemyLayer').classList.remove('frozen', 'smoked', 'sticky');
      tinReset(); kb.clear(); ninjaHud(); panel();
      countdown(el, `第 ${n.stage} 小關，再試一次`, '生命補滿了，慢慢來', () => { if (N !== n) return; n.locked = false; n.nextAt = 0; n.holdUntil0 = performance.now(); }); };
    const key = e => { if (N !== n){ stop(); return; } if (paused != null) return; if (e.key === 'Enter' || e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); if (!e.repeat) (e.key === 'Enter' ? go : end)(); } };
    n.es.forEach(e => e.el.remove()); n.es = []; tinReset(); kb.clear();
    el.innerHTML = `<h2>生命用完了</h2><p>已經${MODES[n.md].hit} ${n.kills} ${MODES[n.md].cnt}，很棒！<br>可以從第 ${n.stage} 小關再試一次，過關一樣算。</p><div class="r-btns" style="justify-content:center"><button class="btn primary" type="button" id="zyRe">再試一次（Enter）</button><button class="btn" type="button" id="zyEnd">看成績（Esc）</button></div>`;
    el.hidden = false; $('#zyRe').onclick = go; $('#zyEnd').onclick = end; document.addEventListener('keydown', key, true);
    t = setInterval(() => { if (N !== n) return stop(); if (paused == null && --s <= 0) end(); }, 1000);
  }

  /* ---------- 彩蛋：每堂課最多遇見 1 位（避免第一週一次解鎖太多） ----------
     第一次打過任一遊戲「新手」後出現；打出名字就加入隊伍（純造型＋自動換裝）。 */
  let egg = null;
  function guests(md){
    const L = lessonIdx();
    if (md === 'n') return st().nEgg ? [] : NINJAS.filter(m => m.egg);   /* 忍者關遇到的是桃櫻，和一般彩蛋分開算 */
    return MATES.filter(m => m.egg && (m.minL || 0) <= L && !st().got.includes(m.id));
  }
  const maybeEgg = () => {};   /* 每堂課最多 1 位彩蛋，固定在第一次新手過關後送出，換小關不再連出 */
  const demoWord = () => pool('one', 2, 2)[0] || mix(3), demo = (a, b) => `<div class="d-word zyv"><span class="l1">${a}</span><span class="l2">${b}</span></div>`;
  const eggWin = n => !n.egged && (n.md === 'n' || st().eggs < EGG_MAX) && n.id === 'novice' && guests(n.md).length > 0;
  function eggShow(n, done){
    const o = rnd(guests(n.md)), ks = KEYS(), own = o.call.every(w => [...w].every(c => ks.includes(c)));
    const el = document.createElement('div'); el.id = 'nEgg'; $('#nStage').appendChild(el);
    document.querySelectorAll('#kb .down').forEach(x => x.classList.remove('down')); n.egged = true; n.locked = true; tinReset(); kb.clear();
    egg = {n, o, el, done, ws:own ? o.call.map(seal) : [word(3), word(3)], i:0, pos:0, at:performance.now(), left:EGG_WAIT, own};
    el.innerHTML = `<h2>咦？牠怎麼在這裡！</h2><p>${own ? `${o.nin ? '忍者' : '打字運動會的'}「${o.name}」來找你了。打出牠的名字，跟牠做朋友！` : `${o.nin ? '新的忍者' : '打字運動會的朋友'}來找你了。打出下面的注音，跟牠做朋友！`}</p><div class="eg-row"><div class="eg-me">${pic(n.mate, '', gearRank())}</div><div class="eg-ws"></div><div class="eg-new">${pic(o, '', gearRank())}</div></div><small>現在不會扣生命，慢慢打</small>`;
    [523,659,880,1319].forEach((c, i) => Sound.tone(c, .2, 'sine', i*.13, .09)); eggDraw();
    egg.t = setInterval(() => { if (!egg || egg.n !== n || N !== n) return stop(); if (paused == null && !egg.won && --egg.left <= 0) eggDone(false); }, 1000);
  }
  function eggDraw(){
    egg.el.querySelector('.eg-ws').innerHTML = egg.ws.map((w, j) => `<div class="word">${html(w, i => j < egg.i || (j === egg.i && i < egg.pos) ? 'ok' : j === egg.i && i === egg.pos ? 'cur' : '')}</div>`).join('');
    if (egg.i < egg.ws.length) kb.glow(egg.ws[egg.i][egg.pos]); else kb.clear();
  }
  function eggKey(k){
    if (egg.won) return; const w = egg.ws[egg.i]; egg.left = EGG_WAIT;
    if (k === SP && !egg.pos) return;
    if (w[egg.pos] !== k){ no(k); Sound.bad(); if (w[egg.pos] === SP) egg.el.querySelector('small').textContent = SP_TIP; return; }
    Sound.key(); if (++egg.pos >= w.length){ egg.i++; egg.pos = 0; }
    eggDraw(); if (egg.i >= egg.ws.length) eggDone(true);
  }
  function eggDone(won){
    const g = egg, n = g.n; g.won = true; clearInterval(g.t); kb.clear();
    if (won && g.o.nin){ st().nEgg = 1; }
    else if (won){ st().eggs++;   /* 加入了才算用掉這堂課的名額；沒打完，下次過新手還會再來 */ if (!S.got.includes(g.o.id)) S.got.push(g.o.id); }
    if (won){ keep(); Sound.win(); g.el.classList.add('won');
      g.el.querySelector('h2').textContent = `「${g.o.name}」加入了！`; g.el.querySelector('p').textContent = `${g.o.nin ? '下一局可以派牠出動！' : '下一局可以換帶牠出場！'}${g.o.bio}`; g.el.querySelector('small').textContent = ''; }
    else { g.el.querySelector('h2').textContent = '牠先回去了，下次再來找你玩！'; g.el.querySelector('p').textContent = ''; g.el.classList.add('bye'); }
    setTimeout(() => { if (egg !== g) return; const d = performance.now() - g.at; stop(); if (N !== n) return;
      n.es.forEach(e => e.start += d); n.nextAt += d; n.holdUntil0 = performance.now() + 400; if (n.frozenUntil){ n.frozenAt += d; n.frozenUntil += d; }
      if (!n.over) n.locked = false; g.done(); }, won ? 3200 : 1800);
  }
  function stop(){ if (egg){ clearInterval(egg.t); egg.el.remove(); egg = null; } }
  const winThen = (n, win, f) => { if (win && N === n && eggWin(n)) eggShow(n, f); else f(); };

  window.ZYX = {CODE, TONE, ROWS, ALL, SP, LESSONS, lessonOf, mainMateOf, subsOf, units, l1Queue, clock, perKey, progHtml, progTrend,
    MEDAL, tMedalOf, tMedalTxt, HEAL_KEYS, buildKb, how, html, word, mix, drill, PAT, raceChunks, say, onKey,
    start, panel, block, mul, stage, tick, hurt, outOf, ready, check, homeBar, homeBind, maybeEgg, eggShow, slow,
    NINJAS, starPic, slash, wandAim, moleAim, moleHit, moleIdle, pic, raceCar, gearRank, rankLabel, mine, cur,
    skipMate:() => { okGo = demoed = true; }, firstSp, demo, demoWord, winThen, stop,
    pool, isSyl, MATES, mates:() => st(), reset(){ S = null; }, get egg(){ return egg; },
    get trying(){ return !!sd; },
    get calm(){ return !!sd || !!egg || (!!retry && retry === N); },
    eggNext:() => egg && !egg.won ? egg.ws[egg.i][egg.pos] : '',
    face(){ const o = screen === 'ninja' && N && N.mate ? N.mate : cur(); return {svg:pic(o, '', gearRank()), eyes:o.eyes}; }};
})();
