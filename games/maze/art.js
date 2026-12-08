/* 字母探險迷宮：自繪素材（SVG 字串）。不用 emoji、不用 base64 圖片（CLAUDE.md、工具開發手冊 UI 預設）。
   所有函式都回傳 SVG 字串，座標以 (x, y) 為中心；maze.html 用一般 <script src> 載入（不用 ES modules，教師下載版要能從檔案直接開）。 */
(function(){
const INK = '#1B2836';

/* 主題：ground＝牆（地面）、path＝路、edge＝路邊的邊線。之後的勇者、大師、單字關也放這裡 */
const THEMES = {
  grass:{name:'草原', ground:'#7BC95A', path:'#F2DFA7', edge:'#B98B4E', gem:'#22D3EE'},
  forest:{name:'森林', ground:'#2F6B3F', path:'#D2AC72', edge:'#8A6235', gem:'#22D3EE'},
  desert:{name:'沙漠', ground:'#E3A955', path:'#F8E4B5', edge:'#B97A2A', gem:'#F472B6'},
  ice:{name:'冰雪城堡', ground:'#8FBBD9', path:'#F4FAFF', edge:'#7FA9C6', gem:'#A78BFA'}};
/* 同一級的地圖依序是白天 → 黃昏 → 夜晚（只蓋在地圖上，路牌和探險家不變暗，字才看得清楚） */
const TINTS = [null, 'rgba(234,88,12,.30)', 'rgba(30,41,99,.42)'];
const TIME_NAMES = ['白天', '黃昏', '夜晚'];

const hero = () => `<g class="hero-body">
  <ellipse cx="0" cy="25" rx="18" ry="5" fill="rgba(0,0,0,.25)"/>
  <rect x="-19" y="-1" width="12" height="19" rx="4" fill="#C2410C" stroke="${INK}" stroke-width="3"/>
  <rect x="-11" y="0" width="22" height="23" rx="8" fill="#3A9FEF" stroke="${INK}" stroke-width="3"/>
  <circle cx="0" cy="-9" r="13" fill="#FCD9B6" stroke="${INK}" stroke-width="3"/>
  <circle cx="-4.5" cy="-8" r="2.2" fill="${INK}"/><circle cx="4.5" cy="-8" r="2.2" fill="${INK}"/>
  <path d="M-4 -2 Q0 1.5 4 -2" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  <ellipse cx="0" cy="-18" rx="21" ry="5.5" fill="#D9A55B" stroke="${INK}" stroke-width="3"/>
  <path d="M-11 -18 Q-10 -33 0 -33 Q10 -33 11 -18 Z" fill="#E8B96A" stroke="${INK}" stroke-width="3"/>
  <rect x="-10" y="-23" width="20" height="4" fill="#7C2D12"/></g>`;

const ghost = (col = '#EDE9FE') => `<g><ellipse cx="0" cy="26" rx="14" ry="4" fill="rgba(0,0,0,.2)"/>
  <path d="M-19 18 V-4 Q-19 -25 0 -25 Q19 -25 19 -4 V18 L12.7 12 L6.3 18 L0 12 L-6.3 18 L-12.7 12 Z" fill="${col}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <ellipse cx="-6.5" cy="-7" rx="3.6" ry="5.2" fill="${INK}"/><ellipse cx="6.5" cy="-7" rx="3.6" ry="5.2" fill="${INK}"/>
  <ellipse cx="0" cy="5" rx="4" ry="3.2" fill="${INK}"/></g>`;

const gem = (x, y, col = '#22D3EE', s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
  <polygon points="0,-15 13,-4 0,15 -13,-4" fill="${col}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <polygon points="0,-15 5,-4 0,15 -5,-4" fill="#fff" opacity=".45"/><line x1="-13" y1="-4" x2="13" y2="-4" stroke="${INK}" stroke-width="2"/></g>`;

const door = (x, y, castle) => `<g transform="translate(${x} ${y})">
  ${castle ? `<rect x="-30" y="-34" width="60" height="68" fill="#94A3B8" stroke="${INK}" stroke-width="3"/>${[-26, -12, 2, 16].map(a => `<rect x="${a}" y="-44" width="10" height="12" fill="#94A3B8" stroke="${INK}" stroke-width="3"/>`).join('')}` : ''}
  <path d="M-22 32 V-6 Q-22 -30 0 -30 Q22 -30 22 -6 V32 Z" fill="${castle ? '#64748B' : '#8B5A2B'}" stroke="${INK}" stroke-width="3"/>
  <path d="M-14 32 V-4 Q-14 -20 0 -20 Q14 -20 14 -4 V32 Z" fill="#FDE68A" stroke="${INK}" stroke-width="3"/>
  <path d="M-6 6 L0 -4 L6 6 M0 -4 V20" stroke="#B45309" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;

const star = (x, y, r, on) => { const p = []; for (let i = 0; i < 10; i++){ const a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r * .45 : r; p.push((x + Math.cos(a) * rr).toFixed(1) + ',' + (y + Math.sin(a) * rr).toFixed(1)); }
  return `<polygon points="${p.join(' ')}" fill="${on ? '#FACC15' : '#E2E8F0'}" stroke="${INK}" stroke-width="${r > 20 ? 4 : 2.5}" stroke-linejoin="round"/>`; };

const lockIc = () => `<g><path d="M-12 -4 V-12 Q-12 -24 0 -24 Q12 -24 12 -12 V-4" fill="none" stroke="#fff" stroke-width="6"/><path d="M-12 -4 V-12 Q-12 -24 0 -24 Q12 -24 12 -12 V-4" fill="none" stroke="${INK}" stroke-width="3"/>
  <rect x="-17" y="-5" width="34" height="27" rx="5" fill="#FACC15" stroke="${INK}" stroke-width="3"/><circle cx="0" cy="6" r="4" fill="${INK}"/></g>`;

const footprints = (x, y, col) => `<g fill="${col}" opacity=".55"><ellipse cx="${x - 7}" cy="${y + 4}" rx="4" ry="6"/><ellipse cx="${x + 7}" cy="${y - 4}" rx="4" ry="6"/></g>`;

/* 牆上的裝飾（依主題）。rnd＝固定種子的亂數，同一張地圖每次長得一樣 */
function deco(t, x, y, rnd){
  const v = rnd();
  if (t === 'grass'){
    if (v < .55) return `<g transform="translate(${x} ${y})"><circle cx="-10" cy="6" r="13" fill="#3E9B3A" stroke="${INK}" stroke-width="2.5"/><circle cx="10" cy="6" r="13" fill="#3E9B3A" stroke="${INK}" stroke-width="2.5"/><circle cx="0" cy="-6" r="15" fill="#4CAF50" stroke="${INK}" stroke-width="2.5"/>
      ${v < .3 ? `<g transform="translate(6 -6)">${[0, 72, 144, 216, 288].map(a => `<circle cx="0" cy="-5" r="3.6" transform="rotate(${a})" fill="#F9A8D4" stroke="${INK}" stroke-width="1.2"/>`).join('')}<circle r="2.6" fill="#FDE047"/></g>` : ''}</g>`;
    return `<g transform="translate(${x} ${y})">${[[-14, -12], [10, -4], [-4, 14], [16, 16]].map(([a, b], i) => `<g transform="translate(${a} ${b})">${[0, 72, 144, 216, 288].map(r => `<circle cx="0" cy="-4" r="3" transform="rotate(${r})" fill="${['#FDE047', '#fff', '#F9A8D4', '#FDBA74'][i]}" stroke="${INK}" stroke-width="1"/>`).join('')}<circle r="2" fill="#F59E0B"/></g>`).join('')}</g>`;
  }
  if (t === 'forest'){
    if (v < .8) return `<g transform="translate(${x} ${y + 4})"><rect x="-4" y="14" width="8" height="12" fill="#7C4A1E" stroke="${INK}" stroke-width="2.5"/>
      <polygon points="0,-30 20,2 -20,2" fill="#1E5631" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><polygon points="0,-16 24,18 -24,18" fill="#24703C" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/></g>`;
    return `<g transform="translate(${x} ${y + 6})"><rect x="-5" y="0" width="10" height="14" rx="3" fill="#FFF7ED" stroke="${INK}" stroke-width="2.5"/><path d="M-16 2 Q-16 -16 0 -16 Q16 -16 16 2 Z" fill="#DC2626" stroke="${INK}" stroke-width="2.5"/><circle cx="-6" cy="-7" r="3" fill="#fff"/><circle cx="6" cy="-5" r="2.5" fill="#fff"/></g>`;
  }
  if (t === 'desert'){
    if (v < .45) return `<g transform="translate(${x} ${y})"><path d="M-6 26 V-20 Q-6 -28 0 -28 Q6 -28 6 -20 V26 Z" fill="#4D9A4A" stroke="${INK}" stroke-width="2.5"/>
      <path d="M-6 4 H-14 Q-18 4 -18 0 V-10 Q-18 -14 -15 -14 Q-12 -14 -12 -10 V-2 H-6" fill="#4D9A4A" stroke="${INK}" stroke-width="2.5"/><path d="M6 -4 H13 Q17 -4 17 -8 V-16 Q17 -20 14 -20 Q11 -20 11 -16 V-10 H6" fill="#4D9A4A" stroke="${INK}" stroke-width="2.5"/></g>`;
    return `<g transform="translate(${x} ${y + 6})"><path d="M-24 18 Q-20 -6 -4 -10 Q10 -14 20 0 Q26 10 24 18 Z" fill="#B7793A" stroke="${INK}" stroke-width="2.5"/><path d="M-10 -4 Q0 -8 8 -2" stroke="#E2A867" stroke-width="3" fill="none"/></g>`;
  }
  /* ice */
  if (v < .12) return `<g transform="translate(${x} ${y + 4})"><circle cy="14" r="13" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cy="-6" r="10" fill="#fff" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="-3.5" cy="-8" r="1.8" fill="${INK}"/><circle cx="3.5" cy="-8" r="1.8" fill="${INK}"/><path d="M0 -5 L8 -3 L0 -2Z" fill="#F97316" stroke="${INK}" stroke-width="1.2"/><path d="M-9 0 Q0 4 9 0" stroke="#DC2626" stroke-width="4" fill="none"/></g>`;
  return `<g transform="translate(${x} ${y})"><rect x="-30" y="-30" width="60" height="60" rx="6" fill="#93C5E8" stroke="${INK}" stroke-width="2.5"/><rect x="-30" y="-30" width="60" height="22" rx="6" fill="#CFE8F7" stroke="${INK}" stroke-width="2.5"/>
    <path d="M-20 6 L-8 -4 M10 18 L20 8" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`;
}

/* 路牌（鍵帽樣式）：dir＝往哪個方向（0 上、1 右、2 下、3 左）；txt＝字母；typed＝已經打對幾個字母 */
function sign(x, y, txt, dir, typed = 0){
  const w = Math.max(46, txt.length * 20 + 24), h = 46;
  const a = [[0, -1], [1, 0], [0, 1], [-1, 0]][dir], rot = [-90, 0, 90, 180][dir];
  const ax = a[0] * (w / 2 + 11), ay = a[1] * (h / 2 + 11);
  const chars = [...txt].map((c, i) => `<tspan fill="${i < typed ? '#16A34A' : INK}">${c}</tspan>`).join('');
  return `<g class="sign" transform="translate(${x} ${y})"><g class="sign-in">
    <rect x="${-w / 2 + 3}" y="${-h / 2 + 4}" width="${w}" height="${h}" rx="10" fill="${INK}"/>
    <rect class="sign-face" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="10" fill="${typed ? '#FEF9C3' : '#fff'}" stroke="${INK}" stroke-width="3"/>
    <text x="0" y="11" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="31">${chars}</text>
    <polygon transform="translate(${ax} ${ay}) rotate(${rot})" points="-6,-8 7,0 -6,8" fill="${INK}"/></g></g>`;
}

window.MAZE_ART = {INK, THEMES, TINTS, TIME_NAMES, hero, ghost, gem, door, star, lockIc, footprints, deco, sign};
})();
