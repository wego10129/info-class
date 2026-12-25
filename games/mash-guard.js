/* 亂敲鍵盤偵測（老師 2026-12-22）：所有打字遊戲共用。
   偵測到亂敲 → 強制暫停、說明原因、角色生氣；同一回合第 3 次 → 回關卡選單並警告。不存任何紀錄。
   各遊戲要做的事：
     MashGuard.init({active, ready, pause, resume, quit, face, mode})   mode：'en'（預設）、'keys'（練特殊鍵）、'ime'（注音、標點）
     MashGuard.round()   新的一局開始（次數歸零）
     MashGuard.ok()      學生打對了一個鍵（或一段）
     MashGuard.busy      警告畫面開著（各遊戲的「視窗失焦暫停」要略過） */
(function(){
  /* 可調整的門檻：WINDOW 毫秒內按了 LIMIT 個鍵以上、打對的不到 GOOD_RATE；或很多鍵同時拍下去 */
  const WINDOW = 2000, LIMIT = {en:12, keys:12, ime:18}, GOOD_RATE = .3;
  const SLAP_KEYS = 4, SLAP_MS = 60, SLAP_WINDOW = 4000, SLAP_TIMES = 2;
  const MAX = 3, WAIT = 3, WAIT_LAST = 5;

  let cfg = null, keys = [], oks = [], slaps = [], slapAt = 0, count = 0, pending = null, poll = 0, timer = 0, el = null;
  const G = window.MashGuard = {
    busy:false,
    init(c){ cfg = c; },
    round(){ count = 0; reset(); },
    ok(){ if (!G.busy) oks.push(performance.now()); },
    get count(){ return count; }
  };
  function reset(){ keys = []; oks = []; slaps = []; slapAt = 0; pending = null; clearInterval(poll); poll = 0; }

  /* ---------- 偵測 ---------- */
  const isMod = code => /^(Shift|Control|Alt|Meta|OS)/.test(code);
  function onKey(e){
    if (G.busy){ e.preventDefault(); e.stopImmediatePropagation(); return; }   /* 警告畫面開著：鍵盤全部不算，也不能用鍵盤按掉 */
    if (!cfg || e.repeat || !cfg.active()) return;
    const mode = typeof cfg.mode === 'function' ? cfg.mode() : cfg.mode || 'en';
    if (mode !== 'keys' && (isMod(e.code) || e.code === 'Backspace')) return;   /* 打字遊戲：改錯、按住 Ctrl 不算 */
    const now = performance.now();
    keys.push({t:now, code:e.code}); keys = keys.filter(k => now - k.t <= WINDOW);
    oks = oks.filter(t => now - t <= WINDOW);

    const near = new Set(keys.filter(k => now - k.t <= SLAP_MS && !isMod(k.code)).map(k => k.code));
    if (near.size >= SLAP_KEYS && now - slapAt > 300){ slapAt = now; slaps.push(now); }
    slaps = slaps.filter(t => now - t <= SLAP_WINDOW);

    if (slaps.length >= SLAP_TIMES) trigger('好幾個鍵一起按下去，像是用手掌拍鍵盤。');
    else if (keys.length >= (LIMIT[mode] || LIMIT.en) && oks.length < keys.length * GOOD_RATE)
      trigger(`${WINDOW / 1000} 秒內按了 ${keys.length} 個鍵，大部分都不對。`);
    if (G.busy){ e.preventDefault(); e.stopImmediatePropagation(); }
  }
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('keyup', e => { if (G.busy){ e.preventDefault(); e.stopImmediatePropagation(); } }, true);

  /* 剛好在換題的空檔：等可以暫停了再暫停 */
  function trigger(why){
    pending = why;
    const go = () => {
      if (!pending || G.busy || !cfg.active()){ clearInterval(poll); poll = 0; return; }
      if (cfg.ready && !cfg.ready()) return;
      const w = pending; reset(); stop(w);   /* 觸發的那一下也不讓遊戲收到（見 onKey） */
    };
    go(); if (pending && !poll) poll = setInterval(go, 100);
  }

  /* ---------- 警告畫面 ---------- */
  const CSS = `#mashCover{position:fixed;inset:0;z-index:60;background:#1B2836;color:#fff;display:flex;align-items:safe center;justify-content:safe center;overflow:auto;padding:16px;text-align:center}
#mashCover[hidden]{display:none}
#mashCover .mg-box{margin:auto;max-width:560px;display:flex;flex-direction:column;align-items:center;gap:10px}
#mashCover .mg-face{position:relative;width:min(190px,28vh);height:min(190px,28vh);animation:mg-shake .5s ease-in-out 3}
#mashCover .mg-face svg{width:100%;height:100%;overflow:visible}
#mashCover h2{margin:0;font-size:clamp(28px,5.5vh,44px);line-height:1.25;color:#FFE066}
#mashCover p{margin:0;font-size:clamp(17px,2.6vh,22px);line-height:1.6;font-weight:700}
#mashCover .mg-n{color:#FF9A9E}
#mashCover button{font-family:inherit;font-size:22px;font-weight:900;line-height:1.2;min-height:56px;padding:12px 28px;margin-top:6px;border:3px solid #fff;border-radius:14px;background:#FFE066;color:#1B2836;cursor:pointer}
#mashCover button:disabled{background:#94A3B8;cursor:default}
#mashCover .mg-num{font-size:clamp(80px,18vh,150px);font-weight:900;line-height:1;color:#FFE066}
@keyframes mg-shake{0%,100%{transform:rotate(0)}25%{transform:rotate(-7deg)}75%{transform:rotate(7deg)}}
@media (prefers-reduced-motion:reduce){#mashCover .mg-face{animation:none}}`;

  /* 沒有角色的遊戲（鍵盤小勇士、語詞）：鍵盤小精靈 */
  const KEYCAP = {svg:`<svg viewBox="0 0 100 100"><rect x="8" y="14" width="84" height="80" rx="18" fill="#94A3B8" stroke="#1B2836" stroke-width="4"/>
    <rect x="17" y="18" width="66" height="62" rx="14" fill="#fff" stroke="#1B2836" stroke-width="3"/>
    <circle cx="36" cy="46" r="6" fill="#1B2836"/><circle cx="64" cy="46" r="6" fill="#1B2836"/></svg>`, eyes:[36, 46, 64, 46]};

  /* 在角色身上加生氣的臉：紅臉、斜眉毛、嘟嘴、青筋、冒氣。eyes＝兩隻眼睛在 SVG 裡的座標 */
  function angry(face){
    const f = face && face.svg ? face : KEYCAP, [x1, y1, x2, y2] = f.eyes;
    const u = (x2 - x1) / 16, ink = '#1B2836', my = (y1 + y2) / 2, mx = (x1 + x2) / 2;
    const line = (d, c, w) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    const brow = (ax, ay, bx, by) => { const d = `M${ax} ${ay} L${bx} ${by}`; return line(d, '#fff', 6.4 * u) + line(d, ink, 4 * u); };
    const vx = x2 + 11 * u, vy = y2 - 19 * u, s = 5 * u;
    const vein = `M${vx - s} ${vy - s * .4} q${s * .8} 0 ${s * .6} ${-s * .8} M${vx + s * .4} ${vy - s * 1.2} q0 ${s * .8} ${s * .8} ${s * .6} M${vx + s * 1.2} ${vy + s * .4} q${-s * .8} 0 ${-s * .6} ${s * .8} M${vx - s * .2} ${vy + s * 1.2} q0 ${-s * .8} ${-s * .8} ${-s * .6}`;
    const puff = (x, y) => `<g fill="#fff" stroke="${ink}" stroke-width="${1.2 * u}"><circle cx="${x}" cy="${y}" r="${4 * u}"/><circle cx="${x + 5 * u}" cy="${y - 3 * u}" r="${3 * u}"/></g>`;
    const extra = `<g class="mg-angry">
      <ellipse cx="${x1 - 3 * u}" cy="${my + 8 * u}" rx="${5 * u}" ry="${3 * u}" fill="#E5484D" opacity=".75"/>
      <ellipse cx="${x2 + 3 * u}" cy="${my + 8 * u}" rx="${5 * u}" ry="${3 * u}" fill="#E5484D" opacity=".75"/>
      ${brow(x1 - 7 * u, y1 - 13 * u, x1 + 6 * u, y1 - 7 * u)}${brow(x2 + 7 * u, y2 - 13 * u, x2 - 6 * u, y2 - 7 * u)}
      <ellipse cx="${mx}" cy="${my + 14 * u}" rx="${8 * u}" ry="${5.5 * u}" fill="#7F1D1D" stroke="#fff" stroke-width="${1.6 * u}"/>
      ${line(vein, '#fff', 4.6 * u)}${line(vein, '#E5484D', 2.6 * u)}
      ${puff(x1 - 25 * u, y1 - 20 * u)}${puff(x2 + 22 * u, y2 - 32 * u)}</g>`;
    return f.svg.replace(/<\/svg>\s*$/, extra + '</svg>');
  }

  function cover(){
    if (el) return el;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    el = document.createElement('div'); el.id = 'mashCover'; el.hidden = true;
    el.setAttribute('role', 'alertdialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', '亂敲鍵盤警告');
    document.body.appendChild(el); return el;
  }
  /* 按鈕要等幾秒才能按：讓學生先看完說明 */
  const getFace = () => { try{ return cfg.face && cfg.face(); }catch(e){ return null; } };
  function panel(face, head, lines, btn, wait, onClick){
    const c = cover(); clearInterval(timer);
    c.innerHTML = `<div class="mg-box"><div class="mg-face" aria-hidden="true">${angry(face)}</div><h2>${head}</h2>${lines}<button type="button" disabled></button></div>`;
    c.hidden = false;
    const b = c.querySelector('button'); let n = wait;
    const draw = () => { b.textContent = n > 0 ? `${btn}（${n}）` : btn; b.disabled = n > 0; };
    draw(); timer = setInterval(() => { n--; draw(); if (n <= 0) clearInterval(timer); }, 1000);
    b.onclick = onClick;
  }

  let why = '';
  function stop(w){
    why = w; count++; G.busy = true;
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();   /* 停掉正在打的字 */
    if (count >= MAX){
      const face = getFace();   /* 回選單前先記下是哪個角色 */
      cfg.quit();
      panel(face, '這一局結束了！', `<p>亂敲鍵盤 <span class="mg-n">${MAX} 次</span>，所以回到關卡選單，這一局不算成績。</p><p>亂敲會弄壞鍵盤，也練不到打字。<br>下一次請看清楚題目，一個一個按。</p>`,
        '我知道了，不再亂敲', WAIT_LAST, close);
    } else { cfg.pause(); ask(); }
  }
  function ask(){
    panel(getFace(), '不可以亂敲鍵盤！', `<p>${why}<br>遊戲先暫停。</p><p>這一局第 <span class="mg-n">${count}</span> 次，第 ${MAX} 次會回到關卡選單。</p><p>看清楚題目，一個一個按。</p>`,
      '我知道了，繼續', WAIT, countdown);
  }
  function countdown(){
    const c = cover(); clearInterval(timer);
    let n = 3; const draw = () => { c.innerHTML = `<div class="mg-box"><p>準備好，要繼續囉！</p><div class="mg-num">${n}</div></div>`; };
    draw(); timer = setInterval(() => { n--; if (n > 0) return draw(); close(); cfg.resume(); }, 1000);
    c.dataset.counting = '1';
  }
  function close(){ clearInterval(timer); const c = cover(); c.hidden = true; delete c.dataset.counting; G.busy = false; reset(); }
  /* 倒數時切到別的視窗：回到上一步，不要在看不到的時候開始跑 */
  window.addEventListener('blur', () => { if (G.busy && el && el.dataset.counting){ delete el.dataset.counting; ask(); } });
})();
