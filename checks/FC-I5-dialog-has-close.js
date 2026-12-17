// FC-I5 每個 <dialog>（小問號說明視窗等）打開後都要有看得到、至少 32px 的關閉鈕（.x 或 aria-label=關閉），
// 按下去要真的關掉，而且視窗不能超出螢幕
const fs = require('fs'), path = require('path');
const L = require('./lib');
const vp = { width: 1280, height: 720 };

(async function () {
  const pages = L.walk(['.html']).filter(function (r) {
    return !L.isStub(r) && /<dialog\b/.test(fs.readFileSync(path.join(L.ROOT, r), 'utf8'));
  });
  const browser = await L.launch();
  const page = await browser.newPage({ viewport: vp });
  let count = 0;
  for (const rel of pages) {
    await page.goto('file://' + path.join(L.ROOT, rel));
    await page.waitForTimeout(300);
    const ids = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('dialog'), function (d, i) { return d.id || ('#' + i); }); });
    for (let i = 0; i < ids.length; i++) {
      count++;
      const tag = rel + ' 的 dialog ' + ids[i];
      const st = await page.evaluate(function (i) {
        const d = document.querySelectorAll('dialog')[i];
        d.showModal();
        const x = d.querySelector('.x, [aria-label="關閉"]');
        const r = x && x.getBoundingClientRect(), b = d.getBoundingClientRect();
        return { hasX: !!x, w: r && r.width, h: r && r.height,
                 inView: !!r && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight,
                 boxIn: b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight + 1 };
      }, i);
      if (!st.hasX) L.fail(tag + ' 沒有關閉鈕（.x 或 aria-label=關閉）');
      else {
        if (st.w < 32 || st.h < 32) L.fail(tag + ' 關閉鈕太小（' + Math.round(st.w) + '×' + Math.round(st.h) + '）');
        if (!st.inView) L.fail(tag + ' 關閉鈕跑到畫面外');
        try { await page.click('dialog[open] .x, dialog[open] [aria-label="關閉"]', { timeout: 3000 }); }
        catch (e) { L.fail(tag + ' 關閉鈕按不到'); }
        const still = await page.evaluate(function (i) { return document.querySelectorAll('dialog')[i].open; }, i);
        if (still) { L.fail(tag + ' 按關閉鈕後沒有關掉'); await page.evaluate(function (i) { document.querySelectorAll('dialog')[i].close(); }, i); }
      }
      if (!st.boxIn) L.fail(tag + ' 視窗超出 ' + vp.width + '×' + vp.height + ' 螢幕範圍');
      await page.evaluate(function (i) { const d = document.querySelectorAll('dialog')[i]; if (d.open) d.close(); }, i);
    }
  }
  await browser.close();
  L.finish('FC-I5', '每個 <dialog> 都有可按的關閉鈕（共 ' + count + ' 個）');
})().catch(function (e) { console.error(e); process.exit(1); });
