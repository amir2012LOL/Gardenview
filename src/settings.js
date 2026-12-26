/* Настройки (localStorage) */
(function(){
const KEY='gardenview.settings';
const touch=typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches;
const DEF={music:0.5,sfx:0.7,quality:touch?'low':'med',fps:60,lang:'ru',runToggle:false,joySize:120,joySide:'left',
 keys:{up:'KeyW',down:'KeyS',left:'KeyA',right:'KeyD',run:'ShiftLeft',use:'KeyE'}};
let s=JSON.parse(JSON.stringify(DEF));
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&typeof o==='object'){Object.assign(s,o);s.keys=Object.assign({},DEF.keys,o.keys);}}catch(e){}
GV.settings=s; GV.isTouch=touch;
GV.saveSettings=()=>{try{localStorage.setItem(KEY,JSON.stringify(s));}catch(e){}};
})();
