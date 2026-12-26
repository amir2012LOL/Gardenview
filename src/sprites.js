/* Персонажи: рисуются один раз в атлас и переиспользуются */
(function(){
const CELL=128,FR=4;
const NAMES=['hero','caro','dendi','bunny','teddy','cat','clock','fbunny','fteddy','fcat','shadow'];
let atlas=null;
const TAU=Math.PI*2;
function circle(g,x,y,r,f,s){g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=f;g.fill();if(s!==0){g.stroke();}}
function oval(g,x,y,rx,ry,f,rot){g.beginPath();g.ellipse(x,y,rx,ry,rot||0,0,TAU);g.fillStyle=f;g.fill();g.stroke();}
function box(g,x,y,w,h,r,f){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=f;g.fill();g.stroke();}
function legs(g,f,c){const s=[0,6,0,-6][f];box(g,48,96+Math.min(0,s),12,18-Math.abs(s)/3,6,c);box(g,68,96+Math.min(0,-s),12,18-Math.abs(s)/3,6,c);}
function sweater(g,f,color,trim,y){const s=[0,5,0,-5][f];oval(g,40,y+12+s,8,15,color,0.5);oval(g,88,y+12-s,8,15,color,-0.5);
 box(g,42,y,44,32,12,color);g.fillStyle=trim;g.fillRect(45,y+23,38,5);}
function eyes(g,y,dx){for(const x of[64-dx,64+dx]){oval(g,x,y,6.5,8,'#fff');circle(g,x+1,y+1,3.8,'#2a1b3d',0);circle(g,x+2.5,y-1.5,1.4,'#fff',0);}}
function smile(g,y){g.beginPath();g.arc(64,y,8,0.2,Math.PI-0.2);g.stroke();circle(g,42,y,5,'rgba(255,90,140,.45)',0);circle(g,86,y,5,'rgba(255,90,140,.45)',0);}
const DRAW={
 hero(g,f){legs(g,f,'#4b3a72');sweater(g,f,'#3566c9','#8fb6ff',68);
  box(g,30,22,68,52,12,'#b9a1ee');box(g,30,22,68,14,7,'#d2c0fa');
  g.beginPath();g.moveTo(98,48);g.lineTo(111,48);g.lineTo(111,38);g.stroke();circle(g,111,36,6,'#f2c14e');
  eyes(g,49,13);smile(g,60);
  g.fillStyle='#5b3f99';g.font='bold 16px sans-serif';g.fillText('♪',56,16);},
 caro(g,f){legs(g,f,'#7a2030');sweater(g,f,'#2e8b57','#f4f0d0',76);
  g.beginPath();g.arc(64,9,7,0,TAU);g.stroke();box(g,54,13,20,12,3,'#e8b931');
  circle(g,64,52,31,'#e23b4e');oval(g,50,36,6,10,'rgba(255,255,255,.5)',0.7);eyes(g,51,12);smile(g,63);},
 dendi(g,f){legs(g,f,'#3b6b3f');sweater(g,f,'#4f9a55','#b9e08c',70);
  for(let i=0;i<6;i++){const a=i*TAU/6-Math.PI/2+[0,.04,0,-.04][f];oval(g,64+Math.cos(a)*27,44+Math.sin(a)*27,17,13,'#8e4ec6',a);}
  circle(g,64,44,23,'#f6d365');eyes(g,41,9);smile(g,52);},
 bunny(g,f,fr){legs(g,f,fr?'#d99ab5':'#2d2438');sweater(g,f,fr?'#f3a9c4':'#4a3552',fr?'#fff':'#7b2d44',72);
  oval(g,48,20,9,24,fr?'#fbe3ec':'#8d7a96',-0.15);oval(g,fr?80:92,fr?20:32,9,fr?24:20,fr?'#fbe3ec':'#8d7a96',fr?0.15:1.2);
  circle(g,64,55,27,fr?'#fbe3ec':'#8d7a96');face(g,fr,55);},
 teddy(g,f,fr){legs(g,f,fr?'#8a5a32':'#2b1d18');sweater(g,f,fr?'#d8843f':'#5a2f2a',fr?'#ffe2b0':'#2a1512',72);
  circle(g,42,30,13,fr?'#c88a54':'#6d4a3c');circle(g,88,fr?30:38,fr?13:10,fr?'#c88a54':'#6d4a3c');
  circle(g,64,52,29,fr?'#c88a54':'#6d4a3c');oval(g,64,64,13,10,fr?'#f0cfa4':'#93705c');face(g,fr,49);},
 cat(g,f,fr){legs(g,f,fr?'#3a5f8f':'#14141f');sweater(g,f,fr?'#5c9ad6':'#222235',fr?'#fff':'#52527a',72);
  const c=fr?'#f7b357':'#34344c';
  for(const[a,b,d]of[[38,16,58],[90,fr?16:6,70]]){g.beginPath();g.moveTo(a,b);g.lineTo(d,34);g.lineTo(a<64?38:90,52);g.closePath();g.fillStyle=c;g.fill();g.stroke();}
  circle(g,64,53,27,c);face(g,fr,52);},
 clock(g,f){legs(g,f,'#3a2c1c');sweater(g,f,'#4c5b3a','#8a8f54',74);
  circle(g,64,48,32,'#a98b52');circle(g,64,48,25,'#d8cfa8');
  g.beginPath();g.moveTo(64,48);g.lineTo(64,26);g.moveTo(64,48);g.lineTo(80,60);g.moveTo(44,30);g.lineTo(58,48);g.lineTo(50,70);g.stroke();
  circle(g,52,44,8,'#111',0);circle(g,52,44,3,'#ff4d4d',0);circle(g,76,42,5,'#111',0);circle(g,76,42,2,'#ff4d4d',0);},
 shadow(g){g.lineWidth=0.1;const gr=g.createRadialGradient(64,70,8,64,70,62);gr.addColorStop(0,'#07040d');gr.addColorStop(.7,'rgba(12,6,22,.95)');gr.addColorStop(1,'rgba(12,6,22,0)');
  g.fillStyle=gr;g.fillRect(0,0,128,128);circle(g,50,44,5,'#fff',0);circle(g,78,44,5,'#fff',0);}
};
function face(g,fr,y){
 if(fr){eyes(g,y,11);smile(g,y+12);return;}
 circle(g,52,y-3,9,'#0c0712',0);circle(g,52,y-3,3,'#ff4d5e',0);
 g.beginPath();g.moveTo(71,y-9);g.lineTo(83,y+3);g.moveTo(83,y-9);g.lineTo(71,y+3);g.stroke();
 g.beginPath();g.moveTo(46,y+14);for(let i=1;i<=8;i++)g.lineTo(46+i*4.5,y+14+(i%2?7:0));g.closePath();g.fillStyle='#14060c';g.fill();g.stroke();
}
function build(){
 atlas=document.createElement('canvas');atlas.width=CELL*FR;atlas.height=CELL*NAMES.length;
 const g=atlas.getContext('2d');
 NAMES.forEach((n,r)=>{for(let f=0;f<FR;f++){g.save();g.translate(f*CELL,r*CELL);g.beginPath();g.rect(0,0,CELL,CELL);g.clip();
  g.strokeStyle='#241533';g.lineWidth=3.5;g.lineJoin='round';g.lineCap='round';
  if(n[0]==='f')DRAW[n.slice(1)](g,f,true);else DRAW[n](g,f,false);g.restore();}});
}
GV.sprites={build,NAMES,
 // x,y — точка у ног
 draw(g,name,x,y,size,frame,flip){const r=NAMES.indexOf(name);if(flip){g.save();g.translate(x,0);g.scale(-1,1);x=0;}
  g.drawImage(atlas,(frame&3)*CELL,r*CELL,CELL,CELL,x-size/2,y-size*0.89,size,size);if(flip)g.restore();}};
})();
