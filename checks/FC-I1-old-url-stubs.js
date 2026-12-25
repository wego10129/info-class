// FC-I1 舊網址不能失效：根目錄的 13 個轉頁小檔都要在，會把 ?search 和 #hash 一起帶過去，而且目標檔案存在
// （學生桌面上的捷徑檔改不了；規格見 docs/url-contract.md）
const fs = require('fs'), path = require('path');
const L = require('./lib');
const MAP = {
  'keyboard.html': 'teacher/keyboard.html', 'typing-setup.html': 'teacher/typing-setup.html',
  'punct-setup.html': 'teacher/punct-setup.html', 'words-setup.html': 'teacher/words-setup.html',
  'levels.html': 'teacher/levels.html',
  'typing-ninja.html': 'games/ninja/typing-ninja.html', 'punctuation.html': 'games/ninja/punctuation.html',
  'keyboard-hero.html': 'games/ninja/keyboard-hero.html',
  'keyboard-w1.html': 'games/weekly-keys/keyboard-w1.html', 'keyboard-w2.html': 'games/weekly-keys/keyboard-w2.html',
  'keyboard-w3.html': 'games/weekly-keys/keyboard-w3.html',
  'race.html': 'games/race/race.html', 'words.html': 'games/words/words.html'
};
Object.keys(MAP).forEach(function (old) {
  const f = path.join(L.ROOT, old);
  if (!fs.existsSync(f)) { L.fail('舊網址 ' + old + ' 不見了（轉頁小檔不可以刪）'); return; }
  const s = fs.readFileSync(f, 'utf8');
  const m = s.match(/location\.replace\(\s*'([^']+)'\s*\+\s*location\.search\s*\+\s*location\.hash\s*\)/);
  if (!m) L.fail(old + ' 沒有用 location.replace(目標 + location.search + location.hash) 轉頁，網址參數會掉');
  else if (m[1] !== MAP[old]) L.fail(old + ' 轉去 ' + m[1] + '，應該是 ' + MAP[old]);
  if (!fs.existsSync(path.join(L.ROOT, MAP[old]))) L.fail(old + ' 的目標檔案 ' + MAP[old] + ' 不存在');
});
L.finish('FC-I1', '舊網址轉頁小檔都在、會帶參數、目標存在');
