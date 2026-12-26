/* Данные: предметы, перки, баланс этажей */
var GV = globalThis.GV || (globalThis.GV = {});
(function(){
// [ru, en, shape, x, y, color, w, h]
const M = [
['Красный ковёр','Red carpet','rug',640,590,'#b8323f',420,170],
['Зелёная дорожка','Green runner','runner',300,560,'#2f7a52',260,60],
['Золотая дорожка','Golden runner','runner',960,600,'#c9952f',260,60],
['Левые шторы','Left curtains','curtain',330,170,'#c23b4a',150,160],
['Правые шторы','Right curtains','curtain',950,170,'#2e8b68',150,160],
['Краска: левые полосы','Paint: left stripes','stripes',40,300,'#7b4f9e',500,56],
['Краска: правые полосы','Paint: right stripes','stripes',740,300,'#7b4f9e',500,56],
['Потолочные балки','Ceiling beams','beam',640,18,'#8a5a32',1280,26],
['Доски для сцены','Stage boards','stage',640,452,'#a9713f',330,46],
['Обёртка подставки','Tree stand wrap','tub',640,432,'#d9a514',100,50],
['Скатерть и стол','Table with cloth','table',850,420,'#e8e4f0',130,60],
['Позолота лифта','Gilded lift frame','goldframe',140,285,'#e8b931',150,200],
['Полосатый навес','Striped awning','awning',1120,205,'#d8456b',210,46],
['Левый абажур','Left lampshade','lamp',236,130,'#f4b860',54,44],
['Правый абажур','Right lampshade','lamp',1020,110,'#f4b860',54,44],
['Мозаика пола','Floor mosaic','inlay',640,690,'#6fb7d6',150,60],
['Синие флажки','Blue bunting','bunting',320,58,'#4d7fd1',440,26],
['Розовые флажки','Pink bunting','bunting',960,58,'#e06a9c',440,26],
['Левая рама','Left window frame','winframe',330,170,'#f1efe6',124,144],
['Правая рама','Right window frame','winframe',950,170,'#f1efe6',124,144],
['Скамейка','Bench','bench',300,680,'#8d5b34',160,44],
['Подушка для скамьи','Bench cushion','cushion',270,664,'#e0574f',52,22],
['Вторая подушка','Second cushion','cushion',332,664,'#4aa7a0',52,22],
['Кирпичи камина','Fireplace bricks','fireplace',450,335,'#a6503c',118,100],
['Каминная полка','Mantelpiece','mantel',450,278,'#6e4426',142,18],
['Дымоход','Chimney','chimney',450,215,'#8f4535',66,104],
['Стекло: левый иней','Glass: left frost','frost',330,170,'#dff4ff',108,128],
['Стекло: правый иней','Glass: right frost','frost',950,170,'#dff4ff',108,128],
['Медный подсвечник','Copper candelabrum','holder',830,385,'#d07c43',44,40],
['Проволочные крючки','Wire hooks','wire',450,268,'#c9c9d6',140,12],
['Красная пряжа','Red yarn','stocking',420,296,'#d9364a',22,34],
['Зелёная пряжа','Green yarn','stocking',480,296,'#3a9b5c',22,34],
['Фетр для варежек','Felt mittens','mittens',760,268,'#f08c4a',90,34],
['Цветная бумага','Colored paper','chain',225,238,'#ffcc55',110,30],
['Серебряная фольга','Silver foil','foil',790,120,'#cfd8e8',60,60],
['Глиняный горшок','Clay pot','pot',60,470,'#c46a45',44,56],
['Бархатное кресло','Velvet armchair','armchair',1010,670,'#8e3b76',90,70],
['Часовой механизм','Clockwork','clock',545,140,'#f3e6c4',56,56]];
const D = [
['Звезда на верхушку','Tree-top star','star',640,92,'#ffd93d',28],
['Красный шар','Red bauble','ball',598,205,'#e8424f',13],
['Синий шар','Blue bauble','ball',684,215,'#3f7fe0',13],
['Золотой шар','Gold bauble','ball',640,170,'#f2bd2c',11],
['Розовый шар','Pink bauble','ball',568,290,'#f37fb4',14],
['Бирюзовый шар','Teal bauble','ball',713,296,'#2fc4b2',14],
['Сиреневый шар','Lilac bauble','ball',641,270,'#b48be8',14],
['Оранжевый шар','Orange bauble','ball',556,375,'#ff8c3a',15],
['Серебряный шар','Silver bauble','ball',722,372,'#dbe4f0',15],
['Гирлянда на верхний ярус','Top tree lights','lights',640,200,'#ffe27a',104],
['Гирлянда на средний ярус','Middle tree lights','lights',640,292,'#8ff0ff',170],
['Гирлянда на нижний ярус','Bottom tree lights','lights',640,385,'#ff9ad5',230],
['Левая настенная гирлянда','Left wall garland','garland',300,82,'#2f8f55',420],
['Правая настенная гирлянда','Right wall garland','garland',980,82,'#2f8f55',420],
['Гирлянда над лифтом','Lift garland','garland',140,178,'#3da56a',160],
['Гирлянда над магазином','Shop garland','garland',1120,178,'#3da56a',200],
['Венок над камином','Fireplace wreath','wreath',450,142,'#2c8a4b',34],
['Венок у магазина','Shop wreath','wreath',1215,128,'#2c8a4b',30],
['Венок на лифте','Lift wreath','wreath',140,228,'#2c8a4b',27],
['Красный подарок','Red present','gift',578,447,'#e0404e',40],
['Синий подарок','Blue present','gift',704,450,'#4478d8',46],
['Жёлтый подарок','Yellow present','gift',530,470,'#f0b429',34],
['Фиолетовый подарок','Purple present','gift',754,478,'#9560cf',36],
['Зелёный подарок','Green present','gift',654,474,'#3aa66a',30],
['Лента на ёлку','Tree ribbon','ribbon',640,320,'#ff5d6c',180],
['Банты на подарки','Present bows','bows',640,436,'#fff1a8',200],
['Большая снежинка','Big snowflake','flake',195,110,'#e8f8ff',26],
['Малые снежинки','Small snowflakes','flakes',1085,112,'#e8f8ff',16],
['Леденцовые трости','Candy canes','canes',850,362,'#e8424f',40],
['Снеговик','Snowman','snowman',1215,540,'#f4fbff',70],
['Игрушечный олень','Toy reindeer','deer',120,650,'#a0703f',60],
['Щелкунчик','Nutcracker','soldier',800,330,'#d23c4a',50],
['Левый колокольчик','Left bell','bell',225,190,'#f5c33b',22],
['Правый колокольчик','Right bell','bell',1060,190,'#f5c33b',22],
['Свечи на подсвечник','Candles','candles',830,352,'#fff4d6',30],
['Ангел','Angel','angel',722,62,'#fff0f6',30],
['Праздничный плакат','Holiday banner','banner',790,210,'#3b4ea8',120]];
const mk=(a,type,i)=>({type,ru:a[0],en:a[1],shape:a[2],x:a[3],y:a[4],c:a[5],w:a[6],h:a[7]||a[6],n:i});
const mats=M.map((a,i)=>mk(a,'m',i)), decs=D.map((a,i)=>mk(a,'d',i));
// нечётные этажи — материалы (38), чётные — украшения (37)
const items=[];
for(let f=1;f<=75;f++){ const it=f%2?mats[(f-1)/2]:decs[f/2-1]; it.id=f; it.floor=f; items.push(it); }
GV.ITEMS=items;
GV.TOTAL={m:38,d:37,all:75};
GV.enemyCount=f=>f<=12?2:f<=15?3:f<=25?4:f<=35?5:f<=45?6:f<=55?7:8;
GV.valveCount=f=>f<=25?2:f<=55?3:4;
GV.VALVE_SECONDS=10;
GV.HIDE_SECONDS=1.5;
GV.PERKS=[
 {id:'legs',icon:'👟',ru:['Быстрые ножки','+10% к скорости за уровень'],en:['Quick Feet','+10% movement speed per level']},
 {id:'hands',icon:'🔧',ru:['Ловкие руки','Вентили на 15% быстрее за уровень'],en:['Deft Hands','Valves turn 15% faster per level']},
 {id:'heart',icon:'💗',ru:['Крепкое сердце','+1 сердце за уровень'],en:['Sturdy Heart','+1 heart per level']},
 {id:'quiet',icon:'🤫',ru:['Тихие шаги','Шум на 22% тише за уровень'],en:['Soft Steps','22% less noise per level']},
 {id:'fingers',icon:'✨',ru:['Быстрые пальцы','Подбор и сдача на 25% быстрее за уровень'],en:['Nimble Fingers','Pickups and handovers 25% faster per level']}];
GV.PERK_COST=[30,70,140];
})();
