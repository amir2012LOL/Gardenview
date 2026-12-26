/* Украшение лобби: у каждого из 75 предметов своя декорация и своё место */
(function(){
const TAU=Math.PI*2,W=1280,H=760;
const P=(g,pts,f,s)=>{g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fillStyle=f;g.fill();if(!s)g.stroke();};
const B=(g,x,y,w,h,f,r)=>{g.beginPath();g.roundRect(x,y,w,h,r||4);g.fillStyle=f;g.fill();g.stroke();};
const C=(g,x,y,r,f,s)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=f;g.fill();if(!s)g.stroke();};
const L=(g,pts,c,w)=>{g.save();g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.stroke();g.restore();};
function star(g,x,y,r,f){const p=[];for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;p.push(x+Math.cos(a)*q,y+Math.sin(a)*q);}P(g,p,f);}
const S={
 rug(g,x,y,w,h,c){g.beginPath();g.ellipse(x,y,w/2,h/2,0,0,TAU);g.fillStyle=c;g.fill();g.stroke();g.beginPath();g.ellipse(x,y,w/2-20,h/2-14,0,0,TAU);g.strokeStyle='#f3d27a';g.lineWidth=5;g.stroke();},
 runner(g,x,y,w,h,c){B(g,x-w/2,y-h/2,w,h,c,10);for(let i=-w/2+14;i<w/2-10;i+=28)L(g,[x+i,y-h/2+8,x+i+12,y+h/2-8],'rgba(255,255,255,.35)',5);},
 curtain(g,x,y,w,h,c){for(const s of[-1,1])P(g,[x+s*w/2,y-h/2,x+s*16,y-h/2,x+s*w*.4,y+8,x+s*w*.28,y+h/2,x+s*w/2,y+h/2],c);B(g,x-w/2-6,y-h/2-10,w+12,12,'#e8b931');},
 stripes(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);for(let i=0;i<w;i+=40){g.fillStyle='rgba(255,255,255,.2)';g.fillRect(x+i,y,18,h);}},
 beam(g,x,y,w,h,c){B(g,x-w/2,y-h/2,w,h,c,0);for(let i=60;i<w;i+=150)B(g,x-w/2+i,y+h/2,18,16,c);},
 stage(g,x,y,w,h,c){B(g,x-w/2,y-h/2,w,h,c,6);for(let i=-w/2+40;i<w/2;i+=40)L(g,[x+i,y-h/2+2,x+i,y+h/2-2],'#6d431f',2);},
 tub(g,x,y,w,h,c){P(g,[x-w/2,y-h/2,x+w/2,y-h/2,x+w*.36,y+h/2,x-w*.36,y+h/2],c);L(g,[x-w*.42,y,x+w*.42,y],'#c23b4a',8);},
 table(g,x,y,w,h,c){L(g,[x-w/2+14,y,x-w/2+14,y+48,x+w/2-14,y+48,x+w/2-14,y],'#6e4426',9);B(g,x-w/2,y-18,w,32,c,8);for(let i=-w/2+8;i<w/2;i+=22)C(g,x+i+4,y+12,5,'#c23b4a',1);},
 goldframe(g,x,y,w,h,c){g.save();g.strokeStyle=c;g.lineWidth=12;g.strokeRect(x-w/2+4,y-h/2+4,w-8,h-8);g.restore();for(const s of[-1,1])star(g,x+s*(w/2-6),y-h/2+6,11,'#fff0a0');},
 awning(g,x,y,w,h,c){for(let i=0;i<7;i++){const q=w/7,l=x-w/2+i*q,f=i%2?'#fff4e8':c;B(g,l,y-h/2,q,h-10,f,0);g.beginPath();g.arc(l+q/2,y+h/2-10,q/2,0,Math.PI);g.fillStyle=f;g.fill();g.stroke();}},
 lamp(g,x,y,w,h,c){L(g,[x,y-h*1.6,x,y],'#555',3);P(g,[x-w/4,y-h/2,x+w/4,y-h/2,x+w/2,y+h/2,x-w/2,y+h/2],c);C(g,x,y+h/2+5,7,'#fff7b0');},
 inlay(g,x,y,w,h,c){P(g,[x,y-h/2,x+w/2,y,x,y+h/2,x-w/2,y],c);P(g,[x,y-h/4,x+w/4,y,x,y+h/4,x-w/4,y],'#f4f0d8');},
 bunting(g,x,y,w,h,c){L(g,[x-w/2,y,x,y+10,x+w/2,y],'#eee',2);for(let i=0;i<11;i++){const q=x-w/2+i*w/11+6,yy=y+10*(1-Math.abs(q+14-x)/(w/2));P(g,[q,yy,q+28,yy,q+14,yy+h],i%2?'#fff1c9':c);}},
 winframe(g,x,y,w,h,c){g.save();g.strokeStyle=c;g.lineWidth=10;g.strokeRect(x-w/2,y-h/2,w,h);g.restore();L(g,[x,y-h/2,x,y+h/2],c,6);L(g,[x-w/2,y,x+w/2,y],c,6);},
 cushion(g,x,y,w,h,c){B(g,x-w/2,y-h/2,w,h,c,10);C(g,x,y,3,'#fff',1);},
 bench(g,x,y,w,h,c){for(const s of[-1,1])B(g,x+s*(w/2-18)-6,y,12,34,'#5c3a20');B(g,x-w/2,y-10,w,22,c,8);B(g,x-w/2,y-40,w,18,c,8);},
 fireplace(g,x,y,w,h,c){B(g,x-w/2,y-h/2,w,h,c,4);for(let r=0;r<5;r++)for(let i=(r%2)*14;i<w-10;i+=28)L(g,[x-w/2+i,y-h/2+r*20,x-w/2+i,y-h/2+r*20+20],'#e6b3a0',2);
  g.beginPath();g.moveTo(x-30,y+h/2);g.arc(x,y+6,30,Math.PI,0);g.lineTo(x+30,y+h/2);g.fillStyle='#24101c';g.fill();P(g,[x-18,y+46,x-6,y+16,x+2,y+32,x+10,y+10,x+20,y+46],'#ffa23a');},
 mantel(g,x,y,w,h,c){B(g,x-w/2,y-h/2,w,h,c,5);},
 chimney(g,x,y,w,h,c){P(g,[x-w/2,y-h/2,x+w/2,y-h/2,x+w*.75,y+h/2,x-w*.75,y+h/2],c);},
 frost(g,x,y,w,h){g.save();g.globalAlpha=.85;for(let i=0;i<34;i++){const a=(i*53)%w-w/2,b=(i*91)%h-h/2;C(g,x+a,y+b,1.5+i%3,'#e8f8ff',1);}g.globalAlpha=.6;g.fillStyle='#fff';g.beginPath();g.moveTo(x-w/2,y+h/2);g.quadraticCurveTo(x-10,y+h/2-30,x+w/2,y+h/2);g.fill();g.restore();},
 holder(g,x,y,w,h,c){L(g,[x-20,y-10,x-14,y+6,x,y+10,x+14,y+6,x+20,y-10],c,5);L(g,[x,y-12,x,y+22],c,5);B(g,x-14,y+18,28,8,c);},
 wire(g,x,y,w){L(g,[x-w/2,y+22,x+w/2,y+22],'#c9c9d6',2);for(let i=-w/2+10;i<w/2;i+=30){g.beginPath();g.arc(x+i,y+27,4,0,Math.PI);g.stroke();}},
 stocking(g,x,y,w,h,c){P(g,[x-9,y-14,x+9,y-14,x+9,y+8,x-2,y+18,x-16,y+16,x-16,y+6,x-9,y+2],c);B(g,x-11,y-20,22,9,'#fff');},
 mittens(g,x,y,w,h,c){L(g,[x-48,y-18,x,y-8,x+48,y-18],'#eee',2);for(const s of[-1,0,1]){const q=x+s*34,k=s?y:y+8;B(g,q-10,k-8,20,24,s?c:'#5aa9e6',9);C(g,q+11,k+4,5,s?c:'#5aa9e6');B(g,q-10,k+12,20,7,'#fff');}},
 chain(g,x,y){const cs=['#ff6b6b','#ffd166','#6ee7a8','#74b9ff'];g.save();g.lineWidth=5;for(let i=0;i<9;i++){g.strokeStyle=cs[i%4];g.beginPath();g.ellipse(x-52+i*13,y+Math.sin(i/8*Math.PI)*16,9,6,i%2?0.6:-0.6,0,TAU);g.stroke();}g.restore();},
 foil(g,x,y,w,h,c){star(g,x-22,y,17,c);star(g,x+14,y-20,12,c);star(g,x+24,y+16,14,c);},
 pot(g,x,y,w,h,c){for(const a of[-22,0,22])P(g,[x,y-18,x+a-12,y-52,x+a+4,y-70,x+a+14,y-46],'#3f9d62');P(g,[x-22,y-20,x+22,y-20,x+15,y+28,x-15,y+28],c);B(g,x-26,y-28,52,12,c);},
 armchair(g,x,y,w,h,c){B(g,x-36,y-52,72,60,c,20);B(g,x-46,y-18,22,42,c,10);B(g,x+24,y-18,22,42,c,10);B(g,x-28,y-4,56,24,'#b0579a',8);},
 clock(g,x,y,w,h,c){C(g,x,y,30,'#b8863b');C(g,x,y,23,c);L(g,[x,y-18,x,y,x+12,y+4],'#2a1b3d',3);},
 house(g){},
 star(g,x,y,r,h,c){star(g,x,y,r,c);C(g,x,y,5,'#fff',1);},
 ball(g,x,y,r,h,c){L(g,[x,y-r-7,x,y-r],'#e8d28a',2);B(g,x-4,y-r-3,8,6,'#e8b931',2);C(g,x,y,r,c);C(g,x-r*.35,y-r*.35,r*.25,'rgba(255,255,255,.75)',1);},
 lights(g,x,y,w,h,c){const p=[];for(let i=0;i<=8;i++){const t=i/8;p.push(x-w/2+t*w,y-12+Math.sin(t*Math.PI)*24);}L(g,p,'#1d3b2a',3);for(let i=0;i<p.length;i+=2)C(g,p[i],p[i+1]+5,5,c);},
 garland(g,x,y,w,h,c){const n=Math.round(w/18);for(let i=0;i<=n;i++){const t=i/n,q=x-w/2+t*w,k=y+Math.abs(Math.sin(t*Math.PI*3))*20;C(g,q,k,11,c,1);C(g,q+4,k+5,7,'#1f6b3d',1);if(i%2)C(g,q,k+3,4.5,['#ff5d6c','#ffd93d','#6fd3ff'][i%3]);}},
 wreath(g,x,y,r,h,c){for(let i=0;i<14;i++){const a=i*TAU/14;C(g,x+Math.cos(a)*r,y+Math.sin(a)*r,r*.33,i%2?c:'#1f6b3d',1);}for(let i=0;i<5;i++){const a=i*1.26;C(g,x+Math.cos(a)*r,y+Math.sin(a)*r,4,'#e8424f');}P(g,[x-14,y+r-6,x,y+r+2,x+14,y+r-6,x+14,y+r+10,x,y+r+2,x-14,y+r+10],'#e8424f');},
 gift(g,x,y,s,h,c){B(g,x-s/2,y-s/2,s,s*.82,c,3);B(g,x-s/2-3,y-s/2-7,s+6,11,c,3);g.fillStyle='#fff4c2';g.fillRect(x-4,y-s/2-6,8,s*.82+4);},
 ribbon(g,x,y,w){for(const k of[[-.28,-105],[.0,-20],[.3,55]]){const yy=y+k[1],q=w*(.6+k[1]/350);L(g,[x-q/2,yy-12,x-q/6,yy+6,x+q/6,yy+2,x+q/2,yy+16],'#ff5d6c',7);}},
 bows(g,x,y){for(const[dx,dy]of[[-62,-16],[64,-18],[-110,14],[114,20],[14,20]]){const a=x+dx,b=y+dy;P(g,[a,b,a-14,b-10,a-12,b+4],'#fff1a8');P(g,[a,b,a+14,b-10,a+12,b+4],'#fff1a8');C(g,a,b,4,'#f0b429');}},
 flake(g,x,y,r,h,c){for(let i=0;i<6;i++){const a=i*TAU/6;L(g,[x,y,x+Math.cos(a)*r,y+Math.sin(a)*r],c,4);L(g,[x+Math.cos(a-.35)*r*.75,y+Math.sin(a-.35)*r*.75,x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5,x+Math.cos(a+.35)*r*.75,y+Math.sin(a+.35)*r*.75],c,2);}},
 flakes(g,x,y,r,h,c){S.flake(g,x-30,y+12,r,h,c);S.flake(g,x+10,y-16,r*.8,h,c);S.flake(g,x+38,y+22,r*.7,h,c);},
 canes(g,x,y){for(const[d,s]of[[-38,-1],[38,1]]){const p=[x+d,y+26,x+d,y-12,x+d+s*5,y-22,x+d+s*14,y-20,x+d+s*17,y-10];L(g,p,'#fff',9);g.save();g.setLineDash([7,7]);L(g,p,'#e8424f',9);g.restore();}},
 snowman(g,x,y){C(g,x,y+18,32,'#f4fbff');C(g,x,y-24,23,'#f4fbff');C(g,x,y-58,17,'#f4fbff');B(g,x-13,y-90,26,22,'#2a1b3d');C(g,x-6,y-61,2.5,'#222',1);C(g,x+6,y-61,2.5,'#222',1);P(g,[x,y-56,x+20,y-52,x,y-50],'#ff8c3a');B(g,x-20,y-44,40,9,'#e8424f');},
 deer(g,x,y){for(const d of[-18,-6,12,24])L(g,[x+d,y,x+d,y+30],'#6e4426',6);B(g,x-28,y-20,58,28,'#a0703f',14);C(g,x+32,y-30,15,'#a0703f');C(g,x+45,y-27,5,'#e8424f');C(g,x+34,y-34,2.5,'#222',1);L(g,[x+28,y-44,x+20,y-66,x+10,y-70],'#6e4426',4);L(g,[x+20,y-66,x+26,y-76],'#6e4426',4);L(g,[x+36,y-44,x+44,y-66,x+56,y-70],'#6e4426',4);},
 soldier(g,x,y){B(g,x-10,y+14,8,26,'#1f2a55');B(g,x+2,y+14,8,26,'#1f2a55');B(g,x-13,y-12,26,28,'#d23c4a');C(g,x,y-22,11,'#f4cfa8');B(g,x-11,y-50,22,22,'#1f2a55');B(g,x-7,y-19,14,7,'#fff',2);C(g,x,y-4,2.5,'#ffd93d',1);C(g,x,y+6,2.5,'#ffd93d',1);},
 bell(g,x,y,r,h,c){g.beginPath();g.moveTo(x-r,y+r*.7);g.quadraticCurveTo(x-r*.7,y-r,x,y-r);g.quadraticCurveTo(x+r*.7,y-r,x+r,y+r*.7);g.closePath();g.fillStyle=c;g.fill();g.stroke();C(g,x,y+r*.85,5,'#a9741a');B(g,x-9,y-r-9,18,9,'#e8424f');},
 candles(g,x,y){for(const d of[-20,0,20]){const k=y+(d?4:0);B(g,x+d-4,k,8,24,'#fff4d6',2);P(g,[x+d,k-14,x+d+5,k-4,x+d,k,x+d-5,k-4],'#ffb13b');}},
 angel(g,x,y){for(const s of[-1,1]){g.beginPath();g.ellipse(x+s*20,y,18,9,s*-.5,0,TAU);g.fillStyle='#dcecff';g.fill();g.stroke();}P(g,[x,y-8,x+16,y+30,x-16,y+30],'#fff0f6');C(g,x,y-14,10,'#f4cfa8');g.beginPath();g.ellipse(x,y-29,11,4,0,0,TAU);g.strokeStyle='#ffd93d';g.lineWidth=3;g.stroke();},
 banner(g,x,y,w,h,c){B(g,x-w/2,y-34,w,68,c,8);star(g,x-38,y,11,'#ffd93d');star(g,x+38,y,11,'#ffd93d');g.fillStyle='#fff';g.font='bold 30px sans-serif';g.textAlign='center';g.fillText('🎄',x,y+11);}
};
function item(g,it){g.save();g.strokeStyle='#241533';g.lineWidth=2.5;g.lineJoin='round';g.lineCap='round';S[it.shape](g,it.x,it.y,it.w,it.h,it.c);g.restore();}
/* порядок слоёв: чтобы поздняя сдача фона не закрывала мелкие украшения */
const Z={stripes:0,beam:0,winframe:2,frost:1,curtain:3,rug:1,runner:1,inlay:2,chimney:2,fireplace:3,mantel:4,goldframe:2,stage:2,tub:6,table:3,holder:4,candles:5,bench:3,cushion:4,wire:5,stocking:6,lights:6,ribbon:7,ball:8,star:9,gift:8,bows:9};
const order=GV.ITEMS.slice().sort((a,b)=>(Z[a.shape]??5)-(Z[b.shape]??5));
function base(g){
 g.lineWidth=3;g.strokeStyle='#241533';
 const wg=g.createLinearGradient(0,0,0,360);wg.addColorStop(0,'#2b2050');wg.addColorStop(1,'#514078');g.fillStyle=wg;g.fillRect(0,0,W,360);
 g.fillStyle='#8a6a55';g.fillRect(0,360,W,400);
 for(let y=360;y<H;y+=44){L(g,[0,y,W,y],'#74543f',2);for(let x=(y%88?60:0);x<W;x+=160)L(g,[x,y,x,y+44],'#74543f',2);}
 g.fillStyle='#35254f';g.fillRect(0,352,W,14);
 for(const x of[330,950]){B(g,x-62,98,124,144,'#141a3d',6);for(let i=0;i<14;i++)C(g,x-50+(i*37)%100,108+(i*53)%120,1.6,'#cfe3ff',1);C(g,x+28,128,13,'#f6f1c8',1);}
}
function fixtures(g){
 g.lineWidth=3;g.strokeStyle='#241533';
 // лифт
 B(g,70,190,140,190,'#6b6f86',8);B(g,82,206,56,170,'#a9aec6');B(g,142,206,56,170,'#a9aec6');C(g,140,200,6,'#ffcf4d');
 // прилавок Дендицифера
 B(g,1030,215,180,150,'#4a2f66',8);for(let i=0;i<3;i++)for(let j=0;j<5;j++)B(g,1042+j*33,232+i*30,22,22,['#e86a92','#6ac7b8','#f2c14e','#8fa8f0'][(i+j)%4],6);
}
/* ёлка */
function tree(g){g.lineWidth=3;g.strokeStyle='#241533';B(g,625,400,30,44,'#6e4426');
 P(g,[640,200,795,412,485,412],'#1f6b45');P(g,[640,148,756,322,524,322],'#26804f');P(g,[640,98,712,232,568,232],'#2f9259');}
GV.lobbyArt={W,H,shapes:S,order,item,
 /* статичный слой: перерисовывается только при изменении набора украшений */
 render(g,set){
  base(g);
  const early=order.filter(i=>set.has(i.id));
  for(const it of early)if((Z[it.shape]??5)<=4&&it.shape!=='tub')item(g,it);
  fixtures(g);tree(g);
  for(const it of early)if((Z[it.shape]??5)>4||it.shape==='tub'||it.shape==='goldframe'||it.shape==='awning'||it.shape==='holder'||it.shape==='mantel')item(g,it);
 },
 counter:(it,set)=>set.has(it.id)};
delete S.house;
})();
