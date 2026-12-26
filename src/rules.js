/* Вентили, здоровье, инвентарь, магазин — чистые правила */
(function(){
const lv=id=>GV.save.data.perks[id]|0;
GV.perks={
 speed:()=>150*(1+0.1*lv('legs')),
 valveTime:()=>GV.VALVE_SECONDS*(1-0.15*lv('hands')),
 maxHp:()=>3+lv('heart'),
 noise:()=>1-0.22*lv('quiet'),
 interact:()=>1-0.25*lv('fingers')};
GV.valves={
 // возвращает true в момент завершения
 turn(v,dt){if(v.done)return false;v.p=Math.min(1,v.p+dt/GV.perks.valveTime());if(v.p>=1-1e-9){v.p=1;v.done=true;return true;}return false;},
 allDone:F=>F.valves.every(v=>v.done)};
GV.health={
 hit(P){if(P.inv>0||P.hp<=0)return false;P.hp--;P.inv=1.8;return true;}};
GV.inventory={
 collect(id){const d=GV.save.data;if(d.found.includes(id))return false;d.found.push(id);d.unlocked=Math.max(d.unlocked,Math.min(75,id+1));GV.save.commit();return true;},
 bag(){const d=GV.save.data;return d.found.filter(i=>!d.delivered.includes(i));},
 deliver(id){const d=GV.save.data;if(!d.found.includes(id)||d.delivered.includes(id))return false;d.delivered.push(id);GV.save.commit();return true;},
 count(list,type){let n=0;for(const i of list)if(!type||GV.ITEMS[i-1].type===type)n++;return n;}};
GV.shop={
 cost:id=>GV.PERK_COST[lv(id)],
 buy(id){const d=GV.save.data,c=GV.shop.cost(id);if(c===undefined||d.coins<c)return false;d.coins-=c;d.perks[id]++;GV.save.commit();return true;}};
})();
