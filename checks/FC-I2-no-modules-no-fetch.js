// FC-I2 網頁不能用 ES modules（<script type="module">、import/export）和 fetch()：
// 教師下載版要能從檔案（file://）直接打開，module 和 fetch 在 file:// 都會被瀏覽器擋掉
const fs = require('fs'), path = require('path');
const L = require('./lib');
L.walk(['.html', '.js']).forEach(function (rel) {
  const src = fs.readFileSync(path.join(L.ROOT, rel), 'utf8')
    .replace(/<!--[\s\S]*?-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/.*$/gm, '$1');
  if (/<script[^>]*type\s*=\s*["']module["']/i.test(src)) L.fail(rel + ' 使用 <script type="module">');
  if (/^\s*(import\s+[\w{*][^;\n]*\sfrom\s+['"]|export\s+(default|const|function|class|let|var)\b)/m.test(src)) L.fail(rel + ' 使用 ES module 的 import／export');
  if (/\bfetch\s*\(/.test(src)) L.fail(rel + ' 使用 fetch()');
});
L.finish('FC-I2', '不用 ES modules 和 fetch()');
