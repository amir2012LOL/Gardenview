/* ИИ искажённых: патруль → тревога → погоня → поиск */
(function(){
let pathBudget=0;
function create(F){return F.spawns.map((s,i)=>({x:s.x,y:s.y,kind:s.kind,state:'patrol',dir:i,think:i*0.03,path:null,pi:0,repath:0,tx:s.x,ty:s.y,lx:s.x,ly:s.y,hideT:0,sees:false,stun:0,wait:i*0.3,anim:0,moving:false}));}
function goTo(F,e,x,y){
 if(e.repath>0||pathBudget<=0)return;
 pathBudget--;e.repath=e.state==='chase'?0.4:1.2;e.path=GV.floors.path(F,e.x,e.y,x,y);e.pi=0;
}
function follow(F,e,speed,dt,x,y){
 let tx=x,ty=y;
 if(e.path&&e.pi<e.path.length){const p=e.path[e.pi];if(Math.hypot(p.x-e.x,p.y-e.y)<14)e.pi++;if(e.pi<e.path.length){tx=e.path[e.pi].x;ty=e.path[e.pi].y;}}
 const dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy);
 e.moving=d>6;if(!e.moving)return true;
 const s=Math.min(d,speed*dt);e.dir=Math.atan2(dy,dx);
 GV.floors.move(F,e,dx/d*s,dy/d*s,14);return false;
}
/* world: {F, player:{x,y}, noise, grace, onAlert, onLost} */
function update(list,W,dt){
 const F=W.F,p=W.player;pathBudget=2;
 const n=F.n;
 for(const e of list){
  e.repath-=dt;e.think-=dt;
  if(e.stun>0){e.stun-=dt;e.moving=false;continue;}
  const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy);
  const chasing=e.state==='chase';
  // зрение проверяется с интервалом: реже для дальних
  if(e.think<=0){
   e.think=d>750&&!chasing?0.4:0.1;
   let sees=false;
   if(W.grace<=0&&d<(chasing?430:300)*(W.sight||1)){
    let inFov=chasing||d<70;
    if(!inFov){let a=Math.atan2(dy,dx)-e.dir;a=Math.atan2(Math.sin(a),Math.cos(a));inFov=Math.abs(a)<1.15;}
    sees=inFov&&GV.floors.canSee(F,e.x,e.y,p.x,p.y);
   }
   e.sees=sees;
   if(sees){if(!chasing){e.state='chase';e.repath=0;W.onAlert&&W.onAlert(e);}}
   else if(!chasing&&W.noise>0&&d<W.noise&&W.grace<=0){e.state='search';e.lx=p.x;e.ly=p.y;e.wait=5;}
  }
  if(e.state==='chase'){
   // потеря цели: непрерывно скрыт 1,5 секунды
   if(e.sees){e.hideT=0;e.lx=p.x;e.ly=p.y;}
   else{e.hideT+=dt;if(e.hideT>=GV.HIDE_SECONDS-1e-9){e.state='search';e.hideT=0;e.wait=2.5;e.path=null;W.onLost&&W.onLost(e);continue;}}
   const speed=(128+n*0.55)*(e.sees?1:0.4)*(W.haste||1);
   if(e.sees&&d<90){e.path=null;follow(F,e,speed,dt,p.x,p.y);}
   else{goTo(F,e,e.lx,e.ly);follow(F,e,speed,dt,e.lx,e.ly);}
  }else if(e.state==='search'){
   goTo(F,e,e.lx,e.ly);
   const arrived=follow(F,e,90,dt,e.lx,e.ly)||(e.path&&e.pi>=e.path.length);
   e.wait-=dt*(arrived?1:0.3);if(arrived)e.dir+=dt*2.5;
   if(e.wait<=0){e.state='patrol';e.path=null;e.wait=0;}
  }else{
   if(d>1100){e.moving=false;if(e.think>0.3)continue;} // дальние почти спят
   if(!e.path||e.pi>=e.path.length){
    e.wait-=dt;e.moving=false;
    if(e.wait<=0&&e.repath<=0){
     let q=F.points[Math.random()*F.points.length|0];
     for(let k=0;k<4;k++){const c=F.points[Math.random()*F.points.length|0];if(Math.hypot(c.x-e.x,c.y-e.y)<Math.hypot(q.x-e.x,q.y-e.y)&&Math.hypot(c.x-e.x,c.y-e.y)>150)q=c;}
     e.tx=q.x;e.ty=q.y;goTo(F,e,q.x,q.y);e.wait=0.6;}
   }else follow(F,e,(62+n*0.25)*(W.haste||1),dt,e.tx,e.ty);
  }
  if(e.moving)e.anim+=dt*(e.state==='chase'?10:6);
 }
}
GV.ai={create,update};
})();
