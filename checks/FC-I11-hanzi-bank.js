// FC-I11 國字打字起步的雙字詞：注音不能用到那一週還沒學的按鍵；驗詞工具不能把打錯、選過字的詞記成「免選字」。
const fs = require('fs'), path = require('path'), url = require('url'), L = require('./lib');
global.window = {};
require('../data/hanzi-data.js');
const H = window.HANZI, zy = fs.readFileSync(path.join(L.ROOT, 'games/ninja/zhuyin.js'), 'utf8');
const les = (zy.match(/const LESSONS = \[([^\]]+)\]/) || ['', ''])[1].match(/[ㄅ-ㄩ]+/g) || [];
if (les.join() !== H.lessons.join()) L.fail('每週的按鍵和 games/ninja/zhuyin.js 的 LESSONS 不一樣');
const SYL = /^[ㄅ-ㄙ]?[ㄧㄨㄩ]?[ㄚ-ㄦ]?[ˊˇˋ˙]?$/, seen = {};
H.words.forEach(function (x) {
  if (seen[x.w]) L.fail('「' + x.w + '」重複了'); seen[x.w] = 1;
  if (!/^[\u4e00-\u9fff]{2}$/.test(x.w) || x.z.length !== 2) L.fail('「' + x.w + '」不是兩個字配兩個注音');
  x.z.forEach(function (s) { if (!SYL.test(s) || !/[ㄅ-ㄩ]/.test(s)) L.fail('「' + x.w + '」的注音寫錯：' + s); });
  const n = H.weekOf(x.z);
  if (n !== x.ls) L.fail('「' + x.w + '」放在 0-' + (x.ls + 1) + '，但它的按鍵要到 0-' + (n + 1) + ' 才學完（或更早就能打）');
});
H.lessons.forEach(function (k, i) { const n = H.words.filter(function (x) { return x.ls === i; }).length; if (n < 10) L.fail('0-' + (i + 1) + ' 只有 ' + n + ' 個詞，不到一關的 10 題'); });

(async function () {
  const b = await L.launch(), pg = await b.newPage({viewport: {width: 1366, height: 768}});
  pg.on('pageerror', function (e) { L.fail('程式錯誤：' + e.message); });
  await pg.route(/^https?:/, function (r) { r.abort(); });
  await pg.goto(url.pathToFileURL(path.join(L.ROOT, 'teacher/hanzi-wordtest.html')).href);
  const cdp = await pg.context().newCDPSession(pg);
  const cur = function () { return pg.evaluate('cur && cur.w'); }, res = function (w) { return pg.evaluate(function (w) { return R[w] ? R[w].r : ''; }, w); };
  // 用瀏覽器的組字事件模擬輸入法：先組字、再送出
  const type = async function (t, down) {
    await cdp.send('Input.imeSetComposition', {text: t, selectionStart: t.length, selectionEnd: t.length});
    if (down) await pg.keyboard.press('ArrowDown');
    await cdp.send('Input.insertText', {text: t}); await pg.waitForTimeout(60);
  };
  const next = function () { return pg.waitForTimeout(520); };
  let w = await cur(); await type(w); if (await res(w) !== 'ok') L.fail('打對了卻沒有記成免選字'); await next(); if (await cur() === w) L.fail('打對了沒有換下一個詞');
  w = await cur(); await type(w, true); if (await res(w) !== 'pick') L.fail('按 ↓ 選字才對的詞，不能記成免選字'); await next();
  w = await cur();
  await type('abc'); if (await res(w) || !/英文/.test(await pg.textContent('#msg'))) L.fail('打出英文時要提醒切到「中」，不能記錄');
  await type('ㄐㄧ'); if (await res(w) || !/注音/.test(await pg.textContent('#msg'))) L.fail('注音沒拼完時不能記錄');
  await type('錯字'); if (await res(w) || !await pg.isVisible('#again')) L.fail('出現別的字時，要先讓老師選，不能直接記錄');
  await pg.click('#again'); await type(w); if (await res(w) !== 'ok') L.fail('老師打錯後重打，打對了要算免選字'); await next();
  w = await cur(); await type('錯字'); await pg.click('#drop'); if (await res(w) !== 'drop') L.fail('按「不要這個詞」沒有記錄'); await next();
  if (!(await pg.inputValue('#out')).includes(w + '（出現錯字）')) L.fail('結果沒有寫出實際出現的字');
  await pg.reload(); if (await res(w) !== 'drop') L.fail('重新整理後，驗過的結果不見了');
  await b.close();
  L.finish('FC-I11', '國字打字起步的詞表和驗詞工具（' + H.words.length + ' 個詞）');
})().catch(function (e) { console.error(e); process.exit(1); });
