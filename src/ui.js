/* HUD и окна */
(function(){
const $=id=>document.getElementById(id);
const T=k=>GV.T(k),loc=it=>it[GV.settings.lang]||it.ru;
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
const btn=(text,fn,cls)=>{const b=el('button',cls,text);b.type='button';b.onclick=()=>{GV.audio.init();GV.audio.play('click');fn();};return b;};
let toastT=0,lastHud='';
const UI=GV.ui={
 modal:null,
 toast(msg,sec){const t=$('toast');t.textContent=msg;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,(sec||2.6)*1000);},
 open(id,title,body,locked){
  UI.modal=id;UI.locked=!!locked;GV.input.clear();
  const m=$('modal'),box=$('box');box.textContent='';box.className=id;
  const head=el('div','head');head.append(el('h2',null,title));
  if(!locked)head.append(btn('✕',UI.close,'x'));
  box.append(head);body(box);m.hidden=false;
 },
 close(){UI.modal=null;UI.locked=false;$('modal').hidden=true;GV.input.capture=null;GV.input.clear();lastHud='';},
 /* перерисовка HUD только при изменении */
 hud(S){
  const d=GV.save.data,I=GV.inventory,max=GV.perks.maxHp();
  const hp=S.P?S.P.hp:max,v=S.F?S.F.valves.filter(v=>v.done).length:0;
  const key=[GV.settings.lang,hp,max,d.coins,d.found.length,d.delivered.length,S.scene,S.F&&S.F.n,v].join();
  if(key===lastHud)return;lastHud=key;
  $('hearts').textContent='❤'.repeat(hp)+'♡'.repeat(Math.max(0,max-hp));
  $('hearts').setAttribute('aria-label',T('hearts')+' '+hp+'/'+max);
  $('place').textContent=S.F?`${T('floor')} ${S.F.n} · ${T('valves')} ${v}/${S.F.valves.length}`:T('lobby');
  $('cM').textContent=`${T('mats')}: ${I.count(d.delivered,'m')}/38`;
  $('cD').textContent=`${T('decs')}: ${I.count(d.delivered,'d')}/37`;
  $('cA').textContent=`${T('total')}: ${d.delivered.length}/75`;
  $('cB').textContent=`${T('bag')}: ${I.bag().length}`;
  $('cC').textContent=`📼 ${d.coins}`;$('cC').title=T('coins');
  $('btnInv').title=T('inv');$('btnPause').title=T('pause');
  $('btnRun').textContent=T('run');$('btnUse').textContent='E';$('btnUse').setAttribute('aria-label',T('use'));
 },
 refresh(){lastHud='';},
 inventory(){
  UI.open('wide',T('inv'),box=>{
   const d=GV.save.data,I=GV.inventory;
   box.append(el('p','sub',`${T('found')}: ${d.found.length}/75 · ${T('inBag')}: ${I.bag().length} · ${T('given')}: ${d.delivered.length}/75`));
   for(const type of['m','d']){
    box.append(el('h3',null,T(type==='m'?'mats':'decs')));
    const grid=el('div','items');
    for(const it of GV.ITEMS.filter(i=>i.type===type)){
     const has=d.found.includes(it.id),done=d.delivered.includes(it.id);
     const c=el('div','it '+(done?'done':has?'bag':'no'));
     c.append(el('b',null,has?loc(it):'???'),el('span',null,`${T('floor')} ${it.floor} · ${done?T('installed'):has?T('inBag'):T('none')}`));
     grid.append(c);
    }
    box.append(grid);
   }
  });
 },
 elevator(pick){
  UI.open('wide',T('pickFloor'),box=>{
   const d=GV.save.data;box.append(el('p','sub',T('liftHint')));
   const g=el('div','floors');
   for(let f=1;f<=75;f++){const b=btn(String(f),()=>{UI.close();pick(f);},d.found.includes(f)?'got':f===d.unlocked?'next':'');b.disabled=f>d.unlocked;g.append(b);}
   box.append(g);
  });
 },
 ask(top,yes,no){
  UI.open('mid',T('askT'),box=>{
   box.append(el('p',null,T(top?'top':'ask')));
   const y=btn(T('yes'),()=>{UI.close();yes();},'big');y.id='askYes';box.append(y);
   if(!top){const b=btn(T('no'),()=>{UI.close();no();});b.id='askNo';box.append(b);}
  },true);
 },
 shop(){
  UI.open('mid',T('shop'),box=>{
   const d=GV.save.data;box.append(el('p','sub',`📼 ${d.coins} · ${T('coins')}`));
   for(const p of GV.PERKS){
    const lv=d.perks[p.id],c=GV.shop.cost(p.id),txt=p[GV.settings.lang]||p.ru;
    const row=el('div','perk'),info=el('div','info');
    info.append(el('b',null,txt[0]),el('span',null,txt[1]),el('small',null,`${T('level')} ${lv}/3  ${'●'.repeat(lv)}${'○'.repeat(3-lv)}`));
    const b=btn(c===undefined?T('maxed'):`${T('buy')} · ${c} 📼`,()=>{if(GV.shop.buy(p.id)){GV.audio.play('install');GV.game.perkBought(p.id);UI.shop();}else UI.toast(T('poor'));},'buy');
    b.disabled=c===undefined||d.coins<c;b.dataset.perk=p.id;
    row.append(el('i',null,p.icon),info,b);box.append(row);
   }
  });
 },
 pause(){
  UI.open('mid',T('pause'),box=>{
   box.append(btn(T('resume'),UI.close,'big'),btn(T('settings'),()=>UI.settings(UI.pause)),btn(T('inv'),UI.inventory));
   box.append(el('p','sub',T(GV.isTouch?'howtoT':'howto')));
  });
 },
 settings(back,locked){
  const s=GV.settings,again=()=>UI.settings(back,locked);
  UI.open('mid',T('settings'),box=>{
   const row=(label,ctrl)=>{const l=el('label','row');l.append(el('span',null,label),ctrl);box.append(l);};
   const range=(val,min,max,step,fn)=>{const r=el('input');Object.assign(r,{type:'range',min,max,step,value:val});r.oninput=()=>{fn(+r.value);GV.saveSettings();};return r;};
   const sel=(val,opts,fn)=>{const q=el('select');for(const[v,t]of opts){const o=el('option',null,t);o.value=v;q.append(o);}q.value=val;q.onchange=()=>{fn(q.value);GV.saveSettings();GV.game.applySettings();again();};return q;};
   const mv=range(s.music,0,1,0.05,v=>{s.music=v;GV.audio.init();GV.audio.volumes();});mv.id='sMusic';row(T('music'),mv);
   const sv=range(s.sfx,0,1,0.05,v=>{s.sfx=v;GV.audio.init();GV.audio.volumes();});sv.id='sSfx';row(T('sfx'),sv);
   const q=sel(s.quality,[['low',T('low')],['med',T('med')],['high',T('high')]],v=>s.quality=v);q.id='sQuality';row(T('quality'),q);
   const f=sel(s.fps,[[60,'60 FPS'],[30,'30 FPS']],v=>s.fps=+v);f.id='sFps';row(T('fps'),f);
   const l=sel(s.lang,[['ru','Русский'],['en','English']],v=>s.lang=v);l.id='sLang';row(T('lang'),l);
   box.append(btn(T('full'),()=>{const e=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else if(e.requestFullscreen)e.requestFullscreen().catch(()=>UI.toast(T('noFull')));else UI.toast(T('noFull'));}));
   box.append(el('h3',null,T('controls')));
   const keys=el('div','keys');
   for(const[k,n]of[['up','up'],['down','down'],['left','lft'],['right','rgt'],['run','kRun'],['use','kUse']]){
    const b=btn(`${T(n)}: ${s.keys[k].replace(/^Key|^Digit/,'').replace('Left','')}`,()=>{b.textContent=T('press');GV.input.capture=code=>{if(code!=='Escape'){for(const o in s.keys)if(s.keys[o]===code)s.keys[o]=s.keys[k];s.keys[k]=code;GV.saveSettings();}again();};});
    keys.append(b);
   }
   box.append(keys,el('p','sub',T('arrows')));
   row(T('runMode'),sel(s.runToggle?'1':'0',[['0',T('hold')],['1',T('toggle')]],v=>{s.runToggle=v==='1';GV.input.runOn=false;}));
   row(T('joySide'),sel(s.joySide,[['left',T('left')],['right',T('right')]],v=>s.joySide=v));
   row(T('joySize'),range(s.joySize,90,170,10,v=>{s.joySize=v;GV.game.applySettings();}));
   box.append(btn(T('reset'),()=>UI.open('mid',T('reset'),b=>{b.append(el('p',null,T('resetAsk')));
     const y=btn(T('resetYes'),()=>{GV.save.reset();UI.close();GV.game.enterLobby();},'danger');y.id='resetYes';
     b.append(btn(T('cancel'),again,'big'),y);}),'danger'));
   if(back)box.append(btn('←',back));
  },locked);
 },
 title(start){
  UI.open('title','GARDENVIEW',box=>{
   box.append(el('p',null,T('tagline')));
   const d=GV.save.data;
   const b=btn(T(d.intro?'cont':'play'),()=>{UI.close();start();},'big');b.id='start';
   const sb=btn(T('settings'),()=>UI.settings(()=>UI.title(start),true));
   box.append(b,sb,el('p','sub',T(GV.isTouch?'howtoT':'howto')));
  },true);
 }
};
})();
