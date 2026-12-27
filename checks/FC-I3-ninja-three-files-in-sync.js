// FC-I3 打字忍者四檔（typing-ninja、punctuation、keyboard-hero、zhuyin）只能差第 2、6 行：改了一檔沒同步其他檔就算錯
const fs = require('fs'), path = require('path');
const L = require('./lib');
const FILES = ['typing-ninja', 'punctuation', 'keyboard-hero', 'zhuyin'].map(function (n) { return 'games/ninja/' + n + '.html'; });
const lines = FILES.map(function (f) { return fs.readFileSync(path.join(L.ROOT, f), 'utf8').split('\n'); });
const base = lines[0];
for (let k = 1; k < lines.length; k++) {
  if (lines[k].length !== base.length) L.fail(FILES[k] + ' 行數是 ' + lines[k].length + '，和 ' + FILES[0] + '（' + base.length + '）不同');
  const n = Math.min(lines[k].length, base.length);
  let shown = 0;
  for (let i = 0; i < n; i++) {
    if (i === 1 || i === 5) continue; // 第 2、6 行（0 起算是 1、5）允許不同
    if (lines[k][i] !== base[i]) {
      if (shown++ < 3) L.fail(FILES[k] + ' 第 ' + (i + 1) + ' 行和 ' + FILES[0] + ' 不同：' + lines[k][i].slice(0, 60));
    }
  }
}
L.finish('FC-I3', '打字忍者四檔除了第 2、6 行外完全一致');
