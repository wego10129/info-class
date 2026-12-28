/* 注音打字專用（2026-12-28）：鍵位、出題、直式注音、按鍵、夥伴、彩蛋、再試一次。
   放在四個同步檔的主程式前面載入；只有 <html data-kind="zy"> 會用到，其他三頁載入但不動作。
   主程式的變數（N、D、RC、P、tin、kb…）在呼叫時才讀，所以可以先載入。
   題庫：data/zhuyin-data.js。樣式：games/ninja/zhuyin.css。 */
(function(){
  /* ---------- 可調整的數字（都是推估值，教室試玩後校正） ---------- */
  const YA_KEYS = 10, YA_SEC = 2,   /* 芽芽：總共按對幾個鍵補 1 格生命（按錯、被碰到都不歸零）；打地鼠改成多幾秒 */
        SKILL_KEYS = 10,    /* 運動會的夥伴：按對幾個鍵可以用一次絕招（有寫 need 的用自己的） */
        KE_SLOW = 1.2,      /* 殼殼：敵人的時間變成幾倍 */
        LIANG_WAIT = 2500,  /* 亮亮：幾毫秒沒按對就亮出那個鍵 */
        STICK_MS = 6000, CLONE_SEC = 4, DOUBLE_N = 5, BONUS_MAX = 12,   /* BONUS_MAX：打地鼠一局裡，夥伴最多幫忙加幾秒（沒有上限的話，打字很快的人永遠玩不完） */
        NEW_MUL = 2, HARD_MUL = 2,         /* 本課新注音、容易弄混的注音，出現的機會變成幾倍 */
        SUB_MIN = 10, TWO_MIN = 4,         /* 第二關的小關：有幾種不同的題目才開（2-1 只要 TWO_MIN 種） */
        EGG_CHANCE = .34, EGG_WAIT = 40, RETRY_WAIT = 60;   /* 彩蛋出現機率、彩蛋等幾秒、「再試一次」等幾秒（放著不動也要能結束） */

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

  /* 第一次要按空白鍵之前，先親手按一題（老師 2026-12-28）；可以跳過。只記在這個頁面，不存紀錄；第二關玩過的就不用再看。
     回傳 true＝不用示範，直接開始；false＝示範完（或跳過）會自己呼叫 go */
  let demoed = false, sd = null;
  function firstSp(go){
    const w = demoWord();
    if (demoed || !w.endsWith(SP) || Object.values(P.l2s).some(x => x.plays)) return true;
    demoed = true;
    const end = () => { if (!sd) return; clearTimeout(sd.t); sd = null; shut(); setTimeout(go, 0); };   /* 等這一下按鍵過去再開始，Esc 才不會按到遊戲 */
    modal(`<h2>先試一次：一聲怎麼按？</h2><div class="sd-row"><div class="target" id="sdWord"></div><p id="sdSay"></p></div><div class="kb-case"><div class="kb" id="sdKb"></div></div><button class="btn" type="button" id="sdSkip">跳過（Esc）</button>`, '示範：一聲按空白鍵', () => {}, end);
    buildKb($('#sdKb')); $('#sdKb').querySelectorAll('.k').forEach(x => x.classList.toggle('in', w.includes(x.dataset.k)));
    $('#sdSkip').onclick = end; sd = {w, pos:0, end, t:0}; sdDraw(); return false;
  }
  function sdDraw(){
    const {w, pos} = sd, k = w[pos];
    $('#sdWord').innerHTML = html(w, i => i < pos ? 'ok' : i === pos ? 'next' : '');
    $('#sdSay').innerHTML = !k ? '答對了！就是這樣按。' : k === SP ? '旁邊沒有聲調記號，就是<b>一聲</b>。<br>最後按一下<b>空白鍵</b>！' : `${pos ? '再按' : '從上到下，先按'} <b>${k}</b>`;
    $('#sdKb').querySelectorAll('.k').forEach(x => x.classList.toggle('glow', x.dataset.k === k));
  }
  function sdKey(k){
    const x = $(`#sdKb [data-k="${k}"]`), ok = sd.w[sd.pos] === k; if (sd.pos >= sd.w.length) return;
    x.classList.add(ok ? 'down' : 'no'); setTimeout(() => x.classList.remove('down', 'no'), 350);
    if (!ok) return Sound.bad();
    Sound.key(); sd.pos++; sdDraw(); if (sd.pos >= sd.w.length){ Sound.good(); sd.t = setTimeout(sd.end, 1100); }
  }
  function feed(k){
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
      if (!ok && before && n.es.some(e => e.word.startsWith(k) && !e.word.startsWith(before))){ n.lastLen = 0; n.sw = true; tin.value = k; ninjaInput(k); n.sw = false; hintOff(n); panel(); if (n.es.some(e => e.word === before + SP)) tip(SP, k); return; }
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
    {id:'ya', name:'芽芽', ab:'長回來', d:`每按對 ${YA_KEYS} 個鍵，補 1 格生命`, dw:`每按對 ${YA_KEYS} 個鍵，多 ${YA_SEC} 秒`, eyes:[39,54,61,54], g:`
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
    {id:'goo', s:true, call:['ㄍㄨ','ㄌㄨ'], name:'咕嚕', ab:'果凍黏黏', d:`黏住全部，停 ${STICK_MS / 1000} 秒`, dw:`黏住地鼠 ${STICK_MS / 1000} 秒，不會縮回去`, eyes:[38,62,62,62], g:`
      <path d="M14 94 Q10 48 50 30 Q90 48 86 94 Q68 88 50 94 Q32 88 14 94 Z" fill="#22C3A6" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M28 52 Q36 40 48 37" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>
      <path d="M50 30 Q46 18 54 10 Q58 22 50 30 Z" fill="#22C3A6" stroke="${INK}" stroke-width="3"/>
      ${eyes(38,62,62,62,9)}<path d="M42 78 Q50 85 58 78" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`},
    {id:'horn', s:true, call:['ㄐㄧㄠˇ','ㄐㄧㄠˇ'], name:'角角', ab:'閃電推推', d:'把全部推回起點', dw:'全部地鼠重新算時間', eyes:[42,52,58,52], g:`
      <ellipse cx="36" cy="90" rx="10" ry="6" fill="#9466EE" stroke="${INK}" stroke-width="3.5"/><ellipse cx="64" cy="90" rx="10" ry="6" fill="#9466EE" stroke="${INK}" stroke-width="3.5"/>
      <path d="M44 30 L50 6 L56 30 Z" fill="#FFE066" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <circle cx="50" cy="58" r="30" fill="#9466EE" stroke="${INK}" stroke-width="4"/>
      <circle cx="50" cy="54" r="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/><circle cx="54" cy="55" r="6.5" fill="${INK}"/><circle cx="56" cy="52" r="2" fill="#fff"/>
      <path d="M38 76 Q50 72 62 76 L58 80 L54 76 L50 80 L46 76 L42 80 Z" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`},
    {id:'shadow', s:true, n:true, call:['ㄧㄥˇ','ㄨㄢˊ'], name:'影丸', ab:'影子分身', d:'打倒最前面 1 個，再幫你擋 1 次', dw:`分身幫你多 ${CLONE_SEC} 秒`, eyes:[42,65,60,65], g:`
      <path d="M30 40 L6 30 L12 44 L2 52 L30 50 Z" fill="#E5484D" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M26 94 Q20 60 30 38 Q50 14 70 38 Q80 60 74 94 Z" fill="#2B3A55" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <rect x="28" y="40" width="46" height="14" rx="7" fill="#E5484D" stroke="${INK}" stroke-width="3"/>
      <path d="M36 62 L48 66 L36 68 Z M66 62 L54 66 L66 68 Z" fill="#FFE066" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M40 80 L46 77 L50 81 L54 77 L60 80" stroke="#8FA3BF" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`},
    {id:'spike', s:true, need:12, call:['ㄘˋ','ㄘˋ'], name:'刺刺', ab:'火球加倍', d:`接下來 ${DOUBLE_N} 個，分數加倍`, eyes:[40,58,60,58], g:`${spikes('#D97706', 12, 28, 42, 60)}
      <circle cx="50" cy="62" r="30" fill="#F59E0B" stroke="${INK}" stroke-width="4"/>
      ${eyes(40,58,60,58,7)}<path d="M40 74 Q50 80 60 74" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M54 76 L56 82 L58 75 Z" fill="#fff" stroke="${INK}" stroke-width="2"/>`}];
  const needOf = o => o.need || SKILL_KEYS;
  const by = id => MATES.find(m => m.id === id);
  const pic = o => `<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="96" rx="30" ry="4" fill="rgba(0,0,0,.22)"/>${o.g}</svg>`;
  const abTxt = (o, mole) => (o.s ? `按對 ${needOf(o)} 個鍵，按 ↑：` : '') + (mole && o.dw ? o.dw : o.d);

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
    n.mate = cur(); n.charge = 0; n.shield = n.mate.id === 'pao' ? 1 : 0; n.clone = 0; n.dbl = 0; n.re = 0; n.stScore = 0; n.keyAt = 0; n.tms = 0; n.okKeys = 0; n.medal = 0; n.bonus = 0;
    $('#player').innerHTML = pic(n.mate); $('#player').classList.remove('bubble', 'clone'); panel();
  }
  function panel(){
    const el = $('#nMate'), n = N; if (!n || !n.mate || screen !== 'ninja'){ el.hidden = true; return; }
    const o = n.mate, dots = (a, m) => `<span class="dots">${Array.from({length:m}, (_, i) => `<i class="${i < a ? 'on' : ''}"></i>`).join('')}</span>`;
    let t = '', d = '', on = false;
    if (o.id === 'ya'){ const full = MOLE && n.bonus >= BONUS_MAX; on = n.charge >= YA_KEYS; t = full ? `已經加滿 ${BONUS_MAX} 秒` : on ? '存好 1 格生命' : `再對 ${YA_KEYS - n.charge} 個鍵，${MOLE ? `多 ${YA_SEC} 秒` : '補 1 格生命'}`; d = full ? '' : dots(n.charge, YA_KEYS); }
    else if (o.id === 'pao'){ on = !MOLE && !!n.shield; t = MOLE ? '每一小關多 2 秒' : n.shield ? '泡泡盾準備好了' : '下一小關再有泡泡盾'; }
    else if (o.id === 'ke') t = o.ab + '：' + (MOLE ? o.dw : o.d);
    else if (o.id === 'liang') t = '想不起來時，會亮燈';
    else if (n.charge >= needOf(o)){ on = true; t = `按 <kbd>↑</kbd> ${o.ab}`; }
    else { t = n.clone ? '分身準備好了' : n.dbl ? `分數加倍：剩 ${n.dbl} 個` : o.ab; d = dots(n.charge, needOf(o)); }
    $('#player').classList.toggle('bubble', o.id === 'pao' && !!n.shield && !MOLE); $('#player').classList.toggle('clone', !!n.clone);
    el.hidden = false; el.className = 'nmate' + (on ? ' on' : ''); el.innerHTML = `<b>${o.name}</b><span>${t}</span>${d}`;
  }
  /* 打地鼠加秒；回傳真的加了幾秒（到了 BONUS_MAX 就不再加） */
  const addTime = (n, sec) => { const a = n.endAt ? Math.min(sec, BONUS_MAX - n.bonus) : 0; n.bonus += a; if (a){ n.endAt += a * 1000; n.lastSec = null; } return a; };
  const plus = (n, sec, who) => { const a = addTime(n, sec); say2(a ? `${who}多 ${a} 秒！` : `這一局已經加滿 ${BONUS_MAX} 秒了`, a ? 'ok' : 'mid'); };
  function heal(n){ if (n.lives >= n.C.lives) return; n.charge = 0; n.lives++; ninjaHud(); say2('芽芽補了 1 格生命！'); [659,784,988].forEach((c, i) => Sound.tone(c, .2, 'triangle', i*.1, .1)); hop(); }
  const hop = () => { const p = $('#player'); if (p.animate) p.animate([{transform:'translateY(0) scale(1)'}, {transform:'translateY(-26%) scale(1.12)'}, {transform:'translateY(0) scale(1)'}], {duration:420}); };
  const hintOff = n => { n.keyAt = performance.now(); if (n.hinted){ n.hinted = false; kb.clear(); } };
  function goodKey(n){   /* 每按對一個鍵 */
    hintOff(n); const o = n.mate;
    if (o.id === 'ya'){ n.charge = Math.min(YA_KEYS, n.charge + 1);
      if (n.charge >= YA_KEYS){ if (MOLE){ n.charge = 0; if (n.bonus < BONUS_MAX){ plus(n, YA_SEC, '芽芽：'); hop(); } } else heal(n); } }
    else if (o.s && n.charge < needOf(o) && ++n.charge === needOf(o)){ say2(`按 ↑ 用「${o.ab}」！`); [784,1047].forEach((c, i) => Sound.tone(c, .15, 'triangle', i*.09, .08)); }
    panel();
  }
  function skill(){
    const n = N; if (!n || egg || screen !== 'ninja' || !n.mate || !n.mate.s || n.locked || n.rest || n.charge < needOf(n.mate)) return;
    MashGuard.ok();   /* 絕招存滿時按 ↑ 是對的鍵：就算現在還不能用，也不算亂敲 */
    const foes = n.es.filter(e => !e.heart), now = performance.now(), id = n.mate.id;
    if ((id === 'goo' || id === 'horn') && (!foes.length || n.frozenUntil)) return say2('等一下再用', 'mid');   /* 不會白白用掉 */
    if (id === 'shadow' && MOLE && n.bonus >= BONUS_MAX) return say2(`這一局已經加滿 ${BONUS_MAX} 秒了`, 'mid');
    if (id === 'shadow' && !MOLE && !foes.length && n.clone) return say2('分身已經在等了，等一下再用', 'mid');
    n.charge = 0; hop(); [523,784,1175].forEach((c, i) => Sound.tone(c, .14, 'triangle', i*.07, .09));
    if (id === 'goo'){ n.frozenAt = now; n.frozenUntil = now + STICK_MS; $('#enemyLayer').classList.add('sticky'); say2(`黏住了！停 ${STICK_MS / 1000} 秒`); }
    else if (id === 'horn'){ foes.forEach(e => { e.start = now; e.el.classList.add('zap'); setTimeout(() => e.el.classList.remove('zap'), 500); }); say2(MOLE ? '地鼠重新算時間！' : '全部推回起點！'); }
    else if (id === 'shadow'){
      if (MOLE){ plus(n, CLONE_SEC, ''); }
      else { n.clone = 1; say2('分身出擊！'); const f = foes.slice().sort((a, b) => progress(b) - progress(a))[0], v = tin.value;
        if (f){ defeat(f, true); if (v && N === n && !n.over && n.es.some(e => e.word.startsWith(v))){ tin.value = v; n.lastLen = v.length; drawWords(); } } } }   /* 正在打別的敵人：打到一半的字留著 */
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
    n.stScore = n.score; if (n.mate.id === 'pao'){ n.shield = 1; if (MOLE){ plus(n, 2, '泡泡：'); } } panel();
  }
  function tick(n, now){   /* 亮亮：想不起來時亮出那個鍵 */
    if (n.mate.id !== 'liang' || n.hinted || n.C.glow || n.frozenUntil) return;
    const foes = n.es.filter(e => !e.heart); if (!foes.length){ n.keyAt = now; return; }
    if (!n.keyAt || now - n.keyAt < LIANG_WAIT){ n.keyAt = n.keyAt || now; return; }
    const t = target(tin.value); if (!t) return; kb.clear(); kb.show(t.word[tin.value.length] || t.word[0]); n.hinted = true; hop();
  }
  function hurt(n){ if (n.mate.id === 'ya' && n.charge >= YA_KEYS) setTimeout(() => { if (N === n && !n.over && n.lives > 0) heal(n); }, 900); panel(); }

  /* ---------- 這節課的進步（老師 2026-12-28）：比「平均每個鍵幾秒」，不受夥伴、分數加倍影響 ----------
     只算場上有敵人的時間（倒數、換關、選道具、休息、彩蛋、暫停都不算）；鍵數＝自己打倒的敵人的鍵數 */
  function clock(n, now, on){ const d = now - (n.clkAt || now); n.clkAt = now; if (on && n.es.some(e => !e.heart)) n.tms += Math.min(250, d); }
  const r2 = x => Math.round(x * 100) / 100, perKey = (sec, keys) => keys > 0 ? r2(sec / keys) : null;
  /* o：val＝秒數（沒有＝舊紀錄，不列）、ok＝算不算過關（沒過關的不能拿最快）、total＝整局的秒數（不是每個鍵） */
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
  /* 結算畫面右上角的一句話：和長條圖比同一件事（速度），不看分數 */
  function progTrend(hist, o){
    const l = progList(hist, o).filter(x => x.ok), me = l[l.length-1]; if (!me || me.i !== hist.length-1) return null;
    const old = l.slice(0, -1); if (!old.length) return {cls:'first', text:'🚀 第一次挑戰！'};
    if (me.v < Math.min(...old.map(x => x.v))) return {cls:'best', text:'👍 最快的一次！'};
    const p = old[old.length-1].v; return me.v < p ? {cls:'up', text:'⬆ 比上一次快！'} : me.v <= p * 1.05 ? {cls:'flat', text:'💪 穩住了！'} : {cls:'again', text:'🔁 再挑戰一次？'};
  }
  /* 打地鼠的三個目標：銅牌＝過關，接著還有銀牌、金牌（過關後才有下一個目標） */
  const MEDAL = ['🥉 銅牌', '🥈 銀牌', '🥇 金牌'], medalOf = (C, k) => (C.medals || []).filter(x => k >= x).length;
  function medalHud(n){
    const M = n.C.medals, m = medalOf(n.C, n.kills);
    if (m > n.medal){ n.medal = m; [784,988,1319].forEach((c, i) => Sound.tone(c, .16, 'triangle', i*.08, .09)); if (!n.over) remind(`${MEDAL[m-1]}達成！${M[m] ? `再敲 ${M[m] - n.kills} 隻拿${MEDAL[m].slice(3)}` : '全部拿到了，看你能敲幾隻！'}`); }
    return m < M.length ? [`${m ? '下一個' : '過關'} ${MEDAL[m]}`, `${M[m]} 隻`] : ['獎牌', MEDAL[2]];
  }
  const medalTxt = C => `${C.medals[0]} 隻銅牌（過關）、${C.medals[1]} 隻銀牌、${C.medals[2]} 隻金牌`;

  /* 生命用完：可以從這一小關再試，過關一樣算 */
  let retry = null;   /* 正在問「再試一次」的那一局 */
  function outOf(n){
    retry = n;
    const el = $('#nCover'); let s = RETRY_WAIT, t = 0;
    const stop = () => { retry = null; clearInterval(t); document.removeEventListener('keydown', key, true); el.hidden = true; };
    const end = () => { stop(); ninjaEnd(false); };
    const go = () => { stop();
      n.es.forEach(e => e.el.remove()); n.es = []; n.kills = Math.min(n.kills, stageEvery(n.C) * (n.stage - 1)); n.score = n.stScore; n.lives = n.C.lives; n.re++;
      n.heartDue = n.pickDue = false; n.first = null; n.charge = n.dbl = n.clone = 0; n.shield = n.mate.id === 'pao' ? 1 : 0; n.frozenUntil = 0; n.combo = 0; $('#enemyLayer').classList.remove('frozen', 'smoked', 'sticky');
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
  const demoWord = () => pool('one', 2, 2)[0] || mix(3), demo = (a, b) => `<div class="d-word zyv"><span class="l1">${a}</span><span class="l2">${b}</span></div>`;
  const eggWin = n => !n.egged && st().eggs === 0 && n.id === 'novice' && guests().length > 0;
  function eggShow(n, done){
    const o = rnd(guests()), ks = KEYS(), own = o.call.every(w => [...w].every(c => ks.includes(c)));
    const el = document.createElement('div'); el.id = 'nEgg'; $('#nStage').appendChild(el);
    document.querySelectorAll('#kb .down').forEach(x => x.classList.remove('down')); n.egged = true; n.locked = true; S.eggs++; keep(); tinReset(); kb.clear();
    egg = {n, o, el, done, ws:own ? o.call.map(seal) : [word(3), word(3)], i:0, pos:0, at:performance.now(), left:EGG_WAIT, own};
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
    if (k === SP && !egg.pos) return;
    if (w[egg.pos] !== k){ no(k); Sound.bad(); if (w[egg.pos] === SP) egg.el.querySelector('small').textContent = SP_TIP; return; }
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

  window.ZYX = {CODE, TONE, ROWS, ALL, SP, LESSONS, lessonOf, subsOf, units, l1Queue, clock, perKey, progHtml, progTrend, MEDAL, medalOf, medalHud, medalTxt, needOf, buildKb, how, html, word, mix, drill, PAT, raceChunks, say, onKey, start, panel, block, mul, stage, tick, hurt, outOf, ready, check, homeBar, homeBind, maybeEgg, eggShow, slow, skipMate:() => { okGo = demoed = true; }, firstSp, demo, demoWord, winThen, stop,
    pool, isSyl, MATES, mates:() => st(), reset(){ S = null; }, get egg(){ return egg; },
    get trying(){ return !!sd; },
    get calm(){ return !!sd || !!egg || (!!retry && retry === N); },   /* 彩蛋、「再試一次」畫面：沒有在打敵人，不算亂敲 */
    eggNext:() => egg && !egg.won ? egg.ws[egg.i][egg.pos] : '',
    face(){ const o = screen === 'ninja' && N && N.mate ? N.mate : cur(); return {svg:pic(o), eyes:o.eyes}; }};
})();
