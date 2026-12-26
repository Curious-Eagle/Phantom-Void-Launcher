'use strict';
const device=window.Device||{};
const chrono=Object.assign({category:'General',breakMin:5,cycles:4,round:0,pom:false,rest:false,partial:0},JSON.parse(get('timer18')||'{}'));
const clockLabel=s=>[Math.floor(s/60),s%60].map(pad).join(':');
const runLength=()=>60*(chrono.rest?chrono.breakMin:focusMinutes);
const activeCountdown=()=>until?Math.max(0,Math.ceil((until-Date.now())/1000)):seconds;
const running=()=>until>Date.now()||(!until&&seconds<runLength());
const durationLabel=n=>Math.floor(n/60)+'m'+(n%60?' '+n%60+'s':'');
function totalFocus(day){
 return data.log.filter(x=>x.day===day).reduce((s,x)=>s+x.sec,0)
}
function rebuildFocus(){
 for(const r of Object.values(data.daily)){r.minutes=0;r.sessions=0;r.focusSec=0}
 for(const item of data.log){
  const r=daily(item.day);r.focusSec+=item.sec;r.sessions+=item.count??1;r.minutes=Math.floor(r.focusSec/60)
 }
}
if(!Array.isArray(data.log)){
 data.log=[];
 for(const [day,r] of Object.entries(data.daily))if(minutesOf(r))data.log.push({day,sec:minutesOf(r)*60,count:r.sessions||1,category:'Legacy total',kind:'Imported'});
 rebuildFocus();save('productivity',JSON.stringify(data))
}
function logFocus(sec,category,kind,day=dateKey()){
 if(sec<1)return;
 data.log.push({day,sec,category,kind});rebuildFocus();storeTrack()
}
function saveClock(){
 save('timer18',JSON.stringify(chrono));save('until',until);save('seconds',seconds)
}
function notifyClock(){
 const bell=get('bell');
 device.alarm?.(bell&&until>Date.now()?until:0,chrono.rest?'Break finished':'Focus session finished')
}
function runTimer(){
 trackTime(new Date());
 if(until>Date.now()){seconds=activeCountdown();until=0}
 else{if(until||!seconds)seconds=runLength();until=Date.now()+1000*seconds}
 saveClock();notifyClock();tick();petState()
}
function clearClock(){
 until=0;chrono.rest=false;seconds=runLength();saveClock();notifyClock();tick();petState()
}
function stopOr(next){
 trackTime(new Date());
 if(!running())return next();
 const elapsed=runLength()-activeCountdown(),rest=chrono.rest;
 if(until)runTimer();
 panel('stop','SESSION PAUSED');note(durationLabel(elapsed)+' elapsed');
 if(elapsed&&!rest)action('Save partial session',()=>{logFocus(elapsed,chrono.category,'Partial');clearClock();next()});
 action('Discard and continue',()=>{clearClock();next()});action('Keep paused',resetHome)
}
function configureTimer(n,category=chrono.category,start=false){
 const apply=()=>{focusMinutes=n;save('focusMinutes',n);chrono.category=category;chrono.round=0;clearClock();resetHome();if(start){runTimer();log('Focus · '+n+' min')}};
 if(!running())return apply();
 const spent=runLength()-activeCountdown();
 if(until)runTimer();
 panel('duration','RESET SESSION?');note('Unfinished session · '+durationLabel(spent));
 if(spent&&!chrono.rest)action('Log partial & change',()=>{logFocus(spent,chrono.category,'Partial');apply()});
 action('Reset to '+n+' min',apply);action('Keep session',resetHome)
}
function trackTime(d){
 const today=dateKey(d);
 if(until&&until<=+d&&data.lastFocus!==until){
  const end=until;data.lastFocus=end;
  device.finishAlarm?.();
  if(!chrono.rest){
   logFocus(focusMinutes*60,chrono.category,'Timer',dateKey(new Date(end)));
   chrono.round++;celebrate();
   if(chrono.pom&&chrono.round<chrono.cycles){chrono.rest=true;until=0;seconds=runLength()}
   else if(chrono.round>=chrono.cycles)chrono.round=0;
  }else{chrono.rest=false;until=0;seconds=runLength()}
  saveClock();storeTrack();petState();
  if(mode==='report')review();if(mode==='focusLog')focusLog()
 }
 if(lastDay!==today){
  lastDay=today;renderTrackers();
  if(mode==='tracker'&&$('title').textContent==='WATER')openTracker('water');
  if(mode==='tracker'&&$('title').textContent==='DAILY PRIORITY')openTracker('priority');
  if(mode==='report')review();if(mode==='focusLog')focusLog()
 }
}
function durationMenu(){
 panel('duration','FOCUS STUDIO');
 note(chrono.category+' · '+focusMinutes+' min · '+(chrono.pom?'Round '+(chrono.round+1)+'/'+chrono.cycles:'Single session'));
 choiceRow([5,15,25,45,60].map(n=>[n+'m',()=>configureTimer(n),focusMinutes===n]));
 action('Custom · 1–720 minutes',()=>numberInput('FOCUS MINUTES',1,720,n=>configureTimer(n),focusMinutes));
 choiceRow([[until>Date.now()?'Pause':chrono.rest?'Start break':'Start',()=>{runTimer();resetHome()}],['End session',()=>stopOr(()=>{clearClock();resetHome()})]]);
 action('Category · '+chrono.category,()=>ask('CATEGORY','E.g. Reading, Study, Coding',v=>{chrono.category=v;saveClock();durationMenu()},chrono.category));
 action('Focus log · add or edit time',focusLog);
 action('Pomodoro · '+(chrono.pom?'On':'Off'),()=>stopOr(()=>{chrono.pom=!chrono.pom;chrono.round=0;clearClock();durationMenu()}));
 if(chrono.pom){
  note('Start each break and next round when ready.');
  action('Work rounds · '+chrono.cycles,()=>numberInput('ROUNDS',1,24,n=>{chrono.cycles=n;chrono.round=0;saveClock();durationMenu()},chrono.cycles));
  action('Break · '+chrono.breakMin+' min',()=>stopOr(()=>numberInput('BREAK MINUTES',1,120,n=>{chrono.breakMin=n;clearClock();durationMenu()},chrono.breakMin)))
 }
 action('Completion alert · '+(get('bell')||'Off'),bellMenu);
 action('Focus mode',quietMode)
}
function bellMenu(){
 panel('bell','SESSION ALERTS');
 note('Optional Android notifications. Delivery may be delayed while idle. Your phone controls sound and vibration.');
 for(const v of ['','sound','vibrate','sound + vibrate','silent'])action(v||'Off',()=>{
 save('bell',v);if(v)device.notifications?.();notifyClock();durationMenu()
 })
}
function validDate(v){return /^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v}
function askDate(title,next,value=dateKey(),past=false){
 ask(title,'YYYY-MM-DD',v=>{if(!validDate(v)||past&&v>dateKey())return 'Enter a valid '+(past?'past or current ':'')+'date.';next(v)},value)
}
function editSession(item){
 const update=(key,value)=>{item[key]=value;rebuildFocus();commit(focusLog)};
 trackPanel('Edit focus');
 action('Duration · '+durationLabel(item.sec),()=>numberInput('MINUTES',1,1440,n=>update('sec',n*60),Math.ceil(item.sec/60)));
 action('Category · '+item.category,()=>ask('CATEGORY','Name this session.',v=>update('category',v),item.category));
 action('Date · '+item.day,()=>askDate('SESSION DATE',d=>update('day',d),item.day,true));
 action('Delete entry',()=>confirmRemove(item.day+' · '+item.category,()=>{data.log.splice(data.log.indexOf(item),1);rebuildFocus();commit(focusLog)},focusLog));
 action('‹ Log',focusLog)
}
function focusLog(){
 trackPanel('Focus log');mode='focusLog';
 note('Today · '+durationLabel(totalFocus(dateKey())));
 action('+ Manual entry',()=>numberInput('MINUTES',1,1440,n=>ask('CATEGORY','Name this session.',category=>askDate('SESSION DATE',d=>{logFocus(n*60,category,'Manual',d);focusLog()},dateKey(),true),chrono.category)));
 choiceRow([['Timer',durationMenu],['Reports',analytics],['Goal',focusGoal]]);
 for(const item of [...data.log].reverse().sort((a,b)=>b.day.localeCompare(a.day)))
 action(item.day.slice(5)+' · '+durationLabel(item.sec)+' · '+item.category+' / '+item.kind,()=>editSession(item))
}
function analytics(range=7){
 trackPanel('Analytics');
 choiceRow([['Today',()=>analytics(1),range===1],['7 days',()=>analytics(7),range===7],['Month',()=>analytics(0),!range],['30 days',()=>analytics(30),range===30]]);
 const keys=Array.from({length:range||new Date().getDate()},(_,i)=>dayKey(i)).reverse();
 const rows=keys.map(d=>data.daily[d]||{}),sum=k=>rows.reduce((n,r)=>n+(r[k]||0),0);
 const byCat=new Map();let sec=0;
 for(const x of data.log)if(keys.includes(x.day)){sec+=x.sec;byCat.set(x.category,(byCat.get(x.category)||0)+x.sec)}
 note(durationLabel(sec)+' focus · '+sum('pages')+' pages · '+sum('tasks')+' tasks');
 const bars=document.createElement('div');bars.className='plot';
 const values=rows.map(r=>r.focusSec||0);
 values.forEach((v,i)=>{const el=document.createElement('i');el.style.height=Math.max(2,100*v/Math.max(1,...values))+'%';el.title=keys[i]+' '+durationLabel(v);bars.appendChild(el)});
 $('items').appendChild(bars);
 note(keys[0]+' → '+dateKey()+' · '+sum('water')+' glasses · '+Math.round(sum('sleep')/6)/10+'h sleep');
 for(const [label,s] of byCat)note(label+'   '+durationLabel(s));
 for(const h of data.habits)note(h.name+' · '+keys.filter(d=>h.days[d]).length+'/'+keys.length+' days');
 action('Focus log',focusLog);action('Daily breakdown',review)
}
$('startFocus').onclick=runTimer;
$('resetFocus').onclick=()=>stopOr(()=>{clearClock();resetHome()});
$('remaining').onclick=durationMenu;
