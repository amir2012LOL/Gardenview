/* Управление: клавиатура, мышь, виртуальный джойстик */
(function(){
const down=new Set();
const I=GV.input={x:0,y:0,run:false,usePressed:false,spacePressed:false,escPressed:false,joy:{x:0,y:0},runBtn:false,runOn:false,capture:null,
 init(){
  addEventListener('keydown',e=>{
   if(I.capture){e.preventDefault();const c=I.capture;I.capture=null;c(e.code);return;}
   if(e.code==='Escape'){I.escPressed=true;return;}
   if(/^(Arrow|Space)/.test(e.code))e.preventDefault();
   down.add(e.code);
   if(!e.repeat&&e.code==='Space')I.spacePressed=true;
   const k=GV.settings.keys;
   if(!e.repeat&&e.code===k.use)I.usePressed=true;
   if(!e.repeat&&isRun(e.code)&&GV.settings.runToggle)I.runOn=!I.runOn;
  });
  addEventListener('keyup',e=>down.delete(e.code));
  addEventListener('blur',()=>I.clear());
  const joy=document.getElementById('joy'),knob=document.getElementById('knob');let pid=null;
  const set=e=>{const r=joy.getBoundingClientRect(),R=r.width/2;let dx=(e.clientX-r.left-R)/R,dy=(e.clientY-r.top-R)/R;const d=Math.hypot(dx,dy);if(d>1){dx/=d;dy/=d;}
   I.joy.x=d<0.15?0:dx;I.joy.y=d<0.15?0:dy;knob.style.transform=`translate(${dx*R*0.6}px,${dy*R*0.6}px)`;};
  const end=e=>{if(e.pointerId!==pid)return;pid=null;I.joy.x=I.joy.y=0;knob.style.transform='';};
  joy.addEventListener('pointerdown',e=>{e.preventDefault();pid=e.pointerId;try{joy.setPointerCapture(pid);}catch(x){}set(e);});
  joy.addEventListener('pointermove',e=>{if(e.pointerId===pid)set(e);});
  joy.addEventListener('pointerup',end);joy.addEventListener('pointercancel',end);
  const rb=document.getElementById('btnRun'),ub=document.getElementById('btnUse');
  rb.addEventListener('pointerdown',e=>{e.preventDefault();try{rb.setPointerCapture(e.pointerId);}catch(x){}I.runBtn=true;});
  for(const n of['pointerup','pointercancel','lostpointercapture'])rb.addEventListener(n,()=>I.runBtn=false);
  ub.addEventListener('pointerdown',e=>{e.preventDefault();I.usePressed=true;});
 },
 clear(){down.clear();I.joy.x=I.joy.y=0;I.runBtn=false;I.usePressed=I.spacePressed=false;},
 update(){
  const k=GV.settings.keys,h=(a,b)=>down.has(a)||down.has(b)?1:0;
  let x=h(k.right,'ArrowRight')-h(k.left,'ArrowLeft'),y=h(k.down,'ArrowDown')-h(k.up,'ArrowUp');
  if(!x&&!y){x=I.joy.x;y=I.joy.y;}
  const d=Math.hypot(x,y);if(d>1){x/=d;y/=d;}
  I.x=x;I.y=y;
  const held=down.has(k.run)||(k.run==='ShiftLeft'&&down.has('ShiftRight'));
  I.run=I.runBtn||(GV.settings.runToggle?I.runOn:held);
 }};
function isRun(c){const r=GV.settings.keys.run;return c===r||(r==='ShiftLeft'&&c==='ShiftRight');}
})();
