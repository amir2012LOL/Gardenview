/* Движок: цикл, сцены, отрисовка, катсцены */
(function(){
const TAU=Math.PI*2;
const $=id=>document.getElementById(id);
const T=k=>GV.T(k);
let cv,g,vw=0,vh=0,dpr=1,last=0,acc=0,time=0;
const cam={x:0,y:0,s:1};
const lobbyLayer=document.createElement('canvas');let lobbyKey='';
const floorLayer=document.createElement('canvas');let floorScale=1;
let darkness=null,blackness=null;
const parts=Array.from({length:120},()=>({life:0,x:0,y:0,vx:0,vy:0,c:'#fff',r:2}));let pi=0;
const LIMIT={low:24,med:60,high:120};
const S={scene:'lobby',F:null,P:null,enemies:[],valve:null,channel:null,noise:0,grace:0,cut:null,flying:null,queue:[],pending:new Set(),say:null,lastAlert:0,escape:null,event:null,nextEvent:20,skill:null,nextSkill:1.5,fps:60,hiddenT:0};
const player=(x,y)=>({x,y,hp:GV.perks.maxHp(),inv:0,boost:0,anim:0,moving:false,flip:false,stepT:0});

function burst(x,y,c,n){if(!LIMIT[GV.settings.quality])return;n=GV.settings.quality==='low'?Math.ceil(n/4):n;
 for(let i=0;i<n;i++){const p=parts[pi=(pi+1)%LIMIT[GV.settings.quality]];const a=Math.random()*TAU,v=30+Math.random()*120;p.x=x;p.y=y;p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v-40;p.life=0.5+Math.random()*0.6;p.c=c;p.r=2+Math.random()*3;}}
function updateParts(dt){for(const p of parts)if(p.life>0){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=120*dt;}}
function drawParts(){for(const p of parts)if(p.life>0){g.globalAlpha=Math.min(1,p.life*2);g.fillStyle=p.c;g.fillRect(p.x-p.r,p.y-p.r,p.r*2,p.r*2);}g.globalAlpha=1;}

/* ---------- сцены ---------- */
function unloadFloor(){S.F=null;S.enemies=[];floorLayer.width=floorLayer.height=1;for(const p of parts)p.life=0;}
function say(name,text,sec){S.say={name,text,t:sec||4};const b=$('say');b.textContent='';const n=document.createElement('b');n.textContent=name;b.append(n,document.createTextNode(text));b.hidden=false;}
function hush(){S.say=null;$('say').hidden=true;}
function enterLobby(){
 unloadFloor();S.scene='lobby';S.valve=S.channel=S.cut=S.flying=null;S.escape=S.event=S.skill=null;S.queue=[];S.pending.clear();hush();
 S.P=player(200,500);lobbyKey='';GV.audio.mood('lobby');GV.ui.refresh();
 $('cut').hidden=true;$('cut').classList.remove('top');document.body.classList.remove('incut');
}
function enterFloor(n){
 if(n<1||n>GV.save.data.unlocked)return false;
 unloadFloor();hush();
 const F=S.F=GV.floors.generate(n);
 F.capsule.taken=GV.save.data.found.includes(n);
 S.scene='floor';S.P=player(F.elevator.x,F.elevator.y+40);S.enemies=GV.ai.create(F);S.grace=2.5;S.valve=S.channel=null;S.escape=S.event=S.skill=null;S.nextEvent=18+Math.random()*15;S.cut=null;
 renderFloor(F);GV.audio.mood('floor');GV.ui.refresh();
 GV.ui.toast(`${T('floor')} ${n} · ${F.theme[GV.settings.lang]||F.theme.ru}`,2.4);return true;
}
/* ---------- статичный слой этажа: рисуется один раз ---------- */
function renderFloor(F){
 floorScale=GV.settings.quality==='low'?0.5:GV.settings.quality==='med'?0.8:1;
 floorLayer.width=Math.ceil(F.w*floorScale);floorLayer.height=Math.ceil(F.h*floorScale);
 const c=floorLayer.getContext('2d'),R=GV.floors.rng(F.n*13+5);c.scale(floorScale,floorScale);
 const{hue,sat,floor,id}=F.theme,tint=(l,dh)=>`hsl(${hue+(dh||0)} ${sat}% ${l}%)`;
 c.fillStyle=tint(22);c.fillRect(0,0,F.w,F.h);
 if(floor==='planks')for(let y=0;y<F.h;y+=36)for(let x=-((y/36)%3)*60;x<F.w;x+=180){c.fillStyle=tint(23+R()*7);c.fillRect(x+1,y+1,178,34);}
 else if(floor==='checker')for(let y=0;y<F.h;y+=56)for(let x=0;x<F.w;x+=56){c.fillStyle=tint((x+y)%112?21:33);c.fillRect(x,y,56,56);}
 else if(floor==='carpet'){for(let y=0;y<F.h;y+=88)for(let x=0;x<F.w;x+=88){c.fillStyle=tint(27,(x+y)%176?0:24);c.beginPath();c.moveTo(x+44,y+8);c.lineTo(x+80,y+44);c.lineTo(x+44,y+80);c.lineTo(x+8,y+44);c.fill();}}
 else if(floor==='grass'){c.lineWidth=2;for(let i=0;i<F.w*F.h/900;i++){const x=R()*F.w,y=R()*F.h;c.strokeStyle=tint(28+R()*14);c.beginPath();c.moveTo(x-4,y-7);c.lineTo(x,y);c.lineTo(x+4,y-8);c.stroke();}}
 else for(let y=0;y<F.h;y+=72)for(let x=(y%144)?-40:0;x<F.w;x+=96){c.fillStyle=tint(23+R()*8);c.beginPath();c.roundRect(x+2,y+2,92,68,12);c.fill();}
 // следы и мелочи на полу — свои для каждой темы
 const mark={class:'✏️',library:'📖',play:'🧸',kitchen:'🍽️',storage:'📦',garden:'🌷',music:'🎵',bedroom:'🧦',workshop:'⚙️'}[id];
 c.font='26px sans-serif';c.textAlign='center';c.globalAlpha=.4;for(let i=0;i<34;i++){c.save();c.translate(60+R()*(F.w-120),60+R()*(F.h-120));c.rotate((R()-.5)*1.6);c.fillText(mark,0,0);c.restore();}c.globalAlpha=1;
 c.strokeStyle=tint(12);c.lineWidth=48;c.strokeRect(0,0,F.w,F.h);
 for(let x=140;x<F.w-100;x+=330){c.fillStyle=`hsl(${R()*360} 45% 45%)`;c.fillRect(x,3,60,18);c.fillStyle='rgba(255,255,255,.5)';c.fillRect(x+8,8,44,4);}
 // трубы к вентилям
 c.lineCap='round';
 for(const v of F.valves){for(const[w,col]of[[18,'#1c1a24'],[12,'#8c6b52'],[4,'#c29a7a']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(v.x,v.y);c.lineTo(v.x,24);c.stroke();}
  for(let y=60;y<v.y-30;y+=90){c.fillStyle='#4d3b30';c.fillRect(v.x-12,y,24,10);}}
 if(GV.settings.quality!=='low'){c.fillStyle='rgba(0,0,0,.3)';for(const o of F.cover){c.beginPath();c.roundRect(o.x+10,o.y+12,o.w,o.h,10);c.fill();}}
 for(const o of F.cover)furniture(c,o);
 // лифт
 const e=F.elevator;c.fillStyle='#5d6178';c.strokeStyle='#15111f';c.lineWidth=4;c.beginPath();c.roundRect(e.x-50,e.y-70,100,100,8);c.fill();c.stroke();
 c.fillStyle='#a9aec6';c.fillRect(e.x-40,e.y-60,38,84);c.fillRect(e.x+2,e.y-60,38,84);c.fillStyle='#ffcf4d';c.beginPath();c.arc(e.x,e.y-64,5,0,TAU);c.fill();
}
function furniture(c,o){
 const{x,y,w,h,k}=o;c.strokeStyle='#17101f';c.lineWidth=3.5;
 const box=(a,b,d,e,f,r)=>{c.fillStyle=f;c.beginPath();c.roundRect(a,b,d,e,r||6);c.fill();c.stroke();};
 if(k==='wardrobe'){box(x,y,w,h,'#7a4b32');box(x+6,y+8,w/2-9,h-16,'#96603f');box(x+w/2+3,y+8,w/2-9,h-16,'#96603f');c.fillStyle='#f2c14e';c.fillRect(x+w/2-10,y+h/2-6,4,12);c.fillRect(x+w/2+6,y+h/2-6,4,12);}
 else if(k==='box'){box(x,y,w,h,'#b98a55');c.fillStyle='#d9b37a';c.fillRect(x+w/2-8,y+2,16,h-4);box(x+8,y+h-24,22,14,'#efe3c8',2);}
 else if(k==='shelf'){box(x,y,w,h,'#5b4130');const n=Math.floor(Math.max(w,h)/22),hz=w>h;for(let i=0;i<n;i++)box(hz?x+6+i*((w-12)/n):x+6,hz?y+6:y+6+i*((h-12)/n),hz?(w-12)/n-3:w-12,hz?h-12:(h-12)/n-3,['#c75b63','#5b8fc7','#d9a441','#6aab7a'][i%4],3);}
 else if(k==='sofa'){box(x,y,w,h,'#70467f',16);const hz=w>h;box(x+10,y+(hz?18:10),hz?w/2-14:w-28,hz?h-26:h/2-14,'#9561a5',10);box(hz?x+w/2+4:x+10,hz?y+18:y+h/2+4,hz?w/2-14:w-28,hz?h-26:h/2-14,'#9561a5',10);}
 else if(k==='wall'){box(x,y,w,h,'#4a3a68',4);c.fillStyle='#6c55a0';c.fillRect(x+4,y+4,w-8,Math.min(8,h-8));}
 else if(k==='desk'){box(x,y,w,h,'#a57b4c');box(x+12,y+10,36,26,'#f2eee0',3);box(x+w-40,y+14,24,24,'#4a7bc0',12);}
 else if(k==='piano'){box(x,y,w,h,'#231b2e',12);box(x+8,y+h-30,w-16,22,'#f6f2e8',3);c.fillStyle='#17101f';for(let i=x+18;i<x+w-16;i+=14)c.fillRect(i,y+h-30,6,13);}
 else if(k==='bed'){box(x,y,w,h,'#7a5236',10);box(x+7,y+10,w-14,h-18,'#e8e4f4',8);box(x+14,y+16,w-28,26,'#fff',9);box(x+7,y+54,w-14,h-62,'#d4607a',8);}
 else if(k==='fridge'){box(x,y,w,h,'#cfe0ea',10);c.beginPath();c.moveTo(x,y+h*.38);c.lineTo(x+w,y+h*.38);c.stroke();c.fillStyle='#667';c.fillRect(x+w-14,y+10,5,16);c.fillRect(x+w-14,y+h*.5,5,22);}
 else if(k==='counter'){box(x,y,w,h,'#8c6b52');box(x+4,y+4,w-8,h*.45,'#d9d4cc',4);box(x+16,y+8,34,16,'#7f95a8',8);box(x+w-46,y+7,18,18,'#c75b4d',9);box(x+w-26,y+7,18,18,'#c75b4d',9);}
 else if(k==='planter'){box(x,y+12,w,h-12,'#a8603f');for(let i=x+18;i<x+w-8;i+=24){box(i-13,y-4,26,26,'#3f9d62',13);box(i-5,y,10,10,['#ff7aa8','#ffd45c','#fff'][(i/24|0)%3],5);}}
 else if(k==='blocks'){const cs=['#e8555f','#4d8fe0','#f2bd2c','#4fbf7a'];for(let i=0;i<4;i++)box(x+(i%2)*w/2,y+(i>>1)*h/2,w/2,h/2,cs[i],8);}
 else if(k==='machine'){box(x,y,w,h,'#66707f',8);box(x+10,y+10,w-48,30,'#1d2b27',4);c.fillStyle='#6ee7a8';c.fillRect(x+16,y+22,w-64,5);box(x+w-32,y+12,22,22,'#e8555f',11);for(let i=x+14;i<x+w-14;i+=18)box(i,y+h-30,10,18,'#343b46',3);}
 else if(k==='pillar'){box(x,y,w,h,'#8f86a8',w/2);box(x+12,y+12,w-24,h-24,'#b9b0d0',w/2);}
 else{box(x,y,w,h,'#8d6a3f',3);c.beginPath();c.moveTo(x+8,y+8);c.lineTo(x+w-8,y+h-8);c.moveTo(x+w-8,y+8);c.lineTo(x+8,y+h-8);c.lineWidth=7;c.strokeStyle='#5f4526';c.stroke();c.lineWidth=3.5;c.strokeStyle='#17101f';c.strokeRect(x+8,y+8,w-16,h-16);}
}

/* ---------- взаимодействие ---------- */
function target(){
 const P=S.P,d=(x,y)=>Math.hypot(P.x-x,P.y-y);
 if(S.scene==='lobby'){
  if(d(640,505)<90)return{k:'caro',label:T('eCaro')};
  if(d(140,390)<80)return{k:'lift',label:T('eLift')};
  if(d(1120,400)<110)return{k:'shop',label:T('eShop')};
  return null;
 }
 const F=S.F;
 for(const v of F.valves)if(!v.done&&d(v.x,v.y)<56)return{k:'valve',v,label:T(S.valve===v?'eStop':'eValve')};
 if(!F.capsule.taken&&d(F.capsule.x,F.capsule.y)<66)return GV.valves.allDone(F)?{k:'item',label:T('eItem')}:{k:'locked',label:T('eLocked')};
 if(d(F.elevator.x,F.elevator.y)<70)return floorDone()?{k:'exit',label:T('eExit')}:{k:'shut',label:T('shut')};
 return null;
}
function use(){
 if(S.scene==='lobby'&&S.say&&!S.queue.length&&!S.flying)hush();
 if(S.valve){hitSkill();return;}
 if(S.channel)return;
 const t=target();if(!t)return;
 if(t.k==='valve'){S.valve=t.v;S.skill=null;S.nextSkill=1.2+Math.random();GV.audio.play('creak');GV.ui.toast(T('valveTip'),3.5);}
 else if(t.k==='item')S.channel={t:0,dur:1.6*GV.perks.interact()};
 else if(t.k==='locked')GV.ui.toast(t.label);
 else if(t.k==='exit')askLift();
 else if(t.k==='shut')GV.ui.toast(t.label);
 else if(t.k==='lift')GV.ui.elevator(enterFloor);
 else if(t.k==='shop')GV.ui.shop();
 else if(t.k==='caro')deliver();
}
function deliver(){
 if(S.flying||S.queue.length)return;
 const bag=GV.inventory.bag(),d=GV.save.data;
 if(!bag.length){if(d.delivered.length===75)finale();else say(GV.settings.lang==='ru'?'Каролина':'Caroline',T(d.delivered.length?'nothing':'intro'),6);return;}
 // сразу сохраняем всё, потом показываем по одной
 S.queue=bag.slice();for(const id of bag){S.pending.add(id);GV.inventory.deliver(id);}
 nextInstall();
}
function nextInstall(){
 const id=S.queue.shift();if(id===undefined){S.flying=null;hush();if(GV.save.data.delivered.length===75)finale();return;}
 const it=GV.ITEMS[id-1];S.flying={it,t:0,dur:1.5*GV.perks.interact()};
 const l=GV.T('thanks');say(GV.settings.lang==='ru'?'Каролина':'Caroline',`${l[id%l.length]} (${it[GV.settings.lang]})`,9);
}
function finishInstall(){const it=S.flying.it;S.pending.delete(it.id);lobbyKey='';burst(it.x,it.y,'#ffe27a',28);GV.audio.play('install');GV.ui.refresh();nextInstall();}

/* ---------- лифт, побег, мини-игра, события ---------- */
const floorDone=()=>!!S.F&&S.F.capsule.taken&&GV.valves.allDone(S.F);
function startEscape(){if(S.escape!==null||!floorDone())return;S.escape=25;S.event=null;GV.ui.toast(T('escape'),3.5);GV.audio.play('alert');}
function askLift(){
 const n=S.F.n;S.escape=null;S.scene='lift';S.valve=S.channel=S.skill=S.event=null;GV.audio.play('install');
 GV.ui.ask(n>=75,enterLobby,()=>enterFloor(n+1));
}
function newSkill(){const size=1.05,start=2.2+Math.random()*2.6;S.skill={delay:0.45,a:0,start,end:start+size};GV.audio.play('click');}
function endSkill(ok){
 const v=S.valve;S.skill=null;S.nextSkill=1.8+Math.random()*1.6;if(!v)return;
 if(ok){v.p=Math.min(0.995,v.p+0.03);GV.audio.play('coin');burst(v.x,v.y,'#8ff0a8',10);GV.ui.toast(T('great'),0.8);}
 else{v.p=Math.max(0,v.p-0.1);S.alarmNoise=0.6;GV.audio.play('hit');burst(v.x,v.y,'#ff5d6c',14);GV.ui.toast(T('miss'),1.4);}
}
function hitSkill(){const k=S.skill;if(k&&k.delay<=0)endSkill(k.a>=k.start-0.06&&k.a<=k.end+0.06);}
const EVENTS={black:{t:12,key:'evBlack'},alarm:{t:9,key:'evAlarm'},fog:{t:14,key:'evFog'},rain:{t:8,key:'evRain'}};
function startEvent(id){
 S.event={id,t:EVENTS[id].t,age:0};GV.ui.toast(T(EVENTS[id].key),2.5);GV.audio.play(id==='rain'?'pickup':'alert');
 if(id==='rain'){const F=S.F,near=F.points.filter(p=>{const d=Math.hypot(p.x-S.P.x,p.y-S.P.y);return d>60&&d<520;});
  for(let i=0;i<6&&near.length;i++){const p=near.splice(Math.random()*near.length|0,1)[0];F.coins.push({x:p.x,y:p.y,v:1,taken:false});burst(p.x,p.y,'#ffd93d',6);}}
}
function updateEvents(dt){
 if(S.escape!==null)return;
 if(S.event){S.event.age+=dt;if((S.event.t-=dt)<=0){S.event=null;S.nextEvent=25+Math.random()*25;GV.ui.toast(T('evEnd'),1.5);}}
 else if((S.nextEvent-=dt)<=0){const ids=Object.keys(EVENTS);startEvent(ids[Math.random()*ids.length|0]);}
}

/* ---------- смерть и финал ---------- */
function die(late){
 S.scene='death';S.late=!!late;S.escape=S.event=S.skill=null;S.valve=S.channel=null;S.cut={t:0};GV.input.clear();GV.ui.close();GV.save.commit();
 GV.audio.play('dark');GV.audio.mood('floor');document.body.classList.add('incut');
}
function finale(){
 enterLobby();S.scene='finale';S.cut={t:0,spark:0};GV.save.data.finale=true;GV.save.commit();document.body.classList.add('incut');GV.ui.close();GV.audio.play('pickup');
}
function cutText(text,sub){const c=$('cut');if(c.hidden||c.dataset.t!==text){c.hidden=false;c.dataset.t=text;$('cutText').textContent=text;$('cutSub').textContent=sub;}}
function skipCut(){
 if(!S.cut)return;
 if(S.scene==='death'&&S.cut.t>1.5){enterLobby();GV.ui.toast(T(S.late?'late':'taken'),5);}
 else if(S.scene==='finale'&&S.cut.t>6){enterLobby();say(GV.settings.lang==='ru'?'Каролина':'Caroline',T('allDone'),5);}
}

/* ---------- обновление ---------- */
function movePlayer(dt){
 const P=S.P,I=GV.input,run=I.run&&(I.x||I.y);
 const sp=GV.perks.speed()*(run?1.6:1)*(P.boost>0?1.3:1);
 P.moving=!!(I.x||I.y);
 if(P.moving){
  if(I.x<-0.2)P.flip=true;else if(I.x>0.2)P.flip=false;
  if(S.scene==='floor')GV.floors.move(S.F,P,I.x*sp*dt,I.y*sp*dt,15);
  else{P.x=Math.max(40,Math.min(1240,P.x+I.x*sp*dt));P.y=Math.max(390,Math.min(725,P.y+I.y*sp*dt));
   const dx=P.x-640,dy=(P.y-505)*1.6;if(Math.hypot(dx,dy)<46){const a=Math.atan2(dy,dx);P.x=640+Math.cos(a)*46;P.y=505+Math.sin(a)*46/1.6;}
   if(P.x>545&&P.x<735&&P.y<465)P.y=465;}
  P.anim+=dt*(run?13:8);P.stepT-=dt;if(P.stepT<=0){P.stepT=run?0.24:0.36;GV.audio.play('step');}
 }
 return P.moving?(run?230:100)*GV.perks.noise():0;
}
function update(dt){
 time+=dt;updateParts(dt);
 if(S.say){S.say.t-=dt;if(S.say.t<=0&&!S.flying)hush();}
 GV.input.update();
 if(S.scene==='death'){S.cut.t+=dt;if(S.cut.t>3.4)cutText(T(S.late?'late':'taken'),T('skip'));if(S.cut.t>8)skipCut();return;}
 if(S.scene==='lift')return;
 if(S.scene==='finale'){const c=S.cut;c.t+=dt;c.spark-=dt;if(c.spark<=0){c.spark=0.35;burst(150+Math.random()*980,60+Math.random()*240,['#ff5d6c','#ffd93d','#6fd3ff','#b48be8'][Math.random()*4|0],18);}
  $('cut').classList.add('top');if(c.t>3&&c.t<6.5)cutText(T('finalThanks'),'');else if(c.t>=6.5)cutText(T('final'),T('skip'));return;}
 const P=S.P;P.inv-=dt;P.boost-=dt;
 let noise=movePlayer(dt);
 if(S.scene==='lobby'){if(S.flying){S.flying.t+=dt;if(S.flying.t>=S.flying.dur)finishInstall();}return;}
 const F=S.F;S.grace-=dt;S.alarmNoise-=dt;updateEvents(dt);
 if(S.valve){
  const v=S.valve;
  if(P.moving||Math.hypot(P.x-v.x,P.y-v.y)>62)S.valve=null;
  else{
   const before=v.p*GV.perks.valveTime()|0;
   const done=GV.valves.turn(v,dt);noise=Math.max(noise,200*GV.perks.noise());
   if(S.skill){const k=S.skill;if(k.delay>0)k.delay-=dt;else if((k.a+=dt*Math.PI*2/1.6)>k.end+0.06)endSkill(false);}
   else if((S.nextSkill-=dt)<=0&&v.p<0.85)newSkill();
   if((v.p*GV.perks.valveTime()|0)!==before)GV.audio.play('creak');
   if(done){S.valve=S.skill=null;GV.audio.play('valve');burst(v.x,v.y,'#8ff0a8',24);GV.ui.refresh();if(GV.valves.allDone(F)){if(F.capsule.taken)startEscape();else GV.ui.toast(T('unlocked'),3.5);}}
  }
 }
 if(!S.valve)S.skill=null;else if(S.alarmNoise>0)noise=Math.max(noise,600*GV.perks.noise());
 if(S.channel){
  if(P.moving)S.channel=null;
  else if((S.channel.t+=dt)>=S.channel.dur){
   S.channel=null;F.capsule.taken=true;
   if(GV.inventory.collect(F.n)){d().coins+=15+(F.n/5|0);GV.save.commit();}
   GV.audio.play('pickup');burst(F.capsule.x,F.capsule.y,'#ffe27a',40);GV.ui.toast(T('gotItem')+GV.ITEMS[F.n-1][GV.settings.lang]+'. '+T('goBack'),3);startEscape();
  }
 }
 for(const c of F.coins)if(!c.taken&&Math.abs(P.x-c.x)<28&&Math.abs(P.y-c.y)<28){c.taken=true;d().coins+=c.v;GV.save.commit();GV.audio.play('coin');burst(c.x,c.y,'#ffd93d',8);}
 for(const e of F.extras)if(!e.taken&&Math.hypot(P.x-e.x,P.y-e.y)<30){
  if(e.t==='cookie'){if(P.hp>=GV.perks.maxHp())continue;P.hp++;}else P.boost=8;
  e.taken=true;GV.audio.play('pickup');GV.ui.toast(T(e.t));
 }
 if(S.escape!==null){
  S.escape-=dt;
  if(Math.hypot(P.x-F.elevator.x,P.y-F.elevator.y)<55){askLift();return;}
  if(S.escape<=0){die(true);return;}
 }
 S.noise=noise;
 const ev=S.event&&S.event.id;
 GV.ai.update(S.enemies,{F,player:P,noise,grace:S.grace,sight:ev==='black'?0.7:ev==='fog'?0.65:1,haste:ev==='alarm'?1.2:1,
  onAlert:()=>{if(time-S.lastAlert>2){S.lastAlert=time;GV.audio.play('alert');}},
  onLost:()=>GV.ui.toast(T('lost'),1.6)},dt);
 let chase=false,hiding=0;
 for(const e of S.enemies){
  if(e.state==='chase'){chase=true;if(!e.sees)hiding=Math.max(hiding,e.hideT);}
  if(e.stun<=0&&S.grace<=0&&Math.abs(e.x-P.x)<32&&Math.abs(e.y-P.y)<32&&Math.hypot(e.x-P.x,e.y-P.y)<31&&GV.health.hit(P)){
   e.stun=1.6;S.valve=S.channel=S.skill=null;GV.audio.play('hit');burst(P.x,P.y-30,'#ff5d6c',20);
   const a=Math.atan2(P.y-e.y,P.x-e.x);GV.floors.move(F,P,Math.cos(a)*55,Math.sin(a)*55,15);
   if(P.hp<=0){die();return;}
  }
 }
 S.hiddenT=hiding;GV.audio.mood(chase?'chase':'floor');
}
const d=()=>GV.save.data;

/* ---------- отрисовка ---------- */
function camera(w,h,fx,fy,fit){
 if(fit&&vw/vh>1.15){cam.s=Math.min(vw/w,vh/h);cam.x=(w-vw/cam.s)/2;cam.y=(h-vh/cam.s)/2;return;}
 cam.s=fit?Math.max(vh/h*0.82,0.55):Math.max(0.55,Math.min(1.7,Math.min(vw,vh)/520));
 const ww=vw/cam.s,wh=vh/cam.s;
 cam.x=ww>=w?(w-ww)/2:Math.max(0,Math.min(w-ww,fx-ww/2));
 cam.y=wh>=h?(h-wh)/2:Math.max(0,Math.min(h-wh,fy-wh/2));
}
function shadow(x,y,r){g.fillStyle='rgba(10,0,20,.3)';if(GV.settings.quality==='low'){g.fillRect(x-r,y-3,r*2,6);return;}g.beginPath();g.ellipse(x,y,r,r*.35,0,0,TAU);g.fill();}
function actor(name,x,y,size,anim,moving,flip){shadow(x,y+2,size*.22);
 const bob=GV.settings.quality==='high'&&!moving?Math.sin(time*2+x)*1.5:0;
 GV.sprites.draw(g,name,x,y+bob,size,moving?(anim|0):0,flip);}
function label(text,x,y){g.font='bold 15px Nunito, sans-serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#1a0f2a';g.strokeText(text,x,y);g.fillStyle='#fff6d8';g.fillText(text,x,y);}
function bar(x,y,w,p,c){g.fillStyle='#160d24';g.fillRect(x-w/2-2,y-2,w+4,12);g.fillStyle=c;g.fillRect(x-w/2,y,w*p,8);}
function lobbySet(){const set=new Set(d().delivered);for(const id of S.pending)set.delete(id);return set;}
function drawLobby(){
 const A=GV.lobbyArt,q=GV.settings.quality==='low'?0.75:GV.settings.quality==='med'?1:1.5;
 const key=q+':'+(d().delivered.length-S.pending.size);
 if(key!==lobbyKey){lobbyKey=key;lobbyLayer.width=A.W*q;lobbyLayer.height=A.H*q;const c=lobbyLayer.getContext('2d');c.scale(q,q);A.render(c,lobbySet());}
 g.drawImage(lobbyLayer,0,0,A.W,A.H);
 const set=lobbySet(),fin=S.scene==='finale'||d().delivered.length===75;
 // мерцание гирлянд
 if(GV.settings.quality!=='low'){
  for(const it of GV.ITEMS){if(it.shape!=='lights'||!set.has(it.id))continue;
   for(let i=0;i<=8;i+=2){const t=i/8,x=it.x-it.w/2+t*it.w,y=it.y-12+Math.sin(t*Math.PI)*24+5;g.globalAlpha=0.25+0.25*Math.sin(time*4+i+it.id);g.fillStyle=it.c;g.beginPath();g.arc(x,y,fin?16:11,0,TAU);g.fill();}}
  g.globalAlpha=1;
 }
 if(fin){const gr=g.createRadialGradient(640,270,20,640,270,330);gr.addColorStop(0,'rgba(255,226,130,.35)');gr.addColorStop(1,'rgba(255,226,130,0)');g.fillStyle=gr;g.fillRect(300,0,680,620);
  const n=GV.settings.quality==='low'?20:70;g.fillStyle='#fff';for(let i=0;i<n;i++){const x=(i*197+Math.sin(time+i)*20)%1280,y=(i*83+time*(30+i%5*9))%760;g.fillRect(x,y,3,3);}}
 label('DENDICIFER',1120,398);label(T('lift').toUpperCase(),140,170);
 if(S.scene!=='finale')actor('dendi',1120,382,92,0,false);
 actor('caro',640,515,112,time*6,!!S.flying,false);
 if(S.scene==='finale'){const c=S.cut.t;['fbunny','fteddy','fcat','fbunny','dendi','hero'].forEach((n,i)=>{
   const tx=[330,430,530,760,870,970][i],sx=i<3?-80:1360,k=Math.min(1,Math.max(0,(c-i*0.25)/2.5));actor(n,sx+(tx-sx)*k,600+(i%2)*40,100,time*8+i,k<1||c>5,i>2);});}
 else actor('hero',S.P.x,S.P.y,88,S.P.anim,S.P.moving,S.P.flip);
 if(S.flying){const f=S.flying,k=Math.min(1,f.t/f.dur),e=k*k*(3-2*k),x=640+(f.it.x-640)*e,y=450+(f.it.y-450)*e-Math.sin(k*Math.PI)*110;
  g.save();g.translate(x,y);const s=1+Math.sin(k*Math.PI)*0.5;g.scale(s,s);g.translate(-f.it.x,-f.it.y);if(f.it.w<200)A.item(g,f.it);else{g.translate(f.it.x,f.it.y);label('✨',0,0);}g.restore();
  if(Math.random()<0.5)burst(x,y,'#fff1a8',1);}
 else if(S.scene==='lobby'&&GV.inventory.bag().length)label('❗ '+GV.inventory.bag().length,640,392);
 drawParts();
}
function cassette(x,y,tilt){
 g.save();g.translate(x,y);g.rotate(tilt);g.lineWidth=2;g.strokeStyle='#1d0f28';
 g.fillStyle='#ffc93d';g.beginPath();g.roundRect(-15,-10,30,20,3);g.fill();g.stroke();
 g.fillStyle='#fff4e2';g.fillRect(-11,-7,22,10);g.fillStyle='#2a1b3d';for(const s of[-5,5]){g.beginPath();g.arc(s,-2,2.8,0,TAU);g.fill();}
 g.fillStyle='#c5546a';g.fillRect(-8,5,16,4);g.restore();
}
/* глаз внизу экрана: вас заметили; закрывается, пока искажённый теряет вас */
function drawEye(){
 let open=0;for(const e of S.enemies)if(e.state==='chase')open=Math.max(open,e.sees?1:Math.max(0.12,1-e.hideT/GV.HIDE_SECONDS));
 if(!open)return;
 const x=vw/2,y=vh-(GV.isTouch?GV.settings.joySize+112:84),w=44,h=25*open;
 g.save();g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x,y-h*1.6,x+w,y);g.quadraticCurveTo(x,y+h*1.6,x-w,y);g.closePath();
 g.fillStyle='#fff4e2';g.fill();g.save();g.clip();g.fillStyle='#e8233f';g.beginPath();g.arc(x,y,15,0,TAU);g.fill();g.fillStyle='#14060c';g.beginPath();g.ellipse(x,y,5,12,0,0,TAU);g.fill();g.restore();
 g.lineWidth=4;g.strokeStyle='#14060c';g.stroke();g.restore();
}
function drawSkill(){
 const k=S.skill;if(!k)return;const x=vw/2,y=vh*0.34,r=54,o=-Math.PI/2;
 g.save();g.fillStyle='rgba(22,13,36,.9)';g.beginPath();g.arc(x,y,r+14,0,TAU);g.fill();
 g.lineWidth=12;g.strokeStyle='#6c52a0';g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();
 g.strokeStyle='#5fd08c';g.beginPath();g.arc(x,y,r,o+k.start,o+k.end);g.stroke();
 g.lineWidth=5;g.strokeStyle='#ff5d6c';g.beginPath();g.moveTo(x+Math.cos(o+k.a)*(r-18),y+Math.sin(o+k.a)*(r-18));g.lineTo(x+Math.cos(o+k.a)*(r+12),y+Math.sin(o+k.a)*(r+12));g.stroke();
 g.fillStyle='#ffd45c';g.font='900 20px Nunito, sans-serif';g.textAlign='center';g.fillText(T('skill'),x,y+7);g.restore();
}
function drawFloor(){
 const F=S.F,P=S.P,ww=vw/cam.s,wh=vh/cam.s;
 g.drawImage(floorLayer,0,0,F.w,F.h);
 const seen=(x,y)=>x>cam.x-80&&x<cam.x+ww+80&&y>cam.y-80&&y<cam.y+wh+120;
 for(const c of F.coins)if(!c.taken&&seen(c.x,c.y))cassette(c.x,c.y+Math.sin(time*3+c.x)*3,Math.sin(time*2+c.y)*0.18);
 g.textAlign='center';g.font='24px sans-serif';for(const e of F.extras)if(!e.taken&&seen(e.x,e.y))g.fillText(e.t==='cookie'?'🍪':'🥤',e.x,e.y+8);
 for(const v of F.valves)if(seen(v.x,v.y)){
  g.save();g.translate(v.x,v.y);shadow(0,16,26);g.fillStyle='#4d3b30';g.fillRect(-12,-8,24,24);g.rotate(v.p*TAU*4);
  g.strokeStyle=v.done?'#5ee08a':'#ff5d4d';g.lineWidth=6;g.beginPath();g.arc(0,0,21,0,TAU);for(let i=0;i<3;i++){const a=i*TAU/3;g.moveTo(0,0);g.lineTo(Math.cos(a)*21,Math.sin(a)*21);}g.stroke();g.restore();
  if(v.p>0&&!v.done)bar(v.x,v.y-42,60,v.p,'#ffd93d');
 }
 const c=F.capsule;if(seen(c.x,c.y)){shadow(c.x,c.y+16,30);g.fillStyle='#6b5a86';g.strokeStyle='#17101f';g.lineWidth=3;g.fillRect(c.x-24,c.y,48,18);g.strokeRect(c.x-24,c.y,48,18);
  if(!c.taken){const it=GV.ITEMS[F.n-1],open=GV.valves.allDone(F);g.save();g.translate(c.x,c.y-22+Math.sin(time*2)*3);const s=Math.min(0.75,40/Math.max(it.w,it.h));g.scale(s,s);g.translate(-it.x,-it.y);GV.lobbyArt.item(g,it);g.restore();
   g.fillStyle=open?'rgba(255,230,120,.22)':'rgba(120,200,255,.2)';g.strokeStyle=open?'#ffe27a':'#8fd0ff';g.beginPath();g.roundRect(c.x-27,c.y-52,54,54,[24,24,4,4]);g.fill();g.stroke();if(!open)g.fillText('🔒',c.x,c.y-48);
   if(S.channel)bar(c.x,c.y-70,60,S.channel.t/S.channel.dur,'#8ff0a8');}}
 for(const e of S.enemies)if(seen(e.x,e.y)){actor(e.kind,e.x,e.y+14,86,e.anim,e.moving,Math.cos(e.dir)<0);
  if(e.state==='chase'){label(e.sees?'!':`${Math.max(0,GV.HIDE_SECONDS-e.hideT).toFixed(1)}`,e.x,e.y-64);}else if(e.state==='search')label('?',e.x,e.y-64);}
 if(P.inv<=0||(time*12|0)%2)actor('hero',P.x,P.y+14,82,P.anim,P.moving,P.flip);
 if(S.hiddenT>0)label(T('hidden'),P.x,P.y-70);
 drawParts();
 // темнота вокруг игрока
 g.setTransform(dpr,0,0,dpr,0,0);
 const sx=(P.x-cam.x)*cam.s,sy=(P.y-cam.y)*cam.s,ev=S.event;
 let r=Math.max(vw,vh)*(GV.settings.quality==='low'?1.5:1.25);
 const black=ev&&ev.id==='black'&&(ev.age>0.9||(ev.age*9|0)%2);
 if(black){r=190*cam.s;g.drawImage(blackness,1,1,1,1,0,0,vw,Math.max(0,sy-r));g.drawImage(blackness,1,1,1,1,0,sy+r,vw,Math.max(0,vh-sy-r));
  g.drawImage(blackness,1,1,1,1,0,sy-r,Math.max(0,sx-r),r*2);g.drawImage(blackness,1,1,1,1,sx+r,sy-r,Math.max(0,vw-sx-r),r*2);g.drawImage(blackness,sx-r,sy-r,r*2,r*2);
  g.fillStyle='#ff4d5e';for(const e of S.enemies){const ex=(e.x-cam.x)*cam.s,ey=(e.y-36-cam.y)*cam.s;g.fillRect(ex-8,ey,4,4);g.fillRect(ex+5,ey,4,4);}}
 else g.drawImage(darkness,sx-r,sy-r,r*2,r*2);
 if(ev&&ev.id==='fog'){g.fillStyle='rgba(205,215,240,.34)';g.fillRect(0,0,vw,vh);
  if(GV.settings.quality!=='low'){g.fillStyle='rgba(225,232,250,.14)';for(let i=0;i<9;i++){g.beginPath();g.ellipse((i*233+time*(18+i*3))%(vw+300)-150,(i*137)%vh,150,44,0,0,TAU);g.fill();}}}
 if(ev&&ev.id==='alarm'){g.fillStyle=`rgba(255,30,60,${0.08+0.09*Math.max(0,Math.sin(time*7))})`;g.fillRect(0,0,vw,vh);}
 if(P.inv>1.2){g.fillStyle='rgba(255,30,60,.22)';g.fillRect(0,0,vw,vh);}
 // указатели на цели за экраном
 const point=(x,y,color)=>{const px=(x-cam.x)*cam.s,py=(y-cam.y)*cam.s;if(px>0&&px<vw&&py>0&&py<vh)return;const a=Math.atan2(py-vh/2,px-vw/2),rx=vw/2+Math.cos(a)*(vw/2-28),ry=vh/2+Math.sin(a)*(vh/2-28);
  g.save();g.translate(rx,ry);g.rotate(a);g.fillStyle=color;g.beginPath();g.moveTo(12,0);g.lineTo(-8,-9);g.lineTo(-8,9);g.fill();g.restore();};
 for(const v of F.valves)if(!v.done)point(v.x,v.y,'#ff7a5c');
 if(!F.capsule.taken&&GV.valves.allDone(F))point(F.capsule.x,F.capsule.y,'#ffe27a');
 if(floorDone())point(F.elevator.x,F.elevator.y,'#8ff0a8');
 drawEye();drawSkill();
}
function draw(){
 g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#0d0816';g.fillRect(0,0,vw,vh);
 const floor=S.F&&(S.scene==='floor'||S.scene==='death'||S.scene==='lift');
 if(floor)camera(S.F.w,S.F.h,S.P.x,S.P.y,false);else camera(1280,760,S.scene==='finale'?640:S.P.x,S.P.y,true);
 g.setTransform(dpr*cam.s,0,0,dpr*cam.s,-cam.x*dpr*cam.s,-cam.y*dpr*cam.s);
 if(floor)drawFloor();else drawLobby();
 if(S.scene==='death'){
  const t=S.cut.t,P=S.P;g.setTransform(dpr*cam.s,0,0,dpr*cam.s,-cam.x*dpr*cam.s,-cam.y*dpr*cam.s);
  const k=Math.min(1,t/1.6),x=P.x+260*(1-k),grab=Math.max(0,t-1.8);
  GV.sprites.draw(g,'shadow',x-grab*90,P.y+30-grab*20,210,0,false);
  if(grab>0)GV.sprites.draw(g,'hero',x-grab*90,P.y-10-grab*20,Math.max(20,82-grab*35),0,false);
  g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle=`rgba(3,0,8,${Math.min(1,Math.max(0,(t-1.6)/1.8))})`;g.fillRect(0,0,vw,vh);
 }
 const t=(S.scene==='lobby'||S.scene==='floor')&&!GV.ui.modal?target():null,h=$('hint');
 const tm=$('timer'),left=S.scene==='floor'&&S.escape!==null?String(Math.max(0,Math.ceil(S.escape))):'';
 if(tm.textContent!==left){tm.textContent=left;tm.hidden=!left;tm.classList.toggle('low',+left<=8);if(left&&+left<=8)GV.audio.play('click');}
 const text=t?(GV.isTouch?'':'['+GV.settings.keys.use.replace('Key','')+'] ')+t.label:'';
 if(h.textContent!==text){h.textContent=text;h.hidden=!text;}
}

/* ---------- цикл ---------- */
function frame(now){
 requestAnimationFrame(frame);
 const el=(now-last)/1000;
 if(GV.settings.fps===30&&el<1/31)return;
 last=now;const dt=Math.min(0.05,el>0?el:0);
 if(el>0)S.fps+=(1/el-S.fps)*0.05;
 step(dt);
}
function step(dt){
 const I=GV.input;
 if(I.escPressed){I.escPressed=false;if(GV.ui.modal){if(GV.ui.modal!=='title'&&!GV.ui.locked)GV.ui.close();}else if(S.scene==='floor'||S.scene==='lobby')GV.ui.pause();else skipCut();}
 if(I.usePressed){I.usePressed=false;if(!GV.ui.modal){if(S.cut&&(S.scene==='death'||S.scene==='finale'))skipCut();else use();}}
 if(I.spacePressed){I.spacePressed=false;if(!GV.ui.modal&&S.valve)hitSkill();}
 if(!GV.ui.modal){if(dt>0)update(dt);draw();GV.ui.hud(S);}
 else{draw();GV.ui.hud(S);}
}
function resize(){
 const q=GV.settings.quality;dpr=Math.min(devicePixelRatio||1,q==='low'?1:q==='med'?1.25:2)*(q==='low'?0.75:1);
 vw=innerWidth||800;vh=innerHeight||600;cv.width=Math.round(vw*dpr);cv.height=Math.round(vh*dpr);
}
function applySettings(){
 resize();lobbyKey='';if(S.F)renderFloor(S.F);
 const s=GV.settings;document.documentElement.lang=s.lang;document.documentElement.style.setProperty('--joy',s.joySize+'px');
 document.body.classList.toggle('joyright',s.joySide==='right');GV.audio.volumes();GV.ui.refresh();
}
function makeDarkness(){
 darkness=document.createElement('canvas');darkness.width=darkness.height=256;const c=darkness.getContext('2d');
 const gr=c.createRadialGradient(128,128,20,128,128,128);gr.addColorStop(0,'rgba(8,2,18,0)');gr.addColorStop(0.16,'rgba(8,2,18,.08)');gr.addColorStop(0.42,'rgba(8,2,18,.62)');gr.addColorStop(1,'rgba(8,2,18,.82)');
 c.fillStyle=gr;c.fillRect(0,0,256,256);
 blackness=document.createElement('canvas');blackness.width=blackness.height=256;const b=blackness.getContext('2d');
 const k=b.createRadialGradient(128,128,20,128,128,128);k.addColorStop(0,'rgba(8,2,18,.1)');k.addColorStop(1,'rgba(8,2,18,.97)');b.fillStyle=k;b.fillRect(0,0,256,256);
}
GV.game={state:S,startEvent,hitSkill,floorDone,enterLobby,enterFloor,applySettings,use,step,finale,skipCut,
 perkBought(id){if(id==='heart'&&S.P)S.P.hp=GV.perks.maxHp();GV.ui.refresh();},
 async boot(){
  cv=$('cv');g=cv.getContext('2d',{alpha:false});
  cv.addEventListener('pointerdown',()=>{if(S.skill&&!GV.ui.modal)hitSkill();});
  GV.onSaveError=()=>GV.ui.toast(T('saveErr'),5);
  GV.sprites.build();makeDarkness();GV.input.init();
  await GV.save.load();
  applySettings();enterLobby();
  addEventListener('resize',resize);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){GV.save.mirror();GV.audio.suspend();if(S.scene==='floor'&&!GV.ui.modal)GV.ui.pause();}else GV.audio.resume();});
  addEventListener('pagehide',()=>GV.save.mirror());
  $('btnInv').onclick=()=>{if(S.scene==='lobby'||S.scene==='floor')GV.ui.inventory();};
  $('btnPause').onclick=()=>{if(S.scene==='lobby'||S.scene==='floor')GV.ui.pause();};
  $('cut').onclick=skipCut;
  addEventListener('pointerdown',()=>GV.audio.init(),{passive:true});addEventListener('keydown',()=>GV.audio.init());
  GV.ui.title(()=>{GV.audio.init();if(!d().intro){d().intro=true;GV.save.commit();say(GV.settings.lang==='ru'?'Каролина':'Caroline',T('intro'),10);}
   if(d().delivered.length===75)say(GV.settings.lang==='ru'?'Каролина':'Caroline',T('allDone'),6);});
  last=performance.now();requestAnimationFrame(frame);GV.ready=true;
 }};
})();
