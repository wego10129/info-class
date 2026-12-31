// FC-I7 注音打字：41 個鍵都對得到、一聲最後按空白鍵、題目只用選到的注音而且是真的音、聲調一定排在注音右邊（直式）、
//       四排鍵盤在矮螢幕也完整看得到；老師沒選關卡時不能發給學生。
const L = require('./lib'), url = require('url'), path = require('path');
const page = function (p, h) { return url.pathToFileURL(path.join(L.ROOT, p)).href + (h ? '#' + h : ''); };
const SETS = ['ㄐㄑㄒㄧㄨㄩ', 'ㄐㄑㄒㄧㄨㄩㄍㄎㄏㄚㄛㄜㄝˊˇˋ˙', 'ㄅㄆㄇㄈㄉㄊㄋㄌㄍㄎㄏㄐㄑㄒㄓㄔㄕㄖㄗㄘㄙㄧㄨㄩㄚㄛㄜㄝㄞㄟㄠㄡㄢㄣㄤㄥㄦˊˇˋ˙', 'ˊˇˋ˙', 'ㄅㄆ', 'ㄦˊ', 'ㄓㄔㄕㄖㄗㄘㄙ'];
(async function () {
  const b = await L.launch();
  await Promise.all(SETS.map(async function (keys, i) {
    const pg = await b.newPage({viewport: i % 2 ? {width: 1280, height: 600} : {width: 1366, height: 640}});
    pg.on('pageerror', function (e) { L.fail(keys + ' 程式錯誤：' + e.message); });
    await pg.route(/^https?:/, function (r) { r.abort(); });
    await pg.goto(page('games/ninja/zhuyin.html', 'lv=l1,l2,m&keys=' + encodeURIComponent(keys)));
    const bad = await pg.evaluate(function (keys) {
      const out = new Set(), S = new Set(keys), real = ZYX.pool('real', 2, 4).length;
      document.getElementById('signWrap').hidden = true;
      loadSet('cus');
      if (ZYX.ALL.length !== 41 || Object.keys(ZYX.CODE).length !== 42 || new Set(Object.values(ZYX.CODE)).size !== 42) out.add('鍵位不是 41 個注音加空白鍵');
      const tone = c => 'ˊˇˋ˙'.includes(c);
      // 一聲規則：只有一個鍵的題目不用按空白鍵；兩個鍵以上沒有聲調記號的，最後一定是空白鍵，而且要真的有這個一聲的音
      const see = function (w, who) {
        if (!w || [...w].some(c => c !== '␣' && !S.has(c))) return out.add(who + ' 出了不對的題目「' + w + '」');
        if (w.length === 1) return w === '␣' && out.add(who + ' 單獨出了空白鍵');
        ZYX.units(w).forEach(u => {
          if (!tone(u[u.length - 1]) && !u.endsWith('␣')) out.add(who + '「' + w + '」是一聲，最後沒有空白鍵');
          if (u.slice(0, -1).includes('␣')) out.add(who + '「' + w + '」空白鍵不在最後');
          if (real >= 4 && !ZHUYIN.syl.includes(u.replace('␣', ''))) out.add(who + ' 出了不是音的組合「' + w + '」'); }); };
      for (let i = 0; i < 300; i++) {
        [1, 2, 3, 4].forEach(n => see(ZYX.word(n), '遊戲'));
        L2_SUBS.forEach((x, s) => x.tiers.forEach(t => see(ZYX.drill(s, t.pat), '第二關 ' + x.no)));
      }
      const kinds = L2_SUBS.map(x => x.kind).join(), want = {'ㄐㄑㄒㄧㄨㄩ': 'two,pair', 'ˊˇˋ˙': 'mix', 'ㄅㄆ': 'mix', 'ㄓㄔㄕㄖㄗㄘㄙ': 'mix'}[keys] || (keys.length > 10 ? 'two,three,tone' : kinds);
      if (kinds !== want) out.add('第二關的小關是 ' + kinds + '，應該是 ' + want);
      // 有幾個小關就玩幾個，玩完遊戲一定要打開（以前寫死三個，少一個就永遠打不開）
      P.l1.plays = 3; L2_SUBS.forEach(x => { P.l2s[x.id].plays = 1; }); syncL2(); if (!nOpen('m', 'novice')) out.add('第二關的小關都玩過了，遊戲沒有打開');
      [0, 1, 2].forEach(i => { if (!L2_SUBS[i] && /顆星/.test(nLock('m', i))) out.add('沒有這個小關，解鎖說明卻寫要拿到幾顆星：' + nLock('m', i)); });
      if (/三個小關/.test(entryLock('m')) !== (L2_SUBS.length === 3)) out.add('「怎麼打開」的小關數寫錯');
      ['novice', 'brave', 'master'].forEach(id => { const n = ZYX.raceChunks(RACE[id]).join('').length; if (n !== RACE[id].len) out.add('影子賽車長度不對 ' + n); });
      ['ㄍㄢˋ', 'ㄋㄧㄠˋ', 'ㄕˇ', 'ㄆㄧˋ', 'ㄙˇ', 'ㄘㄠˋ', 'ㄉㄧㄠˇ'].forEach(w => { if (ZHUYIN.syl.includes(w)) out.add('題庫有容易起鬨的音「' + w + '」'); });
      ZYX.skipMate(); startDrill(2, 2); clearInterval(cdTimer); document.getElementById('dCover').hidden = true;
      D.word = 'ㄒㄧㄠˇ'; drawTarget();
      const r = s => document.querySelector(s).getBoundingClientRect(), t = r('#target .t'), c = r('#target .c'), st = r('[data-screen=drill] .stage'), sc = r('.scroll'), kbr = r('#kbZone');
      if (t.left < c.right - 1 || t.bottom < c.top + c.height * .4) out.add('聲調沒有排在注音右邊');
      if (sc.top < st.top || sc.bottom > st.bottom) out.add('題目卡超出畫面');
      if (kbr.height < 100 || kbr.bottom > innerHeight + 1 || r('#kb .space').bottom > innerHeight || document.documentElement.scrollHeight > innerHeight + 1) out.add('注音鍵盤（含空白鍵）沒有完整顯示');
      if (r('#target .t').width < 5) out.add('看不到聲調');
      stopAll(); show('home');
      if ([...document.querySelectorAll('#entries h2')].some(h => /2.3/.test(h.textContent))) out.add('玩過 2-3 之後，第二關卡片的標題變成 2-3');
      return [...out];
    }, keys);
    bad.forEach(function (m) { L.fail(keys + '：' + m); });
    await pg.close();
  }));
  // 按鍵分工、第一關順序、進步比較、只開影子賽車的稱號
  {
    const pg = await b.newPage({viewport: {width: 1280, height: 600}}); await pg.route(/^https?:/, function (r) { r.abort(); });
    pg.on('pageerror', function (e) { if (!/aborted a request/.test(e.message)) L.fail('按鍵分工 程式錯誤：' + e.message); });
    await pg.goto(page('games/ninja/zhuyin.html', 'lv=l1,l2,w,m,n,race&keys=' + encodeURIComponent('ㄐㄑㄒㄧㄨㄩ')));
    (await pg.evaluate(function () {
      const out = [], press = c => document.body.dispatchEvent(new KeyboardEvent('keydown', {code: c, key: c, bubbles: true, cancelable: true}));
      document.getElementById('signWrap').hidden = true; loadSet('cus'); P.unlock = true;
      if (l1Queue().join('') !== 'ㄑㄨㄐㄑㄒㄧㄨㄩㄑㄨ') out.push('第一關第 1 次沒有照手指順序：' + l1Queue().join(''));
      P.l1.plays = 1; const L = 'ㄐㄑㄒ'; if (l1Queue().some((c, i) => L.includes(c) !== (i % 2 === 0))) out.push('第一關第 2 次沒有左右手輪流：' + l1Queue().join(''));
      ['novice', 'brave'].forEach(id => ['w', 'm', 'n'].forEach(md => { const C = nConf(md, id); if (C.items || C.ice || C.pill) out.push(md + ' ' + id + ' 還有道具'); }));
      if (!nConf('w', 'novice').speedrun || nConf('w', 'master').items || nConf('w', 'master').ice || nConf('w', 'master').pill) out.push('注音打地鼠不是零道具定額競速制');
      ['m', 'n'].forEach(md => { stopAll(); ZYX.skipMate(); startNinja('master', md); const c = document.getElementById('nCover');
        for (let i = 0; i < 6 && document.getElementById('gNext'); i++) {
          if (c.scrollHeight > c.clientHeight + 1) out.push(md + ' 道具說明第 ' + (i + 1) + ' 頁超出畫面');
          if (/空白鍵/.test(c.textContent)) out.push(md + ' 道具說明還寫空白鍵');
          if (/字母|條命/.test(c.textContent)) out.push(md + ' 道具說明殘留英文用詞（字母／條命）：' + c.textContent);
          document.getElementById('gNext').click();
        }
        if (!c.querySelector('.count')) out.push(md + ' 道具說明按完沒有倒數'); if (/空白鍵|字母|條命/.test(c.textContent)) out.push(md + ' 倒數說明用詞不對：' + c.textContent); });
      stopAll(); ZYX.skipMate(); startNinja('master', 'm'); clearInterval(cdTimer); document.getElementById('nCover').hidden = true; N.locked = false; N.stock = 2; N.bombs = 1; stockDraw();
      for (let i = 0; i < 10 && N.es.length < 2; i++) spawn();
      itemTipTick();
      if (document.getElementById('nItemTip').hidden || !document.querySelector('#nStock .s-b.ready')) out.push('場上有 2 顆流星與大絕招時，沒有顯示場中道具即時提醒');
      press('Space'); if (N.stock !== 2) out.push('打一聲的空白鍵把冰凍星用掉了');
      press('ArrowDown'); if (N.stock !== 1) out.push('按 ↓ 沒有用冰凍星');
      restStop(); N.rest.ready = true; press('Space'); if (!N.rest) out.push('休息站按空白鍵就跳過了'); press('Enter'); if (N.rest) out.push('休息站按 Enter 沒有繼續');
      const o = {val: h => h.k, ok: h => h.win}, H = [{k: 3.2, win: true, at: '1'}, {k: 1, win: false, at: '2'}, {k: 1.9, win: true, at: '3'}], d = document.createElement('div'); d.innerHTML = ZYX.progHtml(H, o);
      if (!/每鍵 3.2 秒 → 這次 每鍵 1.9 秒，快了 1.3 秒/.test(d.textContent)) out.push('進步的句子不對：' + d.textContent);
      if (d.querySelectorAll('.best').length !== 1 || !d.querySelector('.best.now')) out.push('沒過關的那一局被當成最快');
      return out;
    })).forEach(function (m) { L.fail(m); });
    await pg.goto('about:blank'); await pg.goto(page('games/ninja/zhuyin.html', 'lv=race&keys=' + encodeURIComponent('ㄐㄑㄒㄧㄨㄩ')));
    const t = await pg.evaluate(function () { document.getElementById('signWrap').hidden = true; loadSet('cus'); P.race.novice.cleared = true; show('home'); return [titleIndex(), AWARD_LINE(1), document.querySelectorAll('.ladder span').length]; });
    if (t[0] !== 1 || !/影子賽車/.test(t[1]) || t[2] !== 4) L.fail('只開影子賽車時拿不到稱號：' + JSON.stringify(t));
    await pg.close();
  }
  // 一聲按空白鍵的教法：題目旁邊不畫 ␣；第一次先示範（含 3 步進度卡，按完或跳過都會開始，只出現一次）；第二關、新手等空白鍵時亮燈並提醒，勇者不亮
  await Promise.all(['play', 'skip'].map(async function (how) {
    const pg = await b.newPage({viewport: {width: 1280, height: 600}}); await pg.route(/^https?:/, function (r) { r.abort(); });
    pg.on('pageerror', function (e) { if (!/aborted a request/.test(e.message)) L.fail('一聲示範 程式錯誤：' + e.message); });
    await pg.goto(page('games/ninja/zhuyin.html', 'lv=l1,l2,w,m,race&keys=' + encodeURIComponent('ㄐㄑㄒㄧㄨㄩ')));
    const press = function (c) { return pg.evaluate(function (c) { document.body.dispatchEvent(new KeyboardEvent('keydown', {code: c, key: c, bubbles: true, cancelable: true})); }, c); };
    await pg.evaluate(function () { document.getElementById('signWrap').hidden = true; loadSet('cus'); P.unlock = true; startDrill(2, 0); });
    const bad = await pg.evaluate(function () { const c = document.querySelector('.mate-card'), out = []; if (!c || !document.getElementById('sdKb')) return ['第一次進第二關沒有示範'];
      if (document.querySelectorAll('#sdSteps .sd-st').length < 3) out.push('一聲示範缺少 3 步進度卡');
      if (c.scrollHeight > c.clientHeight + 1 || c.getBoundingClientRect().bottom > innerHeight) out.push('示範畫面在 1280×600 沒有完整顯示');
      if (!vis2('#sdKb .space') || !vis2('#sdSkip')) out.push('示範看不到空白鍵或跳過');
      document.getElementById('sdKb').click();
      if (!/不用滑鼠點/.test(document.getElementById('sdNudge').textContent)) out.push('滑鼠點示範鍵盤沒有提醒按真實鍵盤');
      return out; function vis2(s) { const r = document.querySelector(s).getBoundingClientRect(); return r.width > 20 && r.bottom <= innerHeight; } });
    bad.forEach(function (m) { L.fail(m); }); if (bad.length) return pg.close();
    if (how === 'skip') await pg.click('#sdSkip');
    else { await press('KeyP'); for (let i = 0; i < 3; i++) await press(await pg.evaluate(function () { const g = document.querySelector('#sdKb .glow').dataset.k; return Object.keys(ZYX.CODE).find(c => ZYX.CODE[c] === g); })); }
    await pg.waitForFunction(function () { return document.getElementById('mateWrap').hidden && screen === 'drill' && D; }, null, {timeout: 5000}).catch(function () { L.fail('示範' + how + '之後沒有開始第二關'); });
    if (how === 'skip') return pg.close();
    const st = () => pg.evaluate(function () { return {lamp: !!document.querySelector('#kb .space.wait'), box: document.getElementById('dojo').classList.contains('waitsp'), say: document.getElementById('dRemind').hidden ? '' : document.getElementById('dRemind').textContent, how: document.getElementById('dHow').textContent, sp: document.querySelectorAll('#target .sp').length, txt: document.getElementById('target').textContent}; });
    await pg.evaluate(function () { clearInterval(cdTimer); document.getElementById('dCover').hidden = true; drillNext(); D.word = 'ㄐㄧ␣'; D.deadline = performance.now() + 60000; drawTarget(); });
    await pg.waitForTimeout(300); let s = await st();
    if (s.lamp || s.sp || s.txt !== 'ㄐㄧ' || /空白鍵/.test(s.how)) L.fail('還沒輪到空白鍵就提示，或題目旁邊畫了 ␣：' + JSON.stringify(s));
    await press('KeyR'); await press('KeyU'); await pg.waitForTimeout(500); s = await st();
    if (!s.lamp || !s.box || s.say) L.fail('第二關等空白鍵時沒有先亮燈：' + JSON.stringify(s));
    await pg.waitForTimeout(1900); s = await st(); if (!/最後按空白鍵/.test(s.say)) L.fail('等空白鍵超過 2 秒沒有文字提醒');
    await press('Space'); await pg.waitForTimeout(250); s = await st(); if (s.lamp) L.fail('按了空白鍵，燈沒有關掉');
    for (const id of ['novice', 'brave']) {
      if (!await pg.evaluate(function (id) { stopAll(); startDrill(2, 0); const again = !document.getElementById('mateWrap').hidden; ZYX.skipMate(); startNinja(id, 'm'); clearInterval(cdTimer); document.getElementById('nCover').hidden = true; N.locked = false; for (let i = 0; i < 40 && !N.es.length; i++) { N.stage = 3; spawn(); }
        const e = N.es[0]; e.word = 'ㄐㄧ␣'; e.dur = 99; drawWords(); return !again; }, id)) L.fail('一聲示範出現第二次');
      await press('KeyR'); await press('KeyU'); await pg.waitForTimeout(400);
      if (await pg.evaluate(function () { return !!document.querySelector('#kb .space.wait'); }) !== (id === 'novice')) L.fail('流星雨' + id + '等空白鍵時，亮燈的規則不對');
    }
    // 方案 B：第 1 週只有芽芽（固定班底不爆量）；通用補命；打地鼠角色移位揮槌；流星雨魔法棒視角追蹤與星光束
    (await pg.evaluate(function () {
      const out = [];
      if (ZYX.mine().map(m => m.id).join(',') !== 'ya') out.push('第 1 週固定班底不是只有芽芽：' + ZYX.mine().map(m => m.id).join(','));
      stopAll(); ZYX.skipMate(); startNinja('novice', 'w'); clearInterval(cdTimer); document.getElementById('nCover').hidden = true; N.locked = false;
      const pl = document.getElementById('player');
      if (getComputedStyle(pl).display === 'none' || !pl.querySelector('.zy-hammer')) out.push('注音打地鼠沒有顯示戴草帽拿木槌的角色');
      spawn(); const left0 = pl.style.left; ZYX.moleAim(N.es[0]);
      if (pl.style.left === left0) out.push('注音打地鼠角色沒有移動到地鼠旁');
      if (+getComputedStyle(pl).zIndex >= +getComputedStyle(N.es[0].el).zIndex) out.push('注音打地鼠角色站在字卡前面，會擋住旁邊的注音');
      const t = performance.now(); N.t0 = N.lastKeyAt = t - 26000;
      document.body.dispatchEvent(new KeyboardEvent('keydown', {code: 'KeyV', key: 'v', bubbles: true, cancelable: true})); ninjaTick(performance.now());
      if (N.over) out.push('競速打地鼠：26 秒沒敲到但還在按鍵，被當成放著不動');
      N.lastKeyAt = t - 26000; ninjaTick(performance.now()); if (!N.over) out.push('競速打地鼠：26 秒完全沒按鍵，沒有結束');
      stopAll(); ZYX.skipMate(); startNinja('crisis', 'w'); clearInterval(cdTimer); const hd = document.getElementById('hud').textContent;
      if (N.C.speedrun || !/剩下.*第幾波/.test(hd) || /Infinity/.test(hd)) out.push('注音打地鼠隱藏關的資訊列不對：' + hd);
      stopAll(); ZYX.skipMate(); startNinja('novice', 'm'); clearInterval(cdTimer); document.getElementById('nCover').hidden = true; N.locked = false;
      const eg = ZYX.mates().eggs; ZYX.eggShow(N, () => {}); ZYX.stop(); if (ZYX.mates().eggs !== eg) out.push('彩蛋沒打完就算用掉名額，之後不會再來');
      N.locked = false;
      if (!pl.querySelector('.zy-wand')) out.push('注音流星雨角色缺少魔法棒');
      spawn(); ZYX.wandAim(N.es[0], true);
      if (!document.querySelector('.zy-beam')) out.push('注音流星雨消除時沒有發射魔法棒星光束');
      N.lives = 2; N.healCharge = ZYX.HEAL_KEYS - 1;
      const e = N.es[0]; e.word = 'ㄐ'; drawWords();
      document.body.dispatchEvent(new KeyboardEvent('keydown', {code: 'KeyR', key: 'r', bubbles: true, cancelable: true}));
      if (N.lives !== 3) out.push('流星雨通用自動補命沒有在累計對鍵後補 1 格生命');
      return out;
    })).forEach(function (m) { L.fail(m); });
    await pg.close();
  }));
  // 影丸小隊：只在注音忍者出現、依課次加入、飛鏢和刀光、桃櫻打完名字才算加入、舊紀錄照用
  {
    const all = 'ㄧㄨㄩㄐㄑㄒㄅㄆㄇㄈㄚㄛㄉㄊㄋㄌㄜㄝㄍㄎㄏㄞㄟㄠㄡㄓㄔㄕㄖㄗㄘㄙㄢㄣㄤㄥㄦˊˇˋ˙';
    const want = [['ㄐㄑㄒㄧㄨㄩ', 'shadow'], [all.slice(0, 18), 'shadow,red,flash'], [all, 'shadow,red,flash,wind,leaf,moon']];
    for (const x of want) for (const lv of ['l1,l2,w,m,n', 'l1,l2,w,m']) {
      const pg = await b.newPage({viewport: {width: 1280, height: 600}}); await pg.route(/^https?:/, function (r) { r.abort(); });
      pg.on('pageerror', function (e) { if (!/aborted a request/.test(e.message)) L.fail('影丸小隊 程式錯誤：' + e.message); });
      await pg.addInitScript(function () { localStorage.setItem('zhuyintype1_mates', JSON.stringify({got: ['shadow'], pick: 'shadow', eggs: 1})); });   // 2026-12-28 的舊紀錄
      await pg.goto(page('games/ninja/zhuyin.html', 'lv=' + lv + '&keys=' + encodeURIComponent(x[0])));
      (await pg.evaluate(async function (a) {
        const out = [], hasN = / n$|,n$/.test(a.lv), names = ZYX.NINJAS.map(o => o.name), $id = i => document.getElementById(i), sleep = ms => new Promise(r => setTimeout(r, ms));
        $id('signWrap').hidden = true; loadSet('cus'); P.unlock = true; renderHome();
        const ids = md => ZYX.mine(md).map(o => o.id).join();
        if (ids('n') !== a.want) return ['這幾課的忍者應該是 ' + a.want + '，現在是 ' + ids('n')];
        const see = t => names.filter(n => t.includes(n)).join('、');
        if (see($id('entries').textContent)) out.push('首頁出現忍者：' + see($id('entries').textContent));
        if (ZYX.mates().eggs !== 0) out.push('舊紀錄的影丸還佔著彩蛋名額');
        const before = ids('m'); if (/shadow|red|flash|wind|leaf|moon|sakura/.test(before)) out.push('流星雨的夥伴混進忍者：' + before);
        stopAll(); if (ids('m').includes(',')) { ZYX.ready('novice', 'm'); if (see($id('mateWrap').textContent)) out.push('流星雨的選角出現忍者'); $id('mateWrap').querySelector('.x').click(); }
        if (!hasN) return out;
        ZYX.mates().nEgg = 1; ZYX.ready('novice', 'n');   // 人最多的時候，選角視窗要放得下
        const c = document.querySelector('.mate-card'), g = $id('mateGo').getBoundingClientRect();
        if (c.scrollHeight > c.clientHeight + 1 || g.bottom > innerHeight) out.push('選忍者的視窗要捲動才看得完（' + ZYX.mine('n').length + ' 位）');
        c.querySelector('.x').click(); ZYX.mates().nEgg = 0;
        for (const o of ZYX.mine('n')) {
          stopAll(); ZYX.mates().nPick = o.id; ZYX.skipMate(); startNinja('novice', 'n'); clearInterval(cdTimer); $id('nCover').hidden = true; N.locked = false;
          if (N.mate.id !== o.id) out.push('派了 ' + o.name + ' 卻不是牠上場');
          spawn(); const e = N.es[0]; throwStar(e);
          if (!document.querySelector('#nStage .n-star svg')) out.push(o.name + ' 沒有自己的飛鏢');
          defeat(e); if (!document.querySelector('.zy-slash')) out.push(o.name + ' 打倒敵人沒有刀光');
        }
        const n = N; ZYX.eggShow(n, () => {}); if (ZYX.egg.o.id !== 'sakura') out.push('忍者關遇到的不是桃櫻'); ZYX.stop();
        if (ZYX.mates().nEgg) out.push('桃櫻的名字沒打完就算加入了');
        ZYX.eggShow(n, () => {}); const code = k => Object.keys(ZYX.CODE).find(q => ZYX.CODE[q] === k);
        for (let i = 0; i < 12 && ZYX.eggNext(); i++) { const q = code(ZYX.eggNext()); document.body.dispatchEvent(new KeyboardEvent('keydown', {code: q, key: q, bubbles: true, cancelable: true})); await sleep(35); }
        if (ZYX.mates().nEgg !== 1 || !ids('n').endsWith('sakura')) out.push('打完桃櫻的名字卻沒有加入');
        if (ZYX.mates().eggs) out.push('桃櫻用掉了一般彩蛋的名額');
        ZYX.stop(); stopAll(); return out;
      }, {want: x[1], lv: lv})).forEach(function (m) { L.fail('影丸小隊（' + lv + '）：' + m); });
      await pg.close();
    }
  }
  // 彩蛋、「再試一次」畫面按很多錯的鍵：不能跳出「不可以亂敲鍵盤」；真的在打敵人時亂敲還是要擋
  await Promise.all(['egg', 'retry', 'play'].map(async function (when) {
    const pg = await b.newPage(); await pg.route(/^https?:/, function (r) { r.abort(); });
    pg.on('pageerror', function (e) { if (!/aborted a request/.test(e.message)) L.fail('亂敲偵測 ' + when + ' 程式錯誤：' + e.message); });
    await pg.goto(page('games/ninja/zhuyin.html', 'lv=l1,l2,m&keys=' + encodeURIComponent('ㄐㄑㄒㄧㄨㄩ')));
    await pg.evaluate(function () { document.getElementById('signWrap').hidden = true; loadSet('cus'); P.unlock = true; ZYX.skipMate(); startNinja('novice', 'm'); });
    await pg.waitForFunction(function () { return N && !N.locked && N.es.length; }, null, {timeout: 15000});
    await pg.evaluate(function (when) { if (when === 'play') return; N.es.forEach(e => e.el.remove()); N.es = []; if (when === 'egg') ZYX.eggShow(N, function () {}); else { N.locked = true; ZYX.outOf(N); } }, when);
    for (let i = 0; i < 24; i++) { await pg.evaluate(function () { const want = ZYX.eggNext(), code = Object.keys(ZYX.CODE).find(c => ZYX.CODE[c] !== want && !(N && N.es.some(e => e.word.includes(ZYX.CODE[c]))));
      document.body.dispatchEvent(new KeyboardEvent('keydown', {code: code, key: 'Process', bubbles: true, cancelable: true})); }); await pg.waitForTimeout(40); }
    if (when === 'egg') { await pg.evaluate(function () { for (let i = 0; i < 20 && ZYX.eggNext(); i++) { const w = ZYX.eggNext(); document.body.dispatchEvent(new KeyboardEvent('keydown', {code: Object.keys(ZYX.CODE).find(c => ZYX.CODE[c] === w), key: 'Process', bubbles: true, cancelable: true})); } }); await pg.waitForTimeout(4300); }
    if (when === 'retry') { await pg.evaluate(function () { document.getElementById('zyRe').click(); }); await pg.waitForFunction(function () { return MashGuard.busy || !N.locked; }, null, {timeout: 15000}); await pg.waitForTimeout(300); }
    const busy = await pg.evaluate(function () { return MashGuard.busy; });
    if (busy !== (when === 'play')) L.fail(when === 'play' ? '打敵人時亂敲沒有擋下' : (when === 'egg' ? '彩蛋' : '再試一次') + '畫面按錯幾下，被當成亂敲鍵盤');
    await pg.close();
  }));
  const pg = await b.newPage(); await pg.route(/^https?:/, function (r) { r.abort(); });
  await pg.goto(page('teacher/zhuyin-setup.html'));
  const pre = await pg.evaluate(function () { return [...document.querySelectorAll('[data-p]')].map(b => b.dataset.p); });
  ['ㄧㄨㄩㄐㄑㄒ', 'ㄅㄆㄇㄈㄚㄛ', 'ㄉㄊㄋㄌㄜㄝ', 'ㄍㄎㄏㄞㄟㄠㄡ', 'ㄓㄔㄕㄖㄗㄘㄙ', 'ㄢㄣㄤㄥㄦ'].forEach(function (k, i) { if (pre[i] !== k) L.fail('快速選第 ' + (i + 1) + ' 個不是課本 0-' + (i + 1) + ' 的「' + k + '」'); });
  if (!/2-1 兩個注音、2-2 兩個音連著打.*課本 0-1/.test(await pg.textContent('#pvline'))) L.fail('教師頁沒有顯示第二關會有哪些小關：' + await pg.textContent('#pvline'));
  await pg.click('text=清空'); await pg.click('[data-p=ㄢㄣㄤㄥㄦ]'); if (!await pg.locator('#pvline.warn').count()) L.fail('教師頁選到拼不出音的組合，沒有提醒'); await pg.click('[data-p=ㄧㄨㄩㄐㄑㄒ]');
  if (!await pg.isDisabled('#shortcut')) L.fail('沒選關卡也能下載捷徑檔');
  await pg.click('#lvGo'); await pg.waitForSelector('#stages .st');
  if (!await pg.isDisabled('#done')) L.fail('關卡安排一關都沒勾也能按完成');
  for (const x of ['l1', 'l2', 'w', 'm', 'n', 'race']) await pg.click('[data-on=' + x + ']');
  await pg.click('#done'); await pg.waitForSelector('#shortcut');
  if (await pg.isDisabled('#shortcut') || !/lv=l1/.test(decodeURIComponent(await pg.textContent('#link')))) L.fail('選好關卡後，連結沒有寫出 lv');
  // 英文版道具說明在 1366×768、1280×720 不能折行超出畫面或切掉標題
  for (const vp of [{width: 1366, height: 768}, {width: 1280, height: 720}]) {
    const p2 = await b.newPage({viewport: vp}); await p2.route(/^https?:/, function (r) { r.abort(); });
    await p2.goto(page('games/ninja/typing-ninja.html', 'demo=1&lv=l1,l2,m&keys=asdfghjkl'));
    const clip = await p2.evaluate(function () {
      loadSet('cus'); startNinja('master', 'm');
      const c = document.getElementById('nCover'), cr = c.getBoundingClientRect(), hr = c.querySelector('h2').getBoundingClientRect();
      return c.scrollHeight > c.clientHeight + 1 || hr.top < cr.top - 1 ? {sh: c.scrollHeight, ch: c.clientHeight, hTop: Math.round(hr.top), cTop: Math.round(cr.top)} : null;
    });
    if (clip) L.fail('英文版道具說明在 ' + vp.width + '×' + vp.height + ' 超出畫面或切掉標題：' + JSON.stringify(clip));
    await p2.close();
  }
  await b.close();
  L.finish('FC-I7', '注音打字的鍵位、題目、直式注音、鍵盤、關卡安排');
})();
