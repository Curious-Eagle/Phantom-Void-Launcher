'use strict';
const quickTools={
 'Tasks':()=>checkList('tasks'),'Books':library,'Notes':notesList,'Quick controls':controls,'Focus duration':durationMenu,'Linux':linux,
 'Habits':habits,'Journal':journal,'Stopwatch':watchMenu,'Study cards':cardMenu,'Weekly review':review,'Calendar':calendarSetup,
 'Keyboard image':imageMenu,'Weather':weatherSetup,'All apps':()=>search(),'Clock cities':cityMenu,'Widgets':()=>layoutMenu(),'Settings':settings,'Hub':()=>hub(),'Today':()=>todayPanel(),'Analytics':()=>analytics(),'Focus mode':()=>quietMode(),'Backup':()=>backupMenu(),'Projects':()=>planMenu('projects'),'Expense':()=>expensesMenu()
};
if(!get('quick14')){
 Object.keys(quickTools).forEach((label,i)=>{if(!get('f'+(i+6)))save('f'+(i+6),'@'+label)});
 save('quick14',1)
}
let bank=Number(get('bank')||0);
function quickName(i){
 const k=get('f'+i);
 return k.startsWith('@')?k.slice(1):fav(i)?.[1]||(i<6?'Add favorite':'Add shortcut')
}
function quickAction(i){
 const key=get('f'+i);
 if(!key){assignQuick(i);return true}
 if(!key.startsWith('@'))return false;
 const fn=quickTools[key.slice(1)];if(fn)fn();else assignQuick(i);return true
}
function assignQuick(i){
 panel('assign','SHORTCUT '+pad(i+1));
 const set=k=>{save('f'+i,k);bank=Math.floor(i/6);save('bank',bank);dock();resetHome()};
 action('Choose installed app',()=>search('',i));
 action('Clear shortcut',()=>set(''));
 for(const label of Object.keys(quickTools))action(label,()=>set('@'+label))
}
function renderQuick(){
 $('bank').textContent=(bank+1)+'/4';$('actions').textContent='';
 for(let i=bank*6;i<bank*6+6;i++){
  const b=button('actions','['+pad(i+1)+'] '+quickName(i),()=>shortcut(i));
  if(fav(i))appHold(b,fav(i),i);else b.oncontextmenu=e=>{e.preventDefault();if(i<6)search('',i);else assignQuick(i)}
 }
}
function rotateQuick(n){bank=(bank+4+n)%4;save('bank',bank);renderQuick()}
$('quickNext').onclick=()=>rotateQuick(1);$('quickPrev').onclick=()=>rotateQuick(-1);$('quickEdit').onclick=edit;
function imageMenu(){
 panel('image','KEYBOARD IMAGE');
 note('Choose a photo. Phantom Void crops it to the center and keeps a green copy on this phone. Your original stays unchanged.');
 action('Choose image…',()=>{fold(false);resetHome();Phone.photo(false)});
 action('Restore mountain scene',()=>{fold(false);resetHome();Phone.photo(true)})
}
$('scene').oncontextmenu=e=>{e.preventDefault();imageMenu()};
let lastScene='';
function loadScene(){
 const raw=get('scenePhoto');
 if(raw===lastScene)return;
 lastScene=raw;
 if(!raw){art();return}
 const img=new Image();
 img.onload=()=>{
  if(lastScene!==raw)return;
  const c=document.querySelector('#scene canvas');c.width=640;c.height=400;c.getContext('2d').drawImage(img,0,0,640,400)
 };
 img.onerror=()=>{if(raw===lastScene)art()};
 img.src='data:image/jpeg;base64,'+raw
}
const termuxApp=()=>apps.find(a=>a[0].split('/')[0]==='com.termux')||apps.find(a=>a[1]==='Termux');
function linux(){
 const a=termuxApp();if(a)return launch(a);
 panel('linux','LINUX TERMINAL');
 note('Install Termux separately from F-Droid. Then tap this widget or type linux to open it. Phantom Void does not start any background Linux services.');
 action('Find terminal apps',()=>search('term'))
}
function elapsed(){
 return (data.watchMs||0)+(data.watchAt?Math.max(0,Date.now()-data.watchAt):0)
}
function refreshWatch(){
 const s=Math.floor(elapsed()/1000),time=[Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(pad).join(':');
 if(slots.includes('stopwatch')){
  const el=$('stopwatch').querySelector('strong');if(el)el.textContent=time
 }
 if($('watchTime'))$('watchTime').textContent=time;
 return time
}
function watchMenu(){
 trackPanel('Stopwatch');
 const t=document.createElement('strong');t.id='watchTime';$('items').appendChild(t);refreshWatch();
 action(data.watchAt?'Pause':'Start',()=>{
  data.watchMs=elapsed();data.watchAt=data.watchAt?0:Date.now();commit(watchMenu);tick()
 });
 action('Save lap',()=>{if(elapsed()>0){(data.laps??=[]).push(Math.floor(elapsed()/1000));commit(watchMenu)}});
 action('Log elapsed as focus',()=>{
  if(elapsed()<1000){note('Start the stopwatch first.');return}
  data.watchMs=elapsed();data.watchAt=0;storeTrack();
  ask('LOG STOPWATCH','This resets the stopwatch after logging.',v=>{logFocus(Math.floor(data.watchMs/1000),v,'Stopwatch');data.watchMs=0;commit(focusLog)},chrono.category)
 });
 (data.laps||[]).forEach((s,i)=>note('Lap '+(i+1)+' · '+durationLabel(s)));
 if(data.laps?.length)action('Clear laps',()=>{data.laps=[];commit(watchMenu)});
 action('Reset',()=>{data.watchMs=data.watchAt=0;commit(watchMenu)})
}
function focusGoal(){
 trackPanel('Weekly focus goal');
 note('Last seven days · '+week().reduce((n,r)=>n+minutesOf(r),0)+' / '+(data.focusTarget||150)+' minutes');
 action('Set target in minutes',()=>numberInput('FOCUS TARGET',1,10080,v=>{data.focusTarget=v;commit(focusGoal)},data.focusTarget||150));
 action('Review sessions',focusLog)
}
const extraMenus={journal,stopwatch:watchMenu,cards:cardMenu,targetTime:focusGoal,linuxTile:terminalWorkspace};
function renderExtras(){
 const n=week().reduce((v,r)=>v+minutesOf(r),0),goal=data.focusTarget||150;
 tracker('targetTime',n+' / '+goal+' min','Last seven days',fraction(n,goal));
 tracker('journal',daily().journal||'+ Write entry','Today');
 tracker('stopwatch',refreshWatch(),data.watchAt?'Running':'Tap for controls');
 tracker('cards',data.cards?.[0]?.q||'+ New card',(data.cards||[]).filter(c=>!c.due||c.due<=dateKey()).length+' due');
 tracker('linuxTile','>_ Termux',termuxApp()?'Launch terminal':'Setup guide')
}

