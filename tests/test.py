"""Проверка игры в настоящем Chromium: python3 tests/test.py"""
import pathlib, sys, json
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parent.parent
URL=(ROOT/'dist/gardenview.html').as_uri()
SHOTS=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/gv-shots'); SHOTS.mkdir(parents=True,exist_ok=True)
fails=[]
def check(name,ok,info=''):
    print(('PASS ' if ok else 'FAIL ')+name+(f'  [{info}]' if info else ''))
    if not ok: fails.append(name)

HELPERS="""
window.run=(sec,dt=0.05)=>{for(let i=0;i<Math.round(sec/dt);i++)GV.game.step(dt);};
window.S=GV.game.state;
window.calm=()=>{S.enemies.length=0;};
window.clearFloor=n=>{ if(!GV.game.enterFloor(n)) return 'locked'; calm();
  for(const v of S.F.valves){S.P.x=v.x;S.P.y=v.y+28;GV.game.use();S.nextSkill=1e9;S.nextEvent=1e9;run(GV.perks.valveTime()+0.2);if(!v.done)return 'valve';}
  S.P.x=S.F.capsule.x;S.P.y=S.F.capsule.y+38;GV.game.use();run(2);
  if(!GV.save.data.found.includes(n))return 'item';
  S.P.x=S.F.elevator.x;S.P.y=S.F.elevator.y+30;run(0.1);if(S.scene!=='lift')return 'no-ask:'+S.scene;
  document.getElementById('askYes').click(); return S.scene;};
"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    ctx=b.new_context(viewport={'width':1280,'height':760}); page=ctx.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:m.type=='error' and 'fonts.g' not in m.text and 'ERR_' not in m.text and errors.append(m.text))
    page.route('**/fonts.g*/**',lambda r:r.abort())
    page.goto(URL); page.wait_for_function('GV.ready'); page.evaluate(HELPERS)
    page.screenshot(path=SHOTS/'01-title.png')
    page.click('#start'); page.wait_for_timeout(300); page.screenshot(path=SHOTS/'02-lobby-start.png')

    r=page.evaluate("""()=>{const it=GV.ITEMS;return {all:it.length,m:it.filter(i=>i.type==='m').length,d:it.filter(i=>i.type==='d').length,
      floors:new Set(it.map(i=>i.floor)).size,names:new Set(it.map(i=>i.ru)).size,pos:new Set(it.map(i=>i.shape+i.x+','+i.y)).size}}""")
    check('75 предметов: 38 материалов + 37 украшений, по одному на этаж',r=={'all':75,'m':38,'d':37,'floors':75,'names':75,'pos':75},json.dumps(r))
    bad=page.evaluate("""()=>{const bad=[];const want=f=>f<=12?2:f<=15?3:f<=25?4:f<=35?5:f<=45?6:f<=55?7:8;
      for(let n=1;n<=75;n++){const F=GV.floors.generate(n),e=F.elevator;
       if(F.spawns.length!==want(n))bad.push(n+':enemies '+F.spawns.length);
       if(!F.cover.length)bad.push(n+':cover');
       const goals=[...F.valves.map(v=>[v.x,v.y+30]),[F.capsule.x,F.capsule.y+36],...F.coins.map(c=>[c.x,c.y])];
       for(const[x,y]of goals){const path=GV.floors.path(F,e.x,e.y+40,x,y);if(!path)bad.push(n+':unreachable '+x+','+y);}}
      return bad.slice(0,10);}""")
    check('75 этажей генерируются, число искажённых по таблице, всё достижимо',not bad,str(bad))

    # обзор каждого предмета: каждая декорация меняет картинку
    same=page.evaluate("""()=>{const c=document.createElement('canvas');c.width=640;c.height=380;const g=c.getContext('2d',{willReadFrequently:true});
      const snap=set=>{g.setTransform(.5,0,0,.5,0,0);GV.lobbyArt.render(g,set);return g.getImageData(0,0,640,380).data;};
      const all=new Set(GV.ITEMS.map(i=>i.id)),full=snap(all),empty=snap(new Set()),out=[];
      for(const it of GV.ITEMS){const one=snap(new Set([it.id]));const less=new Set(all);less.delete(it.id);const w=snap(less);
        const diff=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>24)n++;return n;};
        if(diff(one,empty)<8||diff(w,full)<8)out.push([it.id,it.ru,diff(one,empty),diff(w,full)]);}
      return out;}""")
    check('каждый из 75 предметов виден в лобби (и один, и в полном наборе)',not same,str(same))

    # укрытие и 1,5 секунды
    r=page.evaluate("""()=>{const F=GV.floors.generate(1);const o={x:400,y:400,w:100,h:100};F.cover=[o];
      const hidden=!GV.floors.canSee(F,200,450,600,450), peek=GV.floors.canSee(F,200,450,600,356), open=GV.floors.canSee(F,200,200,600,200);
      const player={x:600,y:450};F.spawns=[{x:200,y:450,kind:'cat'}];const list=GV.ai.create(F),e=list[0];
      const W={F,player,noise:0,grace:0};
      const arm=()=>{Object.assign(e,{x:200,y:450,state:'chase',hideT:0,sees:false,think:0,lx:200,ly:450,path:null});};
      const tick=s=>{for(let i=0;i<Math.round(s/0.05);i++){e.x=200;e.y=450;GV.ai.update(list,W,0.05);}};
      arm();tick(1.4);const at14=e.state;tick(0.1);const at15=e.state;
      arm();tick(1.0);player.y=300;e.think=0;tick(0.05);const reset=e.hideT;
      return {hidden,peek,open,at14,at15,reset};}""")
    check('укрытия перекрывают видимость, частичное укрытие не прячет',r['hidden'] and r['peek'] and r['open'],json.dumps(r))
    check('цель теряется ровно через 1,5 с, выход из укрытия сбрасывает отсчёт',r['at14']=='chase' and r['at15']=='search' and r['reset']==0)

    r=page.evaluate("""()=>{GV.game.enterFloor(1);calm();const v=S.F.valves[0];S.P.x=v.x;S.P.y=v.y+28;GV.game.use();S.nextSkill=1e9;run(9.8);const a=v.done;run(0.3);return [a,v.done]}""")
    check('вентиль крутится 10 секунд (без учёта skill check)',r==[False,True],str(r))
    page.evaluate("GV.game.enterFloor(1);calm();S.P.x=S.F.valves[0].x-70;S.P.y=S.F.valves[0].y+60;run(.2)")
    page.wait_for_timeout(2200); page.screenshot(path=SHOTS/'03-floor1.png')

    # новые механики
    r=page.evaluate("""()=>{const bad=[],themes=new Set(),lay=new Set();let worst=0;
      for(let n=1;n<=75;n++){const F=GV.floors.generate(n);themes.add(F.theme.id);lay.add(F.layout);
        for(const[x,y]of[[F.capsule.x,F.capsule.y+36],...F.valves.map(v=>[v.x,v.y+30])]){const p=GV.floors.path(F,x,y,F.elevator.x,F.elevator.y+40);
          if(!p){bad.push(n);continue;}let len=0,a={x,y};for(const q of p){len+=Math.hypot(q.x-a.x,q.y-a.y);a=q;}worst=Math.max(worst,len/240);}}
      return {themes:themes.size,layouts:lay.size,bad,worst:+worst.toFixed(1)}}""")
    check('9 тем и 5 планировок; бегом до лифта успеть из любой точки',r['themes']==9 and r['layouts']==5 and not r['bad'] and r['worst']<21,json.dumps(r))
    setup="""()=>{GV.save.data.unlocked=75;GV.save.data.found=[];GV.game.enterFloor(3);calm();S.nextEvent=1e9;
      window.finish=()=>{for(const v of S.F.valves){v.done=true;v.p=1;}S.P.x=S.F.capsule.x;S.P.y=S.F.capsule.y+38;GV.game.use();run(2);};"""
    r=page.evaluate(setup+"""S.P.x=S.F.elevator.x;S.P.y=S.F.elevator.y+30;GV.game.use();const locked=[S.scene,GV.ui.modal];finish();
      const t=S.escape;run(3);const t2=S.escape;S.P.x=S.F.elevator.x;S.P.y=S.F.elevator.y+30;run(.1);return [locked,t,t2,S.scene,!!document.getElementById('askNo')]}""")
    check('лифт заперт до выполнения; затем таймер 25 с и вопрос Да/Нет',r[0]==['floor',None] and 23<r[1]<=25 and r[1]-r[2]>2.9 and r[3]=='lift' and r[4],str(r))
    page.screenshot(path=SHOTS/'12-ask.png')
    page.keyboard.press('Escape'); page.wait_for_timeout(100)
    check('вопрос в лифте нельзя закрыть мимо ответа',page.evaluate("GV.ui.modal==='mid'&&S.scene==='lift'"))
    page.click('#askNo')
    check('«Нет» ведёт на следующий этаж, а не в лобби',page.evaluate("S.scene==='floor'&&S.F.n===4&&S.escape===null"))
    r=page.evaluate(setup+"finish();run(24);const a=S.scene;run(2);return [a,S.scene,GV.save.data.found.includes(3)]}")
    check('не успел за 25 секунд — смерть, предмет сохранён',r==['floor','death',True],str(r))
    page.evaluate("run(4);GV.game.skipCut()")
    r=page.evaluate("""()=>{GV.game.enterFloor(1);calm();S.nextEvent=1e9;const v=S.F.valves[0];S.P.x=v.x;S.P.y=v.y+28;GV.game.use();
      while(!S.skill)run(.05);run(.5);S.skill.a=(S.skill.start+S.skill.end)/2;let p=v.p;GV.game.hitSkill();const good=v.p-p;
      while(!S.skill)run(.05);run(.5);S.skill.a=0.1;p=v.p;GV.game.use();return {good,bad:v.p-p,turning:S.valve===v}}""")
    check('skill check: попадание ускоряет, промах откатывает',r['good']>0 and r['bad']<0 and r['turning'],json.dumps(r))
    page.evaluate("while(!S.skill)run(.05);run(.6)"); page.screenshot(path=SHOTS/'13-skill.png')
    r=page.evaluate("""()=>{GV.game.enterFloor(9);S.grace=1e9;S.enemies[0].state='chase';S.enemies[0].sees=true;S.enemies[0].x=S.P.x+90;S.enemies[0].y=S.P.y-60;return S.enemies.length}""")
    page.wait_for_timeout(30); page.screenshot(path=SHOTS/'14-eye.png')
    for ev in ['black','alarm','fog','rain']:
        page.evaluate(f"GV.game.enterFloor(5);S.grace=1e9;S.enemies.length=1;GV.game.startEvent('{ev}')"); page.wait_for_timeout(1400); page.screenshot(path=SHOTS/f'15-{ev}.png')
    page.evaluate("run(20)")
    check('события заканчиваются сами',page.evaluate("!S.event||S.event.id!=='rain'"))
    page.evaluate("GV.game.enterLobby();GV.save.reset()")

    # враги реально нападают; смерть и сохранение
    page.evaluate("GV.game.enterFloor(1);S.grace=0;GV.save.data.coins=500;GV.save.commit()")
    r=page.evaluate("""()=>{const e=S.enemies[0];e.x=S.P.x+120;e.y=S.P.y;e.dir=Math.PI;e.think=0;e.path=null;e.wait=9;e.state="patrol";let t=0;while(S.scene==='floor'&&t<30){run(0.1);t+=0.1;}return {t,scene:S.scene,state:e.state}}""")
    check('искажённый замечает, догоняет и отнимает все сердца',r['scene']=='death',json.dumps(r))
    page.evaluate("run(2.3)"); page.screenshot(path=SHOTS/'04-death.png')
    r=page.evaluate("run(2);GV.game.skipCut();[S.scene,S.P.hp,GV.save.data.coins>=500]")
    check('после катсцены — лобби, здоровье восстановлено, монеты на месте',r==['lobby',3,True],str(r))

    # магазин
    page.evaluate("GV.ui.shop()"); page.screenshot(path=SHOTS/'05-shop.png')
    for pid in ['legs','hands','heart','quiet','fingers']: page.click(f'[data-perk="{pid}"]')
    r=page.evaluate("[GV.save.data.perks,GV.save.data.coins,GV.perks.maxHp(),GV.perks.valveTime(),GV.perks.speed()]")
    check('магазин: 5 перков покупаются и действуют',all(v==1 for v in r[0].values()) and r[2]==4 and r[3]==8.5 and r[4]>160,str(r))
    page.evaluate("GV.ui.close()")

    # 5 этажей, сдача по одному
    r=page.evaluate("[1,2,3,4,5].map(clearFloor)")
    check('этажи 1–5 проходятся (вентили → капсула → лифт)',r==['lobby']*5,str(r))
    r=page.evaluate("S.P.x=640;S.P.y=560;GV.game.use();run(0.5);[S.pending.size,GV.save.data.delivered.length]")
    check('сдача: всё сохраняется сразу, декорации появляются по одной',r[1]==5 and r[0]==5,str(r))
    page.screenshot(path=SHOTS/'06-install.png')
    page.evaluate("run(12)")
    check('анимация установки завершается',page.evaluate("S.pending.size===0&&!S.flying"))

    page.reload(); page.wait_for_function('GV.ready'); page.evaluate(HELPERS)
    r=page.evaluate("[GV.save.data.delivered.length,GV.save.data.decor.length,GV.save.data.unlocked,GV.save.data.perks.legs]")
    check('после перезапуска прогресс и декорации на месте',r==[5,5,6,1],str(r))
    page.click('#start')
    page.evaluate("localStorage.removeItem('gardenview.save')"); 
    r=page.evaluate("(async()=>{await GV.save.load();return GV.save.data.delivered.length})()")
    check('IndexedDB восстанавливает сохранение без localStorage',r==5,str(r))

    # все остальные этажи и финал
    r=page.evaluate("""()=>{for(let n=6;n<=75;n++){const res=clearFloor(n);if(res!=='lobby')return n+':'+res;
        if(n%10===0||n===75){S.P.x=640;S.P.y=560;GV.game.use();run(20);if(S.scene==='finale')break;}}
      return [GV.save.data.found.length,GV.save.data.delivered.length,S.scene]}""")
    check('все 75 этажей пройдены и сданы, запускается финал',r==[75,75,'finale'],str(r))
    page.evaluate("run(9)"); page.wait_for_timeout(300); page.screenshot(path=SHOTS/'07-finale.png')
    check('финальная надпись',page.inner_text('#cutText')=='С НОВЫМ ГОДОМ! ТЫ СПАС GARDENVIEW!')
    page.evaluate("GV.game.skipCut();run(6)")

    # настройки
    page.evaluate("GV.ui.settings()"); page.select_option('#sLang','en'); page.select_option('#sQuality','high'); page.select_option('#sFps','30')
    page.screenshot(path=SHOTS/'08-settings.png')
    page.reload(); page.wait_for_function('GV.ready'); page.evaluate(HELPERS)
    r=page.evaluate("[GV.settings.lang,GV.settings.quality,GV.settings.fps,GV.save.data.delivered.length]")
    check('настройки сохраняются',r==['en','high',30,75],str(r))
    page.click('#start'); page.evaluate("GV.game.enterFloor(75);run(.2)"); page.wait_for_timeout(2000); page.screenshot(path=SHOTS/'09-floor75.png')
    page.evaluate("GV.game.enterLobby();GV.ui.settings()"); page.click('button.danger'); page.click('#resetYes')
    check('сброс прогресса с подтверждением',page.evaluate("GV.save.data.delivered.length===0&&GV.save.data.coins===0"))

    # мобильный + слабое устройство: 8 врагов, CPU замедлен
    for q,thr in (('low',6),('med',4),('high',1)):
        m=b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True,device_scale_factor=3); pg=m.new_page()
        pg.on('pageerror',lambda e:errors.append(str(e))); pg.route('**/fonts.g*/**',lambda r:r.abort())
        pg.goto(URL); pg.wait_for_function('GV.ready'); pg.evaluate(HELPERS)
        pg.click('#start')
        pg.evaluate(f"GV.settings.quality='{q}';GV.game.applySettings();GV.save.data.unlocked=75;GV.game.enterFloor(75)")
        if q=='low': pg.screenshot(path=SHOTS/'10-mobile.png')
        cdp=m.new_cdp_session(pg); cdp.send('Emulation.setCPUThrottlingRate',{'rate':thr})
        r=pg.evaluate("""()=>new Promise(res=>{S.grace=1e9;let n=0,t0=performance.now(),logic=0;(function f(){n++;const t=performance.now()-t0;if(t<3000)requestAnimationFrame(f);else{
              const a=performance.now();for(let i=0;i<200;i++){GV.game.step(1/60);}res({fps:Math.round(n/t*1000),msPerFrame:+((performance.now()-a)/200).toFixed(2),enemies:S.enemies.length})}})();})""")
        check(f'этаж 75, 8 искажённых, качество {q}, CPU ×{thr} замедлен: кадр < 16.6 мс',r['msPerFrame']<16.6 and r['enemies']==8,json.dumps(r))
        if q=='low':
            pg.screenshot(path=SHOTS/'11-mobile-floor.png')
            cdp.send('Emulation.setCPUThrottlingRate',{'rate':1})
            x0=pg.evaluate("GV.game.enterLobby();S.P.x=400;S.P.y=600;S.P.x")
            box=pg.locator('#joy').bounding_box()
            pg.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2); pg.mouse.down(); pg.mouse.move(box['x']+box['width'],box['y']+box['height']/2); pg.wait_for_timeout(600); pg.mouse.up()
            check('виртуальный джойстик двигает героя',pg.evaluate('S.P.x')>x0+20)
        m.close()
    page.evaluate("GV.settings.lang='ru';GV.saveSettings()")
    check('нет ошибок JavaScript',not errors,str(errors[:5]))
    b.close()
print('\nИТОГ:', 'всё пройдено' if not fails else f'провалено: {len(fails)}')
sys.exit(1 if fails else 0)
