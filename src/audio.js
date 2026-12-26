/* Звуки и музыка: синтез WebAudio, без файлов */
(function(){
let ac=null,mus,fx,timer=null,step=0,next=0,mood='lobby',noise=null;
function init(){
 if(ac){if(ac.state==='suspended')ac.resume();return;}
 const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
 try{ac=new C();}catch(e){return;}
 mus=ac.createGain();fx=ac.createGain();mus.connect(ac.destination);fx.connect(ac.destination);volumes();
 noise=ac.createBuffer(1,ac.sampleRate*0.3,ac.sampleRate);
 const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 next=ac.currentTime+0.1;timer=setInterval(tick,120);
}
function volumes(){if(!ac)return;mus.gain.value=GV.settings.music*0.35;fx.gain.value=GV.settings.sfx*0.6;}
function tone(f,dur,type,vol,out,t,slide){
 const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
 if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+dur);
 g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+0.015);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
 o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+0.02);o.onended=()=>g.disconnect();
}
// собственные мелодии (полутоны от ля)
const LOBBY=[3,7,10,7,12,null,10,7,5,8,12,8,10,null,7,null,3,7,10,15,14,null,10,7,8,5,2,5,3,null,null,null];
const DARK=[-12,null,null,-11,null,null,null,null,-12,null,null,-6,null,null,-7,null];
const hz=n=>440*Math.pow(2,n/12);
function tick(){
 if(!ac||ac.state!=='running')return;
 if(next<ac.currentTime)next=ac.currentTime+0.05;
 while(next<ac.currentTime+0.3){
  if(mood==='lobby'){const n=LOBBY[step%LOBBY.length];if(n!==null){tone(hz(n),0.45,'triangle',0.3,mus,next);tone(hz(n+12),0.25,'sine',0.08,mus,next);}
   if(step%8===0)tone(hz([-21,-16,-21,-14][(step/8)%4|0]),1.6,'sine',0.25,mus,next);next+=0.27;}
  else{const n=DARK[step%DARK.length];if(n!==null)tone(hz(n-12),1.4,'sawtooth',0.09,mus,next);
   if(step%16===9)tone(hz(15),1.1,'sine',0.07,mus,next,hz(14));next+=mood==='chase'?0.14:0.42;
   if(mood==='chase'&&step%2===0)tone(hz(step%4?-29:-30),0.12,'square',0.18,mus,next);}
  step++;
 }
}
const SFX={
 step:t=>tone(110,0.06,'sine',0.12,fx,t,70),
 coin:t=>{tone(988,0.08,'square',0.15,fx,t);tone(1319,0.18,'square',0.15,fx,t+0.07);},
 pickup:t=>[0,4,7,12].forEach((n,i)=>tone(hz(n+3),0.3,'triangle',0.35,fx,t+i*0.09)),
 install:t=>[12,19,24].forEach((n,i)=>tone(hz(n),0.5,'sine',0.3,fx,t+i*0.07)),
 creak:t=>{tone(140+Math.random()*60,0.25,'sawtooth',0.14,fx,t,90);burst(t,0.12,900,0.2);},
 valve:t=>{burst(t,0.5,2500,0.35);tone(523,0.4,'triangle',0.3,fx,t+0.1);},
 hit:t=>{burst(t,0.25,500,0.8);tone(220,0.35,'sawtooth',0.4,fx,t,55);},
 alert:t=>{tone(300,0.35,'sawtooth',0.25,fx,t,620);},
 click:t=>tone(660,0.05,'sine',0.2,fx,t),
 dark:t=>tone(90,3,'sawtooth',0.4,fx,t,35)
};
function burst(t,dur,freq,vol){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;f.type='bandpass';f.frequency.value=freq;
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+Math.min(dur,0.29));s.connect(f);f.connect(g);g.connect(fx);s.start(t);s.stop(t+0.3);s.onended=()=>g.disconnect();}
GV.audio={init,volumes,play(n){if(ac&&ac.state==='running'&&GV.settings.sfx>0)SFX[n](ac.currentTime);},
 mood(m){if(m!==mood){mood=m;step=0;}},suspend(){ac&&ac.suspend();},resume(){ac&&ac.resume();}};
})();
