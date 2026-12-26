/* Этажи, укрытия, сетка путей. В памяти живёт только текущий этаж. */
(function(){
const CW=265,CH=240,MG=90,G=32,PR=15;
function rng(seed){let a=seed*2654435761>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const COVER={wardrobe:[96,62],box:[74,66],shelf:[132,46],sofa:[128,58],crate:[88,88],desk:[112,58],piano:[126,82],bed:[84,134],
 fridge:[64,76],counter:[154,52],planter:[134,56],blocks:[86,86],machine:[106,92],pillar:[62,62]};
// тема комнаты: название, цвет, узор пола, своя мебель
const THEMES=[
 {id:'class',ru:'Класс',en:'Classroom',hue:212,sat:22,floor:'planks',kinds:['desk','desk','shelf','wardrobe']},
 {id:'library',ru:'Библиотека',en:'Library',hue:28,sat:30,floor:'planks',kinds:['shelf','shelf','desk','sofa']},
 {id:'play',ru:'Игровая',en:'Playroom',hue:318,sat:30,floor:'carpet',kinds:['blocks','box','sofa','crate']},
 {id:'kitchen',ru:'Кухня',en:'Kitchen',hue:176,sat:20,floor:'checker',kinds:['counter','fridge','desk','crate']},
 {id:'storage',ru:'Склад',en:'Storage',hue:45,sat:12,floor:'stone',kinds:['crate','box','shelf','crate']},
 {id:'garden',ru:'Оранжерея',en:'Greenhouse',hue:112,sat:28,floor:'grass',kinds:['planter','planter','crate','blocks']},
 {id:'music',ru:'Музыкальный зал',en:'Music hall',hue:262,sat:28,floor:'planks',kinds:['piano','wardrobe','sofa','box']},
 {id:'bedroom',ru:'Спальня',en:'Bedroom',hue:236,sat:30,floor:'carpet',kinds:['bed','wardrobe','box','sofa']},
 {id:'workshop',ru:'Мастерская',en:'Workshop',hue:8,sat:18,floor:'stone',kinds:['machine','machine','crate','shelf']}];
const LAYOUTS=['scatter','aisles','walls','columns','cluster'];
function generate(n){
 const R=rng(n+77),ec=GV.enemyCount(n),vc=GV.valveCount(n);
 const cols=5+(ec>>1),rows=4+(ec/3|0);
 const theme=THEMES[(n-1)%THEMES.length],layout=LAYOUTS[(n-1)%LAYOUTS.length];
 const F={n,theme,layout,w:MG*2+cols*CW,h:MG*2+rows*CH,cover:[],valves:[],coins:[],extras:[],spawns:[],points:[]};
 const cells=[];for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)cells.push({c,r,x:MG+c*CW+CW/2,y:MG+r*CH+CH/2});
 const at=(c,r)=>cells[r*cols+c];
 const start=at(0,rows-1),goal=at(cols-1,0);start.used=goal.used=true;
 F.elevator={x:start.x,y:start.y};F.capsule={x:goal.x,y:goal.y,taken:false};
 const free=cells.filter(c=>!c.used);
 for(let i=free.length-1;i>0;i--){const j=R()*(i+1)|0;[free[i],free[j]]=[free[j],free[i]];}
 // вентили — в разных частях этажа
 const chosen=[];
 while(chosen.length<vc){let best=null,bs=-1;for(const c of free){if(chosen.includes(c))continue;
   const d=Math.min(...[start,...chosen].map(o=>Math.hypot(o.x-c.x,o.y-c.y)))+R()*60;if(d>bs){bs=d;best=c;}}chosen.push(best);}
 for(const c of chosen){c.used=true;F.valves.push({x:c.x,y:c.y,p:0,done:false});}
 const pick=()=>theme.kinds[R()*theme.kinds.length|0];
 const put=(k,x,y,w,h)=>F.cover.push({k,x:x-w/2,y:y-h/2,w,h});
 const loose=(c,k)=>{let[w,h]=COVER[k];if((k==='shelf'||k==='sofa')&&R()<.35)[w,h]=[h,w];put(k,c.x+(R()-.5)*(CW-w-100),c.y+(R()-.5)*(CH-h-100),w,h);};
 for(const c of cells){
  if(c===start)continue;
  if(c.used){ // укрытие рядом с вентилем и капсулой
   const k=R()<.5?'box':'wardrobe',[w,h]=COVER[k],side=R()<.5?-1:1;
   F.cover.push({k,x:c.x+side*(CW/2-w/2-18)-w/2,y:c.y-CH/2+18,w,h});continue;}
  const roll=R();
  if(layout==='aisles'){ // длинные ряды
   const k=theme.kinds[c.r%2],w=CW-90-(R()*30|0);if(roll<.88)put(k==='bed'||k==='fridge'?'shelf':k,c.x+(c.r%2?22:-22),c.y,w,50);else F.points.push({x:c.x,y:c.y});}
  else if(layout==='columns'){ // зал с колоннами
   if((c.c+c.r)%2===0)put('pillar',c.x,c.y,62,62);else if(roll<.75)loose(c,pick());else F.points.push({x:c.x,y:c.y});}
  else if(layout==='cluster'){ // по два небольших предмета
   const small=()=>{const k=pick();return k==='piano'||k==='counter'||k==='machine'||k==='bed'?'box':k;};
   const s=R()<.5?1:-1;
   for(const d of[-1,1]){const k=small(),[w,h]=COVER[k];put(k,c.x+d*58,c.y+d*s*52,Math.min(w,104),Math.min(h,70));}}
  else if(roll<(layout==='walls'?0.6:0.86))loose(c,pick());
  else F.points.push({x:c.x,y:c.y});
 }
 // перегородки между комнатами: на перекрёстках всегда остаются проходы
 if(layout==='walls')for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
  const x=MG+c*CW,y=MG+r*CH;
  if(c>0&&R()<.55)F.cover.push({k:'wall',x:x-11,y:y+62,w:22,h:CH-124});
  if(r>0&&R()<.4)F.cover.push({k:'wall',x:x+62,y:y-11,w:CW-124,h:22});
 }
 // решётка проходов
 for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++)F.points.push({x:Math.max(45,Math.min(F.w-45,MG+c*CW)),y:Math.max(45,Math.min(F.h-45,MG+r*CH))});
 F.points=F.points.filter(p=>!F.cover.some(o=>p.x>o.x-24&&p.x<o.x+o.w+24&&p.y>o.y-24&&p.y<o.y+o.h+24));
 const far=F.points.filter(p=>Math.hypot(p.x-start.x,p.y-start.y)>560);
 for(let i=0;i<ec;i++){const p=far.splice(R()*far.length|0,1)[0];F.spawns.push({x:p.x,y:p.y,kind:['bunny','teddy','cat','clock'][(i+n)%4]});}
 const pool=F.points.slice();
 const take=()=>pool.splice(R()*pool.length|0,1)[0];
 for(let i=0;i<8;i++){const p=take();F.coins.push({x:p.x,y:p.y,v:1+(n/25|0),taken:false});}
 for(const t of['cookie','soda']){const p=take();F.extras.push({x:p.x,y:p.y,t,taken:false});}
 buildGrid(F);return F;
}
function buildGrid(F){
 const gw=Math.ceil(F.w/G),gh=Math.ceil(F.h/G),solid=new Uint8Array(gw*gh);
 F.solids=F.cover.slice();
 for(const v of F.valves)F.solids.push({x:v.x-14,y:v.y-12,w:28,h:24,thin:true});
 F.solids.push({x:F.capsule.x-22,y:F.capsule.y-18,w:44,h:36,thin:true});
 for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const cx=x*G+G/2,cy=y*G+G/2;
  if(cx<PR+24||cy<PR+24||cx>F.w-PR-24||cy>F.h-PR-24||F.solids.some(o=>cx>o.x-PR&&cx<o.x+o.w+PR&&cy>o.y-PR&&cy<o.y+o.h+PR))solid[y*gw+x]=1;}
 Object.assign(F,{gw,gh,solid,prev:new Int32Array(gw*gh),queue:new Int32Array(gw*gh)});
 // пространственная сетка препятствий
 F.hash=new Map();
 for(const o of F.solids)for(let x=(o.x-20)>>8;x<=(o.x+o.w+20)>>8;x++)for(let y=(o.y-20)>>8;y<=(o.y+o.h+20)>>8;y++){const k=x*1000+y;let a=F.hash.get(k);if(!a)F.hash.set(k,a=[]);a.push(o);}
}
const EMPTY=[];
function near(F,x,y){return F.hash.get((x>>8)*1000+(y>>8))||EMPTY;}
/* движение круга с выталкиванием из препятствий */
function move(F,e,dx,dy,r){
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/10));
 for(let s=0;s<steps;s++){
  e.x+=dx/steps;e.y+=dy/steps;
  for(const o of near(F,e.x,e.y)){
   const nx=Math.max(o.x,Math.min(e.x,o.x+o.w)),ny=Math.max(o.y,Math.min(e.y,o.y+o.h));
   const ux=e.x-nx,uy=e.y-ny,d2=ux*ux+uy*uy;
   if(d2>=r*r)continue;
   if(d2>0.0001){const d=Math.sqrt(d2);e.x=nx+ux/d*r;e.y=ny+uy/d*r;}
   else{const l=e.x-o.x,ri=o.x+o.w-e.x,t=e.y-o.y,b=o.y+o.h-e.y,m=Math.min(l,ri,t,b);
    if(m===l)e.x=o.x-r;else if(m===ri)e.x=o.x+o.w+r;else if(m===t)e.y=o.y-r;else e.y=o.y+o.h+r;}
  }
  e.x=Math.max(24+r,Math.min(F.w-24-r,e.x));e.y=Math.max(24+r,Math.min(F.h-24-r,e.y));
 }
}
function segRect(x1,y1,x2,y2,o){
 let t0=0,t1=1;const dx=x2-x1,dy=y2-y1;
 if(dx===0){if(x1<o.x||x1>o.x+o.w)return false;}else{let a=(o.x-x1)/dx,b=(o.x+o.w-x1)/dx;if(a>b){const t=a;a=b;b=t;}if(a>t0)t0=a;if(b<t1)t1=b;}
 if(dy===0){if(y1<o.y||y1>o.y+o.h)return false;}else{let a=(o.y-y1)/dy,b=(o.y+o.h-y1)/dy;if(a>b){const t=a;a=b;b=t;}if(a>t0)t0=a;if(b<t1)t1=b;}
 return t0<=t1;
}
function blocked(F,x1,y1,x2,y2){for(const o of F.cover)if(segRect(x1,y1,x2,y2,o))return true;return false;}
/* Виден, если открыт хотя бы центр или один из краёв тела. Скрыт только полностью. */
function canSee(F,ex,ey,px,py){
 const d=Math.hypot(px-ex,py-ey)||1,ox=-(py-ey)/d*12,oy=(px-ex)/d*12;
 return !blocked(F,ex,ey,px,py)||!blocked(F,ex,ey,px+ox,py+oy)||!blocked(F,ex,ey,px-ox,py-oy);
}
function cellOf(F,x,y){return Math.max(0,Math.min(F.gh-1,y/G|0))*F.gw+Math.max(0,Math.min(F.gw-1,x/G|0));}
/* BFS по сетке; возвращает массив точек */
function path(F,sx,sy,tx,ty){
 const{gw,solid,prev,queue}=F,a=cellOf(F,sx,sy);let b=cellOf(F,tx,ty);
 if(solid[b]){for(const d of[1,-1,gw,-gw,2,-2,2*gw,-2*gw])if(solid[b+d]===0){b+=d;break;}}
 prev.fill(-1);prev[a]=a;queue[0]=a;let h=0,t=1;
 while(h<t){const c=queue[h++];if(c===b)break;
  const x=c%gw;
  for(let k=0;k<4;k++){const n=k===0?(x<gw-1?c+1:-1):k===1?(x>0?c-1:-1):k===2?c+gw:c-gw;
   if(n<0||n>=solid.length||prev[n]!==-1||solid[n])continue;prev[n]=c;queue[t++]=n;}}
 if(prev[b]===-1)return null;
 const out=[];for(let c=b;c!==a;c=prev[c])out.push({x:(c%gw)*G+G/2,y:(c/gw|0)*G+G/2});
 return out.reverse();
}
GV.floors={THEMES,generate,move,canSee,path,rng,segRect};
})();
