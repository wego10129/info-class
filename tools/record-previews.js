/* 「看玩法」預覽影片錄影腳本（老師 2026-12-08）
   用途：遊戲畫面改版後，重新錄關卡選單浮動視窗裡的玩法影片（assets/previews/*.mp4、*.jpg）
   需要：Node.js、Playwright（含 Chromium）、ffmpeg。網站本身不會用到這個檔案。
   執行：在 repo 根目錄 node tools/record-previews.js            → 全部重錄
                      node tools/record-previews.js en-meteor  → 只錄指定的幾段
   做法：用示範模式（#demo，紀錄不保存）打開遊戲，讓電腦自己玩；右下角放一顆放大的鍵帽，按哪個鍵就亮哪個鍵，
         學生不用看字也看得懂。錄好後裁掉倒數，轉成 H.264 MP4（iPad Safari 也能播）。 */
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'assets', 'previews');
const url = p => 'file://' + path.join(ROOT, p);
const EN = 'games/ninja/typing-ninja.html#keys=asdfghjkl&lv=l1,l2,w,m,n,race&demo';
const ZY = 'games/ninja/zhuyin.html#keys=' + encodeURIComponent('ㄐㄑㄒㄧㄨㄩㄍㄎㄏㄚㄛㄜㄝˊˇˋ') + '&lv=l1,l2,w,m,n,race&demo';
const PU = 'games/ninja/punctuation.html#keys=' + encodeURIComponent('，。？！') + '&demo';
const KE = 'games/ninja/keyboard-hero.html#keys=' + encodeURIComponent('⎋⇥⇪⇧␣') + '&demo';

/* 每一段：id＝檔名；page＝網址；start＝開始遊戲的程式；bot＝怎麼找「下一個要按的字」；send＝怎麼按（預設英文字母；punc＝全形標點，鍵帽寫 Ctrl ＋ ,；special＝重要按鍵；zy＝注音）；sec＝影片長度（秒）；crf＝畫質（越大檔案越小，畫面很花的才調高） */
const CLIPS = [
  {id:'en-l1',     page:EN, start:"startDrill(1)",           bot:'drill',  sec:12},
  {id:'en-l2',     page:EN, start:"startDrill(2, 0)",        bot:'drill',  sec:12},
  {id:'en-mole',   page:EN, start:"startNinja('novice','w')", bot:'ninja', sec:14},
  {id:'en-meteor', page:EN, start:"startNinja('novice','m')", bot:'ninja', sec:14},
  {id:'en-ninja',  page:EN, start:"startNinja('novice','n')", bot:'ninja', sec:14},
  {id:'en-race',   page:EN, start:"startRace('novice')",      bot:'race',  sec:14},
  {id:'en-hurdle', page:'games/race/race.html#keys=asdfghjkl&t=1&demo', start:"document.getElementById('goBtn').click()", bot:'hurdle', sec:14, crf:34},
  {id:'zy-l1',     page:ZY, start:"startDrill(1)",            bot:'drill', send:'zy', sec:12},
  {id:'zy-l2',     page:ZY, start:"ZYX.skipMate(); startDrill(2, 2)", bot:'drill', send:'zy', sec:14},
  {id:'zy-mole',   page:ZY, start:"ZYX.skipMate(); startNinja('novice','w')", bot:'ninja', send:'zy', sec:14},
  {id:'zy-meteor', page:ZY, start:"ZYX.skipMate(); startNinja('novice','m')", bot:'ninja', send:'zy', sec:14},
  {id:'zy-ninja',  page:ZY, start:"ZYX.skipMate(); startNinja('novice','n')", bot:'ninja', send:'zy', sec:14},
  {id:'zy-race',   page:ZY, start:"ZYX.skipMate(); startRace('novice')", bot:'race',  send:'zy', sec:14},
  {id:'punc-l1',    page:PU, start:"startDrill(1)",            bot:'drill', send:'punc', sec:14},
  {id:'punc-l2',    page:PU, start:"startDrill(2, 0)",         bot:'drill', send:'punc', sec:14},
  {id:'punc-ninja', page:PU, start:"startNinja('novice','n')", bot:'ninja', send:'punc', sec:14},
  {id:'punc-boss',  page:PU, start:"startBoss()",              bot:'boss',  send:'punc', sec:16},
  {id:'key-l1',     page:KE, start:"startDrill(1)",            bot:'drill', send:'special', sec:14},
  {id:'key-l2',     page:KE, start:"startDrill(2)",            bot:'drill', send:'special', sec:14},
  {id:'key-virus',  page:KE, start:"startNinja('novice','n')", bot:'virus', send:'special', sec:14},
  {id:'en-maze',   page:'games/maze/maze.html#keys=asdfghjkl&demo', start:"MAZE_TEST.startMap(MAZE_TEST.LEVELS[0], 0)", bot:'maze', sec:16},
  {id:'en-fireworks', page:'games/fireworks/fireworks.html#keys=asdfghjkl&demo', start:"document.querySelector('[data-len=\"2\"]').click(); document.querySelector('[data-st=\"0\"]').click()", bot:'fireworks', sec:14, crf:32},
  {id:'en-gulu',   page:'games/gulu/gulu.html#demo', start:"document.querySelector('#tOut').click(), document.querySelector('[data-i=wave]').click(), document.querySelector('[data-go=wave]').click()", bot:'gulu', sec:16, crf:32},
];

/* 頁面裡：遊戲可以開始打字了嗎？下一個要按的字是什麼？（每個遊戲的狀態變數不一樣） */
const BOTS = {
  drill:  "(typeof D !== 'undefined' && D && !D.locked && !D.over) ? (D.word || '').slice(D.pos) : ''",
  /* 打敵人：打字欄位已經打的字是哪個敵人的開頭，就接著打完；沒有就打最早出現的敵人 */
  ninja:  `(() => { if (typeof N === 'undefined' || !N || N.locked || N.over) return ''; const v = (document.getElementById('tin') || {}).value || '';
    const es = N.es.filter(e => !e.heart && !e.dead).sort((a, b) => a.start - b.start), e = es.find(e => v && e.word.startsWith(v)) || es[0];
    return e ? e.word.slice(e.word.startsWith(v) ? v.length : 0) : ''; })()`,
  race:   "(typeof RC !== 'undefined' && RC && !RC.locked && !RC.over) ? (RC.chunks[RC.ci] || '').slice(RC.got) : ''",
  /* 跨欄賽跑的程式包在函式裡，從畫面讀：倒數蓋板收起來以後，目前這一欄的題目扣掉已經打對的字 */
  hurdle: "(() => { const cd = document.getElementById('cd'), h = document.querySelector('#hurdles .hurdle.now .tag2'); if (!cd || !cd.hidden || !h) return ''; const ok = h.querySelector('.ok'); return h.textContent.slice(ok ? ok.textContent.length : 0); })()",
  /* 煙火大會：倒數蓋板收起來以後，題目扣掉已經打對的字 */
  fireworks: "(() => { const cd = document.getElementById('cd'), w = document.getElementById('word'); if (!cd || !cd.hidden || document.getElementById('scGame').hidden) return ''; const ok = w.querySelector('.ok'); return w.textContent.slice(ok ? ok.textContent.length : 0); })()",
  gulu: "(() => { const cd = document.getElementById('cd'), w = document.getElementById('word'); if (document.getElementById('scGame').hidden || !cd.hidden) return ''; const ok = w.querySelector('.ok').textContent; return w.textContent.slice(ok.length); })()",
  boss:   "(typeof B !== 'undefined' && B && !B.locked && !B.over && B.q) ? B.q.ans.slice(B.got) : ''",
  virus:  "(typeof N !== 'undefined' && N && !N.locked && !N.over && N.es[0]) ? N.es[0].tok : ''",
  /* 迷宮：往最近的寶石（撿完了就往出口）走，選第一步方向的路牌 */
  maze: `(() => { const G = MAZE_TEST.G; if (!G || G.locked || G.walking || G.done || !G.labels.length) return '';
    const m = G.mp.m, D4 = [[-1,0],[0,1],[1,0],[0,-1]], goal = (r, c) => G.gems.length ? G.gems.some(g => g[0] === r && g[1] === c) : m[r][c] === 'E';
    const seen = {}, q = []; G.labels.forEach(l => { const r = G.pos[0] + D4[l.dir][0], c = G.pos[1] + D4[l.dir][1]; q.push([r, c, l]); seen[r + ',' + c] = 1; });
    seen[G.pos[0] + ',' + G.pos[1]] = 1;
    while (q.length){ const [r, c, l] = q.shift(); if (goal(r, c)) return l.txt.slice(G.typed.length);
      D4.forEach(d => { const nr = r + d[0], nc = c + d[1]; if (m[nr] && m[nr][nc] && m[nr][nc] !== '#' && !seen[nr + ',' + nc]){ seen[nr + ',' + nc] = 1; q.push([nr, nc, l]); } }); }
    return G.labels[0].txt.slice(G.typed.length); })()`,
};

/* 這一局結束了嗎？（結束就停，影片不錄到成績畫面） */
const OVER = {drill:"typeof D !== 'undefined' && (!D || D.over)", ninja:"typeof N !== 'undefined' && !!N && N.over", virus:"typeof N !== 'undefined' && !!N && N.over", boss:"typeof B !== 'undefined' && !!B && B.over"};

/* 右下角的大鍵帽 */
const KEYCAP = `(() => { if (document.getElementById('pvKey')) return; const k = document.createElement('div'); k.id = 'pvKey';
  k.style.cssText = 'position:fixed;right:36px;bottom:28px;min-width:104px;height:104px;padding:0 14px;border:5px solid #1B2836;border-radius:20px;background:#fff;box-shadow:0 8px 0 #1B2836;display:grid;place-items:center;font:600 60px Fredoka,"Noto Sans TC",sans-serif;color:#1B2836;z-index:2147483647;transition:transform .08s,box-shadow .08s,background .08s;opacity:0;pointer-events:none';
  document.body.appendChild(k);
  window.pvPress = c => { k.textContent = c === ' ' ? '空白' : c.toUpperCase(); k.style.fontSize = c.length > 2 ? '34px' : '60px'; k.style.opacity = 1; k.style.background = '#FFE066'; k.style.transform = 'translateY(6px)'; k.style.boxShadow = '0 2px 0 #1B2836';
    setTimeout(() => { k.style.background = '#fff'; k.style.transform = ''; k.style.boxShadow = '0 8px 0 #1B2836'; }, 200); }; })()`;

const keyName = ch => ch === ' ' ? 'Space' : /^[a-z]$/i.test(ch) ? 'Key' + ch.toUpperCase() : ch;
/* 重要按鍵：題目符號 → Playwright 的按鍵名稱 */
const SPECIAL = {'⎋':'Escape', '⇥':'Tab', '⇪':'CapsLock', '⇧':'Shift', '␣':'Space', '⌫':'Backspace', '⌦':'Delete', '⏎':'Enter', '↑':'ArrowUp', '↓':'ArrowDown', '←':'ArrowLeft', '→':'ArrowRight'};
/* 鍵帽上寫什麼、怎麼按 */
async function hit(pg, clip, ch){
  const label = clip.send === 'punc' ? await pg.evaluate(c => PUNC[c] ? PUNC[c].how : c, ch) : clip.send === 'special' ? await pg.evaluate(c => KEYDEF[c] ? KEYDEF[c].name : c, ch) : ch;
  await pg.evaluate(c => window.pvPress(c), label); await pg.waitForTimeout(110);
  if (clip.send === 'punc') await pg.keyboard.insertText(ch);   /* 真的微軟注音要 Ctrl＋鍵再 Enter；錄影直接送出全形標點 */
  else if (clip.send === 'zy') await pg.keyboard.press(await pg.evaluate(z => Object.keys(ZYX.CODE).find(k => ZYX.CODE[k] === z), ch));   /* 注音：按那顆實體鍵 */
  else if (clip.send === 'special') await pg.keyboard.press(SPECIAL[ch] || ch);
  else await pg.keyboard.press(keyName(ch));
}

async function record(b, clip){
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pv-'));
  const ctx = await b.newContext({viewport:{width:1024, height:640}, recordVideo:{dir:tmp, size:{width:1024, height:640}}});
  const pg = await ctx.newPage(); const t0 = Date.now();
  await pg.goto(url(clip.page)); await pg.waitForTimeout(900);
  await pg.evaluate(() => { const s = document.getElementById('signWrap'); if (s) s.hidden = true; });
  await pg.evaluate(clip.start); await pg.evaluate(KEYCAP);
  let go = 0;
  for (let i = 0; i < 100 && !go; i++){ await pg.waitForTimeout(100); if (await pg.evaluate(BOTS[clip.bot])) go = Date.now(); }
  if (!go) throw new Error(clip.id + '：遊戲沒有開始（找不到要打的字）');
  let end = 0;
  while (Date.now() - go < clip.sec * 1000 + 500){
    if (OVER[clip.bot] && await pg.evaluate(OVER[clip.bot])){ end = Date.now(); break; }
    const w = await pg.evaluate(BOTS[clip.bot]);
    if (!w){ await pg.waitForTimeout(120); continue; }
    await pg.waitForTimeout(clip.bot === 'drill' || clip.bot === 'race' || clip.bot === 'hurdle' || clip.bot === 'fireworks' || clip.bot === 'gulu' ? 250 : 600);
    await hit(pg, clip, [...w][0]); await pg.waitForTimeout(clip.bot === 'maze' ? 700 : clip.send ? 650 : 330);
  }
  const vid = await pg.video().path(); await ctx.close();
  const ss = Math.max(0, (go - t0) / 1000 - 0.4).toFixed(2), len = end ? Math.min(clip.sec, (end - go) / 1000 + 0.2) : clip.sec;
  const mp4 = path.join(OUT, clip.id + '.mp4'), jpg = path.join(OUT, clip.id + '.jpg');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', ss, '-t', len.toFixed(2), '-i', vid, '-vf', 'scale=800:-2,fps=24',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-profile:v', 'main', '-crf', String(clip.crf || 28), '-an', '-movflags', '+faststart', mp4]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', '3', '-i', mp4, '-frames:v', '1', '-q:v', '5', jpg]);   /* 靜止畫面：減少動態效果時用 */
  fs.rmSync(tmp, {recursive:true, force:true});
  console.log('✓', clip.id, Math.round(fs.statSync(mp4).size / 1024) + ' KB');
}

(async () => {
  fs.mkdirSync(OUT, {recursive:true});
  const only = process.argv.slice(2), list = only.length ? CLIPS.filter(c => only.includes(c.id)) : CLIPS;
  if (!list.length) return console.log('沒有這個影片代號。可以用：' + CLIPS.map(c => c.id).join('、'));
  const b = await chromium.launch();
  for (const c of list){ try { await record(b, c); } catch (e){ console.log('✗', c.id, e.message); } }
  await b.close();
})();
