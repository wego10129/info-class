/* 世界煙火大會的圖（老師 2026-12-22）：全部自己用向量畫，不用任何外部圖片或商標。
   前半段（8 位運動會選手和造型）複製自 ../race/race.html，那邊改角色時這裡要一起改。
   後半段：6 個城市背景、6 位煙火限定角色、每位兩套當地衣裝 */
const INK = '#1B2836';
/* 8 位選手：前 4 隻一開始就能選，後 4 隻是隱藏選手。viewBox 0 0 100 100，腳踩在 y=96 */
const MON = [
  {id:'goo', name:'咕嚕', c:'#22C3A6', d:'軟軟的果凍怪', svg:c => `
    <path d="M14 94 Q10 48 50 30 Q90 48 86 94 Q68 88 50 94 Q32 88 14 94 Z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M28 52 Q36 40 48 37" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>
    <path d="M50 30 Q46 18 54 10 Q58 22 50 30 Z" fill="${c}" stroke="${INK}" stroke-width="3"/>
    ${eyes(38, 62, 62, 62, 9)}<path d="M42 78 Q50 85 58 78" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`},
  {id:'horn', name:'角角', c:'#9466EE', d:'大眼睛、閃電角', svg:c => `
    <ellipse cx="36" cy="90" rx="10" ry="6" fill="${c}" stroke="${INK}" stroke-width="3.5"/><ellipse cx="64" cy="90" rx="10" ry="6" fill="${c}" stroke="${INK}" stroke-width="3.5"/>
    <path d="M44 30 L50 6 L56 30 Z" fill="#FFE066" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <circle cx="50" cy="58" r="30" fill="${c}" stroke="${INK}" stroke-width="4"/>
    <circle cx="50" cy="54" r="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/><circle cx="54" cy="55" r="6.5" fill="${INK}"/><circle cx="56" cy="52" r="2" fill="#fff"/>
    <path d="M38 76 Q50 72 62 76 L58 80 L54 76 L50 80 L46 76 L42 80 Z" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`},
  {id:'shadow', name:'影丸', c:'#2B3A55', d:'影子忍者怪', svg:c => `
    <path d="M30 40 L6 30 L12 44 L2 52 L30 50 Z" fill="#E5484D" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M26 94 Q20 60 30 38 Q50 14 70 38 Q80 60 74 94 Z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <rect x="28" y="40" width="46" height="14" rx="7" fill="#E5484D" stroke="${INK}" stroke-width="3"/>
    <path d="M36 62 L48 66 L36 68 Z M66 62 L54 66 L66 68 Z" fill="#FFE066" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M40 80 L46 77 L50 81 L54 77 L60 80" stroke="#8FA3BF" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`},
  {id:'spike', name:'刺刺', c:'#F59E0B', d:'全身是刺的小火球', svg:c => `${spikes('#D97706', 12, 28, 42, 60)}
    <circle cx="50" cy="62" r="30" fill="${c}" stroke="${INK}" stroke-width="4"/>
    ${eyes(40, 58, 60, 58, 7)}<path d="M40 74 Q50 80 60 74" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M54 76 L56 82 L58 75 Z" fill="#fff" stroke="${INK}" stroke-width="2"/>`},
  /* 隱藏選手 */
  {id:'cloud', name:'棉棉', c:'#F8FAFC', d:'會飄的雲朵怪', hidden:1, svg:c => `
    <path d="M18 88 Q6 86 8 72 Q8 58 22 58 Q22 38 42 38 Q54 24 68 36 Q86 34 86 54 Q96 60 92 74 Q92 88 78 88 Z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M30 96 l4 -8 M50 96 l0 -8 M70 96 l-4 -8" stroke="#7DD3FC" stroke-width="4" stroke-linecap="round"/>
    ${eyes(40, 64, 62, 64, 7)}<ellipse cx="30" cy="74" rx="6" ry="3.5" fill="#FDA4AF"/><ellipse cx="72" cy="74" rx="6" ry="3.5" fill="#FDA4AF"/>
    <path d="M45 76 Q51 81 57 76" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`},
  {id:'robot', name:'鐵罐', c:'#94A3B8', d:'會發光的機器怪', hidden:2, svg:c => `
    <path d="M50 22 L50 10" stroke="${INK}" stroke-width="4"/><circle cx="50" cy="8" r="6" fill="#E5484D" stroke="${INK}" stroke-width="3"/>
    <rect x="34" y="84" width="10" height="12" fill="#64748B" stroke="${INK}" stroke-width="3"/><rect x="56" y="84" width="10" height="12" fill="#64748B" stroke="${INK}" stroke-width="3"/>
    <rect x="20" y="22" width="60" height="64" rx="12" fill="${c}" stroke="${INK}" stroke-width="4"/>
    <rect x="28" y="32" width="44" height="26" rx="8" fill="#1E293B" stroke="${INK}" stroke-width="3"/>
    <circle cx="41" cy="45" r="5" fill="#5EEAD4"/><circle cx="59" cy="45" r="5" fill="#5EEAD4"/>
    <rect x="34" y="66" width="32" height="10" rx="3" fill="#E2E8F0" stroke="${INK}" stroke-width="3"/><path d="M42 66 v10 M50 66 v10 M58 66 v10" stroke="${INK}" stroke-width="2"/>`},
  {id:'ice', name:'冰晶', c:'#7DD3FC', d:'冰做的鑽石怪', hidden:3, svg:c => `
    <path d="M50 8 L84 44 L50 94 L16 44 Z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M16 44 L84 44 M50 8 L36 44 L50 94 M50 8 L64 44 L50 94" stroke="#E0F2FE" stroke-width="2.5" fill="none" opacity=".9"/>
    <path d="M10 22 l6 6 M8 30 l7 0 M88 20 l-6 6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    ${eyes(41, 54, 59, 54, 6.5)}<path d="M44 66 Q50 71 56 66" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`},
  {id:'king', name:'金冠王', c:'#FACC15', d:'戴王冠的咕嚕國王', hidden:4, svg:c => `
    <path d="M14 94 Q10 52 50 36 Q90 52 86 94 Q68 88 50 94 Q32 88 14 94 Z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M30 58 Q38 46 50 43" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/>
    <path d="M30 38 L28 14 L40 26 L50 8 L60 26 L72 14 L70 38 Z" fill="#F59E0B" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <circle cx="50" cy="28" r="4" fill="#E5484D" stroke="${INK}" stroke-width="2"/>
    ${eyes(38, 66, 62, 66, 8.5)}<path d="M40 80 Q50 88 60 80" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`},
];
function eyes(x1, y1, x2, y2, r){ const e = (x, y) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${x + r * .35}" cy="${y + 1}" r="${(r * .45).toFixed(1)}" fill="${INK}"/>`; return e(x1, y1) + e(x2, y2); }
function spikes(fill, n, r1, r2, cy){
  let s = '';
  for (let i = 0; i < n; i++){ const a = Math.PI * (1.05 + i / (n - 1) * .9) - Math.PI / 2, w = .17;
    const p = (r, t) => `${(50 + r * Math.cos(t)).toFixed(1)} ${(cy + r * Math.sin(t)).toFixed(1)}`;
    s += `<path d="M${p(r1, a - w)} L${p(r2, a)} L${p(r1, a + w)} Z" fill="${fill}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`; }
  return s;
}
/* ---------- 獎牌造型（老師 2026-12-08）：用哪隻選手跑出獎牌的秒數，就打開那隻選手那一級的造型
   lv 0＝原本、1＝銅（銅色＋運動頭帶＋腳邊煙塵）、2＝銀（銀色＋再加球鞋＋速度線）、3＝金（金色＋自己的球具＋星星尾巴）
   每一級都留著前一級的東西；造型只改樣子，跑步速度全部一樣 */
const LOOK_C = ['#CD7F32', '#C7CED8', '#FACC15'];
const LOOK_FIX = {cloud:{2:'#B6C2D1'}, robot:{2:'#E2E8F0'}, king:{3:'#FFE14D'}};   /* 原本就很白、很灰、很金的選手，換一點顏色才看得出差別 */
/* band＝頭帶 [y, 左 x, 右 x]（影丸本來就綁頭巾，改成胸前號碼布）；feet＝球鞋的 x；item＝金牌的球具 */
const GEAR = {
  goo:{band:[50, 25, 75], feet:[36, 64], item:'soccer'},   horn:{band:[40, 25, 75], feet:[36, 64], item:'basket'},
  shadow:{bib:true, feet:[28, 72], item:'mitt'},            spike:{band:[46, 24, 76], feet:[38, 62], item:'racket'},
  cloud:{band:[44, 20, 84], feet:[34, 66], item:'badminton'}, robot:{band:[26, 22, 78], feet:[39, 61], item:'glove'},
  ice:{band:[30, 30, 70], feet:[42, 58], item:'hockey'},     king:{band:[44, 26, 74], feet:[36, 64], item:'trophy'}};
const GBAND = ([y, a, b]) => `<path d="M${a} ${y} Q50 ${y - 6} ${b} ${y} L${b} ${y + 8} Q50 ${y + 2} ${a} ${y + 8} Z" fill="#E5484D" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M${a + 2} ${y + 4} Q50 ${y - 2} ${b - 2} ${y + 4}" stroke="#fff" stroke-width="2" fill="none"/>
  <path d="M${b - 2} ${y + 2} l12 -6 l-2 8 Z M${b - 2} ${y + 5} l10 6 l-9 2 Z" fill="#E5484D" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
const GBIB = `<rect x="40" y="83" width="20" height="12" rx="2" fill="#fff" stroke="${INK}" stroke-width="2.5"/><text x="50" y="93" text-anchor="middle" font-size="10" font-weight="900" font-family="sans-serif" fill="#E5484D">1</text>`;
const GSHOE = x => `<g transform="translate(${x} 93)"><path d="M-11 0 Q-11 -8 -3 -8 L3 -8 Q6 -4 12 -2 Q14 0 12 3 L-11 3 Z" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M-11 3 L12 3" stroke="#3A9FEF" stroke-width="3"/><path d="M-4 -7 L-1 -3 M0 -7 L3 -3" stroke="#3A9FEF" stroke-width="2"/></g>`;
const GITEM = {
  soccer:`<g transform="translate(86 80)"><circle r="11" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M0 -4 L4 -1 L2.5 4 L-2.5 4 L-4 -1 Z" fill="${INK}"/><path d="M0 -4 L0 -11 M4 -1 L10 -3 M2.5 4 L6 9 M-2.5 4 L-6 9 M-4 -1 L-10 -3" stroke="${INK}" stroke-width="1.5"/></g>`,
  basket:`<g transform="translate(87 76)"><circle r="11" fill="#F97316" stroke="${INK}" stroke-width="2.5"/><path d="M-11 0 H11 M0 -11 V11 M-8 -8 Q-2 0 -8 8 M8 -8 Q2 0 8 8" stroke="${INK}" stroke-width="1.6" fill="none"/></g>`,
  mitt:`<g transform="translate(86 72)"><path d="M-10 -8 Q-12 -18 -4 -18 Q1 -22 6 -16 Q14 -16 12 -5 Q12 8 0 10 Q-12 8 -10 -8Z" fill="#B45309" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M-4 -16 L-3 -4 M2 -17 L2 -4 M7 -14 L6 -3" stroke="#FDE68A" stroke-width="1.5"/><circle cx="-1" cy="2" r="5.5" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M-4 -1 Q-2 2 -4 5 M2 -1 Q0 2 2 5" stroke="#E5484D" stroke-width="1.2" fill="none"/></g>`,
  racket:`<g transform="translate(86 70) rotate(25)"><ellipse cx="0" cy="-8" rx="9" ry="11" fill="#FEF9C3" stroke="${INK}" stroke-width="2.5"/><path d="M-6 -14 L6 -2 M-8 -6 L4 4 M-3 -18 L8 -8 M-7 -2 L7 -14 M-4 2 L8 -10 M-8 -10 L2 -19" stroke="#94A3B8" stroke-width="1"/><rect x="-2" y="3" width="4" height="13" rx="2" fill="#E5484D" stroke="${INK}" stroke-width="2"/></g><circle cx="74" cy="44" r="4.5" fill="#D9F99D" stroke="${INK}" stroke-width="2"/>`,
  badminton:`<g transform="translate(88 66) rotate(20)"><ellipse cx="0" cy="-9" rx="7" ry="9" fill="#E0F2FE" stroke="${INK}" stroke-width="2.2"/><path d="M-5 -13 L5 -5 M-6 -7 L4 1 M-4 -16 L6 -9 M5 -13 L-5 -5 M6 -7 L-4 1" stroke="#94A3B8" stroke-width=".9"/><rect x="-1.5" y="0" width="3" height="16" rx="1.5" fill="#3A9FEF" stroke="${INK}" stroke-width="1.8"/></g><g transform="translate(78 40) rotate(-30)"><path d="M-5 -10 L5 -10 L3 0 L-3 0 Z" fill="#fff" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="0" cy="3" r="3.5" fill="#E5484D" stroke="${INK}" stroke-width="1.8"/></g>`,
  glove:`<g transform="translate(86 64)"><path d="M-9 -8 Q-10 -16 0 -16 Q11 -16 11 -4 Q11 6 2 8 L-6 8 Q-11 4 -9 -8Z" fill="#E5484D" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M-9 -4 Q-16 -6 -14 2 Q-12 6 -7 4" fill="#E5484D" stroke="${INK}" stroke-width="2.5"/><rect x="-7" y="8" width="12" height="7" rx="2" fill="#fff" stroke="${INK}" stroke-width="2.5"/></g>`,
  hockey:`<g transform="translate(80 62)"><path d="M-2 -22 L3 -22 L5 12 L16 12 Q18 17 13 18 L-1 17 Z" fill="#92400E" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/><path d="M-1 -12 L4 -12" stroke="#fff" stroke-width="2"/><ellipse cx="-8" cy="20" rx="6" ry="2.5" fill="${INK}"/></g>`,
  trophy:`<g transform="translate(86 72)"><path d="M-8 -14 H8 Q8 0 0 3 Q-8 0 -8 -14Z" fill="#F59E0B" stroke="${INK}" stroke-width="2.3" stroke-linejoin="round"/><path d="M-8 -11 Q-14 -11 -12 -5 Q-10 -2 -6 -3 M8 -11 Q14 -11 12 -5 Q10 -2 6 -3" stroke="${INK}" stroke-width="2.3" fill="none"/><rect x="-2" y="3" width="4" height="6" fill="#F59E0B" stroke="${INK}" stroke-width="2"/><rect x="-7" y="9" width="14" height="5" rx="1.5" fill="#92400E" stroke="${INK}" stroke-width="2"/></g>`};
const GSHINE = `<g fill="#fff" stroke="${INK}" stroke-width="1.5"><path d="M14 22 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z"/><path d="M84 12 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z"/></g>`;
const lookColor = (m, lv) => !lv ? m.c : (LOOK_FIX[m.id] && LOOK_FIX[m.id][lv]) || LOOK_C[lv - 1];
const lookParts = (m, lv) => { const g = GEAR[m.id]; if (!g || !lv) return '';
  return (g.bib ? GBIB : GBAND(g.band)) + (lv >= 2 ? g.feet.map(GSHOE).join('') : '') + (lv >= 3 ? GITEM[g.item] + GSHINE : ''); };
/* ---------- 彩蛋造型＋稱號（老師 2026-12-10）：不用看秒數，跑完一次就有
   用哪位選手第一次跑完「兩個字母」就拿到那位的披風、跑完「三個字母」就拿到披風＋星環，各自有稱號；選單裡拿到才會出現，沒拿到什麼都看不到
   披風、星環是共用配件（每位選手換自己的顏色），可以疊在銅銀金造型上 */
const CAPE_C = {goo:'#E5484D', horn:'#FACC15', shadow:'#3A9FEF', spike:'#1FA963', cloud:'#E5484D', robot:'#1FA963', ice:'#E5484D', king:'#7C3AED'};
const CAPE = c => `<path d="M30 50 Q-10 38 -16 72 Q-6 66 -2 82 Q8 70 14 88 L46 74 Z" fill="${c}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M6 66 l2.4 5 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4-3.9-3.8 5.4-.8z" fill="#FFE066" stroke="${INK}" stroke-width="1.2"/>`;
const HALO = `<ellipse cx="50" cy="6" rx="18" ry="4.5" fill="none" stroke="${INK}" stroke-width="7"/><ellipse cx="50" cy="6" rx="18" ry="4.5" fill="none" stroke="#FACC15" stroke-width="3.5"/><path d="M90 18 l2 4.5 4.5 1-4.5 1-2 4.5-2-4.5-4.5-1 4.5-1z" fill="#FFE066" stroke="${INK}" stroke-width="1.2"/>`;
const monSVG = (m, lv = 0, cos = 0) => `<svg viewBox="0 0 100 100" aria-hidden="true"${cos ? ' style="overflow:visible"' : ''}>${cos ? CAPE(CAPE_C[m.id] || '#E5484D') : ''}<ellipse cx="50" cy="96" rx="30" ry="4" fill="rgba(0,0,0,.22)"/>${m.svg(lookColor(m, lv))}${lookParts(m, lv)}${cos >= 3 ? HALO : ''}</svg>`;
/* ---------- 城市背景 ---------- */
const I=INK;
let seed=11; const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const stars=(n,h)=>Array.from({length:n},()=>`<circle cx="${(rnd()*1280).toFixed(0)}" cy="${(rnd()*h).toFixed(0)}" r="${(rnd()*1.6+.4).toFixed(1)}" fill="#fff" opacity="${(rnd()*.6+.2).toFixed(2)}"/>`).join('');
let skyN=0;   /* 漸層 id 每張圖都不同，縮圖和主畫面才不會互相抓錯 */
const sky=(id,a,b,c)=>`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".65" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs><rect width="1280" height="720" fill="url(#${id})"/>${stars(110,420)}`;
/* 遠景大樓（固定亂數），窗戶點燈 */
function blocks(base,minH,maxH,fill,win){ let s='',x=-10; while(x<1290){ const w=40+rnd()*60,h=minH+rnd()*(maxH-minH); s+=`<rect x="${x}" y="${base-h}" width="${w}" height="${h}" fill="${fill}"/>`; for(let yy=base-h+10;yy<base-10;yy+=18) for(let xx=x+8;xx<x+w-10;xx+=14) if(rnd()<.28) s+=`<rect x="${xx}" y="${yy}" width="5" height="8" fill="${win}" opacity=".85"/>`; x+=w+4; } return s; }
const water=(y,c)=>`<rect x="0" y="${y}" width="1280" height="${720-y}" fill="${c}"/>`+Array.from({length:60},()=>{const x=rnd()*1280,yy=y+10+rnd()*(700-y);return `<rect x="${x}" y="${yy}" width="${20+rnd()*60}" height="3" rx="1.5" fill="${['#FFE066','#7DD3FC','#F9A8D4','#fff'][Math.floor(rnd()*4)]}" opacity=".35"/>`}).join('');
const CITY={
 akl:{name:'奧克蘭',land:'天空塔',sky:['#081534','#14306A','#2B5A8C'],draw:()=>blocks(600,60,170,'#16264D','#FFE9A8')+
  `<g fill="#C7D6F2"><path d="M626 600 L636 250 L652 250 L662 600 Z"/><ellipse cx="644" cy="262" rx="44" ry="14"/><rect x="608" y="226" width="72" height="32" rx="10"/><ellipse cx="644" cy="224" rx="30" ry="10"/><rect x="640" y="120" width="8" height="104"/><circle cx="644" cy="118" r="7" fill="#F87171"/></g><path d="M614 244h60" stroke="#FFE066" stroke-width="8" stroke-dasharray="6 5"/>`+water(600,'#0D2148')},
 syd:{name:'雪梨',land:'歌劇院和港灣大橋',sky:['#0A0F33','#2A1F66','#7A3B78'],draw:()=>blocks(590,40,130,'#221A4F','#FFD98A')+
  `<g fill="none" stroke="#8B93C9"><path d="M660 560 Q920 250 1180 560" stroke-width="16"/><path d="M660 520 Q920 330 1180 520" stroke-width="6"/>${Array.from({length:12},(_,i)=>{const x=700+i*40,t=(x-660)/520,y1=(1-t)*(1-t)*560+2*t*(1-t)*250+t*t*560;return `<path d="M${x} ${y1.toFixed(0)}V560" stroke-width="4"/>`}).join('')}<path d="M640 560H1200" stroke-width="12"/></g><rect x="640" y="470" width="34" height="120" fill="#8B93C9"/><rect x="1166" y="470" width="34" height="120" fill="#8B93C9"/>
  <g fill="#F5F7FF" stroke="#9AA3D0" stroke-width="3" stroke-linejoin="round"><path d="M150 575 Q175 440 285 395 Q262 490 285 575Z"/><path d="M240 575 Q285 420 405 365 Q362 480 392 575Z"/><path d="M350 575 Q392 465 482 432 Q452 505 470 575Z"/><path d="M500 575 Q480 495 420 465 Q510 470 562 575Z"/></g><rect x="110" y="575" width="500" height="26" fill="#C9A47A"/>`+water(601,'#171448')},
 tpe:{name:'台北',land:'台北 101',sky:['#070C2B','#162463','#3A4C92'],draw:()=>`<path d="M0 560 Q200 380 420 520 Q640 400 900 530 Q1100 420 1280 520 V720 H0Z" fill="#17204D"/>`+blocks(640,50,150,'#1F2C63','#FFE9A8')+
  (()=>{let s=`<rect x="596" y="520" width="88" height="120" fill="#4FB3A5"/>`; for(let i=0;i<8;i++){const y=520-(i+1)*38; s+=`<path d="M604 ${y+38} L594 ${y} L686 ${y} L676 ${y+38} Z" fill="#5CC8B8" stroke="#1B4F55" stroke-width="3"/><path d="M606 ${y+12}H674M608 ${y+25}H672" stroke="#FFF3B0" stroke-width="3" stroke-dasharray="5 6"/>`} return s+`<rect x="622" y="180" width="36" height="36" fill="#5CC8B8" stroke="#1B4F55" stroke-width="3"/><rect x="636" y="112" width="8" height="70" fill="#B8E8E0"/><circle cx="640" cy="112" r="6" fill="#F87171"/>`})()+`<rect y="640" width="1280" height="80" fill="#0E1538"/>`},
 dxb:{name:'杜拜',land:'哈里發塔',sky:['#120B33','#4A1F5C','#B4566B'],draw:()=>blocks(610,40,150,'#2B1747','#FFD98A')+
  `<g fill="#D6D9F0" stroke="#6E6A9E" stroke-width="2"><path d="M592 610 L604 430 L620 430 L622 320 L630 320 L632 220 L637 220 L640 80 L643 220 L650 220 L652 290 L662 290 L664 390 L676 390 L680 500 L690 500 L694 610Z"/></g><path d="M640 610V230" stroke="#FFF3B0" stroke-width="3" stroke-dasharray="4 10"/><path d="M0 610 Q320 570 640 615 Q980 655 1280 600 V720 H0Z" fill="#8A5A3C"/><path d="M0 660 Q400 620 800 670 Q1050 700 1280 660 V720 H0Z" fill="#6E452E"/>`},
 lon:{name:'倫敦',land:'大笨鐘和倫敦眼',sky:['#070E24','#1C2C50','#46607F'],draw:()=>blocks(590,30,100,'#1A2540','#FFD98A')+
  `<g fill="none" stroke="#B9C6E4" stroke-width="7"><circle cx="330" cy="420" r="165"/>${Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return `<path d="M330 420L${(330+165*Math.cos(a)).toFixed(0)} ${(420+165*Math.sin(a)).toFixed(0)}" stroke-width="2.5"/><circle cx="${(330+165*Math.cos(a)).toFixed(0)}" cy="${(420+165*Math.sin(a)).toFixed(0)}" r="11" fill="#7DD3FC" stroke-width="3"/>`}).join('')}<path d="M330 420L270 600M330 420L390 600" stroke-width="10"/></g>
  <g fill="#C9A86A" stroke="#4A3B22" stroke-width="3"><rect x="880" y="270" width="90" height="330"/><rect x="870" y="200" width="110" height="80"/><path d="M878 200L925 100L972 200Z"/></g><circle cx="925" cy="240" r="30" fill="#FFF7D6" stroke="#4A3B22" stroke-width="4"/><path d="M925 240V220M925 240H940" stroke="${I}" stroke-width="4"/><rect x="970" y="470" width="230" height="130" fill="#A8894F"/>${Array.from({length:7},(_,i)=>`<path d="M${985+i*31} 470l10-34 10 34z" fill="#A8894F"/><rect x="${989+i*31}" y="500" width="12" height="28" fill="#FFE9A8"/>`).join('')}`+water(600,'#10203F')},
 nyc:{name:'紐約',land:'時代廣場落球和自由女神',sky:['#0B0A24','#23195A','#5A2E86'],draw:()=>blocks(640,160,330,'#1D1850','#FFE066')+
  `<g><rect x="560" y="170" width="160" height="470" fill="#2B2568" stroke="#8B83D6" stroke-width="3"/>${['#E5484D','#3A9FEF','#1FA963','#F59E0B'].map((c,i)=>`<rect x="575" y="${330+i*72}" width="130" height="52" rx="6" fill="${c}"/>`).join('')}<text x="640" y="366" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="30" fill="#fff">2027</text><rect x="636" y="70" width="8" height="100" fill="#C9D3F5"/><circle cx="640" cy="105" r="30" fill="#FFF3B0" stroke="#fff" stroke-width="4"/><path d="M610 105H670M640 75V135M619 84L661 126M661 84L619 126" stroke="#F59E0B" stroke-width="2"/></g>
  <g fill="#7FD1BE" stroke="#245C52" stroke-width="3" stroke-linejoin="round"><rect x="140" y="560" width="110" height="80" fill="#9A8F7A"/><path d="M165 560L180 440L215 440L232 560Z"/><circle cx="197" cy="420" r="20"/><path d="M178 408l-12-24 22 14 4-30 10 30 18-22-8 30z"/><path d="M212 450L250 380L262 388L226 470Z"/><rect x="246" y="362" width="16" height="22"/><path d="M254 362q-14-22 0-36q14 14 0 36z" fill="#FFB020"/></g><rect y="640" width="1280" height="80" fill="#120F36"/>`}
};
const scene=(k,extra='',vb='0 0 1280 720',attr='class="full"')=>{seed=k.charCodeAt(0)*991+k.charCodeAt(1)*37; const c=CITY[k]; return `<svg ${attr} viewBox="${vb}" preserveAspectRatio="xMidYMid slice">${sky('g_'+k+(++skyN),...c.sky)}${c.draw()}${extra}</svg>`};
function burst(x,y,r,c,type){ let s=`<g stroke="${c}" stroke-width="5" stroke-linecap="round" fill="${c}">`;
  if(type==='ring'){ for(let i=0;i<24;i++){const a=i/24*6.283; s+=`<circle cx="${x+r*Math.cos(a)}" cy="${y+r*Math.sin(a)}" r="6" stroke="none"/><circle cx="${x+r*.55*Math.cos(a+.13)}" cy="${y+r*.55*Math.sin(a+.13)}" r="4" fill="#fff" stroke="none"/>`} }
  else if(type==='heart'){ for(let i=0;i<34;i++){const t=i/34*6.283; s+=`<circle cx="${x+r/16*16*Math.sin(t)**3}" cy="${y-r/16*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))}" r="6" stroke="none"/>`} }
  else { for(let i=0;i<18;i++){const a=i/18*6.283; s+=`<path d="M${x+r*.35*Math.cos(a)} ${y+r*.35*Math.sin(a)}L${x+r*Math.cos(a)} ${y+r*Math.sin(a)+r*.08}" fill="none"/><circle cx="${x+r*1.18*Math.cos(a)}" cy="${y+r*1.18*Math.sin(a)+r*.14}" r="4" stroke="none"/>`} }
  return s+'</g>'; }

/* ---------- 煙火限定角色 ---------- */
const S=(w=4)=>`stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const smile=(y,w=8)=>`<path d="M${50-w} ${y}Q50 ${y+w} ${50+w} ${y}" fill="none" ${S(3.5)}/>`;
const NEW={
 bao:{name:'湯包',city:'tpe',from:'台北・小籠包',hat:24,neck:76,w:34,svg:()=>`<ellipse cx="50" cy="88" rx="44" ry="9" fill="#C9985A" ${S(3.5)}/><path d="M12 84Q6 52 34 40L50 22L66 40Q94 52 88 84Q50 96 12 84Z" fill="#FFF6E3" ${S()}/><path d="M50 24L38 44M50 24L50 44M50 24L62 44" fill="none" stroke="#C9A877" stroke-width="3" stroke-linecap="round"/>${eyes(38,62,62,62,7)}${smile(74,7)}<circle cx="27" cy="73" r="5" fill="#FDA4AF"/><circle cx="73" cy="73" r="5" fill="#FDA4AF"/>`},
 camel:{name:'駝駝',city:'dxb',from:'杜拜・駱駝',hat:18,neck:68,w:22,svg:()=>`<path d="M16 92Q10 60 30 60Q36 44 46 58Q56 44 64 60Q88 60 84 92Z" fill="#D9A45F" ${S()}/><path d="M36 66L38 36Q50 28 62 36L64 66Z" fill="#E4B572" ${S()}/><ellipse cx="34" cy="30" rx="6" ry="9" fill="#D9A45F" ${S(3.5)} transform="rotate(-30 34 30)"/><ellipse cx="66" cy="30" rx="6" ry="9" fill="#D9A45F" ${S(3.5)} transform="rotate(30 66 30)"/><ellipse cx="50" cy="40" rx="20" ry="19" fill="#E4B572" ${S()}/><ellipse cx="50" cy="51" rx="14" ry="9" fill="#F3D9AE" ${S(3.5)}/>${eyes(42,36,58,36,5.5)}<circle cx="45" cy="50" r="2" fill="${INK}"/><circle cx="55" cy="50" r="2" fill="${INK}"/><path d="M45 56Q50 59 55 56" fill="none" ${S(2.5)}/>`},
 guard:{name:'衛兵熊',city:'lon',from:'倫敦・衛兵',hat:2,neck:70,w:26,svg:()=>`<path d="M24 96Q20 66 50 64Q80 66 76 96Z" fill="#E5484D" ${S()}/><path d="M50 68V96" stroke="#FFE066" stroke-width="3" stroke-dasharray="1 8" stroke-linecap="round"/><circle cx="50" cy="52" r="23" fill="#B77B48" ${S()}/><path d="M24 40Q22 2 50 2Q78 2 76 40Q50 30 24 40Z" fill="#232B3A" ${S()}/>${eyes(40,48,60,48,5.5)}<ellipse cx="50" cy="62" rx="12" ry="9" fill="#F3D9AE" ${S(3)}/><ellipse cx="50" cy="58" rx="5" ry="3.5" fill="${INK}"/>`},
 apple:{name:'蘋蘋',city:'nyc',from:'紐約・大蘋果',hat:22,neck:76,w:34,svg:()=>`<path d="M50 34Q22 20 14 48Q8 80 34 92Q42 96 50 90Q58 96 66 92Q92 80 86 48Q78 20 50 34Z" fill="#E5484D" ${S()}/><path d="M50 34Q48 18 58 12" fill="none" ${S(5)}/><path d="M54 22Q68 8 80 18Q68 30 54 22Z" fill="#1FA963" ${S(3.5)}/><path d="M24 50Q28 40 38 38" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>${eyes(38,58,62,58,8)}${smile(72,9)}`},
 kiwi:{name:'奇奇',city:'akl',from:'紐西蘭・奇異鳥',hat:28,neck:74,w:30,svg:()=>`<path d="M36 84V95M36 95H28M64 84V95M64 95H72" fill="none" stroke="#B7791F" stroke-width="5" stroke-linecap="round"/><ellipse cx="50" cy="60" rx="34" ry="30" fill="#8B6B45" ${S()}/><path d="M22 58l8 4M24 72l9 2M76 56l-8 4M74 72l-9 2M40 84l3-7M60 84l-3-7" stroke="#6B5030" stroke-width="3" stroke-linecap="round"/>${eyes(40,50,60,50,6.5)}<path d="M46 62Q50 58 54 62Q62 78 82 84Q58 86 46 62Z" fill="#F2C9A0" ${S(3.5)}/>`},
 koala:{name:'尤加',city:'syd',from:'雪梨・無尾熊',hat:20,neck:72,w:30,svg:()=>`<path d="M26 96Q22 68 50 66Q78 68 74 96Z" fill="#A7B0BE" ${S()}/><circle cx="20" cy="36" r="17" fill="#A7B0BE" ${S()}/><circle cx="80" cy="36" r="17" fill="#A7B0BE" ${S()}/><circle cx="20" cy="36" r="8" fill="#F9C6D0"/><circle cx="80" cy="36" r="8" fill="#F9C6D0"/><ellipse cx="50" cy="48" rx="30" ry="27" fill="#BCC4D0" ${S()}/>${eyes(37,44,63,44,6)}<ellipse cx="50" cy="56" rx="9" ry="13" fill="#2F3747" ${S(3)}/><path d="M42 72Q50 76 58 72" fill="none" ${S(3)}/><path d="M80 80Q96 74 92 62Q80 66 80 80Z" fill="#5FB47A" ${S(3)}/>`}
};
const P_=(d,f,w=3,x='')=>`<path d="${d}" fill="${f}" ${S(w)} ${x}/>`;
const C_=(cx,cy,r,f,w=3)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${f}" ${S(w)}/>`;
const R_=(x,y,w,h,f,rx=3,sw=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${S(sw)}/>`;
const G_=(t,c)=>`<g transform="${t}">${c}</g>`;
/* 每個角色兩套：[名稱, 身後, 身前] */
const COS={
 bao:[
  ['珍珠奶茶裝','',G_('translate(50 12)',P_('M-17-14H17L12 16H-12Z','#E9C9A0')+R_(-20,-20,40,8,'#fff')+P_('M4-20L10-38','none',5)+[-6,2,9].map(x=>C_(x,9,3.4,'#3B2A20',1)).join(''))+G_('translate(88 76)',P_('M-9-10H9L6 16H-6Z','#E9C9A0',2.5)+P_('M2-10L6-24','none',3)+[-3,3].map(x=>C_(x,10,2.6,'#3B2A20',1)).join(''))],
  ['天燈裝','',G_('translate(90 14)',P_('M-15-16Q0-26 15-16L11 16H-11Z','#FF8A5B')+R_(-10,16,20,5,'#D62828',2,2)+C_(0,24,3.5,'#FFD43B',2)+`<text y="4" text-anchor="middle" font-size="16" font-weight="900" fill="#7A1010">福</text>`)+P_('M84 76L90 40','none',1.5)+P_('M30 30Q50 8 70 30Q50 22 30 30Z','#FF8A5B')]],
 camel:[
  ['神燈裝','',G_('translate(76 78)',P_('M-14 4Q-16-10 2-10Q14-10 16-2L28-12Q26 4 10 12H-4Z','#FFC93C')+P_('M-4 12h10l4 6h-18Z','#E8A200',2.5)+P_('M28-14Q20-24 28-30Q36-36 30-44','none',3,'style="stroke:#C9B6FF"'))+P_('M30 24Q50 2 70 24Q50 16 30 24Z','#7C3AED')+C_(50,13,4.5,'#FFD43B',2)],
  ['獵鷹夥伴','',G_('translate(50 8)',P_('M-14 6Q-16-14 2-16Q18-14 14 8Q0 16-14 6Z','#8B5E34')+P_('M-12-2Q-30 2-32 16Q-16 14-8 8Z','#6B4423')+C_(4,-10,8,'#D9B48A')+C_(6,-11,2,INK,1)+P_('M11-9l9 3l-8 4Z','#FFC93C',2))+P_('M32 68Q50 78 68 68L66 76Q50 86 34 76Z','#0E7490')]],
 guard:[
  ['雙層巴士裝','',G_('translate(50 80)',R_(-30,-16,60,32,'#D62828',7)+[-22,-8,6].map(x=>R_(x,-11,11,9,'#BDE7FF',2,2)).join('')+[-22,-8,6].map(x=>R_(x,3,11,8,'#BDE7FF',2,2)).join('')+C_(-17,17,6,'#2F3747')+C_(17,17,6,'#2F3747'))],
  ['偵探裝','',P_('M22 38Q22 8 50 8Q78 8 78 38Q50 26 22 38Z','#A9825A')+P_('M22 36Q12 42 14 48Q24 44 28 38ZM78 36Q88 42 86 48Q76 44 72 38Z','#8B6B45')+P_('M36 14L42 32M58 12L56 30M26 24Q50 18 74 24','none',2)+C_(50,7,4,'#8B6B45')+P_('M80 90L86 78','none',6)+`<circle cx="91" cy="68" r="12" fill="rgba(190,230,255,.55)" ${S(4)}/>`]],
 apple:[
  ['自由女神裝','',P_('M22 36L18 14L33 27L38 4L49 24L58 2L63 25L78 10L76 36Q50 24 22 36Z','#7FD1C0')+P_('M84 70L90 40','none',6)+R_(83,32,14,9,'#7FD1C0',2)+P_('M90 32Q80 20 90 8Q100 20 90 32Z','#FFB703')],
  ['棒球裝','',P_('M22 36Q24 10 50 12Q76 10 78 36Q50 28 22 36Z','#1D4ED8')+P_('M58 32Q84 26 94 40Q78 38 60 38Z','#1D4ED8')+`<text x="50" y="28" text-anchor="middle" font-size="15" font-weight="900" fill="#fff">NY</text>`+G_('translate(10 66) rotate(-35)',P_('M-4 26L-7-20Q0-28 7-20L4 26Z','#D9A45F'))+C_(88,80,10,'#fff')+P_('M82 73Q88 80 82 87M94 73Q88 80 94 87','none',1.5,'style="stroke:#D62828"')]],
 kiwi:[
  ['綿羊裝',[[20,48],[30,32],[50,26],[70,32],[80,48],[84,66],[74,84],[26,84],[16,66]].map(([x,y])=>C_(x,y,13,'#fff')).join(''),[[34,34],[50,30],[66,34]].map(([x,y])=>C_(x,y,10,'#fff')).join('')+P_('M26 40Q10 36 12 50Q22 52 28 46ZM74 40Q90 36 88 50Q78 52 72 46Z','#F3D9AE')],
  ['橄欖球裝','',P_('M22 74Q50 86 78 74Q70 92 50 90Q30 92 22 74Z','#111827')+P_('M46 80l4 8l4-8','none',2,'style="stroke:#fff"')+P_('M24 36Q50 22 76 36L74 42Q50 30 26 42Z','#111827')+G_('translate(86 80) rotate(-30)',`<ellipse rx="15" ry="10" fill="#B45309" ${S(3)}/>`+P_('M-7 0H7M-3-3v6M3-3v6','none',1.5,'style="stroke:#fff"'))]],
 koala:[
  ['袋鼠裝',P_('M22 26Q6-12 22-18Q38-10 36 24ZM78 26Q94-12 78-18Q62-10 64 24Z','#C98A4B'),P_('M24 32Q28 12 50 14Q72 12 76 32Q50 22 24 32Z','#C98A4B')+P_('M22 72Q50 66 78 72Q82 96 50 96Q18 96 22 72Z','#C98A4B')+P_('M32 80Q50 92 68 80','#E8B887')+C_(50,77,8,'#BCC4D0')+C_(44,70,3.5,'#BCC4D0',2)+C_(56,70,3.5,'#BCC4D0',2)+C_(47,76,1.6,INK,1)+C_(53,76,1.6,INK,1)],
  ['衝浪裝',G_('translate(92 46) rotate(12)',`<ellipse rx="13" ry="50" fill="#38BDF8" ${S(3.5)}/>`+P_('M0-46V46','none',4,'style="stroke:#FFE066"')),P_('M22 30Q50 18 78 30L76 37Q50 27 24 37Z','#0EA5E9')+R_(30,21,15,11,'#BDE7FF',5,2.5)+R_(55,21,15,11,'#BDE7FF',5,2.5)+P_('M30 74Q50 86 70 74','none',3)+[36,44,50,56,64].map((x,i)=>C_(x,[78,81,82,81,78][i],4,['#F472B6','#FFE066','#A3E635','#FB923C','#C084FC'][i],2)).join('')]]
};

/* 煙火限定角色。cos：0 原本、1 第二套（打 2 個字母過關）、2 第三套（打 3 個字母過關） */
const newSVG=(id,cos=0)=>{const c=NEW[id],k=cos?COS[id][cos-1]:null;return `<svg viewBox="-6 -44 116 144" aria-hidden="true"><ellipse cx="50" cy="96" rx="32" ry="4" fill="rgba(0,0,0,.25)"/>${k?k[1]:''}${c.svg()}${k?k[2]:''}</svg>`};

/* ---------- 第二圈（老師 2026-12-22）：東京、開羅、里約。6 站全部點亮後開放 ---------- */
Object.assign(CITY,{
 tyo:{name:'東京',land:'富士山和鳥居',sky:['#0B1238','#2D2A6E','#C86B8E'],draw:()=>`<path d="M250 600L560 250Q640 215 720 250L1030 600Z" fill="#39407F"/><path d="M505 312L560 250Q640 215 720 250L775 312L735 296L700 335L655 298L615 338L575 300Z" fill="#F4F6FF"/>`+blocks(620,30,90,'#1C1F4E','#FFD98A')+`<g fill="#E5484D" stroke="#7A1E22" stroke-width="4"><rect x="150" y="380" width="30" height="260"/><rect x="330" y="380" width="30" height="260"/><path d="M95 350Q255 385 415 350L408 385Q255 415 102 385Z"/><rect x="130" y="425" width="250" height="24"/></g>`},
 cai:{name:'開羅',land:'金字塔',sky:['#140F35','#5B2D5E','#E08A4E'],draw:()=>`<circle cx="1080" cy="150" r="46" fill="#FFF1C9"/><path d="M180 610L470 260L760 610Z" fill="#C99A55"/><path d="M470 260L760 610H560Z" fill="#9C713A"/><path d="M620 610L850 340L1080 610Z" fill="#D9AE68"/><path d="M850 340L1080 610H920Z" fill="#A87C40"/><path d="M0 590Q300 540 640 600T1280 580V720H0Z" fill="#6E4A2C"/>`},
 rio:{name:'里約',land:'麵包山和海灘',sky:['#07183A','#124E78','#3FA7A0'],draw:()=>`<path d="M620 580Q700 560 735 400Q790 230 880 250Q960 270 975 430Q990 560 1080 580Z" fill="#1F5C4E"/><path d="M330 580Q430 420 520 440Q610 470 650 580Z" fill="#174638"/><path d="M490 455L850 262" stroke="#C7D6F2" stroke-width="4"/><rect x="640" y="362" width="34" height="24" rx="6" fill="#FFE066"/><rect y="575" width="1280" height="145" fill="#0E3C66"/><path d="M0 640Q320 600 620 660T1280 640V720H0Z" fill="#E6C98A"/><path d="M140 660Q130 560 160 480" stroke="#6B4423" stroke-width="16" fill="none"/><path d="M160 480Q90 440 50 500Q110 470 160 480Q120 410 60 420Q130 430 160 480Q200 410 270 430Q200 440 160 480Q240 460 270 520Q220 480 160 480" fill="#2FA36B"/>`}});
const eye=(x,y)=>`<circle cx="${x}" cy="${y}" r="6" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${x+1}" cy="${y+1}" r="2.8" fill="${INK}"/>`;
Object.assign(NEW,{
 neko:{name:'招福',city:'tyo',from:'日本・招財貓',hat:14,neck:68,w:24,svg:()=>`<path d="M24 96Q18 58 50 56Q82 58 76 96Z" fill="#fff" ${S()}/><path d="M24 34L22 10L42 20ZM76 34L78 10L58 20Z" fill="#fff" ${S()}/><circle cx="50" cy="42" r="28" fill="#fff" ${S()}/>${eye(39,40)}${eye(61,40)}${smile(52,6)}<path d="M30 66Q50 76 70 66" fill="none" stroke="#E5484D" stroke-width="7"/><circle cx="50" cy="75" r="6" fill="#FFD43B" ${S(2.5)}/><path d="M76 76Q94 66 88 46" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M76 76Q94 66 88 46" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`},
 pharaoh:{name:'喵喵王',city:'cai',from:'埃及・貓',hat:18,neck:66,w:22,svg:()=>`<path d="M26 96Q22 64 50 62Q78 64 74 96Z" fill="#D9A45F" ${S()}/><path d="M14 74L22 24Q50 0 78 24L86 74L70 66H30Z" fill="#FFD43B" ${S()}/><path d="M20 40H30M18 52H28M16 64H26M70 40H80M72 52H82M74 64H84" stroke="#1D4ED8" stroke-width="5"/><circle cx="50" cy="42" r="23" fill="#E4B572" ${S()}/>${eye(41,40)}${eye(59,40)}${smile(52,6)}<circle cx="50" cy="16" r="5" fill="#E5484D" ${S(2.5)}/>`},
 toucan:{name:'嘟嘟鳥',city:'rio',from:'巴西・大嘴鳥',hat:22,neck:66,w:28,svg:()=>`<path d="M40 88V96H32M60 88V96H68" fill="none" stroke="#3A9FEF" stroke-width="5" stroke-linecap="round"/><ellipse cx="46" cy="56" rx="30" ry="36" fill="#1F2937" ${S()}/><ellipse cx="50" cy="64" rx="17" ry="24" fill="#FFF3B0"/>${eye(34,36)}${eye(50,36)}<path d="M56 30Q98 24 98 52Q96 62 86 54Q70 52 58 48Z" fill="#FB923C" ${S()}/><path d="M60 40Q80 38 96 46" fill="none" ${S(3)}/>`}});
Object.assign(COS,{
 neko:[['壽司裝','',P_('M18 24Q50-10 82 24Q50 12 18 24Z','#FF8A5B')+P_('M32 12L40 18M50 6L56 14M66 12L70 18','none',3,'style="stroke:#fff"')+R_(30,80,40,16,'#111827',3)],['櫻花和服裝','',P_('M26 96Q24 68 50 66Q76 68 74 96Z','#F9A8D4')+P_('M38 68L50 82L62 68','none',3)+R_(28,80,44,9,'#7C3AED',2)+C_(72,18,9,'#FBCFE8')+C_(72,18,3,'#FFD43B',1)]],
 pharaoh:[['木乃伊裝','',P_('M28 70L74 74L72 82L27 80Z','#F1EAD8',2)+P_('M26 84L76 86L74 94L26 93Z','#F1EAD8',2)+P_('M30 28L70 22L72 30L30 36Z','#F1EAD8',2)],['探險帽裝','',P_('M22 30Q24 0 50 2Q76 0 78 30Z','#C8A86B')+R_(12,28,76,9,'#B8955A',4)+P_('M24 70L50 82L76 70','none',4,'style="stroke:#2FA36B"')]],
 toucan:[['足球裝','',R_(24,62,46,28,'#FFD43B',8)+`<text x="47" y="83" text-anchor="middle" font-size="18" font-weight="900" fill="#15803D">10</text>`+C_(84,86,10,'#fff')+C_(84,86,3.5,INK,1)],['嘉年華裝','',[['#F472B6',24,12],['#FFE066',36,2],['#7DD3FC',50,6],['#A3E635',62,14]].map(([c,x,y])=>`<ellipse cx="${x}" cy="${y}" rx="7" ry="17" fill="${c}" ${S(2.5)} transform="rotate(${x-44} ${x} ${y+14})"/>`).join('')+P_('M22 70Q48 88 72 70','none',6,'style="stroke:#F472B6"')]]});
/* 台北的衣裝三（打 4 個字母拿到，老師 2026-12-22 改版） */
COS.bao.push(['夜市小老闆裝','',P_('M22 32Q50 12 78 32L76 40Q50 30 24 40Z','#E5484D')+P_('M28 72H72L76 94Q50 100 24 94Z','#2563EB')+R_(40,78,20,11,'#FFF3B0',2,2)+G_('translate(90 70)',P_('M0 24V-6','none',4)+C_(0,-10,7,'#E5484D',2)+C_(0,2,7,'#E5484D',2))]);

/* ---------- 另外 8 站的衣裝三（打 4 個字母拿到，老師 2026-12-22 改版） ---------- */
const CAPE3=c=>P_('M26 66Q4 80 8 96L30 90ZM74 66Q96 80 92 96L70 90Z',c);
COS.camel.push(['沙漠王子裝','',P_('M28 30Q30 14 50 14Q70 14 72 30L82 62L68 54V34Q50 28 32 34V54L18 62Z','#fff')+P_('M30 28Q50 18 70 28L70 34Q50 25 30 34Z','#FFC93C')+C_(50,24,4,'#E5484D',2)]);
COS.guard.push(['國王裝',CAPE3('#7C3AED'),P_('M34-2L30-22L42-12L50-28L58-12L70-22L66-2Z','#FFD43B')+C_(50,-9,3.5,'#E5484D',2)+P_('M28 70Q50 82 72 70L70 78Q50 90 30 78Z','#fff')]);
COS.apple.push(['熱狗小廚師裝','',P_('M30 34Q14 20 30 12Q34-4 50 2Q66-4 70 12Q86 20 70 34Z','#fff')+R_(30,30,40,9,'#fff')+G_('translate(88 74) rotate(-20)',R_(-16,-6,32,12,'#F2C9A0',6)+R_(-19,-4,38,7,'#C2410C',4,2))]);
COS.kiwi.push(['探險家裝',R_(6,48,18,30,'#2F855A',6),P_('M26 36Q28 14 50 14Q72 14 74 36Z','#C8A86B')+R_(18,33,64,7,'#B8955A',3)+P_('M30 72L50 82L70 72','none',5,'style="stroke:#E5484D"')]);
COS.koala.push(['花環裝','',[[28,28],[38,21],[50,18],[62,21],[72,28]].map(([x,y],i)=>C_(x,y,7,['#F472B6','#FFE066','#fff','#FFE066','#F472B6'][i],2.5)+C_(x,y,2,'#FB923C',1)).join('')+[30,40,50,60,70].map((x,i)=>C_(x,[72,77,79,77,72][i],5,['#FB923C','#F472B6','#FFE066','#F472B6','#FB923C'][i],2)).join('')]);
COS.neko.push(['祭典鼓手裝','',P_('M24 96L28 66Q38 62 42 68L40 96ZM76 96L72 66Q62 62 58 68L60 96Z','#2563EB')+R_(24,19,52,7,'#E5484D',3)+G_('translate(50 86)',`<ellipse rx="17" ry="12" fill="#B45309" ${S(3)}/><ellipse rx="10" ry="7" fill="#FFF6E3" ${S(2)}/>`)]);
COS.pharaoh.push(['星星魔法師裝',CAPE3('#1D4ED8'),P_('M26 26L50-30L74 26Q50 16 26 26Z','#1D4ED8')+[[50,-8],[42,10],[60,12]].map(([x,y])=>C_(x,y,4,'#FFE066',1.5)).join('')+P_('M84 92L92 50','none',5)+C_(93,45,8,'#FFE066',2.5)]);
COS.toucan.push(['森巴鼓手裝','',P_('M16 22Q20-2 42 4Q48-8 58 8Q50 18 16 22Z','#A3E635')+P_('M20 20Q36 8 56 14','none',4,'style="stroke:#F472B6"')+G_('translate(46 82)',R_(-18,-10,36,22,'#FFD43B',5)+P_('M-18-4H18M-18 6H18','none',2.5,'style="stroke:#15803D"')+C_(0,-10,14,'#fff',2.5))]);

/* ---------- 各站的新獎勵（老師 2026-12-22）：招牌動作、單字銀牌煙火、金牌圖卡、稱號、知識的話 ----------
   light＝金 1 字：沿著地標描亮的線（座標同 CITY 的背景）；animal＝金 2 字；prop＝金 3 字玩伴中間的東西；sky＝金 4 字；mate＝一起玩的運動會角色（只用一開始就能選的 4 位，不劇透） */
const animal=(body,face)=>`<g transform="translate(1050 545) scale(1.2)" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${body}${face||'<circle cx="38" cy="40" r="5" fill="'+INK+'" stroke="none"/><circle cx="62" cy="40" r="5" fill="'+INK+'" stroke="none"/><path d="M42 56Q50 63 58 56" fill="none" stroke-width="3"/>'}</g>`;
const E_=(cx,cy,rx,ry,f)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
const skyBand=(c1,c2)=>`<g fill="none" stroke-linecap="round" opacity=".3"><path d="M-20 190Q200 80 420 170T860 140T1300 160" stroke="${c1}" stroke-width="24"/><path d="M-20 226Q240 130 480 208T900 186T1300 208" stroke="${c2}" stroke-width="14"/></g>`;
const bow=`<g fill="none" stroke-width="6" opacity=".6">${['#FF5C8A','#FFB347','#FFE066','#7CF29A','#5CC8FF'].map((c,k)=>`<path d="M${920+k*7} 540A${150-k*7} ${150-k*7} 0 0 1 ${1220-k*7} 540" stroke="${c}"/>`).join('')}</g>`;
const bits=(list,draw)=>list.map(([x,y],i)=>draw(x,y,i)).join('');
const SPRINKLE=[[150,120],[260,230],[380,110],[470,260],[820,100],[900,240],[1010,130],[1150,200],[220,330],[1090,320]];
const CR=['#F472B6','#FFE066','#7DD3FC','#A3E635','#FB923C','#C084FC'];
const GOLD={
 tpe:{mate:'goo',trick:'轉圈跳',sig:'101 層層噴射煙火',light:'101 整棟亮燈',animal:'台灣黑熊',play:'玩沙',sky:'極光和彩虹',fact:'台北 101 有 101 層樓喔！',
  lines:[0,1,2,3,4,5,6,7].map(k=>`M594 ${520-(k+1)*38}H686`).join('')+'M636 112h8M622 180h36',
  pet:animal(E_(20,14,16,16,'#2F3747')+E_(80,14,16,16,'#2F3747')+E_(50,90,42,34,'#2F3747')+E_(50,40,36,36,'#2F3747')+E_(50,54,18,13,'#F3D9AE')+'<path d="M26 84L50 104L74 84" fill="none" stroke="#fff" stroke-width="9"/>','<circle cx="36" cy="36" r="5" fill="#fff" stroke="none"/><circle cx="64" cy="36" r="5" fill="#fff" stroke="none"/>'+E_(50,49,7,5,INK)),
  prop:`<path d="M58 122V88h14V74h12v14h12V74h12v14h12v34Z" fill="#D9AE68"/><path d="M90 74V48l24 8l-24 8" fill="#E5484D"/>`,skyArt:skyBand('#5EF2B0','#B58CFF')+bow},
 dxb:{mate:'horn',trick:'點頭搖擺',sig:'噴水舞煙火',light:'哈里發塔亮燈',animal:'阿拉伯劍羚',play:'找神燈',sky:'新月和星星',fact:'哈里發塔高 828 公尺喔！',
  lines:'M592 610L604 430L620 430L622 320L630 320L632 220L637 220L640 80L643 220L650 220L652 290L662 290L664 390L676 390L680 500L690 500L694 610',
  pet:animal('<path d="M32 22L14-40M68 22L86-40" fill="none" stroke="#6B4423" stroke-width="7"/>'+E_(50,92,38,30,'#F5F0E6')+E_(20,34,14,8,'#F5F0E6')+E_(80,34,14,8,'#F5F0E6')+E_(50,44,26,30,'#F5F0E6')+E_(50,64,13,10,'#6B4423')),
  prop:`<path d="M56 104Q52 80 90 80Q118 80 122 92L146 74Q144 104 120 114H76Z" fill="#FFC93C"/><path d="M76 114h28l8 10H68Z" fill="#E8A200"/><path d="M146 72Q132 52 148 40" fill="none" stroke="#C9B6FF" stroke-width="6"/>`,
  skyArt:'<path d="M420 90A62 62 0 1 0 480 180A50 50 0 1 1 420 90Z" fill="#FFE066"/>'+bits(SPRINKLE,(x,y)=>`<path d="M${x} ${y-14}l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#FFF3B0"/>`)},
 lon:{mate:'shadow',trick:'立正敬禮',sig:'摩天輪轉圈煙火',light:'大笨鐘和倫敦眼亮燈',animal:'紅狐狸',play:'喝下午茶',sky:'彩色探照燈',fact:'大笨鐘原本是鐘塔裡那口大鐘的暱稱喔！',
  lines:'M330 255a165 165 0 1 0 0.1 0ZM878 200L925 100L972 200ZM880 280V600M970 280V600M870 200H980V280H870Z',
  pet:animal('<path d="M84 108Q128 96 110 58Q100 86 74 92Z" fill="#E8701A"/>'+E_(50,90,34,30,'#E8701A')+'<path d="M18 36L16-6L44 18ZM82 36L84-6L56 18Z" fill="#E8701A"/><path d="M14 36Q50 4 86 36L50 72Z" fill="#E8701A"/><path d="M28 46L50 72L72 46Q50 58 28 46Z" fill="#fff"/>'+E_(50,68,7,5,INK)),
  prop:`<path d="M48 98H132L122 108H58Z" fill="#fff"/><path d="M90 108V126" stroke-width="8"/><path d="M68 98Q66 70 88 70Q110 70 108 98Z" fill="#7DD3FC"/><path d="M108 80Q128 70 124 88L108 90" fill="none"/>`,
  skyArt:bits([[120,'#FFE066'],[420,'#F472B6'],[860,'#7DD3FC'],[1150,'#A3E635']],(x,c,i)=>`<path d="M${x} 600L${x+(i%2?-150:110)} 60L${x+(i%2?-40:220)} 60Z" fill="${c}" opacity=".16"/>`)},
 nyc:{mate:'spike',trick:'滾一圈',sig:'水晶球彩紙煙火',light:'自由女神火把和水晶球發光',animal:'中央公園松鼠',play:'吃熱狗',sky:'彩紙滿天',fact:'自由女神像是法國送給美國的禮物喔！',
  lines:'M254 362q-14-22 0-36q14 14 0 36M640 75a30 30 0 1 0 0.1 0ZM560 640V170H720V640M165 560L180 440H215L232 560',
  pet:animal('<path d="M74 112Q136 108 120 48Q112 20 88 34Q112 56 90 76Q78 88 70 92Z" fill="#B7791F"/>'+E_(46,90,30,32,'#C98A4B')+E_(24,14,9,14,'#C98A4B')+E_(68,14,9,14,'#C98A4B')+E_(46,42,30,28,'#C98A4B')+E_(46,100,16,18,'#F3D9AE'),'<circle cx="35" cy="38" r="5" fill="'+INK+'" stroke="none"/><circle cx="57" cy="38" r="5" fill="'+INK+'" stroke="none"/><ellipse cx="46" cy="52" rx="5" ry="4" fill="'+INK+'"/>'),
  prop:`<rect x="50" y="90" width="80" height="24" rx="12" fill="#F2C9A0"/><rect x="42" y="86" width="96" height="13" rx="6" fill="#C2410C"/><path d="M52 92q10-10 20 0t20 0t20 0t18 0" fill="none" stroke="#FFD43B"/>`,
  skyArt:bits(SPRINKLE.concat(SPRINKLE.map(([x,y])=>[x+55,y+75])),(x,y,i)=>`<rect x="${x}" y="${y}" width="12" height="24" fill="${CR[i%6]}" transform="rotate(${i*41} ${x+6} ${y+12})" opacity=".85"/>`)},
 akl:{mate:'goo',trick:'快步左右跳',sig:'天空塔螺旋煙火',light:'天空塔亮燈',animal:'小藍企鵝',play:'玩橄欖球',sky:'南十字星',fact:'奧克蘭的天空塔高 328 公尺喔！',
  lines:'M626 600L636 250M662 600L652 250M600 262a44 14 0 1 0 88 0a44 14 0 1 0 -88 0M608 226H680V258H608ZM644 224V120',
  pet:animal(E_(50,72,34,44,'#2C5C8A')+E_(50,80,22,32,'#fff')+'<path d="M20 60Q0 84 12 96L24 84ZM80 60Q100 84 88 96L76 84Z" fill="#2C5C8A"/><path d="M40 52L60 52L50 66Z" fill="#FFB020"/><path d="M34 114h14M52 114h14" stroke="#FFB020" stroke-width="8"/>','<circle cx="39" cy="44" r="5" fill="#fff"/><circle cx="61" cy="44" r="5" fill="#fff"/><circle cx="40" cy="45" r="2" fill="'+INK+'" stroke="none"/><circle cx="60" cy="45" r="2" fill="'+INK+'" stroke="none"/>'),
  prop:`<ellipse cx="90" cy="102" rx="30" ry="19" fill="#B45309" transform="rotate(-20 90 102)"/><path d="M76 106L104 96M86 97v9M95 94v9" fill="none" stroke="#fff"/>`,
  skyArt:skyBand('#5EF2B0','#7DD3FC')+bits([[1060,90],[1000,200],[1130,200],[1070,310],[1105,240]],(x,y,i)=>`<path d="M${x} ${y-(i<4?22:12)}l6 16 16 6-16 6-6 16-6-16-16-6 16-6z" fill="#fff"/>`)},
 syd:{mate:'horn',trick:'盪鞦韆',sig:'港灣大橋瀑布煙火',light:'歌劇院和大橋亮燈',animal:'袋鼠',play:'玩海灘球',sky:'流星雨',fact:'雪梨歌劇院的屋頂像一片片風帆喔！',
  lines:'M150 575Q175 440 285 395M240 575Q285 420 405 365Q362 480 392 575M350 575Q392 465 482 432M562 575Q480 495 420 465M660 560Q920 250 1180 560',
  pet:animal('<path d="M70 104Q116 112 122 80" fill="none" stroke="#C98A4B" stroke-width="16"/>'+E_(50,90,28,34,'#C98A4B')+E_(32,4,9,24,'#C98A4B')+E_(68,4,9,24,'#C98A4B')+E_(50,42,24,28,'#C98A4B')+E_(50,96,15,18,'#F3D9AE')+E_(32,122,18,8,'#C98A4B')+E_(68,122,18,8,'#C98A4B'),'<circle cx="41" cy="36" r="5" fill="'+INK+'" stroke="none"/><circle cx="59" cy="36" r="5" fill="'+INK+'" stroke="none"/><ellipse cx="50" cy="52" rx="6" ry="4" fill="'+INK+'"/>'),
  prop:`<circle cx="90" cy="96" r="26" fill="#fff"/><path d="M90 70Q64 96 90 122Q116 96 90 70" fill="#E5484D"/><path d="M66 86Q90 98 114 86" fill="none" stroke="#3A9FEF" stroke-width="7"/>`,
  skyArt:bits(SPRINKLE,(x,y)=>`<path d="M${x} ${y}l-70-40" stroke="#FFF3B0" stroke-width="5" stroke-linecap="round" opacity=".55"/><circle cx="${x}" cy="${y}" r="7" fill="#fff"/>`)},
 tyo:{mate:'shadow',trick:'招手搖擺',sig:'千輪菊煙火',light:'鳥居和富士山亮燈',animal:'柴犬',play:'賞櫻野餐',sky:'櫻花飄飄',fact:'富士山高 3776 公尺，是日本最高的山喔！',
  lines:'M95 350Q255 385 415 350M130 425H380M165 390V640M345 390V640M560 250Q640 215 720 250L775 312',
  pet:animal(E_(50,92,34,28,'#E8A04B')+'<path d="M16 34L20-4L46 18ZM84 34L80-4L54 18Z" fill="#E8A04B"/>'+E_(50,44,36,32,'#E8A04B')+E_(50,56,22,17,'#FFF6E3')+E_(50,50,7,5,INK)),
  prop:`<rect x="52" y="112" width="76" height="12" fill="#E5484D"/><circle cx="72" cy="100" r="11" fill="#FBCFE8"/><circle cx="92" cy="100" r="11" fill="#fff"/><circle cx="112" cy="100" r="11" fill="#A3E635"/><path d="M58 100H124" fill="none"/>`,
  skyArt:bits(SPRINKLE.concat(SPRINKLE.map(([x,y])=>[x+60,y+90])),(x,y,i)=>`<path d="M${x} ${y}q12-14 20 0q-2 14-10 18q-8-4-10-18z" fill="#FBCFE8" transform="rotate(${i*53} ${x+10} ${y+8})" opacity=".85"/>`)},
 cai:{mate:'spike',trick:'伸懶腰',sig:'金字塔光束煙火',light:'金字塔亮燈',animal:'尼羅河鱷魚',play:'堆積木金字塔',sky:'銀河',fact:'埃及的金字塔是四角錐，底面是正方形喔！',
  lines:'M180 610L470 260L760 610M470 260L560 610M620 610L850 340L1080 610M850 340L920 610',
  pet:animal('<path d="M70 92Q126 90 130 118H60Z" fill="#4C9A5B"/>'+E_(44,96,46,24,'#5FB47A')+E_(26,44,14,14,'#5FB47A')+E_(62,44,14,14,'#5FB47A')+E_(44,68,38,24,'#5FB47A'),'<circle cx="26" cy="42" r="5" fill="'+INK+'" stroke="none"/><circle cx="62" cy="42" r="5" fill="'+INK+'" stroke="none"/><path d="M18 76l8 8l8-8l10 8l10-8l8 8l8-8" fill="none" stroke="#fff" stroke-width="3"/>'),
  prop:[[52,104],[78,104],[104,104],[65,84],[91,84],[78,64]].map(([x,y],i)=>`<rect x="${x}" y="${y}" width="24" height="20" fill="${CR[i]}"/>`).join(''),
  skyArt:'<path d="M-20 300Q420 40 1300 120" fill="none" stroke="#C9B6FF" stroke-width="70" opacity=".18"/>'+bits(SPRINKLE.concat(SPRINKLE.map(([x,y])=>[x+40,y-40])),(x,y,i)=>`<circle cx="${x}" cy="${y}" r="${3+i%3*2}" fill="#fff"/>`)},
 rio:{mate:'goo',trick:'拍翅膀',sig:'海上扇形彩虹煙火',light:'麵包山纜車亮燈',animal:'水豚',play:'踢足球',sky:'彩虹和風箏',fact:'里約的麵包山可以坐纜車上去喔！',
  lines:'M490 455L850 262M620 580Q700 560 735 400Q790 230 880 250Q960 270 975 430Q990 560 1080 580',
  pet:animal(E_(50,96,46,30,'#A9743F')+E_(26,26,9,11,'#A9743F')+E_(74,26,9,11,'#A9743F')+'<path d="M16 40Q18 24 50 24Q82 24 84 40L80 70Q50 88 20 70Z" fill="#B98552"/>'+E_(50,64,16,11,'#7A5230')),
  prop:`<circle cx="90" cy="100" r="22" fill="#fff"/><path d="M90 90l10 7l-4 12h-12l-4-12z" fill="${INK}"/>`,
  skyArt:bow+bits([[200,150],[420,230],[980,170]],(x,y,i)=>`<path d="M${x} ${y-44}L${x+32} ${y}L${x} ${y+38}L${x-32} ${y}Z" fill="${CR[i]}" stroke="#fff" stroke-width="3"/><path d="M${x} ${y+38}q-24 30 0 50t-6 46" fill="none" stroke="#fff" stroke-width="3"/>`)}
};
