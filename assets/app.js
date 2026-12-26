'use strict';
const $=id=>document.getElementById(id), field=$('input'), get=k=>Phone.get(k), save=(k,v)=>Phone.set(k,String(v));
let apps=[],mode='',timer,offset=0,monthKey='',slot=-1,historyList=JSON.parse(get('history')||'[]'),pos=historyList.length,boot=true;
const lines=[],pad=n=>String(n).padStart(2,'0'),stamp=d=>[d.getHours(),d.getMinutes(),d.getSeconds()].map(pad).join(':');
function eraseTerminal(){
 lines.length=0;historyList=[];save('history','[]');$('logs').textContent='';resetHome();$('history').scrollTop=0
}
function log(msg){
 lines.push('['+stamp(new Date())+'] '+msg);
 if(lines.length>60)lines.shift();
 $('logs').textContent=lines.join('\n');
 $('history').scrollTop=$('history').scrollHeight;
}
function button(parent,text,fn){
 const b=document.createElement('button');b.textContent=text;b.onclick=fn;$(parent).appendChild(b);return b;
}
function action(t,f){return button('items',t,f)}
function note(t){const p=document.createElement('p');p.textContent=t;$('items').appendChild(p)}
function panel(name,title,prompt='phantom@void:~$'){
 $('google').hidden=!!name;field.placeholder='';
 field.value='';field.type='text';$('mic').hidden=false;field.maxLength=120;mode=name;$('overlay').hidden=!name;$('title').textContent=title||'';$('items').textContent='';
 $('prompt').textContent=prompt;field.value='';field.focus();pos=historyList.length;
}
function resetHome(){if(quiet){quiet=false;document.body.classList.remove('quiet');$('zen').hidden=true;fold(previousFold);syncWidgets()}if(draft)finishEdit(false);panel('');if(shift||ctrl||alt||fn){shift=ctrl=alt=fn=false;keys()}}
function settings(){
 panel('prefs','PHANTOM // SETTINGS');
 action(Phone.home()?'✓ Phantom Void is your Home app':'Set Phantom Void as Home  ↗',()=>Phone.launch('home'));
 action('Home app settings  ↗',()=>Phone.launch('defaults'));
 action('Google for unmatched text · '+(get('webFallback')?'On':'Off'),searchOptions);
 action('Productivity hub',hub);
 action('Backup, restore & CSV',backupMenu);
 action('Focus mode & page schedule',scheduleMenu);
 action('Appearance & pet',appearance);
 action('Edit dashboard widgets',layoutMenu);
 action('Keyboard image',imageMenu);
 action('Charging animation · '+(get('noCharge')?'Off':'On'),()=>{save('noCharge',get('noCharge')?'':'1');settings()});
 action('Focus studio',durationMenu);
 action('App launch logging · '+(get('silent')?'Off':'On'),()=>{save('silent',get('silent')?'':'1');settings()});
 action('World clock cities',cityMenu);
 action('ASCII art templates',artMenu);
 action('Mode  ›  '+(get('mode')||'Standard'),()=>{
 const modes=['Standard','Low Power','Performance'];save('mode',modes[(modes.indexOf(get('mode')||'Standard')+1)%3]);settings();tick();petState();});
 action('Edit favorites & quick commands',edit);
 action('Weather  ›  '+(get('city')||'Off'),weatherSetup);
 action('Calendar events  ›  '+(get('agenda')?'On':'Off'),calendarSetup);
 action('Android settings  ↗',()=>Phone.launch('settings'));
 action('Clear terminal & command history',eraseTerminal);
 action('Help & keyboard shortcuts',help);
}
function help(){
 panel('help','COMMAND GUIDE');
 note('Tap the magnifier or type g followed by your query to search Google. Type an app name or use open <name>.\nbook · tasks · widgets · art · clocks · controls · alerts · apps · time · clear · settings · home · monitor · weather · calendar · favorites · neofetch\n01–06 open favorites. 07–24 run extra shortcuts. Type focus, image or linux. Tap the terminal title for settings. Tap the landscape to fold the keyboard.\nTab completes a name. ↑ and ↓ recall commands. Fn selects symbols. Ctrl+A selects all, Ctrl+U clears, Ctrl+L clears logs and command history. Alt + 1–6 launches a favorite. Commands are saved on this phone.');
 action('Productivity commands',commandGuide);
 action('All apps',()=>search());
}
function fav(i){return apps.find(a=>a[0]===get('f'+i))}
function initialize(){
 const defaults=['chrome|browser|firefox','termux|terminal','files|file manager','music|spotify','settings','youtube'];
 defaults.forEach((s,i)=>{
 const a=apps.find(a=>new RegExp('^('+s+')','i').test(a[1]));
 if(a)save('f'+i,a[0]);
 });save('initialized',1)
}
function edit(){
 panel('edit','CHOOSE A SLOT');
 for(let i=0;i<24;i++)action(pad(i+1)+'  '+quickName(i),()=>i<6?search('',i):assignQuick(i));
}
function launchFailed(){log('Launch failed · check app availability')}
function launch(a){
 resetHome();
 try{Phone.launch(a[0]);if(!get('silent'))log('Launch request · '+a[1])}
 catch(e){launchFailed()}
}
function shortcut(i){if(i>=6&&quickAction(i))return;const a=fav(i);if(a)launch(a);else search('',i)}
function dock(){
 $('dock').textContent=$('actions').textContent='';
 for(let i=0;i<6;i++){
 const a=fav(i),name=a?a[1]:'Add',go=()=>shortcut(i);
 const b=button('dock',name,go),icon=document.createElement('strong');
 const symbols=[[/chrome|browser|firefox/i,'◉'],[/termux|terminal/i,'>_'],[/files/i,'▰'],[/music|spotify/i,'♫'],[/settings/i,'⚙'],[/youtube/i,'▷']];
 icon.textContent=a?(symbols.find(x=>x[0].test(name))?.[1]||name[0].toUpperCase()):'+';
 b.prepend(icon);b.setAttribute('aria-label',name);if(a)appHold(b,a,i);
 }
 renderQuick();
}
function search(q='',i=-1){
 slot=i;panel('apps',i<0?'ALL APPS':'ASSIGN SLOT '+pad(i+1),'find >');field.value=q;results();
}
function matches(q){
 q=q.toLowerCase().trim();
 const score=a=>{const label=a[1].toLowerCase().trim();return label===q?-2:label.indexOf(q)};
 return apps.filter(a=>score(a)!==-1).sort((a,b)=>score(a)-score(b));
}
function choose(a){
 if(slot<0)return launch(a);
 save('f'+slot,a?a[0]:'');dock();edit()
}
function results(){
 $('items').textContent='';
 const found=matches(field.value);
 if(!found.length)note('No matching apps');
 found.forEach(a=>{const b=action(a[1],()=>choose(a));if(slot<0)appHold(b,a)});
 if(slot>=0)action('− Clear slot',()=>choose(null));
}
field.oninput=()=>{if(mode==='apps')results();if(mode==='zones')zoneResults()};
function searchOptions(){
 panel('webOptions','GOOGLE SEARCH');
 note('The magnifier and g followed by a query always search Google from the main prompt. With automatic search on, pressing Enter also sends unmatched text to Google. Commands, app searches, and tracker entries stay local.');
 action(get('webFallback')?'Turn automatic search off':'Turn automatic search on',()=>{save('webFallback',get('webFallback')?'':'1');settings()})
}
function googleSearch(q){
 const query=q.trim();
 if(!query)return;
 Phone.googleSearch(query);
 resetHome()
}
$('google').onclick=()=>{
 if(draft||mode&&mode!=='google')return;
 if(field.value.trim())return googleSearch(field.value);
 if(mode==='google')return resetHome();
 mode='google';$('prompt').textContent='Google >';field.placeholder='Search Google';fold(false);field.focus()
};
function submit(){
 let v=field.value.trim(),cmd=v.toLowerCase();
 if(draft||quiet)return;
 if(mode==='google')return v?googleSearch(v):resetHome();
 if(mode==='entry'||mode==='secret')return submitEntry(v);
 if(mode==='apps'){const a=matches(v)[0];if(a)choose(a);return}
 if(mode==='zones'){const first=$('items').querySelector('button');if(first)first.click();return}
 if(mode==='city'){if(v.length>=2){save('city',v);save('forecast','');resetHome();weather(true)}return}
 if(!v)return resetHome();
 if(!mode){
  const explicit=/^(?:g|google)\s+(.+)$/i.exec(v);
  if(explicit)return googleSearch(explicit[1]);
 }
 if(suiteCommand(v))return;
 const commands={
  help,settings,theme:appearance,apps:()=>search(),time:()=>log(new Date().toLocaleString()),
  book:library,tasks:()=>checkList('tasks'),widgets:layoutMenu,art:artMenu,clocks:cityMenu,
  controls,alerts:notifications,home:()=>Phone.launch('home'),calendar:calendarSetup,
  weather:weatherSetup,favorites:edit,monitor:()=>info(true),
  neofetch:()=>{info();$('history').scrollTop=0},clear:eraseTerminal,linux,image:imageMenu,focus:durationMenu
 };
 let run=Object.prototype.hasOwnProperty.call(commands,cmd)?commands[cmd]:null;
 if(/^(0?[1-9]|1[0-9]|2[0-4])$/.test(cmd))run=()=>shortcut(+cmd-1);
 if(!run){
  const q=v.replace(/^open +/i,''),found=matches(q);
  if(!mode&&!found.length&&!/^open(?:\s|$)/i.test(v)&&get('webFallback'))return googleSearch(v);
  run=found.length===1||found[0]?.[1].toLowerCase()===q.toLowerCase()?()=>launch(found[0]):()=>search(q)
 }
 historyList=[...historyList,v].slice(-40);save('history',JSON.stringify(historyList));resetHome();
 return run()
}
$('command').onsubmit=e=>{e.preventDefault();submit()};
$('prefs').onclick=settings;$('close').onclick=resetHome;$('drawer').onclick=()=>search();
$('monitor').onclick=()=>info(true);
function power(){
 charging(Phone.battery());
 $('bat').textContent='▣ '+Phone.battery().replace(' AC',' ⚡');meter('BAT',Phone.percent());
}
function meter(name,value){
 const b=$(name);if(!b)return;
 b.querySelector('u').style.width=Math.max(0,value)+'%';b.querySelector('span').textContent=value<0?'—':value+'%';
}
for(const name of ['RAM','DISK','BAT'])$('meters').insertAdjacentHTML('beforeend','<div class="meter" id="'+name+'">'+name.padEnd(4,' ')+'<i><u></u></i><span></span></div>');
function info(report=false){
 const [os,device,kernel,min,net,ram,disk]=JSON.parse(Phone.info());
 $('identity').textContent=['OS: Android '+os,'Device: '+device,'Kernel: '+kernel.split('-')[0],'Uptime: '+Math.floor(min/60)+'h '+min%60+'m','Shell: Launcher only','Mode: '+(get('mode')||'Standard')].join('\n');
 $('net').textContent=net;meter('RAM',ram);meter('DISK',disk);power();
 if(report)log(net+' · RAM '+ram+'% · Disk '+disk+'% · '+Phone.battery())
}
let lastMinute='',lastCheck=0;
function tick(){
 clearTimeout(timer);
 const d=new Date(),low=get('mode')==='Low Power',step=low&&until<=Date.now()&&!data.watchAt?60000:1000;
 $('now').textContent=d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'})+'  '+stamp(d).slice(0,low?5:8);
 if(lastMinute!==stamp(d).slice(0,5)){
 lastMinute=stamp(d).slice(0,5);
 renderClocks(d);
 calendar();weather();
 }
 if(Date.now()-lastCheck>(low?900000:get('mode')==='Performance'?15000:120000)){info();lastCheck=Date.now()}
 updateWidgets(d);
 timer=setTimeout(tick,step-Date.now()%step+5)
}
function calendar(){
 const today=new Date(),first=new Date(today.getFullYear(),today.getMonth()+offset,1);
 $('month').textContent=first.toLocaleDateString('en',{month:'long',year:'numeric'});
 let s='Su Mo Tu We Th Fr Sa'.split(' ').map(t=>'<span>'+t+'</span>').join('')+'<span></span>'.repeat(first.getDay());
 for(let i=1;i<=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();i++){
 const tag=!offset&&i===today.getDate()?'mark':'span';s+='<'+tag+'>'+i+'</'+tag+'>';
 }
 $('days').innerHTML=s;
}
$('prev').onclick=()=>{offset--;calendar()};$('next').onclick=()=>{offset++;calendar()};$('month').onclick=()=>{offset=0;calendar()};
function agenda(){
 const a=get('agenda')?Phone.event():'';
 $('events').textContent=a?'NEXT ↗':'AGENDA';if(mode==='agenda')calendarSetup(a)
}
function calendarSetup(a){
 panel('agenda','CALENDAR');
 if(get('agenda')){
 note(a||Phone.event()||'Access unavailable');
 action('Disable event summary',()=>{save('agenda','');agenda()});
 }else{
 note('Allow read access to show the next event in the next 24 hours here. Events stay on this phone.');
 action('Enable event summary',()=>Phone.calendar());
 }
 action('Open calendar app',()=>Phone.launch('calendar'));
}
$('events').onclick=()=>calendarSetup();
let tried=0,weatherFailed=!!get('weatherError');
function weatherSetup(){
 panel('city','WEATHER','city >');
 note('Enter a city below and press Enter. Open-Meteo receives your city and its coordinates for the forecast. No GPS access. Low Power uses cached results.');
 action('Use Puducherry',()=>{field.value='Puducherry';submit()});
 if(get('city')){
 action('Refresh '+get('city'),()=>{resetHome();weather(true)});
 action('Disable & erase forecast',()=>{save('city','');save('forecast','');resetHome();forecast()});
 }
}
$('sky').onclick=weatherSetup;
function weather(force=false){
 const data=JSON.parse(get('forecast')||'{}');
 if(get('city')&&(force||(get('mode')!=='Low Power'&&Date.now()-Math.max(tried,data.stamp||0)>3600000))){
 weatherFailed=false;save('weatherError','');tried=Date.now();Phone.weather(get('city'))
 }
 forecast();
}
function forecast(failed){
 if(failed!==undefined)weatherFailed=failed;
 const sky=$('sky'),w=JSON.parse(get('forecast')||'{}');
 if(!get('city')){sky.textContent='☼  + Set weather city\nOpen-Meteo · optional';return}
 if(!w.current||w.city!==get('city')){sky.textContent=weatherFailed?'Unavailable · tap to retry':'Waiting for weather…';return}
 const c=w.current,d=w.daily,n=c.weather_code,r=Math.round;
 const desc=n===0?'Clear':n<3?'Partly cloudy':n===3?'Cloudy':n<50?'Fog':n<60?'Drizzle':n<70?'Rain':n<80?'Snow':n<85?'Showers':n<90?'Snow':'Thunderstorm';
 sky.innerHTML='<strong>☼ '+r(c.temperature_2m)+'°C</strong>  '+desc+'\nH '+r(d.temperature_2m_max[0])+'°  L '+r(d.temperature_2m_min[0])+'°  RH '+c.relative_humidity_2m+'%  '+r(c.wind_speed_10m)+' km/h';
 const small=document.createElement('small');small.textContent=(weatherFailed?'Offline · ':'')+w.place+' · '+Math.floor((Date.now()-w.stamp)/60000)+'m ago';sky.appendChild(small);
}
let lastIndex=null,afterResume,networkTimer;
function refreshIndex(){
 const raw=Phone.list();if(raw===lastIndex)return;
 lastIndex=raw;apps=JSON.parse(raw).sort((a,b)=>a[1].localeCompare(b[1]));
 if(!get('initialized')&&apps.length)initialize();
 dock();if(mode==='apps')results();renderTrackers()
}
function scheduleInfo(){
 clearTimeout(networkTimer);
 networkTimer=setTimeout(()=>{info();lastCheck=Date.now()},250)
}
function resumeHome(){
 document.body.classList.remove('paused');petState();statsTime=0;lastStudioMinute='';if(mode==='usage')device.usage?.();
 if(boot){
  boot=false;refreshIndex();loadScene();tick();
  log('Network: '+$('net').textContent);log('Ready · hub / today / help');field.focus()
 }else tick();
 clearTimeout(afterResume);
 afterResume=setTimeout(()=>{
  agenda();refreshTorch();forecast(!!get('weatherError'));
  if(mode==='prefs')settings();if(mode==='controls')controls();
  if(slots.includes('alarmTile'))$('alarm').textContent=Phone.nextAlarm()+' ↗'
 },160)
}
function pauseHome(){if(mode==='secret')resetHome();
 clearTimeout(timer);clearTimeout(afterResume);clearTimeout(networkTimer);
 document.body.classList.add('paused');stopPet()
}
let caps=false,shift=false,fn=false,ctrl=false,alt=false;
const normal=['Esc 1 2 3 4 5','Tab q w e r t','Caps a s d f g','Shift z x c v b','Ctrl Fn Alt Space ↑','6 7 8 9 0 - ⌫','y u i o p [ ]','h j k l ; Enter','n m , . / Shift','↓ ← Space → Alt Ctrl'];
const sym=['Esc ! @ # $ %','Tab ~ ` | { }','Caps < > : " +','Shift ^ & * ( )','Ctrl Fn Alt Space ↑','^ & * ( ) _ ⌫','\\ = + { } [ ]','? : " \' ; Enter','~ | < > ? Shift','↓ ← Space → Alt Ctrl'];
function keys(){
 $('left').textContent=$('right').textContent='';
 (fn?sym:normal).forEach((row,i)=>{
 const div=document.createElement('div');div.className='keys';div.id='r'+i;$(i<5?'left':'right').appendChild(div);
 row.split(' ').forEach(k=>{
 if(shift&&!fn&&/^[0-9]$/.test(k))k=')!@#$%^&*('[+k];
 if((caps!==shift)&&/^[a-z]$/.test(k))k=k.toUpperCase();
 const b=button(div.id,k,()=>press(k));
 if(k==='Space')b.style.flex=4;else if(k.length>1)b.style.flex=1.65;
 if(({Caps:caps,Shift:shift,Ctrl:ctrl,Alt:alt,Fn:fn})[k])b.className='on'
 })
 })
}
function press(k){
 if(draft||mode==='secret'&&['Tab','↑','↓'].includes(k))return;
 field.focus();
 let a=field.selectionStart,b=field.selectionEnd,v=field.value;
 const replace=t=>{if(v.length-b+a+t.length<=field.maxLength)field.setRangeText(t,a,b,'end')};
 switch(k){
 case 'Esc':return resetHome();
 case 'Caps':caps=!caps;return keys();
 case 'Shift':shift=!shift;return keys();
 case 'Ctrl':ctrl=!ctrl;return keys();
 case 'Alt':alt=!alt;return keys();
 case 'Fn':fn=!fn;return keys();
 case 'Enter':return submit();
 case 'Tab':field.value=matches(v)[0]?.[1]||v;break;
 case '←':case '→':a=Math.max(0,a+(k==='←'?-1:1));field.setSelectionRange(a,a);break;
 case '↑':case '↓':pos=Math.max(0,Math.min(historyList.length,pos+(k==='↑'?-1:1)));field.value=historyList[pos]||'';break;
 case '⌫':if(a===b&&a)a--;replace('');break;
 default:
 if(ctrl){
 if(k.toLowerCase()==='a')field.setSelectionRange(0,v.length);
 if(k.toLowerCase()==='u')field.value='';
 if(k.toLowerCase()==='l')return eraseTerminal();
 }else if(alt&&/^[1-6]$/.test(k))return shortcut(+k-1);
 else replace(k==='Space'?' ':k);
 }
 if(shift||ctrl||alt){shift=alt=ctrl=false;keys()}
 field.oninput();
}
field.onkeydown=e=>{const k=({Tab:'Tab',Escape:'Esc',ArrowUp:'↑',ArrowDown:'↓'})[e.key];if(k){e.preventDefault();press(k)}};
function fold(value){
 document.body.classList.toggle('fold',value);$('toggle').textContent=value?'⌨ ▴':'⌨ ▾';save('fold',value?'1':'')
}
$('toggle').onclick=$('scene').onclick=()=>fold(!document.body.classList.contains('fold'));
field.onclick=()=>fold(false);
fold(!!get('fold'));keys();
function art(){
 const c=document.querySelector('#scene canvas'),g=c.getContext('2d');c.width=480;c.height=300;
 let seed=192,r=()=>((seed=seed*16807%2147483647)/2147483647);
 const sky=g.createLinearGradient(0,0,0,250);
 sky.addColorStop(0,'#010503');sky.addColorStop(.73,'#095631');sky.addColorStop(1,'#001307');g.fillStyle=sky;g.fillRect(0,0,480,300);
 for(let i=0;i<200;i++){g.fillStyle='rgba(132,255,178,'+r()*.6+')';g.fillRect(r()*480,r()*160,1.5,1.5)}
 g.save();g.beginPath();g.arc(363,95,58,0,Math.PI*2);g.clip();
 const moon=g.createRadialGradient(389,117,26,389,117,92);
 moon.addColorStop(0,'#011508');moon.addColorStop(.8,'#087139');moon.addColorStop(1,'#67ff9c');g.fillStyle=moon;g.fillRect(300,30,130,130);
 for(let i=0;i<900;i++){g.fillStyle='rgba(0,0,0,.15)';g.fillRect(300+r()*130,30+r()*130,r()*10,r()*6)}
 g.restore();
 for(let j=0;j<5;j++){
 let last=0;
 for(let x=0;x<480;x++){
 last=last*.94+(r()-.5)*6;
 let y=180+j*21-Math.abs(x-253)*.23+Math.sin(x/26+j)*16+Math.cos(x/9+j)*5+last;
 g.fillStyle='#020905';g.fillRect(x,y,1,300-y);
 g.fillStyle=['#12653d','#169657','#43d780','#158650','#064d2b'][j];g.fillRect(x,y,1,1+r()*2);
 for(let i=0;i<6;i++){g.fillStyle='rgba(60,244,136,.18)';g.fillRect(x,y+r()*17,1,1)}
 }}
 g.fillStyle='rgba(0,0,0,.37)';for(let i=0;i<300;i+=4)g.fillRect(0,i,480,2)
}
art();


