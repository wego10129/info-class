/* 注音打字專用（2026-12-28）：鍵位、出題、直式注音、按鍵、夥伴、彩蛋、再試一次。
   放在四個同步檔的主程式前面載入；只有 <html data-kind="zy"> 會用到，其他三頁載入但不動作。
   主程式的變數（N、D、RC、P、tin、kb…）在呼叫時才讀，所以可以先載入。
   題庫：data/zhuyin-data.js。樣式：games/ninja/zhuyin.css。 */
(function(){
  /* ---------- 可調整的數字（都是推估值，教室試玩後校正） ---------- */
  const YA_KEYS = 8,        /* 芽芽：連對幾個鍵補 1 格生命（打地鼠：多 1 秒） */
        SKILL_KEYS = 12,    /* 運動會的夥伴：按對幾個鍵可以用一次絕招 */
        KE_SLOW = 1.2,      /* 殼殼：敵人的時間變成幾倍 */
        LIANG_WAIT = 2500,  /* 亮亮：幾毫秒沒按對就亮出那個鍵 */
        STICK_MS = 3000, PUSH_MS = 2500, DOUBLE_N = 5,
        EGG_CHANCE = .34, EGG_WAIT = 40, RETRY_WAIT = 60;   /* 彩蛋出現機率、彩蛋等幾秒、「再試一次」等幾秒（放著不動也要能結束） */

  /* ---------- 鍵位：讀實體按鍵（e.code），中文、英文輸入法都一樣 ---------- */
  const ROWS = [
    [0,    [['1','ㄅ','Digit1'],['2','ㄉ','Digit2'],['3','ˇ','Digit3'],['4','ˋ','Digit4'],['5','ㄓ','Digit5'],['6','ˊ','Digit6'],['7','˙','Digit7'],['8','ㄚ','Digit8'],['9','ㄞ','Digit9'],['0','ㄢ','Digit0'],['-','ㄦ','Minus']]],
    [.5,   [['Q','ㄆ'],['W','ㄊ'],['E','ㄍ'],['R','ㄐ'],['T','ㄔ'],['Y','ㄗ'],['U','ㄧ'],['I','ㄛ'],['O','ㄟ'],['P','ㄣ']]],
    [.75,  [['A','ㄇ'],['S','ㄋ'],['D','ㄎ'],['F','ㄑ'],['G','ㄕ'],['H','ㄘ'],['J','ㄨ'],['K','ㄜ'],['L','ㄠ'],[';','ㄤ','Semicolon']]],
    [1.25, [['Z','ㄈ'],['X','ㄌ'],['C','ㄏ'],['V','ㄒ'],['B','ㄖ'],['N','ㄙ'],['M','ㄩ'],[',','ㄝ','Comma'],['.','ㄡ','Period'],['/','ㄥ','Slash']]]];
  const CODE = {}, CAP = {};
  ROWS.forEach(([, ks]) => ks.forEach(([c, z, code]) => { CODE[code || 'Key' + c] = z; CAP[z] = c; }));
  const TONE = {'ˊ':'二聲', 'ˇ':'三聲', 'ˋ':'四聲', '˙':'輕聲'}, isTone = c => !!TONE[c];
  const FINGER = {}; [['左手小指','ㄅㄆㄇㄈ'],['左手無名指','ㄉㄊㄋㄌ'],['左手中指','ˇㄍㄎㄏ'],['左手食指','ˋㄐㄑㄒㄓㄔㄕㄖ'],['右手食指','ˊ˙ㄗㄘㄙㄧㄨㄩ'],['右手中指','ㄚㄛㄜㄝ'],['右手無名指','ㄞㄟㄠㄡ'],['右手小指','ㄢㄣㄤㄥㄦ']]
    .forEach(([f, s]) => [...s].forEach(c => FINGER[c] = f));
  const COLS = ['ㄅㄆㄇㄈ','ㄉㄊㄋㄌ','ㄍㄎㄏ','ㄐㄑㄒ','ㄓㄔㄕㄖ','ㄗㄘㄙ','ㄧㄨㄩ','ㄚㄛㄜㄝ','ㄞㄟㄠㄡ','ㄢㄣㄤㄥ','ˊˇˋ˙'];

  function buildKb(el){
    el.classList.add('zy');
    ROWS.forEach(([off, ks], y) => ks.forEach(([c, z], x) => {
      const d = document.createElement('div'); d.className = 'k' + (c === 'F' || c === 'J' ? ' home' : ''); d.dataset.k = z;
      d.style.left = ((off + x) / 11.25 * 100) + '%'; d.style.top = (y * 25) + '%';
      d.innerHTML = `<div class="cap"><small class="en">${c}</small><span class="lbl">${z}</span>${isTone(z) ? `<em>${TONE[z]}</em>` : ''}</div>`; el.appendChild(d); }));
  }
  const how = w => w.length === 1 ? `${isTone(w) ? TONE[w] + '・' : ''}${FINGER[w]}・鍵盤的 ${CAP[w]}${w === 'ㄑ' || w === 'ㄨ' ? '（鍵上有凸起來的小橫線）' : ''}`
    : w.endsWith('˙') ? '輕聲寫在最上面，電腦要最後按 7' : isTone(w[w.length-1]) ? `最後按${TONE[w[w.length-1]]}` : '';

  /* ---------- 直式注音：左欄注音、右欄聲調；輕聲在最上面（但最後按） ----------
     cls(i)＝第 i 個鍵的樣式（ok／next／cur／bad）。拼不成音的組合（保底題）排成一橫排 */
  const Z = window.ZHUYIN || {base:[], syl:[]}, BASE = new Set(Z.base);
  const bodyOf = w => [...w].filter(c => !isTone(c)).join('');
  const isSyl = w => { const t = [...w].filter(isTone), b = bodyOf(w); return w.length > 1 && t.length <= 1 && (!t.length || w.endsWith(t[0])) && (BASE.has(b) || (b.length === 1 && t.length === 1)); };
  function html(w, cls){
    cls = cls || (() => ''); const a = [...w], sp = (c, i, x) => `<span class="${x || ''} ${cls(i)}">${c}</span>`;
    if (!isSyl(w)) return `<span class="zy row n${a.length}">${a.map((c, i) => sp(c, i)).join('')}${a.length === 1 && isTone(w) ? `<em>${TONE[w]}</em>` : ''}</span>`;
    const L = a.length - 1, t = isTone(a[L]) ? a[L] : '', b = t ? a.slice(0, L) : a;
    return `<span class="zy n${b.length}"><span class="c">${t === '˙' ? sp('˙', L, 'nt') : ''}${b.map((c, i) => sp(c, i)).join('')}</span>${t && t !== '˙' ? sp(t, L, 't') : ''}</span>`;
  }

  /* ---------- 出題：只出真的音；選的注音拼不出來時才用保底題 ---------- */
  let ck = '', cache = {};
  function pool(kind, lo, hi){
    const ks = KEYS().join(''); if (ck !== ks){ ck = ks; cache = {}; }
    const id = kind + lo + hi; if (cache[id]) return cache[id];
    const S = new Set(ks), tones = [...ks].some(isTone), fit = w => w.length >= lo && w.length <= hi && [...w].every(c => S.has(c));
    const src = kind === 'no' || (kind === 'real' && !tones) ? Z.base          /* 不標聲調的音（不等於一聲，只當拼讀練習） */
      : Z.syl.filter(w => kind === 'real' || (kind === 'tone') === isTone(w[w.length-1]));   /* first＝真的有一聲的音 */
    return cache[id] = src.filter(fit);
  }
  let last = [];
  function pick(list, mul){
    const c = list.filter(w => !last.includes(w)), l = c.length ? c : list;
    const wt = w => [...w].reduce((s, k) => s + wOf(k), 0) / w.length * (mul ? mul(w) : 1);
    let r = Math.random() * l.reduce((s, w) => s + wt(w), 0), o = l[l.length-1];
    for (const w of l){ r -= wt(w); if (r < 0){ o = w; break; } }
    last.push(o); if (last.length > 4) last.shift(); return o;
  }
  /* 保底：同一直排上下連著打；沒有同一直排的就隨便排（只選聲調、只選兩三個鍵時） */
  function mix(len){
    const ks = KEYS(), cols = COLS.map(c => [...c].filter(k => ks.includes(k))).filter(c => c.length > 1), src = cols.length && Math.random() < .7 ? rnd(cols) : ks;
    let w = ''; len = Math.min(len, 3);
    for (let i = 0; i < len; i++) w += rnd(src.length > 1 ? src.filter(k => k !== w[i-1]) : src);
    return w;
  }
  /* 遊戲用：最多 len 個鍵的題目（一定不會超過 len）。新手只出常用的音 */
  function word(len){
    if (len <= 1) return pickWeighted(KEYS(), last[last.length-1]);
    let l = pool('real', len, len); if (l.length < 3) l = pool('real', 2, len);
    if (!l.length) return mix(len);
    const nov = (N && N.id === 'novice') || (RC && RC.id === 'novice');
    return pick(nov ? l.slice(0, Math.max(8, Math.ceil(l.length * .4))) : l);
  }
  /* 第二關：a＝2 個鍵、b＝3 個鍵、c＝加上聲調；普通＝常用的音、玄人＝有ㄧㄨㄩ的音、達人＝全部，容易弄混的多一點 */
  function drill(si, pat){
    let l = si === 0 ? pool('no', 2, 2) : si === 1 ? pool('no', 3, 3).concat(pool('tone', 3, 3)) : pool('tone', 2, 4);
    if (si === 2 && !l.length) l = pool('first', 2, 3);
    if (l.length < 2) l = pool('no', 2, 3);
    if (l.length < 2) return mix(2);
    const top = r => l.slice(0, Math.max(6, Math.ceil(l.length * r)));
    if (pat === 'near') return pick(top(.35));
    if (pat === 'cross'){ const m = top(.7).filter(w => /[ㄧㄨㄩ]/.test(w)); return pick(m.length > 2 ? m : top(.7)); }
    return pick(l, w => /[ㄣㄥㄢㄤㄓㄔㄕㄗㄘㄙㄖㄌㄈㄏ]/.test(w) ? 2 : 1);
  }
  const PAT = {near:'常用的音', cross:'有「ㄧ、ㄨ、ㄩ」的音', jump:'全部混在一起'};
  function raceChunks(C){   /* 全部加起來剛好 C.len 個鍵（影子車要比同樣的長度） */
    const out = []; let tot = 0;
    while (tot < C.len){ const left = C.len - tot; let w = word(Math.min(ri(C.chunk[0], C.chunk[1]), left));
      if (left - w.length === 1 && w.length > 2) w = word(w.length - 1);
      out.push(w); tot += w.length; }
    return out;
  }
  /* 沿用英文版的說明文字，把用詞換成注音版的 */
  const SAY = [[/在下面的打字欄位打出來/g, '在鍵盤上按出來'], [/在下面的打字欄位打出/g, '在鍵盤上按出'], [/在打字欄位依序打出/g, '從上到下，按出'], [/在打字欄位打出/g, '在鍵盤上按出'], [/（不用按 Enter）/g, ''],
    [/按 Backspace 刪掉(，再打一次|再打)?/g, '改按對的鍵'], [/按 Backspace 改正/g, '改按對的鍵'], [/沒有命了/g, '生命用完了'], [/條命/g, '格生命'], [/扣命/g, '扣生命'], [/打錯/g, '按錯'], [/字母/g, '注音']];
  const say = t => SAY.reduce((s, [a, b]) => s.replace(a, b), t);

  /* ---------- 按鍵：不用打字欄位，按錯改按對的就好 ---------- */
  const no = k => kb.els(k).forEach(x => { x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 350); });
  function feed(k){
    if (egg) return eggKey(k);
    const before = tin.value, v = before + k;
    if (screen === 'drill'){
      if (!D || D.locked) return;
      const ok = D.word.startsWith(v); tin.value = v; drillInput(v);
      if (!ok){ no(k); if (D && !D.locked){ tin.value = before; D.badLen = 0; } }
    } else if (screen === 'race'){
      if (!RC || RC.locked) return;
      const ok = RC.chunks[RC.ci].startsWith(v); tin.value = v; raceInput(v);
      if (!ok){ no(k); if (RC && !RC.locked){ tin.value = before; RC.badLen = 0; } }
    } else if (screen === 'ninja'){
      const n = N; if (!n || n.locked || n.rest) return;
      const ok = n.es.some(e => e.word.startsWith(v));
      /* 換目標：這個鍵剛好是另一個敵人的第一個注音。只換目標，不算連對、不算進亂敲偵測的「打對」 */
      if (!ok && before && n.es.some(e => e.word.startsWith(k) && !e.word.startsWith(before))){ n.lastLen = 0; n.sw = true; n.run = 0; tin.value = k; ninjaInput(k); n.sw = false; hintOff(n); panel(); return; }
      if (ok) goodKey(n); else n.run = 0;
      tin.value = v; ninjaInput(v);
      if (!ok){ no(k); if (N === n && !n.over && tin.value){ tin.value = before; n.lastLen = before.length; n.badLen = 0; drawWords(); } panel(); }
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
    if (k || ['Space', 'Tab', 'Backspace', 'ArrowUp', 'ArrowDown', 'Quote'].includes(e.code)) e.preventDefault();   /* 不要動到網頁 */
    if (k) kb.els(k).forEach(x => x.classList.add('down'));
    const a = document.activeElement; if (a && a !== document.body && !a.closest('.go-cover')) a.blur();   /* 空白鍵、Enter 不要按到畫面上的按鈕 */
    if (e.repeat) return; Sound.init();
    if (paused != null) return;
    if (k) return feed(k);
    if (e.code === 'Backspace' || e.code === 'Escape') return clearTyped();
    if (e.code === 'ArrowUp') return skill();
    if (/^Numpad\d/.test(e.code)) remind('請按鍵盤上面那一排的數字鍵');
  }

  /* ---------- 夥伴（畫法同打字運動會：viewBox 100、黑線 4；咕嚕等 4 位的圖複製自 games/race/race.html，改角色要兩邊一起改） ----------
     s:true＝運動會來的夥伴，有絕招（按對 SKILL_KEYS 個鍵，按 ↑ 用）；eyes＝亂敲警告畫面加生氣表情的位置 */
  const INK = '#1B2836';
  const eyes = (x1, y1, x2, y2, r) => { const e = (x, y) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${x + r * .35}" cy="${y + 1}" r="${(r * .45).toFixed(1)}" fill="${INK}"/>`; return e(x1, y1) + e(x2, y2); };
  function spikes(fill, n, r1, r2, cy){
    let s = '';
    for (let i = 0; i < n; i++){ const a = Math.PI * (1.05 + i / (n - 1) * .9) - Math.PI / 2, w = .17, p = (r, t) => `${(50 + r * Math.cos(t)).toFixed(1)} ${(cy + r * Math.sin(t)).toFixed(1)}`;
      s += `<path d="M${p(r1, a - w)} L${p(r2, a)} L${p(r1, a + w)} Z" fill="${fill}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`; }
    return s;
  }
  const MATES = [
    {id:'ya', name:'芽芽', ab:'長回來', d:`連對 ${YA_KEYS} 個鍵，補 1 格生命`, dw:`連對 ${YA_KEYS} 個鍵，多 1 秒`, eyes:[39,54,61,54], g:`
      <path d="M50 34 Q48 20 50 12" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M50 34 Q48 20 50 12" stroke="#4CAF50" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M50 14 Q30 0 18 14 Q34 28 50 14Z M50 14 Q70 -2 84 12 Q66 28 50 14Z" fill="#7BC96F" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M18 66 Q18 32 50 32 Q82 32 82 66 Q82 94 50 94 Q18 94 18 66Z" fill="#F3D9A4" stroke="${INK}" stroke-width="4"/>
      <path d="M19 70 Q34 80 50 71 Q66 80 81 70 Q80 94 50 94 Q20 94 19 70Z" fill="#B9794A" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      ${eyes(39,54,61,54,6.5)}<path d="M45 64 Q50 68 55 64" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`},
    {id:'pao', name:'泡泡', ab:'泡泡盾', d:'每一小關，幫你擋 1 次', dw:'每一小關，多 2 秒', eyes:[36,57,56,57], g:`
      <circle cx="50" cy="54" r="42" fill="#CFF1FF" opacity=".55" stroke="${INK}" stroke-width="3"/><path d="M22 42 Q28 24 46 20" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M78 60 L94 48 L92 72 Z" fill="#FF9F7A" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <ellipse cx="50" cy="60" rx="30" ry="24" fill="#FFB38F" stroke="${INK}" stroke-width="4"/><path d="M44 37 Q52 26 62 38" fill="#FF9F7A" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      ${eyes(36,57,56,57,6.5)}<ellipse cx="45" cy="70" rx="4" ry="3" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`},
    {id:'ke', name:'殼殼', ab:'慢慢來', d:'大家都變慢一點', dw:'地鼠晚一點縮回去', eyes:[66,54,82,54], g:`
      <ellipse cx="30" cy="88" rx="9" ry="7" fill="#9BD27F" stroke="${INK}" stroke-width="3.5"/><ellipse cx="66" cy="88" rx="9" ry="7" fill="#9BD27F" stroke="${INK}" stroke-width="3.5"/>
      <circle cx="78" cy="58" r="17" fill="#B4E197" stroke="${INK}" stroke-width="4"/>
      <path d="M10 82 Q10 34 44 34 Q76 34 76 82 Z" fill="#7A6BD6" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M43 45 L56 54 L52 69 L34 69 L30 54Z" fill="#A79BEA" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M8 82 H78" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M9 82 H77" stroke="#F7E3A1" stroke-width="3" stroke-linecap="round"/>
      <circle cx="80" cy="54" r="5.5" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cx="82" cy="54" r="2.6" fill="${INK}"/><path d="M78 66 Q84 69 88 64" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`},
    {id:'liang', name:'亮亮', ab:'小燈籠', d:'想不起來時，亮出那個鍵', eyes:[42,41,59,41], g:`
      <circle cx="50" cy="76" r="24" fill="#FFF3A3" opacity=".8"/>
      <path d="M34 48 Q2 26 10 58 Q18 72 36 60Z M66 48 Q98 26 90 58 Q82 72 64 60Z" fill="#E6F6FF" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M40 22 Q34 8 24 10 M60 22 Q66 8 76 10" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="23" cy="10" r="4" fill="#FFE066" stroke="${INK}" stroke-width="2.5"/><circle cx="77" cy="10" r="4" fill="#FFE066" stroke="${INK}" stroke-width="2.5"/>
      <path d="M32 62 Q32 96 50 96 Q68 96 68 62Z" fill="#FFD84D" stroke="${INK}" stroke-width="4"/><path d="M34 76 H66 M38 87 H62" stroke="${INK}" stroke-width="3"/>
      <circle cx="50" cy="42" r="23" fill="#3E5C8A" stroke="${INK}" stroke-width="4"/>${eyes(42,41,59,41,6.5)}<path d="M45 53 Q50 57 56 53" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`},
    {id:'goo', s:true, call:['ㄍㄨ','ㄌㄨ'], name:'咕嚕', ab:'果凍黏黏', d:'黏住全部，停 3 秒', eyes:[38,62,62,62], g:`
      <path d="M14 94 Q10 48 50 30 Q90 48 86 94 Q68 88 50 94 Q32 88 14 94 Z" fill="#22C3A6" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M28 52 Q36 40 48 37" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>
      <path d="M50 30 Q46 18 54 10 Q58 22 50 30 Z" fill="#22C3A6" stroke="${INK}" stroke-width="3"/>
      ${eyes(38,62,62,62,9)}<path d="M42 78 Q50 85 58 78" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`},
    {id:'horn', s:true, call:['ㄐㄧㄠˇ','ㄐㄧㄠˇ'], name:'角角', ab:'閃電推推', d:'把全部推遠一點', dw:'地鼠再多待一下', eyes:[42,52,58,52], g:`
      <ellipse cx="36" cy="90" rx="10" ry="6" fill="#9466EE" stroke="${INK}" stroke-width="3.5"/><ellipse cx="64" cy="90" rx="10" ry="6" fill="#9466EE" stroke="${INK}" stroke-width="3.5"/>
      <path d="M44 30 L50 6 L56 30 Z" fill="#FFE066" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <circle cx="50" cy="58" r="30" fill="#9466EE" stroke="${INK}" stroke-width="4"/>
      <circle cx="50" cy="54" r="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/><circle cx="54" cy="55" r="6.5" fill="${INK}"/><circle cx="56" cy="52" r="2" fill="#fff"/>
      <path d="M38 76 Q50 72 62 76 L58 80 L54 76 L50 80 L46 76 L42 80 Z" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`},
    {id:'shadow', s:true, n:true, call:['ㄧㄥˇ','ㄨㄢˊ'], name:'影丸', ab:'影子分身', d:'分身幫你擋下一次', dw:'分身幫你多 3 秒', eyes:[42,65,60,65], g:`
      <path d="M30 40 L6 30 L12 44 L2 52 L30 50 Z" fill="#E5484D" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M26 94 Q20 60 30 38 Q50 14 70 38 Q80 60 74 94 Z" fill="#2B3A55" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <rect x="28" y="40" width="46" height="14" rx="7" fill="#E5484D" stroke="${INK}" stroke-width="3"/>
      <path d="M36 62 L48 66 L36 68 Z M66 62 L54 66 L66 68 Z" fill="#FFE066" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M40 80 L46 77 L50 81 L54 77 L60 80" stroke="#8FA3BF" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`},
    {id:'spike', s:true, call:['ㄘˋ','ㄘˋ'], name:'刺刺', ab:'火球加倍', d:`接下來 ${DOUBLE_N} 個，分數加倍`, eyes:[40,58,60,58], g:`${spikes('#D97706', 12, 28, 42, 60)}
      <circle cx="50" cy="62" r="30" fill="#F59E0B" stroke="${INK}" stroke-width="4"/>
      ${eyes(40,58,60,58,7)}<path d="M40 74 Q50 80 60 74" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M54 76 L56 82 L58 75 Z" fill="#fff" stroke="${INK}" stroke-width="2"/>`}];
  const by = id => MATES.find(m => m.id === id);
  const pic = o => `<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="96" rx="30" ry="4" fill="rgba(0,0,0,.22)"/>${o.g}</svg>`;
  const abTxt = (o, mole) => (o.s ? `按對 ${SKILL_KEYS} 個鍵，按 ↑：` : '') + (mole && o.dw ? o.dw : o.d);

  /* 紀錄（所有範圍共用一份）：got＝有誰、pick＝這次帶誰、eggs＝遇過幾次彩蛋。老師示範不存 */
  let S = null; const SKEY = 'zhuyintype1_mates';
  function st(){ if (S) return S; S = Object.assign({got:['ya'], pick:'ya', eggs:0}, DEMO ? {got:['ya','pao','ke','liang']} : store.get(SKEY, {}));
    S.got = MATES.map(m => m.id).filter(id => id === 'ya' || (Array.isArray(S.got) && S.got.includes(id))); return S; }
  const keep = () => { if (!DEMO) store.set(SKEY, S); };
  const mine = () => MATES.filter(m => st().got.includes(m.id) && (!m.n || has('n')));   /* 影丸是忍者的樣子：老師有開打字忍者才出現 */
  const cur = () => mine().find(m => m.id === st().pick) || by('ya');
  /* 過關得到的夥伴（不看速度）：泡泡＝玩過 2-1；殼殼＝任一個遊戲過關；亮亮＝任一個遊戲打到勇者過關。關卡沒開時看別的關卡 */
  function check(){
    const cl = i => STAGES.some(x => has(x) && (MODES[x] || x === 'race') && NINJA_ORDER.slice(i).some(id => ((x === 'race' ? P.race : recOf(x))[id] || {}).cleared));
    const add = [['pao', has('l2') ? P.l2s.a.plays > 0 : has('l1') ? P.l1.plays > 0 : cl(0)], ['ke', cl(0)], ['liang', cl(1)]].filter(([id, ok]) => ok && !st().got.includes(id)).map(x => by(x[0]));
    if (!add.length) return; add.forEach(o => S.got.push(o.id)); keep();
    setTimeout(() => { if (screen === 'result') join(add); }, 700);
  }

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
  function join(list){
    const o = list[0], go = () => { shut(); if (list.length > 1) join(list.slice(1)); };
    modal(`<h2>新夥伴「${o.name}」加入了！</h2><div class="mate-big">${pic(o)}</div><p class="mate-ab"><b>${o.ab}</b>${abTxt(o)}</p><p>玩遊戲之前，可以選要帶誰一起去。</p><button class="btn primary" type="button" id="mateOk">太好了（Enter）</button>`, '新夥伴加入', go, go);
    wrap.querySelector('#mateOk').onclick = go; wrap.querySelector('#mateOk').focus(); Sound.win();
  }
  function choose(title, btn, mole, info, done){
    let sel = cur().id; const list = mine();
    const draw = () => { wrap.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === sel)); };
    const go = () => { S.pick = sel; keep(); shut(); done(); };
    modal(`<h2>${title}</h2><div class="mate-grid">${list.map(o => `<button class="mate" type="button" data-m="${o.id}"><span class="mp">${pic(o)}</span><b>${o.name}</b><small><i>${o.ab}</i>${abTxt(o, mole)}</small></button>`).join('')}</div>${info ? `<p>${info}</p>` : ''}<button class="btn primary" type="button" id="mateGo">${btn}（Enter）</button>`, title, go, shut);
    wrapKey.move = k => { const i = list.findIndex(o => o.id === sel), d = k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : k === 'ArrowUp' ? -4 : 4; if (list[i + d]){ sel = list[i + d].id; draw(); Sound.tick(); } };
    wrap.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { sel = b.dataset.m; draw(); Sound.tick(); });
    wrap.querySelector('#mateGo').onclick = go; draw(); wrap.querySelector('#mateGo').focus();
  }
  /* 開始遊戲前：有 2 位以上夥伴才問要帶誰。回傳 true＝可以直接開始 */
  let okGo = false;
  function ready(id, md){
    if (okGo || mine().length < 2){ okGo = false; return true; }
    const C = id === 'crisis' ? crisisConf(md) : nConf(md, id);
    choose('這一局要帶誰去？', '出發', md === 'w', C.secs ? '' : `這一級有 ${C.lives} 格生命。越後面的級數，生命越多。`, () => { okGo = true; startNinja(id, md); });
    return false;
  }
  const homeBar = () => `<div class="mates" style="grid-column:1/-1"><span>我的夥伴：</span>${mine().map(o => `<span class="mt${o.id === cur().id ? ' on' : ''}">${pic(o)}${o.name}</span>`).join('')}${mine().length > 1 ? '<button class="review-btn" type="button" id="mateBtn">換夥伴</button>' : ''}</div>`;
  const homeBind = () => { const b = document.getElementById('mateBtn'); if (b) b.onclick = () => choose('選一位夥伴', '選好了', false, '', () => renderHome()); };

  /* ---------- 夥伴在遊戲裡 ---------- */
  const say2 = (t, k) => fx($('#nFx'), k || 'ok', t);
  function start(n){
    n.mate = cur(); n.run = 0; n.charge = 0; n.shield = n.mate.id === 'pao' ? 1 : 0; n.clone = 0; n.dbl = 0; n.re = 0; n.stScore = 0; n.keyAt = 0;
    $('#player').innerHTML = pic(n.mate); $('#player').classList.remove('bubble', 'clone'); panel();
  }
  function panel(){
    const el = $('#nMate'), n = N; if (!n || !n.mate || screen !== 'ninja'){ el.hidden = true; return; }
    const o = n.mate, dots = (a, m) => `<span class="dots">${Array.from({length:m}, (_, i) => `<i class="${i < a ? 'on' : ''}"></i>`).join('')}</span>`;
    let t = '', d = '', on = false;
    if (o.id === 'ya'){ on = n.charge >= YA_KEYS; t = MOLE ? '連對多 1 秒' : on ? '存好 1 格生命' : `再對 ${YA_KEYS - n.charge} 個鍵，補 1 格生命`; d = dots(n.charge, YA_KEYS); }
    else if (o.id === 'pao'){ on = !MOLE && !!n.shield; t = MOLE ? '每一小關多 2 秒' : n.shield ? '泡泡盾準備好了' : '下一小關再有泡泡盾'; }
    else if (o.id === 'ke') t = o.ab + '：' + (MOLE ? o.dw : o.d);
    else if (o.id === 'liang') t = '想不起來時，會亮燈';
    else if (n.charge >= SKILL_KEYS){ on = true; t = `按 <kbd>↑</kbd> ${o.ab}`; }
    else { t = n.clone ? '分身準備好了' : n.dbl ? `分數加倍：剩 ${n.dbl} 個` : o.ab; d = dots(n.charge, SKILL_KEYS); }
    $('#player').classList.toggle('bubble', o.id === 'pao' && !!n.shield && !MOLE); $('#player').classList.toggle('clone', !!n.clone);
    el.hidden = false; el.className = 'nmate' + (on ? ' on' : ''); el.innerHTML = `<b>${o.name}</b><span>${t}</span>${d}`;
  }
  const addTime = (n, ms) => { if (n.endAt){ n.endAt += ms; n.lastSec = null; } };
  function heal(n){ if (n.lives >= n.C.lives) return; n.charge = 0; n.lives++; ninjaHud(); say2('芽芽補了 1 格生命！'); [659,784,988].forEach((c, i) => Sound.tone(c, .2, 'triangle', i*.1, .1)); hop(); }
  const hop = () => { const p = $('#player'); if (p.animate) p.animate([{transform:'translateY(0) scale(1)'}, {transform:'translateY(-26%) scale(1.12)'}, {transform:'translateY(0) scale(1)'}], {duration:420}); };
  const hintOff = n => { n.keyAt = performance.now(); if (n.hinted){ n.hinted = false; kb.clear(); } };
  function goodKey(n){   /* 每按對一個鍵 */
    n.run++; hintOff(n); const o = n.mate;
    if (o.id === 'ya'){ n.charge = n.run === 1 && n.charge < YA_KEYS ? 1 : Math.min(YA_KEYS, n.charge + 1);
      if (n.charge >= YA_KEYS){ if (MOLE){ n.charge = 0; addTime(n, 1000); say2('芽芽：多 1 秒！'); hop(); } else heal(n); } }
    else if (o.s && n.charge < SKILL_KEYS && ++n.charge === SKILL_KEYS){ say2(`按 ↑ 用「${o.ab}」！`); [784,1047].forEach((c, i) => Sound.tone(c, .15, 'triangle', i*.09, .08)); }
    panel();
  }
  function skill(){
    const n = N; if (!n || egg || screen !== 'ninja' || !n.mate || !n.mate.s || n.locked || n.rest || n.charge < SKILL_KEYS) return;
    MashGuard.ok();   /* 絕招存滿時按 ↑ 是對的鍵：就算現在還不能用，也不算亂敲 */
    const foes = n.es.filter(e => !e.heart), now = performance.now(), id = n.mate.id;
    if ((id === 'goo' || id === 'horn') && (!foes.length || n.frozenUntil)) return say2('等一下再用', 'mid');   /* 不會白白用掉 */
    n.charge = 0; hop(); [523,784,1175].forEach((c, i) => Sound.tone(c, .14, 'triangle', i*.07, .09));
    if (id === 'goo'){ n.frozenAt = now; n.frozenUntil = now + STICK_MS; $('#enemyLayer').classList.add('sticky'); say2('黏住了！停 3 秒'); }
    else if (id === 'horn'){ foes.forEach(e => { e.start = Math.min(now, e.start + PUSH_MS); e.el.classList.add('zap'); setTimeout(() => e.el.classList.remove('zap'), 500); }); say2(MOLE ? '地鼠再多待一下！' : '推遠了！'); }
    else if (id === 'shadow'){ if (MOLE) addTime(n, 3000); else n.clone = 1; say2(MOLE ? '多 3 秒！' : '分身出來了！'); }
    else { n.dbl = DOUBLE_N; say2(`接下來 ${DOUBLE_N} 個，分數加倍！`); }
    panel();
  }
  /* 被敵人碰到：泡泡盾、分身先擋。回傳 true＝擋住了，不扣生命 */
  function block(n){
    if (!n.shield && !n.clone) return false;
    const t = n.clone ? '分身幫你擋住了！' : '泡泡幫你擋住了！'; if (n.clone) n.clone = 0; else n.shield = 0;
    say2(t); Sound.tone(420, .2, 'sine', 0, .12); Sound.tone(880, .2, 'sine', .08, .1); hop(); panel(); return true;
  }
  const mul = n => { if (!n.dbl) return 1; n.dbl--; panel(); return 2; };   /* 刺刺：分數加倍 */
  function stage(n){   /* 換到下一小關 */
    n.stScore = n.score; if (n.mate.id === 'pao'){ n.shield = 1; if (MOLE){ addTime(n, 2000); say2('泡泡：多 2 秒！'); } } panel();
  }
  function tick(n, now){   /* 亮亮：想不起來時亮出那個鍵 */
    if (n.mate.id !== 'liang' || n.hinted || n.C.glow || n.frozenUntil) return;
    const foes = n.es.filter(e => !e.heart); if (!foes.length){ n.keyAt = now; return; }
    if (!n.keyAt || now - n.keyAt < LIANG_WAIT){ n.keyAt = n.keyAt || now; return; }
    const t = target(tin.value); if (!t) return; kb.clear(); kb.show(t.word[tin.value.length] || t.word[0]); n.hinted = true; hop();
  }
  function hurt(n){ n.run = 0; if (n.mate.id === 'ya'){ if (n.charge >= YA_KEYS) setTimeout(() => { if (N === n && !n.over && n.lives > 0) heal(n); }, 900); else n.charge = 0; } panel(); }

  /* 生命用完：可以從這一小關再試，過關一樣算 */
  let retry = null;   /* 正在問「再試一次」的那一局 */
  function outOf(n){
    retry = n;
    const el = $('#nCover'); let s = RETRY_WAIT, t = 0;
    const stop = () => { retry = null; clearInterval(t); document.removeEventListener('keydown', key, true); el.hidden = true; };
    const end = () => { stop(); ninjaEnd(false); };
    const go = () => { stop();
      n.es.forEach(e => e.el.remove()); n.es = []; n.kills = Math.min(n.kills, stageEvery(n.C) * (n.stage - 1)); n.score = n.stScore; n.lives = n.C.lives; n.re++;
      n.heartDue = n.pickDue = false; n.first = null; n.charge = n.dbl = n.clone = 0; n.run = 0; n.shield = n.mate.id === 'pao' ? 1 : 0; n.frozenUntil = 0; n.combo = 0; $('#enemyLayer').classList.remove('frozen', 'smoked', 'sticky');
      tinReset(); kb.clear(); ninjaHud(); panel();
      countdown(el, `第 ${n.stage} 小關，再試一次`, '生命補滿了，慢慢來', () => { if (N !== n) return; n.locked = false; n.nextAt = 0; n.holdUntil0 = performance.now(); }); };
    const key = e => { if (N !== n){ stop(); return; } if (paused != null) return; if (e.key === 'Enter' || e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); if (!e.repeat) (e.key === 'Enter' ? go : end)(); } };
    n.es.forEach(e => e.el.remove()); n.es = []; tinReset(); kb.clear();
    el.innerHTML = `<h2>生命用完了</h2><p>已經${MODES[n.md].hit} ${n.kills} ${MODES[n.md].cnt}，很棒！<br>可以從第 ${n.stage} 小關再試一次，過關一樣算。</p><div class="r-btns" style="justify-content:center"><button class="btn primary" type="button" id="zyRe">再試一次（Enter）</button><button class="btn" type="button" id="zyEnd">看成績（Esc）</button></div>`;
    el.hidden = false; $('#zyRe').onclick = go; $('#zyEnd').onclick = end; document.addEventListener('keydown', key, true);
    t = setInterval(() => { if (N !== n) return stop(); if (paused == null && --s <= 0) end(); }, 1000);
  }

  /* ---------- 彩蛋：打字運動會的角色跑來找你，打出牠的名字，牠就變成夥伴 ----------
     不預告；沒有敵人、不扣生命、不限時（放著不動 EGG_WAIT 秒牠會先回去，之後還會再來）。
     第一次固定在第一次打過「新手」之後，之後每一局換小關時偶爾出現，一局最多 1 次。名字有沒學過的注音時，改打正在練的注音 */
  let egg = null;
  const guests = () => MATES.filter(m => m.s && !st().got.includes(m.id) && (!m.n || has('n')));
  const eggMid = n => !n.egged && st().eggs > 0 && guests().length > 0 && Math.random() < EGG_CHANCE;
  /* 換小關時：等「第幾關」的大字過去，再看有沒有朋友來 */
  const maybeEgg = n => { if (eggMid(n)) setTimeout(() => { if (N === n && !n.locked && !n.over && paused == null && !n.es.length) eggShow(n, () => {}); }, 1650); };
  const slow = n => n.mate && n.mate.id === 'ke' ? KE_SLOW : 1;
  /* 道具步驟圖用的字卡（兩個注音，直的） */
  const demoWord = () => pool('no', 2, 2)[0] || mix(2), demo = (a, b) => `<div class="d-word zyv"><span class="l1">${a}</span><span class="l2">${b}</span></div>`;
  const eggWin = n => !n.egged && st().eggs === 0 && n.id === 'novice' && guests().length > 0;
  function eggShow(n, done){
    const o = rnd(guests()), ks = KEYS(), own = o.call.every(w => [...w].every(c => ks.includes(c)));
    const el = document.createElement('div'); el.id = 'nEgg'; $('#nStage').appendChild(el);
    n.egged = true; n.locked = true; S.eggs++; keep(); tinReset(); kb.clear();
    egg = {n, o, el, done, ws:own ? o.call : [word(2), word(2)], i:0, pos:0, at:performance.now(), left:EGG_WAIT, own};
    el.innerHTML = `<h2>咦？牠怎麼在這裡！</h2><p>${own ? `打字運動會的「${o.name}」來找你了。打出牠的名字，跟牠做朋友！` : '打字運動會的朋友來找你了。打出下面的注音，跟牠做朋友！'}</p><div class="eg-row"><div class="eg-me">${pic(n.mate)}</div><div class="eg-ws"></div><div class="eg-new">${pic(o)}</div></div><small>現在不會扣生命，慢慢打</small>`;
    [523,659,880,1319].forEach((c, i) => Sound.tone(c, .2, 'sine', i*.13, .09)); eggDraw();
    egg.t = setInterval(() => { if (!egg || egg.n !== n || N !== n) return stop(); if (paused == null && !egg.won && --egg.left <= 0) eggDone(false); }, 1000);
  }
  function eggDraw(){
    egg.el.querySelector('.eg-ws').innerHTML = egg.ws.map((w, j) => `<div class="word">${html(w, i => j < egg.i || (j === egg.i && i < egg.pos) ? 'ok' : j === egg.i && i === egg.pos ? 'cur' : '')}</div>`).join('');
    if (egg.i < egg.ws.length) kb.glow(egg.ws[egg.i][egg.pos]); else kb.clear();
  }
  function eggKey(k){
    if (egg.won) return; const w = egg.ws[egg.i]; egg.left = EGG_WAIT;
    if (w[egg.pos] !== k){ no(k); Sound.bad(); return; }
    Sound.key(); if (++egg.pos >= w.length){ egg.i++; egg.pos = 0; }
    eggDraw(); if (egg.i >= egg.ws.length) eggDone(true);
  }
  function eggDone(won){
    const g = egg, n = g.n; g.won = true; clearInterval(g.t); kb.clear();
    if (won){ S.got.push(g.o.id); S.got = MATES.map(m => m.id).filter(id => S.got.includes(id)); keep(); Sound.win(); g.el.classList.add('won');
      g.el.querySelector('h2').textContent = `「${g.o.name}」加入了！`; g.el.querySelector('p').textContent = `下一局可以帶牠去。${g.o.ab}：${abTxt(g.o)}`; g.el.querySelector('small').textContent = ''; }
    else { g.el.querySelector('h2').textContent = '牠先回去了，下次再來找你玩！'; g.el.querySelector('p').textContent = ''; g.el.classList.add('bye'); }
    setTimeout(() => { if (egg !== g) return; const d = performance.now() - g.at; stop(); if (N !== n) return;
      n.es.forEach(e => e.start += d); n.nextAt += d; n.holdUntil0 = performance.now() + 400; if (n.frozenUntil){ n.frozenAt += d; n.frozenUntil += d; }
      if (!n.over) n.locked = false; g.done(); }, won ? 3800 : 1800);
  }
  function stop(){ if (egg){ clearInterval(egg.t); egg.el.remove(); egg = null; } }
  /* 贏了之後：先看有沒有彩蛋，再到成績畫面 */
  const winThen = (n, win, f) => { if (win && N === n && eggWin(n)) eggShow(n, f); else f(); };

  window.ZYX = {CODE, TONE, ROWS, ALL:Object.values(CODE).join(''), buildKb, how, html, word, mix, drill, PAT, raceChunks, say, onKey, start, panel, block, mul, stage, tick, hurt, outOf, ready, check, homeBar, homeBind, maybeEgg, eggShow, slow, skipMate:() => { okGo = true; }, demo, demoWord, winThen, stop,
    pool, isSyl, MATES, mates:() => st(), reset(){ S = null; }, get egg(){ return egg; },
    get calm(){ return !!egg || (!!retry && retry === N); },   /* 彩蛋、「再試一次」畫面：沒有在打敵人，不算亂敲 */
    eggNext:() => egg && !egg.won ? egg.ws[egg.i][egg.pos] : '',
    face(){ const o = screen === 'ninja' && N && N.mate ? N.mate : cur(); return {svg:pic(o), eyes:o.eyes}; }};
})();
