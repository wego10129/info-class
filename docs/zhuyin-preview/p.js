const ROW=[['1ㄅ','2ㄉ','3ˇ','4ˋ','5ㄓ','6ˊ','7˙','8ㄚ','9ㄞ','0ㄢ','-ㄦ'],['Qㄆ','Wㄊ','Eㄍ','Rㄐ','Tㄔ','Yㄗ','Uㄧ','Iㄛ','Oㄟ','Pㄣ'],['Aㄇ','Sㄋ','Dㄎ','Fㄑ','Gㄕ','Hㄘ','Jㄨ','Kㄜ','Lㄠ',';ㄤ'],['Zㄈ','Xㄌ','Cㄏ','Vㄒ','Bㄖ','Nㄙ','Mㄩ',',ㄝ','.ㄡ','/ㄥ']];
const TN={'ˊ':'二聲','ˇ':'三聲','ˋ':'四聲','˙':'輕聲'};
const kb=(inn,g)=>`<div class="kb">${ROW.map((r,i)=>`<div class="r" style="padding-left:${[0,31,48,78][i]}px">${r.map(x=>{const z=x[1];return `<div class="k ${inn.includes(z)?'':'d'} ${z===g?'g':''} ${'FJ'.includes(x[0])?'b':''}"><small>${x[0]}</small>${z}${TN[z]?`<em>${TN[z]}</em>`:''}</div>`}).join('')}</div>`).join('')}</div>`;
const zy=(s,done,size)=>{const t=[...s].find(c=>TN[c]),b=[...s].filter(c=>!TN[c]),cl=i=>done==null?'':i<done?'ok':i===done?'nx':'';
 return `<span class="zy" style="--s:${size}px"><span class="c">${t==='˙'?`<span class="n ${cl(b.length)}">˙</span>`:''}${b.map((c,i)=>`<span class="${cl(i)}">${c}</span>`).join('')}</span>${t&&t!=='˙'?`<span class="t ${cl(b.length)}">${t}</span>`:''}</span>`};
const heart=on=>`<span class="ht"><svg viewBox="0 0 24 22"><path d="M12 21 C-4 9 3 -2 12 5 C21 -2 28 9 12 21Z" fill="${on?'#E5484D':'#fff'}" stroke="#1B2836" stroke-width="2.4"/></svg></span>`;
const hearts=(n,m)=>Array.from({length:m},(_,i)=>heart(i<n)).join('');
const pic=o=>`<svg viewBox="0 0 100 100"><ellipse cx="50" cy="96" rx="30" ry="4" fill="rgba(0,0,0,.22)"/>${o.svg(o.c)}</svg>`;
const G1='ㄐㄑㄒㄧㄨㄩ',G2=G1+'ㄍㄎㄏㄚㄛㄜㄝˊˇˋ˙';
const stars=Array.from({length:34},(_,i)=>`<i class="st" style="left:${(i*37)%100}%;top:${(i*23)%68}%"></i>`).join('');
const met=(x,y,th,s,d,f)=>`<div class="met" style="left:${x}%;top:${y}%"><div class="m">${meteorSVG(th)}</div><div class="pl" style="padding-right:8px">${f?'<span class="first">先打</span>':''}${zy(s,d,30)}</div></div>`;
const S={
1:()=>`<div class="top"><h1>第一關・單一注音</h1><div class="hud"><div class="hi"><small>題目</small>4 / 10</div><button class="btn">回關卡選單</button></div></div><div class="prog"><i style="width:30%"></i></div>
 <div class="stage dojo"><div class="scroll"><p class="l">按下這個注音</p>${zy('ㄑ',0,118)}<p class="h">左手食指，鍵上有一條凸起來的小橫線</p></div></div>${kb(G1,'ㄑ')}`,
2:()=>`<div class="top"><h1>第二關 2-3・加上聲調</h1><div class="hud"><div class="hi"><small>題目</small>6 / 10</div><div class="hi"><small>連對</small>5</div><button class="btn">回關卡選單</button></div></div><div class="prog"><i style="width:62%"></i></div>
 <div class="stage dojo"><div class="scroll" style="padding-bottom:8px">${zy('ㄒㄩㄝˊ',3,64)}<p class="h">最後按二聲</p></div></div>${kb(G2,'')}`,
3:()=>`<div class="top"><h1>注音流星雨・勇者</h1><div class="hud"><div class="hi"><small>生命</small><span>${hearts(3,4)}</span></div><div class="hi"><small>打碎</small>12 / 30</div><button class="btn">回關卡選單</button></div></div>
 <div class="stage sky">${stars}<div class="item">暫停 ×1<br><span style="font-weight:400">按空白鍵</span></div>${met(27,24,1,'ㄐㄧㄚˋ',1,1)}${met(66,8,2,'ㄎㄜˇ')}
 <div class="hero" style="left:46%">${pic(NEW[0])}</div><div class="combo"><span>芽芽：再對 3 個鍵，補 1 格生命</span><span class="dots">${[1,1,1,1,1,0,0,0].map(a=>`<i class="${a?'on':''}"></i>`).join('')}</span></div></div>${kb(G2,'')}`,
4:()=>`<div class="top"><h1>這一局要帶誰去？</h1><button class="btn">回關卡選單</button></div>
 <div class="grid4" style="grid-template-columns:repeat(2,250px);justify-content:center">${NEW.slice(0,2).map((o,i)=>`<div class="cd ${i?'':'sel'}"><div class="pic">${pic(o)}</div><h2>${o.name}</h2><div class="ab"><b>${o.ab}</b>${o.d}</div><div class="btm">${i?'<button class="btn">換泡泡</button>':'<span>已選好</span>'}</div></div>`).join('')}</div>
 <div class="life"><b>越後面的關卡，生命越多</b><span>新手 ${hearts(3,3)}</span><span>勇者 ${hearts(4,4)}</span><span>大師 ${hearts(5,5)}</span></div>
 <div style="display:flex;justify-content:center;flex:none"><button class="btn p" style="font-size:20px;padding:0 44px;min-height:50px">出發</button></div>`,
7:()=>`<div class="top"><h1>新夥伴總覽（給老師看，學生畫面不會出現）</h1></div>
 <div class="grid4">${NEW.map((o,i)=>`<div class="cd"><div class="pic" style="width:170px;height:170px">${pic(o)}</div><h2>${o.name}</h2><div class="ab"><b>${o.ab}</b>${o.d}</div><div class="btm" style="font-weight:400">${['一開始就有','完成 2-1','完成流星雨・新手','完成流星雨・勇者'][i]}</div></div>`).join('')}</div>`,
5:()=>`<div class="top"><h1>注音流星雨・勇者</h1><div class="hud"><div class="hi"><small>生命</small><span>${hearts(4,4)}</span></div><button class="btn">回關卡選單</button></div></div>
 <div class="stage sky" style="background:linear-gradient(#0A1530 0,#2A3563 74%,#24492D 74%,#1B3822)">${stars}
 <div style="position:absolute;inset:0;background:radial-gradient(circle at 71% 50%,rgba(255,240,170,.5),transparent 34%)"></div>
 <div style="position:absolute;left:0;right:0;top:14px;text-align:center;color:#fff"><h2 style="font-size:32px;text-shadow:0 3px 0 #1B2836">咦？牠怎麼在這裡！</h2><p style="font-size:18px;font-weight:700">打字運動會的咕嚕來找你了，打出牠的名字</p></div>
 <div style="position:absolute;left:60%;bottom:12px;width:230px">${pic(MON[0])}</div><div class="hero" style="left:17%">${pic(NEW[0])}</div>
 <div style="position:absolute;left:36%;bottom:44px;display:flex;gap:14px"><div class="pl">${zy('ㄍㄨ',2,48)}</div><div class="pl">${zy('ㄌㄨ',0,48)}</div></div>
 <div style="position:absolute;left:0;right:0;bottom:8px;text-align:center;color:#fff;font-size:15px">現在不會扣生命，慢慢打</div></div>${kb(G2+'ㄉㄊㄋㄌ','ㄌ')}`};
