/* Локализация */
(function(){
const S={
ru:{skill:'ЖМИ!',miss:'Промах! Они услышали',great:'Точно!',evEnd:'Всё снова спокойно',evRain:'Кассетный дождь!',evFog:'Густой туман',evAlarm:'Тревога! Искажённые ускорились',evBlack:'Свет погас!',valveTip:'Ловите зелёную зону: E, Пробел или тап. Шаг в сторону отпускает вентиль.',late:'Вы не успели к лифту… Тёмная фигура забрала вас.',escape:'Всё выполнено! 25 секунд, чтобы добежать до лифта!',top:'Это последний этаж. Пора к Каролине!',no:'Нет, дальше',yes:'Да',ask:'Вернуться в лобби?',askT:'Лифт',shut:'Лифт заперт: сначала выполните всё на этаже',play:'Играть',cont:'Продолжить',settings:'Настройки',inv:'Инвентарь',pause:'Пауза',resume:'Вернуться в игру',toLobby:'Выйти в лобби',close:'Закрыть',
 mats:'Материалы',decs:'Украшения',total:'Всего',bag:'В сумке',coins:'Кассеты',floor:'Этаж',lobby:'Лобби',valves:'Вентили',hearts:'Здоровье',
 lift:'Лифт',pickFloor:'Выберите этаж',liftHint:'Следующий этаж открывается, когда найден предмет предыдущего.',shop:'Магазин Дендицифера',level:'Уровень',buy:'Купить',maxed:'Максимум',poor:'Не хватает кассет',
 eLift:'Вызвать лифт',eShop:'Открыть магазин',eCaro:'Поговорить с Каролиной',eValve:'Крутить вентиль',eStop:'Ловите зелёную зону',eItem:'Забрать предмет',eLocked:'Сначала прокрутите все вентили',eExit:'Войти в лифт',
 run:'Бег',use:'Действие',music:'Громкость музыки',sfx:'Громкость звуков',quality:'Качество графики',low:'Низкая',med:'Средняя',high:'Высокая',fps:'Частота кадров',full:'Полный экран',noFull:'Полный экран здесь недоступен',lang:'Язык',
 controls:'Управление',runMode:'Бег по Shift',hold:'Удерживать',toggle:'Переключать',joySize:'Размер джойстика',joySide:'Джойстик',left:'Слева',right:'Справа',press:'Нажмите клавишу…',
 up:'Вверх',down:'Вниз',lft:'Влево',rgt:'Вправо',kRun:'Бег',kUse:'Взаимодействие',arrows:'Стрелки работают всегда.',
 reset:'Сбросить прогресс',resetAsk:'Удалить все предметы, украшения, кассеты и перки? Отменить это нельзя.',resetYes:'Да, удалить всё',cancel:'Отмена',
 saveErr:'Не удалось сохранить прогресс в этом браузере',found:'Найдено',given:'Сдано',none:'Пока не найден',inBag:'В сумке',installed:'В лобби',
 unlocked:'Все вентили открыты! Капсула с предметом разблокирована.',gotItem:'Найдено: ',goBack:'Бегите к лифту!',soda:'Лимонад: ускорение!',cookie:'Печенье: +1 сердце',hidden:'Вы укрылись…',lost:'Искажённый потерял вас',
 intro:'Привет! Я Каролина. Скоро Новый год, а лобби совсем пустое. Поднимись на лифте, найди материалы и украшения и принеси их мне!',
 nothing:'Пока в сумке пусто. Лифт ждёт тебя!',allDone:'Лобби сияет! Спасибо тебе!',
 thanks:['Спасибо! Сразу стало уютнее.','Ах, какая прелесть! Ставлю сюда.','Ты чудо! Именно этого не хватало.','Отлично! Лобби оживает.','Ещё одна радость к празднику!'],
 finalThanks:'Ты вернул праздник всем нам. Спасибо, дорогой друг!',final:'С НОВЫМ ГОДОМ! ТЫ СПАС GARDENVIEW!',replay:'Финал ещё раз',skip:'Нажмите, чтобы продолжить',taken:'Тёмная фигура забрала вас… Но находки и украшения остались.',
 tagline:'Приключение перед Новым годом: 75 этажей, вентили и те, кто в темноте.',howto:'WASD / стрелки — идти · Shift — бег · E — действие · Esc — пауза',howtoT:'Джойстик — идти · кнопки справа — бег и действие'},
en:{skill:'PRESS!',miss:'Missed! They heard you',great:'Nailed it!',evEnd:'Calm again',evRain:'Cassette rain!',evFog:'Thick fog',evAlarm:'Alarm! The distorted ones are faster',evBlack:'Lights out!',valveTip:'Hit the green zone: E, Space or tap. Step away to let go of the valve.',late:'You missed the elevator… The dark figure took you.',escape:'All done! 25 seconds to reach the elevator!',top:'This is the top floor. Time to see Caroline!',no:'No, go on',yes:'Yes',ask:'Return to the lobby?',askT:'Elevator',shut:'The elevator is locked: finish the floor first',play:'Play',cont:'Continue',settings:'Settings',inv:'Inventory',pause:'Paused',resume:'Back to game',toLobby:'Leave to lobby',close:'Close',
 mats:'Materials',decs:'Decorations',total:'Total',bag:'In bag',coins:'Cassettes',floor:'Floor',lobby:'Lobby',valves:'Valves',hearts:'Health',
 lift:'Elevator',pickFloor:'Choose a floor',liftHint:'The next floor opens once you find the previous item.',shop:"Dendicifer's shop",level:'Level',buy:'Buy',maxed:'Maxed',poor:'Not enough cassettes',
 eLift:'Call the elevator',eShop:'Open the shop',eCaro:'Talk to Caroline',eValve:'Turn the valve',eStop:'Hit the green zone',eItem:'Take the item',eLocked:'Turn all valves first',eExit:'Step into the elevator',
 run:'Run',use:'Use',music:'Music volume',sfx:'Sound volume',quality:'Graphics quality',low:'Low',med:'Medium',high:'High',fps:'Frame rate',full:'Fullscreen',noFull:'Fullscreen is not available here',lang:'Language',
 controls:'Controls',runMode:'Shift to run',hold:'Hold',toggle:'Toggle',joySize:'Joystick size',joySide:'Joystick',left:'Left',right:'Right',press:'Press a key…',
 up:'Up',down:'Down',lft:'Left',rgt:'Right',kRun:'Run',kUse:'Interact',arrows:'Arrow keys always work.',
 reset:'Reset progress',resetAsk:'Delete all items, decorations, cassettes and perks? This cannot be undone.',resetYes:'Yes, delete everything',cancel:'Cancel',
 saveErr:'Could not save progress in this browser',found:'Found',given:'Delivered',none:'Not found yet',inBag:'In bag',installed:'In lobby',
 unlocked:'All valves are open! The item capsule is unlocked.',gotItem:'Found: ',goBack:'Run to the elevator!',soda:'Lemonade: speed boost!',cookie:'Cookie: +1 heart',hidden:'You are hidden…',lost:'The distorted one lost you',
 intro:"Hi! I'm Caroline. New Year is coming and the lobby is completely bare. Ride the elevator, find materials and decorations, and bring them to me!",
 nothing:'Your bag is empty. The elevator is waiting!',allDone:'The lobby is shining! Thank you!',
 thanks:['Thank you! It feels cosier already.','Oh, how lovely! Right here.','You are wonderful! Just what we needed.','Great! The lobby is coming alive.','One more joy for the holiday!'],
 finalThanks:'You brought the holiday back to all of us. Thank you, dear friend!',final:'HAPPY NEW YEAR! YOU SAVED GARDENVIEW!',replay:'Replay finale',skip:'Tap to continue',taken:'The dark figure took you… but your finds and decorations remain.',
 tagline:'A New Year adventure: 75 floors, valves, and the ones in the dark.',howto:'WASD / arrows — move · Shift — run · E — interact · Esc — pause',howtoT:'Joystick to move · buttons on the right to run and interact'}};
GV.T=k=>(S[GV.settings.lang]||S.ru)[k]??k;
GV.STRINGS=S;
})();
