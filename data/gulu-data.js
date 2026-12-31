/* 咕嚕小隊題庫（window.GULU）。單字：老師提供的三年級課本單字表，和煙火大會三年級題庫相同。
   words＝第一組固定 8 題；more＝第一組沒用到的字，拿到金牌後的第二組會先出這些字，再用第一組補到 8 題。
   sents（句子）：取自三年級課本 Come On Unit 3～4 的句子（老師 2026-12-31 指定），中文是我們加的。
     沒有選有逗號、撇號（don't、isn't）的句子，因為鍵盤教學還沒教。
     換句子只要改這個檔：第一句是第一次救人用的，其餘給金冠王句子試煉。句首大寫、單字間一個空白、句尾 . 或 ? */
window.GULU = {
  wave: {name:'浪花島',
    words:[['eyes','眼睛'], ['nose','鼻子'], ['neck','脖子'], ['hands','手'], ['legs','腿'], ['read','閱讀'], ['swim','游泳'], ['cook','煮飯']],
    more:[['head','頭'], ['ears','耳朵'], ['mouth','嘴巴'], ['feet','腳'], ['drive','開車'], ['wink','眨眼']],
    sents:[['I like dogs.','我喜歡狗。'], ['Do you like bears?','你喜歡熊嗎？'], ['I like lions.','我喜歡獅子。']]},
  rainbow: {name:'彩虹島',
    words:[['big','大的'], ['small','小的'], ['long','長的'], ['short','短的'], ['new','新的'], ['father','爸爸'], ['mother','媽媽'], ['sister','姊妹']],
    more:[['old','舊的']],
    sents:[['He is my friend.','他是我的朋友。'], ['I like cats.','我喜歡貓。'], ['Do you like lions?','你喜歡獅子嗎？']]},
  crayon: {name:'蠟筆島',
    words:[['bag','袋子'], ['desk','書桌'], ['chair','椅子'], ['map','地圖'], ['ruler','尺'], ['pencil','鉛筆'], ['eraser','橡皮擦'], ['crayon','蠟筆']],
    more:[],
    sents:[['I like birds.','我喜歡鳥。'], ['Are they oranges?','它們是柳橙嗎？'], ['Do you like zebras?','你喜歡斑馬嗎？']]},
  block: {name:'積木島',
    words:[['bike','腳踏車'], ['doll','娃娃'], ['robot','機器人'], ['train','火車'], ['puzzle','拼圖'], ['black','黑色'], ['pink','粉紅色'], ['purple','紫色']],
    more:[['brown','棕色'], ['white','白色'], ['orange','橘色']],
    sents:[['I like squirrels.','我喜歡松鼠。'], ['Are they carrots?','它們是紅蘿蔔嗎？'], ['Is it an orange?','它是柳橙嗎？']]},
  jam: {name:'果醬島',
    words:[['apple','蘋果'], ['banana','香蕉'], ['peach','桃子'], ['carrot','紅蘿蔔'], ['onion','洋蔥'], ['potato','馬鈴薯'], ['tomato','番茄'], ['egg','蛋']],
    more:[['cookie','餅乾']],
    sents:[['Is it a carrot?','它是紅蘿蔔嗎？'], ['Are they apples?','它們是蘋果嗎？'], ['Is it an onion?','它是洋蔥嗎？']]}
};
