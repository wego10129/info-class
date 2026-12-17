// FC-I4 桌機常見螢幕（1366×768、1280×720、1920×1080）每個頁面都不能出現橫向捲動
// （info-class 以 Win11 桌上型電腦為主）
const path = require('path');
const L = require('./lib');
const VIEWPORTS = [{ width: 1366, height: 768 }, { width: 1280, height: 720 }, { width: 1920, height: 1080 }];

(async function () {
  const pages = L.walk(['.html']).filter(function (r) { return !L.isStub(r); });
  const browser = await L.launch();
  for (const vp of VIEWPORTS) {
    const page = await browser.newPage({ viewport: vp });
    for (const rel of pages) {
      await page.goto('file://' + path.join(L.ROOT, rel));
      await page.waitForTimeout(400);
      const over = await page.evaluate(function () { return Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth; });
      if (over > 0) L.fail(rel + ' 在 ' + vp.width + '×' + vp.height + ' 出現橫向捲動（多了 ' + over + 'px）');
    }
    await page.close();
  }
  await browser.close();
  L.finish('FC-I4', '桌機寬度不橫向捲動（' + pages.length + ' 頁 × ' + VIEWPORTS.length + ' 種尺寸）');
})().catch(function (e) { console.error(e); process.exit(1); });
