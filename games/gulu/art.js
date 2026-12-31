/* 咕嚕小隊的圖（老師 2026-12-30 拍板）：全部自己用向量畫，不用外部圖片。
   角色 viewBox 0 0 120 130，腳踩在 y=118。每位都有咕嚕的圓頂、尖頭、波浪裙擺，差別在體型和一個大特徵 */
const GuluArt = (function(){
const INK='#1B2836';   /* 和打字運動會同一個墨色：外框一律粗黑線 */
/* ---------- 角色：viewBox 0 0 120 130，腳在 y=118 ---------- */
const M={
 goo:{n:'原味咕嚕',c:'#2FC9A8',l:'#B4F7E2',d:'#0B5F55',b:'#CFF3E6',isle:'營地',gear:'探險指南針',desc:'隊長。水滴形，頭上一根小芽，和打字運動會同一位。',
  p:'M18 118Q12 62 60 38Q108 62 102 118Q81 110 60 118Q39 110 18 118Z',eye:[43,77,78],
  top:'<path d="M60 40Q52 24 64 12Q74 28 60 40Z"/>',ins:''},
 wave:{n:'浪花咕嚕',c:'#1F9BD1',l:'#B5ECFC',d:'#0A4766',b:'#CDEBF6',isle:'浪花島',gear:'衝浪板',desc:'頭髮是一道捲起來的浪，身體裡有泡泡。',
  p:'M16 118C6 76 24 26 66 18C90 14 108 28 104 44C100 56 86 54 84 45C74 54 96 70 102 92Q106 106 102 118Q81 110 60 118Q38 110 16 118Z',eye:[42,74,80],top:'',
  ins:'<g fill="#fff" opacity=".6"><circle cx="30" cy="100" r="5"/><circle cx="88" cy="98" r="4"/><circle cx="50" cy="40" r="4"/><circle cx="66" cy="30" r="3"/></g>'},
 rainbow:{n:'彩虹咕嚕',c:'#B57BF0',l:'#EAD6FF',d:'#512089',b:'#E9DBF8',isle:'彩虹島',gear:'風箏',desc:'矮矮胖胖，背後扛著一道大彩虹，兩端各有一朵雲。',
  p:'M20 118C16 82 34 58 60 50C86 58 104 82 100 118Q80 110 60 118Q40 110 20 118Z',eye:[45,75,84],
  top:'<path d="M0 78A60 62 0 0 1 120 78L100 78A40 42 0 0 0 20 78Z"/><path d="M60 51Q54 41 62 35Q69 44 60 51Z"/><path style="fill:#fff" d="M-8 90Q-16 76-2 72Q8 60 20 70Q32 74 26 88Q10 98-8 90Z"/><path style="fill:#fff" d="M128 90Q136 76 122 72Q112 60 100 70Q88 74 94 88Q110 98 128 90Z"/>',
  ov:'<g fill="none" stroke-width="5.5"><path stroke="#FF6B7D" d="M5 68A56 56 0 0 1 115 68"/><path stroke="#FFD84D" d="M11 68A50 50 0 0 1 109 68"/><path stroke="#5FD6F2" d="M17 68A44 44 0 0 1 103 68"/></g>',ins:''},
 crayon:{n:'蠟筆咕嚕',c:'#9BD13C',l:'#ECFAB8',d:'#44620C',b:'#E8F3C9',isle:'蠟筆島',gear:'調色盤',desc:'被拉得又高又瘦的咕嚕，頭頂是蠟筆尖，全隊最高。',
  p:'M30 118C27 84 31 60 45 34L55 8Q60-2 65 8L75 34C89 60 93 84 90 118Q75 110 60 118Q45 110 30 118Z',eye:[47,73,74],top:'',
  ins:'<path d="M42 0H78V26Q60 34 42 26Z" fill="#5E8A12" opacity=".6"/><path d="M26 98l11-7 12 7 11-7 11 7 12-7 11 7v22H26Z" fill="#5E8A12" opacity=".5"/>'},
 block:{n:'積木咕嚕',c:'#FF9238',l:'#FFDDB3',d:'#87390A',b:'#FFE3C7',isle:'積木島',gear:'扳手',desc:'用積木一塊一塊疊出來的咕嚕，邊緣像樓梯。',
  p:'M14 118V74H23V57H35V44H49V28H71V44H85V57H97V74H106V118Q83 110 60 118Q37 110 14 118Z',eye:[43,77,79],top:'',
  ins:'<g stroke="#1B2836" stroke-width="2.5" opacity=".35"><path d="M49 44H71M35 57H85M14 99H106M60 44V57M37 99V118M83 99V118"/></g><rect x="14" y="99" width="23" height="20" fill="#FFD84D" opacity=".75"/><rect x="83" y="99" width="23" height="20" fill="#E8476A" opacity=".6"/>'},
 jam:{n:'果醬咕嚕',c:'#F2486B',l:'#FFC2CD',d:'#7D1135',b:'#FFD6DC',isle:'果醬島',gear:'大湯匙',desc:'圓滾滾的草莓胖咕嚕，頭上一大片葉子，身上有籽。',
  p:'M12 112C-4 82 12 50 60 40C108 50 124 82 108 112Q100 124 84 114Q72 108 60 117Q48 108 36 114Q20 124 12 112Z',eye:[43,77,80],
  top:'<path style="fill:#4FB54A" d="M60 52Q38 64 14 46Q30 32 46 36Q42 20 60 8Q78 20 74 36Q90 32 106 46Q82 64 60 52Z"/>',
  ins:'<g fill="#FFE08A"><ellipse cx="20" cy="84" rx="2.4" ry="3.6"/><ellipse cx="100" cy="84" rx="2.4" ry="3.6"/><ellipse cx="36" cy="106" rx="2.4" ry="3.6"/><ellipse cx="84" cy="106" rx="2.4" ry="3.6"/></g>'},
 king:{n:'金冠王',c:'#FFC928',l:'#FFF4B8',d:'#8A5200',b:'#FFE9A8',p:'M18 118Q12 66 60 42Q108 66 102 118Q81 110 60 118Q39 110 18 118Z',eye:[43,77,80],top:'',ins:''}
};
const ORDER=['wave','rainbow','crayon','block','jam'];
const DEFS=Object.entries(M).map(([k,m])=>`<linearGradient id="g-${k}" x1=".2" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="${m.l}"/><stop offset=".42" stop-color="${m.c}"/><stop offset="1" stop-color="${m.c}"/></linearGradient><clipPath id="c-${k}"><path d="${m.p}"/></clipPath>`).join('')+
 `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F58C7B"/><stop offset=".55" stop-color="#FFC08A"/><stop offset="1" stop-color="#FFE9B0"/></linearGradient>
 <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5B3A78"/><stop offset=".6" stop-color="#D96C82"/><stop offset="1" stop-color="#FFB98A"/></linearGradient>
 <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#58B7B4"/><stop offset="1" stop-color="#126873"/></linearGradient>
 <linearGradient id="tent" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB454"/><stop offset="1" stop-color="#FFF0B3"/></linearGradient>
 <radialGradient id="glow"><stop offset="0" stop-color="#FFF6C9"/><stop offset="1" stop-color="#FFF6C9" stop-opacity="0"/></radialGradient>`;
const GEAR={
 goo:'<g transform="translate(127 86)"><circle r="14" fill="#fff" stroke="#1B2836" stroke-width="4"/><path d="M0-9L4 0L-4 0Z" fill="#E8476A"/><path d="M0 9L4 0L-4 0Z" fill="#8FA3BF"/></g>',
 wave:'<g transform="translate(118 72) rotate(8)"><ellipse rx="12" ry="46" fill="#FFF3DC" stroke="#1B2836" stroke-width="4"/><path d="M0-42V42" stroke="#E8476A" stroke-width="5"/></g>',
 rainbow:'<g transform="translate(142 22)"><path d="M0 22Q-14 52-24 84" fill="none" stroke="#1B2836" stroke-width="3"/><path d="M0-22L16 0L0 24L-16 0Z" fill="#FFD84D" stroke="#1B2836" stroke-width="4"/><path d="M0-22V24M-16 0H16" stroke="#1B2836" stroke-width="2.5"/></g>',
 crayon:'<g transform="translate(108 88)"><path d="M-20 0C-20-20 20-24 22-2C23 8 8 4 8 11C8 20-20 20-20 0Z" fill="#FFF3DC" stroke="#1B2836" stroke-width="4"/><circle cx="-10" cy="-3" r="4" fill="#E8476A"/><circle cx="1" cy="-10" r="4" fill="#1F9BD1"/><circle cx="12" cy="-6" r="4" fill="#FFC928"/></g>',
 block:'<g transform="translate(119 82) rotate(18)"><path d="M-5 32V-8Q-15-15-11-30L-3-22H4L11-30Q15-15 5-8V32Z" fill="#D7DEE8" stroke="#1B2836" stroke-width="4" stroke-linejoin="round"/></g>',
 jam:'<g transform="translate(120 76) rotate(12)"><path d="M0-4V38" stroke="#1B2836" stroke-width="10" stroke-linecap="round"/><path d="M0-4V38" stroke="#E8EDF4" stroke-width="4" stroke-linecap="round"/><ellipse cy="-20" rx="12" ry="16" fill="#E8EDF4" stroke="#1B2836" stroke-width="4"/><ellipse cy="-18" rx="7" ry="9" fill="#F2486B"/></g>'};
/* 手的位置 [左 x, 右 x]：黏在身體兩側；right 也用來握住裝備 */
const HAND={goo:[15,105],wave:[15,103],rainbow:[19,101],crayon:[29,92],block:[13,107],jam:[5,114],king:[15,105]};
const FOOT={crayon:[47,73]};
/* st：0 剪影、1 原貌、2 銀牌裝備；mood：''、joy、scare */
function body(k,st=1,mood=''){
  const m=M[k],[a,b,y]=m.eye,[f1,f2]=FOOT[k]||[42,78];
  const foot=(x,c,o)=>`<path d="M${x-13} 121Q${x-14} 108 ${x} 108Q${x+14} 108 ${x+13} 121Q${x} 126 ${x-13} 121Z" fill="${c}"${o}/>`;
  if(!st)return `<circle cx="60" cy="74" r="66" fill="url(#glow)"/><g fill="#2B2140" stroke="#FFE9A8" stroke-width="3" stroke-linejoin="round">${foot(f1,'#2B2140','')}${foot(f2,'#2B2140','')}${m.top.replace(/style="[^"]*"/g,'')}<path d="${m.p}"/></g><text x="60" y="${y+18}" text-anchor="middle" font-size="40" font-weight="900" fill="#FFD84D">?</text>`;
  const line=`stroke="${INK}" stroke-linejoin="round"`,up=mood==='joy'?-22:mood==='scare'?-14:0,hy=y+22+up,[h1,h2]=HAND[k];
  const hand=(x,d)=>`<g transform="translate(${x} ${d<0||st<2?hy:y+16})"><path d="M${-d*5}-7Q${d*8}-13 ${d*12}-3Q${d*14} 8 ${d*3} 9Q${-d*7} 8 ${-d*5}-7Z" fill="${m.c}" ${line} stroke-width="4"/><path d="M${d*1}-4Q${d*6}-6 ${d*8}-1" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".7"/></g>`;
  const eye=x=>mood==='joy'?`<path d="M${x-10} ${y+4}Q${x} ${y-13} ${x+10} ${y+4}" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>`
    :`<circle cx="${x}" cy="${y}" r="11.5" fill="#fff" stroke="${INK}" stroke-width="3.5"/><circle cx="${x+2.5}" cy="${y+1}" r="${mood==='scare'?3:6.2}" fill="${INK}"/><circle cx="${x+5}" cy="${y-2}" r="2.3" fill="#fff"/>`;
  const my=y+16,mouth=mood==='scare'?`<ellipse cx="60" cy="${my+2}" rx="5.5" ry="6.5" fill="${INK}"/>`:mood==='joy'?`<path d="M48 ${my-3}H72Q70 ${my+12} 60 ${my+12}T48 ${my-3}Z" fill="${INK}"/><path d="M53 ${my+8}Q60 ${my+2} 67 ${my+8}Q60 ${my+13} 53 ${my+8}Z" fill="#FF7A90"/>`:`<path d="M51 ${my}Q60 ${my+9} 69 ${my}" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`;
  const top=`<g fill="${m.c}" ${line} stroke-width="4.5">${m.top}</g>`;
  return `${foot(f1,m.d,` ${line} stroke-width="4"`)}${foot(f2,m.d,` ${line} stroke-width="4"`)}${top}${m.ov||''}
   <path d="${m.p}" fill="url(#g-${k})"/><g clip-path="url(#c-${k})">${m.ins}<path d="M124 20Q92 74 104 126H130V20Z" fill="${m.d}" opacity=".22"/><path d="M0 104Q60 128 120 100V130H0Z" fill="${m.d}" opacity=".32"/><path d="M${a-13} ${y-13}Q${a-8} ${y-25} ${a+3} ${y-30}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"/><circle cx="${a-14}" cy="${y-2}" r="3.2" fill="#fff" opacity=".9"/></g>
   <path d="${m.p}" fill="none" ${line} stroke-width="5.5"/>${k==='jam'?top:''}
   ${eye(a)}${eye(b)}<ellipse cx="${a-12}" cy="${y+14}" rx="6" ry="3.8" fill="#FF6F87" opacity=".75"/><ellipse cx="${b+12}" cy="${y+14}" rx="6" ry="3.8" fill="#FF6F87" opacity=".75"/>${mouth}${hand(h1,-1)}${st>1?`<g transform="translate(${h2+6} ${y+10}) scale(1.16) translate(${-h2-6} ${-y-10})">${GEAR[k]}</g>`:''}${hand(h2,1)}`;
}
/* 腳站在 (x,y) */
const at=(k,x,y,s,st,mood,rot=0,sx=1,sy=1)=>`${st?`<ellipse cx="${x}" cy="${y+4*s}" rx="${54*s}" ry="${8*s}" fill="#14323A" opacity=".3"/>`:''}<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s*sx} ${s*sy}) translate(-60 -118)">${body(k,st,mood)}</g>`;
/* ---------- 小島 ---------- */
const PROP={
 wave:'<path d="M-92 0C-104-40-70-76-32-66C-10-60-14-34-32-38C-44-20-24-6-14 0Z" fill="#7FD9EE" stroke="#1B2836" stroke-width="4"/><path d="M-82-4C-86-34-64-58-42-54" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>',
 rainbow:'<path fill="none" stroke="#1B2836" stroke-width="42" d="M-73 0A61 61 0 0 1 49 0"/><g fill="none" stroke-width="11"><path stroke="#FF6B7D" d="M-84 0A72 72 0 0 1 60 0"/><path stroke="#FFD84D" d="M-73 0A61 61 0 0 1 49 0"/><path stroke="#5FD6F2" d="M-62 0A50 50 0 0 1 38 0"/></g>',
 crayon:'<g stroke="#1B2836" stroke-width="3.5" stroke-linejoin="round"><path d="M-84 2V-52L-73-76L-62-52V2Z" fill="#E8476A"/><path d="M-58 2V-34L-48-56L-38-34V2Z" fill="#FFC928"/><path d="M58 2V-40L69-64L80-40V2Z" fill="#1F9BD1"/></g>',
 block:'<g stroke="#1B2836" stroke-width="3.5"><path d="M-88 2V-26H-44V2ZM-80-26v-8h12v8M-64-26v-8h12v8" fill="#E8476A"/><path d="M-76-34V-60H-46V-34ZM-68-60v-8h12v8" fill="#1F9BD1"/><path d="M50 2V-24H88V2ZM62-24v-8h12v8" fill="#FFC928"/></g>',
 jam:'<g stroke="#1B2836" stroke-width="4"><path d="M-90-2V-46Q-90-56-80-56H-46Q-36-56-36-46V-2Z" fill="#F2486B"/><path d="M-90-28H-36V-12H-90Z" fill="#FFF3DC"/><path d="M-86-56V-68H-40V-56Z" fill="#FFF3DC"/></g><path d="M52 2V-28Q46-44 64-42Q92-48 88-28V2Z" fill="#E8A85B" stroke="#1B2836" stroke-width="4"/>'};
const palm=(x,y,z,f=1)=>`<g transform="translate(${x} ${y}) scale(${z*f} ${z})" stroke="${INK}" stroke-linejoin="round" stroke-width="4.5"><path d="M-6 0Q-2-40 10-72L20-70Q8-36 8 0Z" fill="#B9763A"/><path d="M-3-16L8-14M0-34L12-31M5-52L16-49" stroke-width="3"/><path d="M14-72Q-14-98-40-76Q-16-78 14-72Z" fill="#2E9E5B"/><path d="M14-72Q44-100 66-74Q40-78 14-72Z" fill="#2E9E5B"/><path d="M14-72Q-18-76-28-46Q-8-66 14-72Z" fill="#4DBF73"/><path d="M14-72Q46-74 52-44Q36-64 14-72Z" fill="#4DBF73"/><path d="M14-72Q8-104 30-108Q24-90 14-72Z" fill="#4DBF73"/><circle cx="10" cy="-66" r="6" fill="#8A4B20"/><circle cx="21" cy="-65" r="6" fill="#8A4B20"/></g>`;
const isle=(k,x,y,s,o={})=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="34" rx="156" ry="22" fill="#fff" opacity=".55"/><ellipse cy="33" rx="146" ry="17" fill="#2B8C94"/><path d="M-130 12Q-124 40-84 40Q-40 50 0 44Q50 50 88 40Q126 38 130 12Z" fill="#D59A55" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M-96 24l14 6M-30 32l18 3M40 34l16-4M92 24l12-5" stroke="#9A6426" stroke-width="4" stroke-linecap="round"/><path d="M-130 14Q-112-12-60-10Q0-24 62-10Q114-12 130 14Q96 30 40 27Q0 34-40 27Q-98 30-130 14Z" fill="#F9D999" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M-106 5Q-88-14-50-10Q0-24 56-10Q92-14 106 5Q60 18 0 18T-106 5Z" fill="${M[k].l}"/><path d="M-60 8q6-8 12 0M34 10q6-8 12 0M80 2q5-7 10 0" fill="none" stroke="${M[k].d}" stroke-width="3" stroke-linecap="round" opacity=".5"/>${PROP[k]}${o.st==null?`<g transform="translate(4 0)"><path d="M0 2V-66" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M2-64L48-50L2-34Z" fill="${M[k].c}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/></g>`:at(k,6,4,.86,o.st,o.mood)}</g>`;
const label=(t,x,y,z=17)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" font-weight="700" fill="#fff" stroke="#1B2836" stroke-width="6" paint-order="stroke">${t}</text>`;
const cloud=(x,y,s,o=.95)=>`<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><path d="M-70 14Q-88-12-46-14Q-34-42 0-32Q32-46 46-16Q88-18 74 14Z" fill="#fff"/><path d="M-70 14Q-74 4-64-2Q-30 8 74 4Q78 8 74 14Z" fill="#FFD3BF"/></g>`;
const camptent=(x,y,s,in_='',rot=0)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" stroke-linejoin="round"><ellipse rx="100" ry="13" cy="5" fill="#14323A" opacity=".3"/><path d="M0-132V-166" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M2-164L34-154L2-143Z" fill="#E5484D" stroke="${INK}" stroke-width="4"/><path d="M-86 0Q-54-44-10-134H10Q54-44 86 0Q0 14-86 0Z" fill="${in_?'url(#tent)':'#FFF3DC'}"/>${in_?'':'<path d="M-86 0Q-54-44-10-134H-3Q-26-50-48 5ZM86 0Q54-44 10-134H3Q26-50 48 5Z" fill="#F2734A"/><path d="M-24 8Q-14-46 0-74Q14-46 24 8Z" fill="#5A2E22"/><path d="M-24 8Q-14-46 0-74Q-2-30-8 9Z" fill="#FFD98A"/>'}${in_}<path d="M-86 0Q-54-44-10-134H10Q54-44 86 0Q0 14-86 0Z" fill="none" stroke="${INK}" stroke-width="6"/>${in_?'':`<path d="M-24 8Q-14-46 0-74Q14-46 24 8" fill="none" stroke="${INK}" stroke-width="4.5"/>`}<path d="M-84 0L-100 9M84 0L100 9" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></g>`;
const sil=(k,s=.72)=>`<g fill="#6A3A56" opacity=".88" transform="scale(${s}) translate(-60 -118)">${M[k].top.replace(/style="[^"]*"/g,'')}<path d="${M[k].p}"/></g>`;
/* 手臂。金牌：原味咕嚕金底白點；其他隊員保留代表色，外加金框、金手掌、專屬花紋（老師 2026-12-30 方案 B） */
/* 花紋：[顏色, 虛線, 粗細, 線頭, 位移] */
const PAT={goo:[['#fff','.1 26',7,'round',0]],wave:[['#fff','.1 19',9,'round',0]],
  rainbow:[['#FF6B7D','8 28',17,'butt',0],['#FFD84D','8 28',17,'butt',-8],['#5FD6F2','8 28',17,'butt',-16]],
  crayon:[['#FF8FC0','13 15',7,'round',0]],block:[['#FFE45C','11 13',11,'butt',0]],jam:[['#FFF0A8','4 13',5.5,'round',0]]};
function arm(x1,y1,x2,y2,k='goo',gold=0,op=1,w=22,bend=70){
  const m=M[k],cx=(x1+x2)/2,cy=Math.min(y1,y2)-bend,d=`M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`,a=Math.atan2(y2-cy,x2-cx)*180/Math.PI,s=w/22;
  const own=gold&&k!=='goo',c=gold&&!own?'#FFC928':m.c,dk=INK,palm=gold?'#FFC928':c,line=(col,wd,x='')=>`<path d="${d}" stroke="${col}" stroke-width="${wd}" ${x}/>`;
  const fing='<path d="M-6-16Q14-26 26-16Q32-8 22-6Q38-8 38 1Q38 9 22 7Q32 10 26 18Q14 27-6 17Q-16 0-6-16Z"';
  const pat=()=>PAT[k].map(p=>line(p[0],p[2]*s,`stroke-dasharray="${p[1].split(' ').map(n=>n*s).join(' ')}" stroke-dashoffset="${p[4]*s}" stroke-linecap="${p[3]}"`)).join('');
  return `<g opacity="${op}" stroke-linecap="round" fill="none">${line(dk,own?w+18*s:w+11*s)}${own?line('#FFC928',w+8*s):''}${line(c,own?w-2*s:w)}${gold?pat():`<path d="${d}" stroke="${m.l}" stroke-width="${w*.25}" transform="translate(0 ${-w*.22})"/>`}<g transform="translate(${x2} ${y2}) rotate(${a}) scale(${s*1.15})">${fing} fill="${palm}" stroke="${dk}" stroke-width="4.5"/></g></g>`;
}
const star=(x,y,r,on)=>{let p='';for(let i=0;i<10;i++){const q=i%2?r*.48:r,a=Math.PI*(i/5-.5);p+=`${x+q*Math.cos(a)},${y+q*Math.sin(a)} `}return `<polygon points="${p}" fill="${on?'#FFF9D6':'#B5700C'}" stroke="${on?'#E8476A':'#8A5200'}" stroke-width="2.5" stroke-linejoin="round"/>`};
function king(n,x,y,s,ride=n>=3,set){
  const on=set||[n>0,n>1,n>2];
  return `<g transform="translate(${x} ${y}) scale(${s})">${ride?'<path d="M-92 26Q-122 20-108-8Q-96-30-66-20Q-46-46-8-32Q32-50 54-24Q92-34 106-6Q118 22 88 26Z" fill="#fff" stroke="#1B2836" stroke-width="4.5"/><g fill="none" stroke-width="7" stroke-linecap="round"><path stroke="#FF6B7D" d="M-76 34Q0 48 76 34"/><path stroke="#FFD84D" d="M-62 43Q0 56 62 43"/><path stroke="#5FD6F2" d="M-46 52Q0 62 46 52"/></g>':''}
  <g transform="translate(-60 -118)">${body('king',1,n>=3?'joy':'')}<path d="M26 58L18 16L42 34L60 6L78 34L102 16L94 58Q60 44 26 58Z" fill="#FFAE1A" stroke="#1B2836" stroke-width="4.5" stroke-linejoin="round"/>${star(39,43,8.5,on[0])}${star(60,35,9.5,on[1])}${star(81,43,8.5,on[2])}
  ${n>=2?'<g transform="translate(122 62) rotate(10)"><path d="M0 0V54" stroke="#1B2836" stroke-width="12" stroke-linecap="round"/><path d="M0 0V54" stroke="#FFC928" stroke-width="5" stroke-linecap="round"/><path d="M-15 0Q-17-24 0-32Q17-24 15 0Q0 7-15 0Z" fill="#2FC9A8" stroke="#0B5F55" stroke-width="4"/><path d="M-7-10Q-6-19 1-23" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/></g>':''}</g></g>`;
}
/* ---------- 開場 t：0～4 秒 ---------- */
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>t<.5?2*t*t:1-(2-2*t)**2/2,mix=(a,b,t)=>a+(b-a)*t;
const TENT={jam:[70,262,.52],block:[170,300,.6],crayon:[262,250,.5],rainbow:[372,304,.6],wave:[440,256,.5]},FAR={wave:[500,268,.42],rainbow:[690,292,.44],crayon:[745,226,.3],block:[612,218,.27],jam:[528,206,.22]};
function intro(t){
  const w=cl((t-.9)/1.7);
  let s=`<rect width="800" height="400" fill="url(#dusk)"/><circle cx="640" cy="176" r="110" fill="url(#glow)" opacity=".8"/><circle cx="640" cy="176" r="34" fill="#FFF3C4"/>${cloud(150,60,.8,.3)}${cloud(470,80,.6,.3)}<rect y="196" width="800" height="204" fill="url(#sea)"/><path d="M596 210H684M606 246H650" stroke="#FFF3C4" stroke-width="4" stroke-linecap="round" opacity=".6"/>`;
  for(const k of ['jam','block','crayon','wave','rainbow']){const [x,y,z]=FAR[k];s+=isle(k,x,y,z).replace(/<g transform="translate\(4 0\)">.*?<\/g>/s,'')}
  s+=`<path d="M0 236Q240 206 430 258Q520 300 486 400H0Z" fill="#5E8F5A"/><path d="M0 236Q240 206 430 258Q520 300 486 400" fill="none" stroke="${INK}" stroke-width="5"/>`;
  Object.keys(TENT).forEach((k,i)=>{const u=ease(cl((t-1-i*.1)/1.35)),[x,y,z]=TENT[k],[fx,fy,fz]=FAR[k],sway=t<1?Math.sin(t*9+i)*1.5:0;
    s+=camptent(mix(x,fx,u),mix(y,fy+2,u)-Math.sin(u*Math.PI)*130,mix(z,fz*.78,u),sil(k),u>0&&u<1?u*720:sway)});
  const hold=t>1&&t<2.5;
  if(hold)s+=`<g stroke="#5E8F5A" stroke-width="7" stroke-linecap="round"><path d="M206 362l-12-20M218 362l-2-24"/></g>`;
  s+=hold?at('goo',250,372,.95,1,'scare',28+Math.sin(t*30)*4,1.15,.88):at('goo',240,376,1.02,1,t>=2.7?'joy':'',0,1,1+Math.sin(t*7)*.03);
  if(t>.8&&t<2.6){const g=(t-.8)/1.8;s+=`<g transform="translate(${-700+g*1500} 0)" fill="none" stroke="#fff" stroke-linecap="round" opacity=".85"><path stroke-width="11" d="M0 150Q160 100 330 150T560 130q50-30 20-54t-48 14"/><path stroke-width="8" d="M60 232Q220 190 380 232T640 214q36-22 12-40t-34 12"/><path stroke-width="7" d="M-40 312Q140 274 300 312T540 300"/></g>`}
  if(t>=2.8)s+=`<g transform="translate(312 296)"><path d="M0 18Q0 0 18 0H312Q330 0 330 18V56Q330 74 312 74H18Q0 74 0 56V48L-22 52L0 34Z" fill="#fff"/><text x="165" y="32" text-anchor="middle" font-size="20" font-weight="700" fill="${INK}">抓緊囉！我的手臂很黏，</text><text x="165" y="59" text-anchor="middle" font-size="20" font-weight="700" fill="${INK}">一個一個拉你們回家！</text></g>`;
  return s;
}

/* ---------- 營地擺設（銅牌） ---------- */
const CAMP = {
  rainbow:{n:'彩虹門', x:240, y:206, s:0.62, g:PROP.rainbow},
  wave:{n:'戲水池', x:676, y:300, s:0.9, g:'<ellipse rx="66" ry="24" fill="#fff" stroke="#1B2836" stroke-width="5"/><path d="M-66 0A66 24 0 0 0 66 0L66 10A66 24 0 0 1-66 10Z" fill="#FF6B7D" stroke="#1B2836" stroke-width="5" stroke-linejoin="round"/><ellipse rx="52" ry="15" fill="#5FD6F2" stroke="#1B2836" stroke-width="4"/><path d="M-34-2q8-6 16 0t16 0M8 5q8-6 16 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><g transform="translate(16 -8)" stroke="#1B2836" stroke-width="3.5" stroke-linejoin="round"><path d="M-16 0Q-14 12 2 12Q18 12 18-2Q8 2 4-4Q6-18-6-18Q-16-16-12-6Z" fill="#FFD84D"/><circle cx="-6" cy="-11" r="1.5" fill="#1B2836"/><path d="M-13-10L-21-7L-12-5Z" fill="#F2734A"/></g>'},
  crayon:{n:'塗鴉招牌', x:350, y:206, s:0.74, g:'<path d="M0 0V-50" stroke="#1B2836" stroke-width="16" stroke-linecap="round"/><path d="M0 0V-50" stroke="#B9763A" stroke-width="7"/><path d="M-54-92H54V-40H-54Z" fill="#FFF3DC" stroke="#1B2836" stroke-width="6" stroke-linejoin="round"/><circle cx="-28" cy="-66" r="11" fill="#FFD84D" stroke="#E8476A" stroke-width="4"/><path d="M-6-56q9-22 18 0t18 0t12-8" fill="none" stroke="#1F9BD1" stroke-width="7" stroke-linecap="round"/>'},
  jam:{n:'野餐桌', x:474, y:200, s:0.74, g:'<path d="M-52-34L-64 6M52-34L64 6" stroke="#1B2836" stroke-width="16" stroke-linecap="round"/><path d="M-52-34L-64 6M52-34L64 6" stroke="#B9763A" stroke-width="7"/><path d="M-80-46H80V-30H-80Z" fill="#D59A55" stroke="#1B2836" stroke-width="5" stroke-linejoin="round"/><path d="M-50-46H40V-26L30-20L18-26L6-20L-6-26L-18-20L-30-26L-40-20L-50-26Z" fill="#FF6B7D" stroke="#1B2836" stroke-width="4" stroke-linejoin="round"/><path d="M-34-48V-76H-6V-48Z" fill="#F2486B" stroke="#1B2836" stroke-width="5"/><path d="M-38-84H-2V-74H-38Z" fill="#FFF3DC" stroke="#1B2836" stroke-width="4"/><path d="M8-48Q8-72 28-72T48-48Z" fill="#FFD98A" stroke="#1B2836" stroke-width="5" stroke-linejoin="round"/>'},
  block:{n:'積木火車', x:620, y:206, s:0.72, g:'<g stroke="#1B2836" stroke-width="5" stroke-linejoin="round"><path d="M-56-14V-44H-20V-70H22V-14Z" fill="#E8476A"/><path d="M-12-62H14V-44H-12Z" fill="#BDEBFA"/><path d="M-48-44V-62H-34V-44Z" fill="#FFD84D"/><path d="M34-14V-40H82V-14Z" fill="#1F9BD1"/><path d="M42-40V-56H56V-40M60-40V-56H74V-40" fill="#8BE07A"/><path d="M22-20H34" stroke-width="7"/><circle cx="-38" cy="-8" r="13" fill="#FFD84D"/><circle cx="4" cy="-8" r="13" fill="#FFD84D"/><circle cx="58" cy="-8" r="12" fill="#FFD84D"/></g><g fill="#fff" opacity=".9"><circle cx="-46" cy="-78" r="8"/><circle cx="-60" cy="-92" r="11"/></g>'}
};
/* 隊員站的位置 [x, y, 大小]：後排 rainbow、crayon；前排 block、wave、jam。隊長固定站前排中間 */
const SPOT = {crayon:[356,316,.9], rainbow:[532,316,.84], block:[86,436,1.06], wave:[452,436,1.06], jam:[650,436,1.02]};
const noFlag = s => s.replace(/<g transform="translate\(4 0\)">.*?<\/g>/s, '');
const tree=(x,y,z,c='#2E8B57')=>`<g transform="translate(${x} ${y}) scale(${z})" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"><path d="M-7 0V-26H7V0Z" fill="#9A6426"/><path d="M-40-20Q-20-52-28-54H-14Q-10-86 0-104Q10-86 14-54H28Q20-52 40-20Q0-10-40-20Z" fill="${c}"/><path d="M-14-54Q0-46 14-54" fill="none" stroke-width="3.5"/></g>`;
const tuft=(x,y,z=1)=>`<path transform="translate(${x} ${y}) scale(${z})" d="M-9 0Q-10-9-14-12M-3 0Q-3-11-4-17M3 0Q4-10 9-14" fill="none" stroke="#3F7D3E" stroke-width="4" stroke-linecap="round"/>`;
const flower=(x,y,c)=>`<g transform="translate(${x} ${y})"><path d="M0 0V-10" stroke="#3F7D3E" stroke-width="3.5"/><circle cy="-14" r="6" fill="${c}" stroke="${INK}" stroke-width="2.5"/><circle cy="-14" r="2" fill="#fff"/></g>`;
/* 兩根柱子中間掛一串小燈 */
const lights=()=>{let t='';for(let i=1;i<12;i++){const u=i/12,x=14+732*u,y=4+4*34*u*(1-u);t+=`<path d="M${x-6} ${y+3}H${x+6}L${x+8} ${y+14}Q${x} ${y+24} ${x-8} ${y+14}Z" fill="${['#FFD84D','#FF6B7D','#5FD6F2','#8BE07A'][i%4]}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`}
  return `<path d="M14 190V0M746 190V0" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M14 188V0M746 188V0" stroke="#B9763A" stroke-width="5" stroke-linecap="round"/><path d="M14 4Q380 72 746 4" fill="none" stroke="${INK}" stroke-width="4"/>${t}`};
/* 只畫營地（小島在右邊的卡片）。o：saved、props（id 陣列）、lead、gear（有銀牌裝備的）、king（null 或三顆星的陣列）
   還沒救回的隊員，位子先畫虛線；不能畫出金冠王的位子（還沒出現前不提他） */
function camp(o){
  const lv = k => o.gear.includes(k) ? 2 : 1, many = o.saved.length;
  let s = `<rect x="-900" y="-900" width="2600" height="910" fill="#F58C7B"/><rect x="-900" y="-60" width="2600" height="240" fill="url(#sky)"/><circle cx="560" cy="126" r="130" fill="url(#glow)"/><circle cx="560" cy="126" r="44" fill="#FFF3C4"/>${cloud(170,78,.8)}${cloud(394,92,.6)}${cloud(90,-90,.9,.7)}${cloud(520,-120,1,.7)}${cloud(690,70,.5)}
  <rect x="-900" y="128" width="2600" height="90" fill="url(#sea)"/><path d="M-900 128H1700" stroke="${INK}" stroke-width="4" opacity=".55"/><path d="M516 142H606M480 154H520M220 144H262M640 150H690" stroke="#FFF3C4" stroke-width="4" stroke-linecap="round" opacity=".8"/>
  <g transform="translate(306 138)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"><path d="M0-4V-40L24-10Z" fill="#fff"/><path d="M-22-4H28L20 10H-14Z" fill="#E5484D"/></g>
  ${tree(-60,186,1.1)}${tree(-150,190,1.3,'#3FA66B')}${tree(712,182,.78)}${tree(800,190,1.2,'#3FA66B')}${tree(900,190,1.3)}
  <path d="M-900 176H0Q200 146 420 166T760 164H1700V900H-900Z" fill="#84C065"/><path d="M-900 250Q200 214 760 246H1700V900H-900Z" fill="#76B458"/><path d="M-900 372Q300 330 1700 372V900H-900Z" fill="#69A84E"/><path d="M-900 176H0Q200 146 420 166T760 164H1700" fill="none" stroke="${INK}" stroke-width="5"/>
  ${lights()}${tuft(200,262)}${tuft(438,250,.9)}${tuft(724,246)}${tuft(180,424,1.1)}${tuft(362,440)}${tuft(560,444,1.1)}${flower(26,322,'#FF8FC0')}${flower(610,262,'#FFD84D')}${flower(738,410,'#FF8FC0')}${flower(430,330,'#fff')}${camptent(88,214,.92)}`;
  for (const k of ['rainbow','crayon','jam','block','wave']) if (o.props.includes(k)){ const c = CAMP[k]; s += `<g transform="translate(${c.x} ${c.y}) scale(${c.s})"><ellipse cy="4" rx="70" ry="8" fill="#14323A" opacity=".25"/>${c.g}</g>`; }
  if (o.king){ const n = o.king.filter(Boolean).length; s += king(n, 184, n > 2 ? 292 : 318, .76, n > 2, o.king); }
  const who = k => k === o.lead ? 'goo' : k;
  for (const k of ['crayon','rainbow','block','wave','jam']){ if (o.saved.includes(k)) s += at(who(k), ...SPOT[k], lv(who(k)), 'joy');
    else { const [x,y,z] = SPOT[k]; s += `<ellipse cx="${x}" cy="${y}" rx="${54*z}" ry="${11*z}" fill="#fff" fill-opacity=".25" stroke="#fff" stroke-width="4" stroke-dasharray="10 9"/>`; } }
  return s + (many ? at(o.lead, 266, 438, 1.22, lv(o.lead), 'joy') : at(o.lead, 266, 434, 1.6, lv(o.lead), ''));
}
/* 右邊卡片的小島：st 0 剪影、null 插旗子 */
const islePic = (k, st) => `<svg viewBox="-160 -112 320 172" aria-hidden="true">${isle(k, 0, 0, 1, {st})}</svg>`;
/* ---------- 打字畫面的背景（1366×768，貼齊下緣）；手臂另外畫 ---------- */
const ARM = {S:[322,452], E:[1010,392]};
/* st：0＝剪影在島上；null＝已經回家，島上插旗子 */
function field(id, lead, gear, st){
  return `<rect x="-300" width="1966" height="768" fill="url(#sky)"/><circle cx="690" cy="226" r="170" fill="url(#glow)"/><circle cx="690" cy="226" r="56" fill="#FFF3C4"/>${cloud(330,190,1)}${cloud(1090,150,1.1)}${cloud(860,110,.6,.8)}<path d="M470 150q10-12 20 0q10-12 20 0M540 120q8-10 16 0q8-10 16 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
  <path d="M-300 304V250Q-200 214-60 262Q60 226 180 304ZM820 304Q900 262 980 286Q1060 250 1160 304Z" fill="#8E6A94"/><rect x="-300" y="300" width="1966" height="468" fill="url(#sea)"/><path d="M-300 301H1666" stroke="${INK}" stroke-width="5" opacity=".6"/>
  <path d="M620 322H770M650 346H700M540 392q16-12 32 0t32 0M700 430q16-12 32 0t32 0M860 372q14-10 28 0t28 0M560 500q18-13 36 0t36 0M880 520q18-13 36 0t36 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>
  ${isle(id, 1105, 452, 1.35, {st})}
  <path d="M-300 470H0Q200 430 380 490Q460 530 440 768H-300Z" fill="#84C065"/><path d="M-300 560Q160 520 436 606L430 768H-300Z" fill="#69A84E"/><path d="M-300 470H0Q200 430 380 490Q460 530 440 768" fill="none" stroke="${INK}" stroke-width="6"/>${palm(66,520,1.6)}${tree(-110,500,1.7,'#3FA66B')}${tuft(150,556,1.3)}${tuft(388,536,1.3)}${flower(360,560,'#FF8FC0')}${flower(118,580,'#FFD84D')}<g id="armG"></g>${at(lead, 240, 534, 1.6, gear)}`;
}
/* 手臂伸到 q（0～1）；ghost＝上一次的自己 */
function reach(q, lead, gold, ghost){
  const x = mix(ARM.S[0], ARM.E[0], .1 + q * .82), y = mix(ARM.S[1], ARM.E[1], q);
  return arm(...ARM.S, x, y, lead, gold, ghost ? .38 : 1, ghost ? 24 : 32, (ghost ? 150 : 90) * (.35 + q * .65)) +
    (ghost ? `<g transform="translate(${(ARM.S[0] + x) / 2} 300)"><rect x="-74" y="-24" width="148" height="40" rx="20" fill="#fff" opacity=".92"/><text y="4" text-anchor="middle" font-size="20" font-weight="700" fill="${INK}">上一次的你</text></g>` : '');
}
/* 句子試煉的背景：金冠王 */
function throne(stars){
  const n = stars.filter(Boolean).length, flag = (x, c) => `<g stroke="${INK}" stroke-width="6" stroke-linejoin="round"><path d="M${x} 540V170" stroke-width="16" stroke-linecap="round"/><path d="M${x} 540V170" stroke="#FFC928" stroke-width="6"/><path d="M${x+6} 184H${x+104}L${x+82} 224L${x+104} 264H${x+6}Z" fill="${c}"/></g>${star(x + 48, 224, 20, 1)}`;
  return `<rect x="-300" width="1966" height="768" fill="url(#dusk)"/><circle cx="683" cy="330" r="${260 + n * 30}" fill="url(#glow)" opacity="${.35 + n * .2}"/>${cloud(260,150,1,.35)}${cloud(1140,170,1.1,.35)}<path d="M-300 520Q683 440 1666 520V768H-300Z" fill="#69A84E" stroke="${INK}" stroke-width="6"/>${tree(120,530,1.8)}${tree(1250,530,1.8)}${flag(330,'#E5484D')}${flag(950,'#1F9BD1')}
  <g stroke="${INK}" stroke-width="6" stroke-linejoin="round"><path d="M473 560H893V596H473Z" fill="#B8893A"/><path d="M513 520H853V560H513Z" fill="#FFC928"/><path d="M640 520H726V596H640Z" fill="#E5484D"/></g>${king(n, 683, n > 2 ? 455 : 516, 2, n > 2, stars)}`;
}
/* ---------- 大招 t：0～3.4 秒。o：who（救誰）、lead、gold；item＝撈東西（再玩一次拿到新獎勵時用） ---------- */
function ult(t, o){
  const S = [196,278], E = [600,226], sm = t > 1.05, pull = ease(cl((t - 1.55) / .75)), done = t > 2.3, k = o.who, L = o.lead;
  let s = `<rect x="-300" width="1400" height="400" fill="url(#sky)"/><circle cx="430" cy="120" r="120" fill="url(#glow)"/><circle cx="430" cy="120" r="40" fill="#FFF3C4"/>${cloud(120,70,.7)}${cloud(690,76,.8)}<rect x="-300" y="182" width="1400" height="300" fill="url(#sea)"/><path d="M380 200H486M396 236H470M410 290H452" stroke="#FFF3C4" stroke-width="5" stroke-linecap="round" opacity=".6"/>`;
  s += noFlag(isle(k, 640, 276, 1.02)) + label(M[k].isle, 640, 342, 20);
  s += `<path d="M-300 282H0Q150 256 280 296Q340 330 322 480H-300Z" fill="#84C065"/><path d="M-300 282H0Q150 256 280 296Q340 330 322 480" fill="none" stroke="${INK}" stroke-width="5"/>${tuft(40,330)}${tuft(262,372)}${flower(86,392,'#FF8FC0')}`;
  if (t < .55) s += `<circle cx="130" cy="290" r="${90 + t * 70}" fill="url(#glow)"/>`;
  const r = t < .55 ? .74 - t * .2 : mix(.63, 1, ease(cl((t - .55) / .5))), hx = mix(S[0], E[0], r), hy = S[1] + (E[1] - S[1]) * r;
  const mx = mix(646, 300, pull), my = mix(280, 352, pull) - Math.sin(pull * Math.PI) * 120, hop = done ? Math.abs(Math.sin((t - 2.3) * 7)) * 22 : 0;
  if (!done) s += sm ? arm(...S, mx - 40, my - 62, L, o.gold, 1, 24, mix(70, 40, pull)) : arm(...S, hx, hy, L, o.gold, 1, 24, 70);
  s += at(L, 138, 348 - hop, 1.18, o.gear || 1, done ? 'joy' : '', sm && !done ? -10 : 0, t < .55 ? 1.1 : 1, t < .55 ? .88 : 1);
  const gift = `<g><circle r="34" fill="url(#glow)"/><path d="M-26-18H26V24H-26Z" fill="#F2486B" stroke="#1B2836" stroke-width="4"/><path d="M-32-30H32V-14H-32ZM0-30V24M0-30Q-26-54-26-34T0-30Q26-54 26-34T0-30" fill="#FFC928" stroke="#1B2836" stroke-width="4" stroke-linejoin="round"/></g>`;
  if (o.item) s += `<g transform="translate(${done ? 278 : mx} ${(done ? 330 - hop : my - 40)}) rotate(${done ? 0 : pull * 350})">${gift}</g>`;
  else s += done || !sm ? at(k, done ? 284 : mx, done ? 352 - hop : my, 1.05, sm ? 1 : 0, done ? 'joy' : '') : `<g transform="translate(${mx} ${my - 58}) rotate(${pull * 350}) scale(1.05) translate(-60 -64)">${body(k, 1, pull > .05 ? 'joy' : '')}</g>`;
  if (t > 1.02 && t < 1.5){ const q = (t - 1.02) / .48; s += `<g stroke="#FFF9D6" stroke-width="9" stroke-linecap="round" opacity="${1 - q * .6}">${Array.from({length:12}, (_, i) => { const a = i * Math.PI / 6, d = 78 + q * 30; return `<path d="M${640 + d * Math.cos(a)} ${212 + d * Math.sin(a)}L${640 + (d + 34) * Math.cos(a)} ${212 + (d + 34) * Math.sin(a)}"/>`; }).join('')}</g><text x="560" y="96" font-size="66" font-weight="900" fill="#D9365E" stroke="#fff" stroke-width="12" paint-order="stroke">啪！</text>`; }
  if (t > 1.02 && t < 1.14 && !o.item && !o.calm) s += '<rect x="-300" width="1400" height="480" fill="#fff" opacity=".6"/>';
  if (done){ const u = t - 2.3; s += Array.from({length:26}, (_, i) => `<rect x="${20 + i * 31 % 420}" y="${(i * 47 % 190) + u * 90}" width="9" height="14" rx="3" fill="${['#F2486B','#FFC928','#1F9BD1','#B57BF0','#2FC9A8'][i % 5]}" transform="rotate(${i * 40 + u * 200} ${20 + i * 31 % 420} ${(i * 47 % 190) + u * 90})"/>`).join('') + `<text x="560" y="110" text-anchor="middle" font-size="36" font-weight="900" fill="${M[k].d}" stroke="#fff" stroke-width="10" paint-order="stroke">${o.item ? '撈到新東西！' : M[k].n + '回家了！'}</text>`; }
  return s;
}
/* ---------- 小圖：恭喜解鎖、換隊長、結算 ---------- */
const svg = (g, vb, cls) => `<svg viewBox="${vb || '-34 -10 204 132'}"${cls ? ` class="${cls}"` : ''} aria-hidden="true">${g}</svg>`;
const figure = (k, st, mood) => k === 'king' ? svg(king(0, 60, 118, 1), '-10 -10 140 132') : svg((st === 0 ? '' : '<ellipse cx="60" cy="121" rx="52" ry="6" fill="#14323A" opacity=".25"/>') + body(k, st == null ? 1 : st, mood || ''), '-34 -14 204 144');
const prop = k => svg(CAMP[k].g, '-100 -96 200 120');
const armPic = k => svg(arm(20, 96, 126, 62, k, 1, 1, 22, 40), '-8 0 186 120');
const kingPic = stars => svg(king(stars.filter(Boolean).length, 70, 124, 1, undefined, stars), '-50 -10 240 196');
const starPic = on => svg(star(16, 16, 14, on), '0 0 32 32', 'star');
/* 鍵盤教學的背景：海邊的營地 */
const beach = () => `<rect width="1366" height="768" fill="url(#sky)"/><circle cx="980" cy="250" r="190" fill="url(#glow)"/><circle cx="980" cy="250" r="60" fill="#FFF3C4"/>${cloud(120,170,1)}${cloud(1240,140,1.1)}${cloud(620,90,.9,.8)}<path d="M0 340V300Q90 240 210 340ZM1130 340Q1240 262 1366 310V340Z" fill="#8E6A94"/><rect y="338" width="1366" height="430" fill="url(#sea)"/><path d="M0 339H1366" stroke="${INK}" stroke-width="5" opacity=".6"/><path d="M40 400q16-12 32 0t32 0M1230 420q16-12 32 0t32 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/><path d="M0 520Q300 470 700 520T1366 500V768H0Z" fill="#84C065" stroke="${INK}" stroke-width="6"/><path d="M0 640Q600 590 1366 640V768H0Z" fill="#69A84E"/>${palm(1300,610,1.7,-1)}${camptent(70,540,.62)}${tuft(120,620,1.3)}${tuft(1240,690,1.3)}${flower(1330,690,'#FF8FC0')}${flower(24,640,'#FFD84D')}`;
/* 小鍵盤：hot 是要按的鍵、hold 是要按住不放的鍵 */
const KB = [[['Tab',1.5],...'qwertyuiop'.split(''),['[ ]',1.5]],[['Caps Lock',1.8],...'asdfghjkl;'.split(''),['Enter',1.2]],[['Shift',2.3],...'zxcvbnm,./'.split(''),['ShiftR',1.7,'Shift']],[['Ctrl',1.5],['Alt',1.5],['空白鍵',6],['Alt ',1.5],['Ctrl ',2.5]]];
const keyboard = (hot, hold = '') => { let s = `<rect x="3" y="7" width="694" height="212" rx="18" fill="${INK}"/><rect x="3" y="3" width="694" height="206" rx="18" fill="#C9D6DC" stroke="${INK}" stroke-width="5"/>`;
  KB.forEach((r, j) => { let x = 16; const sum = r.reduce((a, k) => a + (k[1] || 1), 0), u = 668 / sum;
    r.forEach(k => { const [id, w = 1, lab = id] = Array.isArray(k) ? k : [k], on = hot.includes(id), h = id === hold, W = u * w - 6;
      s += `<rect x="${x + 3}" y="${15 + j * 48}" width="${W}" height="40" rx="8" fill="${h ? '#E8476A' : on ? '#FFC928' : '#fff'}" stroke="${INK}" stroke-width="${h || on ? 4 : 2.5}"/><text x="${x + 3 + W / 2}" y="${15 + j * 48 + 27}" text-anchor="middle" font-size="${w > 1 ? 16 : 21}" font-weight="700" fill="${h ? '#fff' : INK}" opacity="${h || on ? 1 : .5}">${lab.trim()}</text>`; x += u * w; }); });
  return svg(s, '0 0 700 224', 'kbd'); };
/* 看燈用的鍵盤：右上角的燈放大（教室的鍵盤燈在右上角）。look、on 是要學生自己看，所以放大鏡裡畫問號，不先說答案；off 畫亮著的燈 */
const lampBoard = mode => { const lit = mode === 'off', arrow = mode !== 'look', G = '#9AA9B5'; let k = '';
  for (let r = 0; r < 3; r++) for (let i = 0; i < 11; i++) k += `<rect x="${150 + i * 42}" y="${96 + r * 42}" width="36" height="36" rx="7" fill="#fff" stroke="${G}" stroke-width="3"/>`;
  return svg(`<rect x="14" y="52" width="640" height="226" rx="22" fill="${INK}"/><rect x="14" y="42" width="640" height="222" rx="22" fill="#C9D6DC" stroke="${INK}" stroke-width="6"/>${k}<rect x="36" y="96" width="108" height="36" rx="7" fill="#fff" stroke="${G}" stroke-width="3"/><rect x="36" y="180" width="108" height="36" rx="7" fill="#fff" stroke="${G}" stroke-width="3"/><rect x="180" y="222" width="300" height="30" rx="7" fill="#fff" stroke="${G}" stroke-width="3"/>
  <rect x="34" y="136" width="112" height="40" rx="8" fill="${arrow ? '#FFC928' : '#fff'}" stroke="${INK}" stroke-width="4"/><text x="90" y="163" text-anchor="middle" font-size="19" font-weight="700" fill="${INK}">Caps Lock</text>${arrow ? ['#fff" stroke-width="22', '#E8476A" stroke-width="12'].map(c => `<path d="M90 254V192m-20 20l20-20l20 20" fill="none" stroke="${c}" stroke-linecap="round" stroke-linejoin="round"/>`).join('') : ''}
  ${[540, 570, 600].map((x, i) => `<circle cx="${x}" cy="70" r="8" fill="${i === 1 && lit ? '#4ADE80' : '#5B6670'}" stroke="${INK}" stroke-width="3"/>`).join('')}
  <path d="M591 76L670 108" stroke="#E8476A" stroke-width="7"/><circle cx="570" cy="70" r="22" fill="none" stroke="#E8476A" stroke-width="6"/><circle cx="772" cy="150" r="118" fill="#fff" stroke="#E8476A" stroke-width="9"/>${lit ? '<circle cx="772" cy="134" r="74" fill="#C9F7D8"/>' : ''}<circle cx="772" cy="134" r="50" fill="${lit ? '#4ADE80' : '#fff'}" stroke="${INK}" stroke-width="8"${lit ? '' : ' stroke-dasharray="16 11"'}/>${lit ? '<path d="M748 120q6-16 22-18" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>' : `<text x="772" y="156" text-anchor="middle" font-size="62" font-weight="700" fill="${INK}">?</text>`}<text x="772" y="238" text-anchor="middle" font-size="26" font-weight="700" fill="${INK}">${lit ? '亮著' : '有沒有亮'}</text>`, '0 0 900 284', 'lampb'); };
return {M, ORDER, CAMP, DEFS, beach, keyboard, lampBoard, camp, field, reach, throne, intro, ult, figure, prop, islePic, armPic, kingPic, starPic};
})();
