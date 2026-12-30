/* 咕嚕小隊的圖（老師 2026-12-30 拍板）：全部自己用向量畫，不用外部圖片。
   角色 viewBox 0 0 120 130，腳踩在 y=118。每位都有咕嚕的圓頂、尖頭、波浪裙擺，差別在體型和一個大特徵 */
const GuluArt = (function(){
const INK='#3A1F3F';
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
  ins:'<g stroke="#87390A" stroke-width="2.5" opacity=".35"><path d="M49 44H71M35 57H85M14 99H106M60 44V57M37 99V118M83 99V118"/></g><rect x="14" y="99" width="23" height="20" fill="#FFD84D" opacity=".75"/><rect x="83" y="99" width="23" height="20" fill="#E8476A" opacity=".6"/>'},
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
 goo:'<g transform="translate(113 92)"><circle r="14" fill="#fff" stroke="#3A1F3F" stroke-width="4"/><path d="M0-9L4 0L-4 0Z" fill="#E8476A"/><path d="M0 9L4 0L-4 0Z" fill="#8FA3BF"/></g>',
 wave:'<g transform="translate(118 72) rotate(8)"><ellipse rx="12" ry="46" fill="#FFF3DC" stroke="#0A4766" stroke-width="4"/><path d="M0-42V42" stroke="#E8476A" stroke-width="5"/></g>',
 rainbow:'<g transform="translate(142 22)"><path d="M0 22Q-14 52-24 84" fill="none" stroke="#512089" stroke-width="3"/><path d="M0-22L16 0L0 24L-16 0Z" fill="#FFD84D" stroke="#512089" stroke-width="4"/><path d="M0-22V24M-16 0H16" stroke="#512089" stroke-width="2.5"/></g>',
 crayon:'<g transform="translate(108 88)"><path d="M-20 0C-20-20 20-24 22-2C23 8 8 4 8 11C8 20-20 20-20 0Z" fill="#FFF3DC" stroke="#44620C" stroke-width="4"/><circle cx="-10" cy="-3" r="4" fill="#E8476A"/><circle cx="1" cy="-10" r="4" fill="#1F9BD1"/><circle cx="12" cy="-6" r="4" fill="#FFC928"/></g>',
 block:'<g transform="translate(119 82) rotate(18)"><path d="M-5 32V-8Q-15-15-11-30L-3-22H4L11-30Q15-15 5-8V32Z" fill="#D7DEE8" stroke="#87390A" stroke-width="4" stroke-linejoin="round"/></g>',
 jam:'<g transform="translate(120 76) rotate(12)"><path d="M0-4V38" stroke="#7D1135" stroke-width="10" stroke-linecap="round"/><path d="M0-4V38" stroke="#E8EDF4" stroke-width="4" stroke-linecap="round"/><ellipse cy="-20" rx="12" ry="16" fill="#E8EDF4" stroke="#7D1135" stroke-width="4"/><ellipse cy="-18" rx="7" ry="9" fill="#F2486B"/></g>'};
/* st：0 剪影、1 原貌、2 銀牌裝備；mood：''、joy、scare */
function body(k,st=1,mood=''){
  const m=M[k],[a,b,y]=m.eye;
  if(!st)return `<circle cx="60" cy="74" r="66" fill="url(#glow)"/><g fill="#432A55">${m.top.replace(/style="[^"]*"/g,'')}<path d="${m.p}"/></g><text x="60" y="${y+18}" text-anchor="middle" font-size="36" font-weight="900" fill="#FFE9A8">?</text>`;
  const eye=x=>mood==='joy'?`<path d="M${x-9} ${y+3}Q${x} ${y-11} ${x+9} ${y+3}" fill="none" stroke="${m.d}" stroke-width="5" stroke-linecap="round"/>`
    :`<circle cx="${x}" cy="${y}" r="10.5" fill="#fff" stroke="${m.d}" stroke-width="3"/><circle cx="${x+2}" cy="${y+1}" r="${mood==='scare'?3:6}" fill="${INK}"/><circle cx="${x+4}" cy="${y-2}" r="2" fill="#fff"/>`;
  const my=y+15,mouth=mood==='scare'?`<ellipse cx="60" cy="${my+2}" rx="5" ry="6" fill="${m.d}"/>`:mood==='joy'?`<path d="M50 ${my-2}H70Q68 ${my+11} 60 ${my+11}T50 ${my-2}Z" fill="${m.d}"/>`:`<path d="M52 ${my}Q60 ${my+8} 68 ${my}" fill="none" stroke="${m.d}" stroke-width="4" stroke-linecap="round"/>`;
  return `<g fill="${m.c}" stroke="${m.d}" stroke-width="4" stroke-linejoin="round">${m.top}</g>${m.ov||''}
   <path d="${m.p}" fill="url(#g-${k})"/><g clip-path="url(#c-${k})">${m.ins}<path d="M0 100Q60 134 120 96V130H0Z" fill="${m.d}" opacity=".18"/><path d="M${a-11} ${y-15}Q${a-6} ${y-25} ${a+3} ${y-29}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85"/></g>
   <path d="${m.p}" fill="none" stroke="${m.d}" stroke-width="4.5" stroke-linejoin="round"/>
   ${k==='jam'?`<g fill="${m.c}" stroke="${m.d}" stroke-width="4" stroke-linejoin="round">${m.top}</g>`:''}
   
   ${eye(a)}${eye(b)}<ellipse cx="${a-11}" cy="${y+13}" rx="5" ry="3" fill="#FF7A90" opacity=".6"/><ellipse cx="${b+11}" cy="${y+13}" rx="5" ry="3" fill="#FF7A90" opacity=".6"/>${mouth}${st>1?GEAR[k]:''}`;
}
/* 腳站在 (x,y) */
const at=(k,x,y,s,st,mood,rot=0,sx=1,sy=1)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s*sx} ${s*sy}) translate(-60 -118)">${body(k,st,mood)}</g>`;
/* ---------- 小島 ---------- */
const PROP={
 wave:'<path d="M-92 0C-104-40-70-76-32-66C-10-60-14-34-32-38C-44-20-24-6-14 0Z" fill="#7FD9EE" stroke="#0A4766" stroke-width="4"/><path d="M-82-4C-86-34-64-58-42-54" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>',
 rainbow:'<g fill="none" stroke-width="11"><path stroke="#FF6B7D" d="M-84 0A72 72 0 0 1 60 0"/><path stroke="#FFD84D" d="M-73 0A61 61 0 0 1 49 0"/><path stroke="#5FD6F2" d="M-62 0A50 50 0 0 1 38 0"/></g>',
 crayon:'<g stroke="#3A1F3F" stroke-width="3.5" stroke-linejoin="round"><path d="M-84 2V-52L-73-76L-62-52V2Z" fill="#E8476A"/><path d="M-58 2V-34L-48-56L-38-34V2Z" fill="#FFC928"/><path d="M58 2V-40L69-64L80-40V2Z" fill="#1F9BD1"/></g>',
 block:'<g stroke="#3A1F3F" stroke-width="3.5"><path d="M-88 2V-26H-44V2ZM-80-26v-8h12v8M-64-26v-8h12v8" fill="#E8476A"/><path d="M-76-34V-60H-46V-34ZM-68-60v-8h12v8" fill="#1F9BD1"/><path d="M50 2V-24H88V2ZM62-24v-8h12v8" fill="#FFC928"/></g>',
 jam:'<g stroke="#7D1135" stroke-width="4"><path d="M-90-2V-46Q-90-56-80-56H-46Q-36-56-36-46V-2Z" fill="#F2486B"/><path d="M-90-28H-36V-12H-90Z" fill="#FFF3DC"/><path d="M-86-56V-68H-40V-56Z" fill="#FFF3DC"/></g><path d="M52 2V-28Q46-44 64-42Q92-48 88-28V2Z" fill="#E8A85B" stroke="#7A3E0A" stroke-width="4"/>'};
const isle=(k,x,y,s,o={})=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="26" rx="142" ry="20" fill="#0A3F4B" opacity=".25"/><path d="M-128 14Q-110-10-60-8Q0-22 62-8Q112-10 128 14Q92 36 0 36T-128 14Z" fill="#F6CE8E"/><path d="M-108 6Q-88-14-50-10Q0-24 56-10Q92-14 108 6Q60 20 0 20T-108 6Z" fill="${M[k].l}"/>${PROP[k]}${o.st==null?`<g transform="translate(4 0)"><path d="M0 0V-62" stroke="${INK}" stroke-width="5"/><path d="M0-62L40-50L0-36Z" fill="${M[k].c}" stroke="${INK}" stroke-width="3.5"/></g>`:at(k,6,4,.86,o.st,o.mood)}</g>`;
const label=(t,x,y,z=17)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${z}" font-weight="700" fill="#fff" stroke="#0A3F4B" stroke-width="5" paint-order="stroke">${t}</text>`;
const cloud=(x,y,s,o=.7)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M-70 14Q-84-12-46-14Q-34-42 0-32Q32-46 46-16Q84-18 74 14Z" fill="#fff" opacity="${o}"/>`;
const camptent=(x,y,s,in_='',rot=0)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><ellipse rx="96" ry="13" cy="4" fill="#3A1F3F" opacity=".2"/><path d="M-84 0Q-54-40-12-128Q0-142 12-128Q54-40 84 0Q0 16-84 0Z" fill="url(#tent)" stroke="#8A3B2C" stroke-width="5" stroke-linejoin="round"/>${in_}<path d="M0-134V-112" stroke="#8A3B2C" stroke-width="5"/></g>`;
const sil=(k,s=.72)=>`<g fill="#6A3A56" opacity=".88" transform="scale(${s}) translate(-60 -118)">${M[k].top.replace(/style="[^"]*"/g,'')}<path d="${M[k].p}"/></g>`;
/* 手臂 */
const PAT={goo:['#fff','2 26',7],wave:['#fff','1 20',9],rainbow:['#FFD84D','22 22',10],crayon:['#E8476A','16 12',7],block:['#FFD84D','18 20',16],jam:['#FFE08A','3 18',6]};
function arm(x1,y1,x2,y2,k='goo',gold=0,op=1,w=22,bend=70){
  const m=M[k],cx=(x1+x2)/2,cy=Math.min(y1,y2)-bend,d=`M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`,a=Math.atan2(y2-cy,x2-cx)*180/Math.PI,p=PAT[k],s=w/22,c=gold?'#FFC928':m.c,dk=gold?'#8A5200':m.d;
  const fing='<path d="M-6-16Q14-26 26-16Q32-8 22-6Q38-8 38 1Q38 9 22 7Q32 10 26 18Q14 27-6 17Q-16 0-6-16Z"';
  return `<g opacity="${op}" stroke-linecap="round" fill="none"><path d="${d}" stroke="${dk}" stroke-width="${w+8}"/><g transform="translate(${x2} ${y2}) rotate(${a}) scale(${s*1.15})">${fing} fill="${c}" stroke="${dk}" stroke-width="4"/></g><path d="${d}" stroke="${c}" stroke-width="${w}"/>${gold?`<path d="${d}" stroke="${k==='goo'?'#fff':m.c}" stroke-width="${p[2]*s}" stroke-dasharray="${p[1]}"/>`:`<path d="${d}" stroke="${m.l}" stroke-width="${w*.25}" transform="translate(0 ${-w*.22})"/>`}</g>`;
}
const star=(x,y,r,on)=>{let p='';for(let i=0;i<10;i++){const q=i%2?r*.48:r,a=Math.PI*(i/5-.5);p+=`${x+q*Math.cos(a)},${y+q*Math.sin(a)} `}return `<polygon points="${p}" fill="${on?'#FFF9D6':'#B5700C'}" stroke="${on?'#E8476A':'#8A5200'}" stroke-width="2.5" stroke-linejoin="round"/>`};
function king(n,x,y,s,ride=n>=3,set){
  const on=set||[n>0,n>1,n>2];
  return `<g transform="translate(${x} ${y}) scale(${s})">${ride?'<path d="M-92 26Q-122 20-108-8Q-96-30-66-20Q-46-46-8-32Q32-50 54-24Q92-34 106-6Q118 22 88 26Z" fill="#fff" stroke="#8FB9C9" stroke-width="4"/><g fill="none" stroke-width="7" stroke-linecap="round"><path stroke="#FF6B7D" d="M-76 34Q0 48 76 34"/><path stroke="#FFD84D" d="M-62 43Q0 56 62 43"/><path stroke="#5FD6F2" d="M-46 52Q0 62 46 52"/></g>':''}
  <g transform="translate(-60 -118)">${body('king',1,n>=3?'joy':'')}<path d="M26 58L18 16L42 34L60 6L78 34L102 16L94 58Q60 44 26 58Z" fill="#FFAE1A" stroke="#8A5200" stroke-width="4.5" stroke-linejoin="round"/>${star(39,43,8.5,on[0])}${star(60,35,9.5,on[1])}${star(81,43,8.5,on[2])}
  ${n>=2?'<g transform="translate(122 62) rotate(10)"><path d="M0 0V54" stroke="#8A5200" stroke-width="12" stroke-linecap="round"/><path d="M0 0V54" stroke="#FFC928" stroke-width="5" stroke-linecap="round"/><path d="M-15 0Q-17-24 0-32Q17-24 15 0Q0 7-15 0Z" fill="#2FC9A8" stroke="#0B5F55" stroke-width="4"/><path d="M-7-10Q-6-19 1-23" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/></g>':''}</g></g>`;
}
/* ---------- 開場 t：0～4 秒 ---------- */
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>t<.5?2*t*t:1-(2-2*t)**2/2,mix=(a,b,t)=>a+(b-a)*t;
const TENT={jam:[70,262,.52],block:[170,300,.6],crayon:[262,250,.5],rainbow:[372,304,.6],wave:[440,256,.5]},FAR={wave:[500,268,.42],rainbow:[690,292,.44],crayon:[745,226,.3],block:[612,218,.27],jam:[528,206,.22]};
function intro(t){
  const w=cl((t-.9)/1.7);
  let s=`<rect width="800" height="400" fill="url(#dusk)"/><circle cx="640" cy="176" r="110" fill="url(#glow)" opacity=".8"/><circle cx="640" cy="176" r="34" fill="#FFF3C4"/>${cloud(150,60,.8,.3)}${cloud(470,80,.6,.3)}<rect y="196" width="800" height="204" fill="url(#sea)"/><path d="M596 210H684M606 246H650" stroke="#FFF3C4" stroke-width="4" stroke-linecap="round" opacity=".6"/>`;
  for(const k of ['jam','block','crayon','wave','rainbow']){const [x,y,z]=FAR[k];s+=isle(k,x,y,z).replace(/<g transform="translate\(4 0\)">.*?<\/g>/s,'')}
  s+=`<path d="M0 236Q240 206 430 258Q520 300 486 400H0Z" fill="#5E8F5A"/><path d="M0 236Q240 206 430 258Q506 290 500 340" fill="none" stroke="#A9CF85" stroke-width="7"/>`;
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
  rainbow:{n:'彩虹門', x:300, y:372, s:.7, g:PROP.rainbow},
  wave:{n:'戲水池', x:395, y:466, s:1, g:'<ellipse rx="62" ry="22" fill="#fff" stroke="#0A4766" stroke-width="4"/><ellipse rx="48" ry="14" fill="#7FD9EE"/>'},
  crayon:{n:'塗鴉招牌', x:212, y:384, s:.72, g:'<path d="M0 0V-50" stroke="#7A3E0A" stroke-width="9"/><path d="M-46-86H46V-44H-46Z" fill="#FFF3DC" stroke="#7A3E0A" stroke-width="5"/><path d="M-32-64q10-14 20 0t20 0t20 0" fill="none" stroke="#E8476A" stroke-width="6"/>'},
  jam:{n:'野餐桌', x:252, y:552, s:.8, g:'<path d="M-70-34H70M-48-34L-60 6M48-34L60 6" stroke="#7A3E0A" stroke-width="10" stroke-linecap="round"/><path d="M-20-40V-70H16V-40Z" fill="#F2486B" stroke="#7D1135" stroke-width="4"/>'},
  block:{n:'積木火車', x:66, y:540, s:.8, g:'<g stroke="#3A1F3F" stroke-width="4"><path d="M-50-14V-40H-12V-60H22V-14Z" fill="#E8476A"/><path d="M34-14V-36H74V-14Z" fill="#FFC928"/><circle cx="-34" cy="-8" r="11" fill="#fff"/><circle cx="6" cy="-8" r="11" fill="#fff"/><circle cx="54" cy="-8" r="10" fill="#fff"/></g>'}
};
const POS = {wave:[640,372,.86], rainbow:[925,398,.8], crayon:[1095,296,.6], block:[800,272,.5], jam:[600,248,.4]};
const SPOT = {wave:[392,456,.82], rainbow:[300,404,.8], crayon:[338,520,.86], block:[136,474,.86], jam:[424,540,.84]};
const noFlag = s => s.replace(/<g transform="translate\(4 0\)">.*?<\/g>/s, '');
/* o：saved、props（id 陣列）、lead、gear（id 陣列，有銀牌裝備的）、king（null 或三顆星的陣列） */
function camp(o){
  const lv = k => o.gear.includes(k) ? 2 : 1;
  let s = `<rect x="-900" y="-500" width="3000" height="510" fill="#F58C7B"/><rect x="-900" width="3000" height="560" fill="url(#sky)"/><circle cx="800" cy="196" r="150" fill="url(#glow)"/><circle cx="800" cy="196" r="58" fill="#FFF3C4"/>${cloud(230,86,1.1)}${cloud(1040,96,1)}${cloud(560,64,.7)}
  <rect x="-900" y="222" width="3000" height="400" fill="url(#sea)"/>
  <g stroke="#FFF3C4" stroke-width="5" stroke-linecap="round" opacity=".65"><path d="M746 236H856M762 322H846M720 344H770M900 330H930M740 460H880M790 488H840"/></g><g stroke="#B9E6DF" stroke-width="4" stroke-linecap="round" opacity=".5"><path d="M470 300H520M990 450H1070M1010 470H1050M560 500H640M1100 380H1160"/></g>`;
  for (const k of ['jam','block','crayon','wave','rainbow']){ const [x,y,z] = POS[k];
    s += `<g data-isle="${k}" style="cursor:pointer">${isle(k, x, y, z, o.saved.includes(k) ? {} : {st:0})}${label(M[k].isle, x, y + z * 36 + 20)}</g>`; }
  s += `<path d="M-900 316H0Q120 292 270 318Q430 346 486 430Q512 490 470 640H-900Z" fill="#8FBF6A"/><path d="M-900 316H0Q120 292 270 318Q430 346 486 430" fill="none" stroke="#C9E39A" stroke-width="10"/>${camptent(92,392,1.05)}`;
  for (const k of ['rainbow','crayon','wave','jam','block']) if (o.props.includes(k)){ const c = CAMP[k]; s += `<g transform="translate(${c.x} ${c.y}) scale(${c.s})">${c.g}</g>`; }
  if (o.king){ const n = o.king.filter(Boolean).length; s += king(n, n > 2 ? 200 : 120, n > 2 ? 346 : 476, .62, n > 2, o.king); }
  const many = o.saved.length;
  s += at(o.lead, many ? 240 : 250, many ? 474 : 470, many ? 1.08 : 1.5, lv(o.lead), many ? 'joy' : '');
  for (const k of ['rainbow','wave','block','crayon','jam']) if (o.saved.includes(k)){ const w = k === o.lead ? 'goo' : k; s += at(w, ...SPOT[k], lv(w), 'joy'); }
  return s;
}
/* ---------- 打字畫面的背景（1366×768，貼齊下緣）；手臂另外畫 ---------- */
const ARM = {S:[318,440], E:[1010,392]};
function field(id, lead, gear, st){
  return `<rect x="-300" width="1966" height="768" fill="url(#sky)"/><circle cx="690" cy="226" r="150" fill="url(#glow)"/><circle cx="690" cy="226" r="50" fill="#FFF3C4"/>${cloud(330,190,1)}${cloud(1090,170,1.1)}<rect x="-300" y="300" width="1966" height="468" fill="url(#sea)"/>
  ${st == null ? noFlag(isle(id, 1105, 452, 1.35)) + at(id, 1113, 457, 1.16, 1, 'joy') : isle(id, 1105, 452, 1.35, {st})}
  <path d="M-300 470H0Q200 430 380 490Q460 530 440 768H-300Z" fill="#8FBF6A"/><path d="M-300 470H0Q200 430 380 490Q446 524 446 600" fill="none" stroke="#C9E39A" stroke-width="10"/><g id="armG"></g>${at(lead, 240, 534, 1.6, gear)}`;
}
/* 手臂伸到 q（0～1）；ghost＝上一次的自己 */
function reach(q, lead, gold, ghost){
  const x = mix(ARM.S[0], ARM.E[0], .1 + q * .82), y = mix(ARM.S[1], ARM.E[1], q);
  return arm(...ARM.S, x, y, lead, gold, ghost ? .38 : 1, ghost ? 24 : 32, (ghost ? 150 : 90) * (.35 + q * .65)) +
    (ghost ? `<g transform="translate(${(ARM.S[0] + x) / 2} 300)"><rect x="-74" y="-24" width="148" height="40" rx="20" fill="#fff" opacity=".92"/><text y="4" text-anchor="middle" font-size="20" font-weight="700" fill="${INK}">上一次的你</text></g>` : '');
}
/* 句子試煉的背景：金冠王 */
function throne(stars){
  const n = stars.filter(Boolean).length;
  return `<rect x="-300" width="1966" height="768" fill="url(#dusk)"/><circle cx="683" cy="330" r="${260 + n * 30}" fill="url(#glow)" opacity="${.35 + n * .2}"/>${cloud(260,210,1,.35)}${cloud(1120,240,1.1,.35)}<path d="M-300 520Q683 440 1666 520V768H-300Z" fill="#8FBF6A"/>${king(n, 683, n > 2 ? 455 : 505, 2.1, n > 2, stars)}`;
}
/* ---------- 大招 t：0～3.4 秒。o：who（救誰）、lead、gold；item＝撈東西（再玩一次拿到新獎勵時用） ---------- */
function ult(t, o){
  const S = [196,278], E = [600,226], sm = t > 1.05, pull = ease(cl((t - 1.55) / .75)), done = t > 2.3, k = o.who, L = o.lead;
  let s = `<rect x="-300" width="1400" height="400" fill="url(#sky)"/><circle cx="430" cy="120" r="120" fill="url(#glow)"/><circle cx="430" cy="120" r="40" fill="#FFF3C4"/>${cloud(120,70,.7)}${cloud(690,76,.8)}<rect x="-300" y="182" width="1400" height="300" fill="url(#sea)"/><path d="M380 200H486M396 236H470M410 290H452" stroke="#FFF3C4" stroke-width="5" stroke-linecap="round" opacity=".6"/>`;
  s += noFlag(isle(k, 640, 276, 1.02)) + label(M[k].isle, 640, 342, 20);
  s += `<path d="M-300 282H0Q150 256 280 296Q340 330 322 480H-300Z" fill="#8FBF6A"/><path d="M-300 282H0Q150 256 280 296Q334 322 330 360" fill="none" stroke="#C9E39A" stroke-width="8"/>`;
  if (t < .55) s += `<circle cx="130" cy="290" r="${90 + t * 70}" fill="url(#glow)"/>`;
  const r = t < .55 ? .74 - t * .2 : mix(.63, 1, ease(cl((t - .55) / .5))), hx = mix(S[0], E[0], r), hy = S[1] + (E[1] - S[1]) * r;
  const mx = mix(646, 300, pull), my = mix(280, 352, pull) - Math.sin(pull * Math.PI) * 120, hop = done ? Math.abs(Math.sin((t - 2.3) * 7)) * 22 : 0;
  if (!done) s += sm ? arm(...S, mx - 40, my - 62, L, o.gold, 1, 24, mix(70, 40, pull)) : arm(...S, hx, hy, L, o.gold, 1, 24, 70);
  s += at(L, 150, 348 - hop, 1.18, 1, done ? 'joy' : '', sm && !done ? -10 : 0, t < .55 ? 1.1 : 1, t < .55 ? .88 : 1);
  const gift = `<g><circle r="34" fill="url(#glow)"/><path d="M-26-18H26V24H-26Z" fill="#F2486B" stroke="#7D1135" stroke-width="4"/><path d="M-32-30H32V-14H-32ZM0-30V24M0-30Q-26-54-26-34T0-30Q26-54 26-34T0-30" fill="#FFC928" stroke="#7D1135" stroke-width="4" stroke-linejoin="round"/></g>`;
  if (o.item) s += `<g transform="translate(${done ? 278 : mx} ${(done ? 330 - hop : my - 40)}) rotate(${done ? 0 : pull * 350})">${gift}</g>`;
  else s += done || !sm ? at(k, done ? 272 : mx, done ? 352 - hop : my, 1.05, sm ? 1 : 0, done ? 'joy' : '') : `<g transform="translate(${mx} ${my - 58}) rotate(${pull * 350}) scale(1.05) translate(-60 -64)">${body(k, 1, pull > .05 ? 'joy' : '')}</g>`;
  if (t > 1.02 && t < 1.5){ const q = (t - 1.02) / .48; s += `<g stroke="#FFF9D6" stroke-width="9" stroke-linecap="round" opacity="${1 - q * .6}">${Array.from({length:12}, (_, i) => { const a = i * Math.PI / 6, d = 78 + q * 30; return `<path d="M${640 + d * Math.cos(a)} ${212 + d * Math.sin(a)}L${640 + (d + 34) * Math.cos(a)} ${212 + (d + 34) * Math.sin(a)}"/>`; }).join('')}</g><text x="560" y="96" font-size="66" font-weight="900" fill="#D9365E" stroke="#fff" stroke-width="12" paint-order="stroke">啪！</text>`; }
  if (t > 1.02 && t < 1.14 && !o.item && !o.calm) s += '<rect x="-300" width="1400" height="480" fill="#fff" opacity=".6"/>';
  if (done){ const u = t - 2.3; s += Array.from({length:26}, (_, i) => `<rect x="${20 + i * 31 % 420}" y="${(i * 47 % 190) + u * 90}" width="9" height="14" rx="3" fill="${['#F2486B','#FFC928','#1F9BD1','#B57BF0','#2FC9A8'][i % 5]}" transform="rotate(${i * 40 + u * 200} ${20 + i * 31 % 420} ${(i * 47 % 190) + u * 90})"/>`).join('') + `<text x="560" y="110" text-anchor="middle" font-size="36" font-weight="900" fill="${M[k].d}" stroke="#fff" stroke-width="10" paint-order="stroke">${o.item ? '撈到新東西！' : M[k].n + '回家了！'}</text>`; }
  return s;
}
/* ---------- 小圖：恭喜解鎖、換隊長、結算 ---------- */
const svg = (g, vb, cls) => `<svg viewBox="${vb || '-34 -10 204 132'}"${cls ? ` class="${cls}"` : ''} aria-hidden="true">${g}</svg>`;
const figure = (k, st, mood) => k === 'king' ? svg(king(0, 60, 118, 1), '-10 -10 140 132') : svg(body(k, st == null ? 1 : st, mood || ''));
const prop = k => svg(CAMP[k].g, '-100 -96 200 120');
const armPic = k => svg(arm(20, 90, 118, 60, k, 1, 1, 22, 40), '-10 -10 180 124');
const kingPic = stars => svg(king(stars.filter(Boolean).length, 70, 124, 1, undefined, stars), '-50 -10 240 196');
const starPic = on => svg(star(16, 16, 14, on), '0 0 32 32', 'star');
return {M, ORDER, CAMP, DEFS, camp, field, reach, throne, intro, ult, figure, prop, armPic, kingPic, starPic};
})();
