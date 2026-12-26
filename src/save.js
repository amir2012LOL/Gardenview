/* Сохранения: IndexedDB (атомарная транзакция) + зеркало в localStorage */
(function(){
const DB='gardenview',STORE='save',LS='gardenview.save';
const fresh=()=>({v:1,rev:0,found:[],delivered:[],decor:[],coins:0,perks:{legs:0,hands:0,heart:0,quiet:0,fingers:0},unlocked:1,intro:false,finale:false});
let db=null,warned=false;
function valid(d){return d&&d.v===1&&Array.isArray(d.found)&&Array.isArray(d.delivered)&&typeof d.coins==='number';}
function clean(d){const o=Object.assign(fresh(),d);
 const ids=a=>[...new Set((Array.isArray(a)?a:[]).filter(n=>Number.isInteger(n)&&n>=1&&n<=75))];
 o.delivered=ids(o.delivered);o.found=ids([...o.found,...o.delivered]);o.decor=o.delivered.slice();
 o.perks=Object.assign(fresh().perks,o.perks);o.unlocked=Math.min(75,Math.max(1,o.unlocked|0));return o;}
function open(){return new Promise(res=>{try{
  const r=indexedDB.open(DB,1);
  r.onupgradeneeded=()=>r.result.createObjectStore(STORE);
  r.onsuccess=()=>res(r.result);r.onerror=()=>res(null);r.onblocked=()=>res(null);
  setTimeout(()=>res(null),1500);
 }catch(e){res(null);}});}
function fail(){if(!warned){warned=true;GV.onSaveError&&GV.onSaveError();}}
const Save=GV.save={
 data:fresh(),
 async load(){
  let a=null,b=null;
  try{a=JSON.parse(localStorage.getItem(LS));}catch(e){}
  db=await open();
  if(db)b=await new Promise(res=>{try{const q=db.transaction(STORE).objectStore(STORE).get('main');q.onsuccess=()=>res(q.result);q.onerror=()=>res(null);}catch(e){res(null);}});
  const best=[a,b].filter(valid).sort((x,y)=>(y.rev|0)-(x.rev|0))[0];
  Save.data=best?clean(best):fresh();
 },
 mirror(){try{localStorage.setItem(LS,JSON.stringify(Save.data));return true;}catch(e){return false;}},
 commit(){
  const d=Save.data;d.rev++;d.decor=d.delivered.slice();
  const ok=Save.mirror();
  if(!db){if(!ok)fail();return;}
  try{const t=db.transaction(STORE,'readwrite');t.objectStore(STORE).put(JSON.parse(JSON.stringify(d)),'main');
   t.onabort=t.onerror=()=>{if(!ok)fail();};}catch(e){if(!ok)fail();}
 },
 reset(){const rev=Save.data.rev;Save.data=fresh();Save.data.rev=rev;Save.commit();}
};
})();
