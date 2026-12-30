/* 關卡安排（老師 2026-11-02）：教師設定頁與「關卡安排」頁共用的關卡清單
   學生連結的 lv 參數：用逗號分開的關卡代號；有好幾級的關卡可以寫「代號.起始級」
   例：lv=n.brave → 只開第三關、從「勇者」開始；lv=l1,n → 第一關＋第三關
   沒有 lv＝全部關卡依序解鎖（和以前一樣）
   起始級：比起始級低的級數也打開（給卡關的學生退路），比起始級高的照常逐級解鎖
   關卡名稱不寫第幾關：編號依有開的關卡自動排（老師 2026-11-05）
   def:false＝預設不開，要老師勾選才出現（英文的打字忍者：三年級先不要露出忍者，老師 2026-11-03；字母打地鼠 2026-11-10） */
window.LEVELS = {
  en: {app:'英文打字', setup:'typing-setup.html', stages:[
    {id:'l1', name:'單一字母', desc:'一次一個字母，不限時、打對為止'},
    {id:'l2', name:'字母組合', desc:'三個小關：2 個 → 3 個 → 4～5 個字母，有星星與皇冠'},
    {id:'w', name:'字母打地鼠', desc:'地鼠從洞裡探出頭，在縮回去以前打出頭上的字母（三年級；預設不開，勾選才出現）', def:false, lv:[['novice','新手'],['brave','勇者'],['master','大師']]},
    {id:'m', name:'字母流星雨', desc:'流星上有字母，在掉到地上以前打出來（三年級建議）', lv:[['novice','新手'],['brave','勇者'],['master','大師']]},
    {id:'n', name:'打字忍者', desc:'敵人頭上有字母，打出來就擊退（四年級以上；預設不開，勾選才出現）', def:false, lv:[['novice','新手'],['brave','勇者'],['master','大師']]},
    {id:'race', name:'影子賽車', desc:'打對字母車子往前衝，和自己的最佳紀錄（影子車）比賽', lv:[['novice','新手盃'],['brave','勇者盃'],['master','大師盃']]},
    {id:'hurdle', name:'打字運動會・跨欄賽跑', desc:'題目固定，比誰最快跑完；打錯不扣命，跑進規定秒數打開隱藏選手（預設不開，勾選才出現；不算獎狀條件）', def:false},
    {id:'maze', name:'字母探險迷宮', desc:'打出路牌上的字母走迷宮、撿寶石；沒有生命，走完一張地圖就有星星（練習關完成後打開；預設不開，勾選才出現；不算獎狀條件）', def:false},
    {id:'fireworks', name:'世界煙火大會', desc:'打字放煙火，從台北出發一站一站點亮世界；不限時間、沒有生命，秒數只拿獎牌（練習關完成後打開；預設不開，勾選才出現；不算獎狀條件）', def:false},
    {id:'gulu', name:'咕嚕小隊・果凍大救援', desc:'三年級英文單字：打對 8 個單字，手臂伸到小島，再打一句英文救回夥伴；會用到全部的字母，不看老師選的字母（練習關完成後打開；預設不開，勾選才出現；不算獎狀條件）', def:false}]},
  /* 注音打字（2026-12-28）：pick＝關卡預設全部不開，一定要老師勾選（老師決定）；學生網址一定要有 lv */
  zy: {app:'注音打字', setup:'zhuyin-setup.html', pick:true, stages:[
    {id:'l1', name:'單一注音', desc:'一次一個注音或聲調，不限時、按對為止，鍵盤會亮燈', def:false},
    {id:'l2', name:'拼拼看', desc:'1～3 個小關，看選到的注音自動決定：兩個注音 → 三個注音（或兩個音連著打）→ 加上聲調；一聲最後按空白鍵', def:false},
    {id:'w', name:'注音打地鼠', desc:'敲滿目標隻數，看誰花最少秒數；地鼠時間到會縮回洞裡，沒敲到不扣生命', def:false, lv:[['novice','新手'],['brave','勇者'],['master','大師']]},
    {id:'m', name:'注音流星雨', desc:'流星上有注音，在掉到地上以前按出來', def:false, lv:[['novice','新手'],['brave','勇者'],['master','大師']]},
    {id:'n', name:'注音忍者', desc:'敵人頭上有注音，按出來就擊退（四年級以上）', def:false, lv:[['novice','新手'],['brave','勇者'],['master','大師']]},
    {id:'race', name:'影子賽車', desc:'按對注音車子往前衝，和自己的最佳紀錄（影子車）比賽；沒有生命', def:false, lv:[['novice','新手盃'],['brave','勇者盃'],['master','大師盃']]}]},
  punc: {app:'標點符號大挑戰', setup:'punct-setup.html', stages:[
    {id:'l1', name:'單一符號', desc:'一次一個標點，不限時、打對為止'},
    {id:'l2', name:'譜面分歧', desc:'三個小關：一次 1 個 → 2 個 → 3～4 個標點，連續答對升階'},
    {id:'n', name:'標點忍者', desc:'敵人頭上有標點，打出來就擊退', lv:[['novice','新手'],['brave','勇者'],['master','大師']]},
    {id:'boss', name:'魔王戰', desc:'句子填空，填對標點才打得到魔王、擋得住火球'}]},
  key: {app:'重要按鍵練習', setup:'keyboard.html', stages:[
    {id:'l1', name:'單一按鍵', desc:'看電腦畫面的情境，按下可以解決的鍵'},
    {id:'l2', name:'鍵盤偵探', desc:'比一比「之前」「之後」兩個畫面，推出按了哪個鍵'},
    {id:'n', name:'病毒來襲', desc:'病毒爬向電腦，看情境按對的鍵擊退', lv:[['novice','小兵'],['brave','勇士'],['master','傳奇勇者']]}]},
};
/* 文字 → {l1:true, n:'brave', …}；空白或看不懂＝null（全部依序） */
window.lvParse = function(kind, s){
  const K = LEVELS[kind]; if (!K || !s) return null; const o = {};
  String(s).split(/[,\s]+/).forEach(t => { const [id, v] = t.split('.'); const st = K.stages.find(x => x.id === id); if (!st) return;
    o[id] = st.lv && st.lv.some(l => l[0] === v) ? v : true; });
  return Object.keys(o).length ? o : null;
};
/* {…} → 文字（依關卡順序；從最低一級開始的不寫級數） */
window.lvString = function(kind, o){
  const K = LEVELS[kind]; if (!K || !o) return '';
  return K.stages.filter(st => o[st.id]).map(st => st.id + (st.lv && typeof o[st.id] === 'string' && o[st.id] !== st.lv[0][0] ? '.' + o[st.id] : '')).join(',');
};
/* 預設開哪些關卡（def:false 的不開） */
window.lvDefault = function(kind){ const K = LEVELS[kind]; const o = {}; K.stages.forEach(st => { if (st.def !== false) o[st.id] = true; }); return o; };
/* 依有開的關卡自動編號（老師 2026-11-05）：{l1:'第一關', …} */
const CN_ = ['','一','二','三','四','五','六','七','八','九','十'];
window.lvNumbers = function(kind, s){ const K = LEVELS[kind], o = lvParse(kind, s) || lvDefault(kind), r = {};
  K.stages.filter(st => o[st.id]).forEach((st, i) => r[st.id] = '第' + CN_[i + 1] + '關'); return r; };
/* 給老師看的一句話：第一關 單一字母 → 第二關 字母組合 → … */
window.lvText = function(kind, s){
  if (LEVELS[kind].pick && !lvParse(kind, s)) return '還沒有選關卡';
  const K = LEVELS[kind], o = lvParse(kind, s), use = o || lvDefault(kind), no = lvNumbers(kind, s);
  const list = K.stages.filter(st => use[st.id]).map(st => {
    const from = st.lv && typeof use[st.id] === 'string' && use[st.id] !== st.lv[0][0] ? `（從「${st.lv.find(l => l[0] === use[st.id])[1]}」開始）` : '';
    return `${no[st.id]} ${st.name}${from}`; }).join(' → ');
  return (o ? '只開放：' : '預設，依序解鎖：') + list;
};
