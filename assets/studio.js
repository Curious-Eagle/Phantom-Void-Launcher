'use strict';
let lastStudioMinute='',quiet=false,previousFold=false;
let schedule=JSON.parse(get('schedule18')||'[]');
function scheduleMenu(){
 trackPanel('Dashboard routine');
 action('Focus mode',quietMode);
 note(schedule.length?'Local time · Home '+schedule[0]+':00 · Work '+schedule[1]+':00 · Life '+schedule[2]+':00':'Choose three local hours to change pages automatically. Enable all three pages in Edit first.');
 action('Set schedule',()=>numberInput('HOME HOUR',0,21,h=>numberInput('WORK HOUR',h+1,22,w=>numberInput('LIFE HOUR',w+1,23,l=>{
  schedule=[h,w,l];save('schedule18',JSON.stringify(schedule));lastStudioMinute='';resetHome();scheduledPage(new Date(),true)
 },Math.max(w+1,18)),Math.max(h+1,9)),6));
 if(schedule.length)action('Turn off schedule',()=>{schedule=[];save('schedule18','[]');scheduleMenu()})
}
let scheduledSlot='';
function scheduledPage(d,force=false){
 if(!schedule.length||draft||mode||quiet||layout.count!==3||field.value)return;
 const h=d.getHours(),i=h<schedule[0]?2:h<schedule[1]?0:h<schedule[2]?1:2;
 const key=dateKey(d)+'-'+i;
 if(!force&&scheduledSlot===key)return;
 scheduledSlot=key;
 if(i!==page)switchPage(i)
}
function quietMode(){
 if(draft)return;
 if(quiet){resetHome();return}resetHome();quiet=true;document.body.classList.toggle('quiet',quiet);
 previousFold=document.body.classList.contains('fold');document.body.classList.add('fold');Phone.showWidgets('[]')
 $('zen').hidden=!quiet;refreshQuiet()
}
function refreshQuiet(){
 if(!quiet)return;
 $('zenTime').textContent=clockLabel(activeCountdown());
 $('zenLabel').textContent=(chrono.rest?'Break':chrono.category)+' · '+(daily().priority||'Focus');
 $('zenStart').textContent=until>Date.now()?'Pause':until?'Restart':'Start';
 $('zenToday').textContent=durationLabel(totalFocus(dateKey()))+' today · '+data.tasks.filter(t=>!t.done).length+' open tasks'
}
$('zenStart').onclick=()=>{runTimer();refreshQuiet()};$('zenExit').onclick=quietMode;
let lastHour=-1;
function suiteTick(d){
 refreshQuiet();
 const minute=Math.floor(+d/60000);
 if(minute!==lastStudioMinute){
  lastStudioMinute=minute;
  if(lastHour!==d.getHours()){lastHour=d.getHours();petState()}
  setTimeout(()=>scheduledPage(d),0)
 }
 if(slots.some(k=>['networkTile','batteryTile','mediaTile'].includes(k))&&+d-statsTime>(get('mode')==='Low Power'?300000:30000))sampleStats();
 if(slots.includes('usageTile')&&+d-usageAsked>180000){usageAsked=+d;device.usage?.()}
}
const companion=JSON.parse(get('pet18')||'{"name":"Pip","kind":"Cat"}');
function petMenu(){
 panel('pet','COMPANION');
 const update=()=>{save('pet18',JSON.stringify(companion));look.pet=true;applyLook();petMenu()};
 action('Name · '+companion.name,()=>ask('NAME','Choose a name, up to 18 characters.',v=>{companion.name=v.slice(0,18);update()},companion.name));
 for(const kind of ['Cat','Ghost','Fox','Astronaut','Robot'])action((companion.kind===kind?'✓ ':'')+kind,()=>{companion.kind=kind;update()});
 action(look.pet?'Hide companion':'Show companion',()=>{look.pet=!look.pet;applyLook();petMenu()})
}
function celebrate(){
 if(!look.pet||get('mode')==='Low Power'||document.body.classList.contains('paused'))return;
 stopPet();cat('happy');petTimer=setTimeout(petState,1500)
}
function dressPet(box,pose,fg,bg){
 const k=companion.kind;
 if(k!=='Cat'){
  ctx.clearRect(-4,-3,30,25);
  const shift=pose==='walk'?petStep%2:0;
  if(k==='Ghost'){
   box(6,5,10,11);box(8,3,6,2);box(5,7,12,8);for(let i=0;i<3;i++)box(5+i*5,14,2,3)
  }else if(k==='Fox'){
   box(4,8,10,8);box(1,6,4,7);box(1,5,3,3,'#fff');box(8,5,11,8);box(8,2,3,4);box(16,2,3,4);
   box(10,10,7,3,'#fff');box(13,10,2,2,bg)
  }else{
   box(5,4,12,8);box(7,12,8,4);box(4,6,14,4);
   if(k==='Robot'){box(10,1,1,4);box(9,1,3,1)}else{box(7,2,8,3);box(4,11,2,4)}
   box(6,6,10,5,bg)
  }
  const ink=k==='Robot'||k==='Astronaut'?fg:bg;
  const x=k==='Fox'?11:8;
  for(const p of [x,x+5])box(p,8,2,pose==='blink'||pose==='sleep'?1:2,ink);
  if(k!=='Ghost'){box(7+shift,15,2,2);box(13-shift,15,2,2)}
 }
 if(pose==='happy')return;
 if(pose==='sleep'){box(1,3,3,1);box(2,4,1,1);box(1,5,3,1);return}
 const reading=mode==='tracker'&&$('title').textContent.includes('READING')||until>Date.now()&&/read/i.test(chrono.category);
 if(reading){
  box(7,12,14,5,'#fff');box(13,12,1,5,bg);box(8,14,4,1,fg);box(15,14,4,1,fg)
 }else if(until>Date.now()&&!chrono.rest){
  const x=k==='Cat'?8:4;
  box(x,3,13,2,'#ae8aff');box(x,4,2,7,'#ae8aff');box(x+11,4,2,7,'#ae8aff')
 }
}
