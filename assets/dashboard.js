'use strict';
const names={world:'World clock',controlsTile:'Quick controls',statsPanel:'System monitor',calendar:'Calendar',weather:'Weather',focusTile:'Focus timer',dayTile:'Day progress',alarmTile:'Next alarm',alertTile:'Android notifications'};
let slots=[];
function tile(id,content){
 const el=document.createElement('section');el.id=id;el.innerHTML='<b>[ '+names[id].toUpperCase()+' ]</b>'+content;$('pool').appendChild(el);
}
tile('controlsTile','<div id="radios"></div>');
tile('focusTile','<div id="focusBox"><button id="remaining" aria-label="Change focus duration"></button><div><button id="startFocus">Start</button><button id="resetFocus">Reset</button></div></div>');
tile('dayTile','<div id="progress"><strong id="dayPct"></strong><div id="ticks"></div><small id="leftDay"></small></div>');
tile('alarmTile','<button id="alarm"></button>');
tile('alertTile','<button id="summary">Show status bar ↓</button>');
const defaults=[['IST','Asia/Kolkata'],['NYC','America/New_York'],['LON','Europe/London'],['TYO','Asia/Tokyo'],['DXB','Asia/Dubai']];
let chosen=JSON.parse(get('zones')||'null')||defaults,editingZone=0;
const zonesCache=new Map();
function renderClocks(d){
 $('clocks').textContent='';
 chosen.forEach(([name,zone])=>{
 if(!zonesCache.has(zone))zonesCache.set(zone,new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}));
 const z={};zonesCache.get(zone).formatToParts(d).forEach(x=>z[x.type]=x.value);
 const diff=Math.round((Date.UTC(+z.year,z.month-1,+z.day,z.hour%24,+z.minute)-Math.floor(+d/60000)*60000)/60000);
 const row=document.createElement('div');row.textContent=name;
 const b=document.createElement('b');b.textContent=pad(z.hour%24)+':'+z.minute;
 const span=document.createElement('span');span.textContent='UTC'+(diff<0?'-':'+')+pad(Math.floor(Math.abs(diff)/60))+':'+pad(Math.abs(diff)%60);
 row.append(b,span);$('clocks').appendChild(row);
 })
}
function cityMenu(){
 panel('cities','WORLD CLOCK');
 chosen.forEach(([name,zone],i)=>action((i+1)+'  '+zone.replace(/_/g,' '),()=>{editingZone=i;panel('zones','CHOOSE CITY','find >');fold(false);zoneResults()}));
 action('Reset cities',()=>{chosen=defaults.map(x=>x.slice());saveZones()})
}
function saveZones(){save('zones',JSON.stringify(chosen));renderClocks(new Date());cityMenu()}
const zoneList=[...new Set(['Asia/Kolkata',...defaults.map(x=>x[1]),...(Intl.supportedValuesOf?Intl.supportedValuesOf('timeZone'):['Asia/Singapore','Asia/Hong_Kong','Australia/Sydney','America/Los_Angeles','Europe/Paris','Europe/Berlin','Asia/Shanghai','Asia/Bangkok','Asia/Seoul','America/Chicago']),'UTC'])];
function zoneResults(){
 $('items').textContent='';
 const q=field.value.toLowerCase().replace(/ /g,'_');
 zoneList.filter(z=>z.toLowerCase().includes(q)).forEach(zone=>action(zone.replace(/_/g,' '),()=>{
 chosen[editingZone]=defaults.find(x=>x[1]===zone)||[zone.split('/').pop().replace(/_/g,' ').slice(0,6).toUpperCase(),zone];saveZones()
 }));
 if(!$('items').children.length)note('No match. Search by a time zone city, such as Kolkata.')
}
$('cities').onclick=$('clocks').onclick=cityMenu;
const sprites={
 'Summit':document.querySelector('pre').textContent,
 'Circuit cat':[' /|       |\\','/  \\_____/  \\','|  o     o  |','|     ^     |','=   \\___/   =','  \\_______/','  /|     |\\'],
 'Invader':['   #     #','    #   #','  #########',' ##  ###  ##','#############','# ######### #','   ##   ##'],
 'Relay':['      |','  ((  +  ))','      |','   .-----.','  | o   o |','  |  ===  |','   -------'],
 'Orbit':['     .---.','   /   .  \\',' .|  .     |--.','( |    .   |  )',' \\|_____.--|--','   \\  .   /','     `---´'],
 'Night city':['         +','   +  |','     [#]  _','  _  [#] [#]',' [_] [#] [#]',' [#] [#] [#]','============'],
"Phantom": ["   ######", "  ########", " ###  ##  #", " ###  ##  #", " ##########", " ##  ##  ##", "   >_"], "Rocket": ["      /\\", "     /  \\", "    | () |", "    |    |", "   /|____|\\", "   ^ /||\\ ^", "     /  \\"], "Saturn": ["    .---.", "  ./     \\.", " / | .   |--.", "(==|=====|===)", " \\ |   . |  /", "   \\_____/", " *         +"], "Lunar lander": ["      |", "    .---.", "   / [_] \\", "  |_______|", "  / /|||\\ \\", " /  ~~~  \\", "==       =="], "Comet": ["        ..:*", "      .:***", "    .:**..", "  .:***.", " /###.", "(###)   +", " \\__/"], "Starfield": [" +     .   *", "    |    .", "  --+--   |", "    |   --+--", " .     *  |", "   . +    .", " *       +"], "Black hole": ["   .----.", "  / .--. \\", " / /####\\ \\", "============", " \\ \\####/ /", "  \\ `--' /", "   `----'"], "Satellite": ["  [#]    +", "  [#] /", "    \\/", "  --(o)--", "    /\\", "   / [#]", " +   [#]"]
};
function setArt(name){
 document.querySelector('pre').textContent=Array.isArray(sprites[name])?sprites[name].join('\n'):sprites.Summit;
 save('sprite',name)
}
function artMenu(){
 panel('art','ASCII TEMPLATES');
 Object.keys(sprites).forEach(name=>{
 const b=action('',()=>{setArt(name);resetHome()});b.className='sample';
 const preview=document.createElement('pre');preview.textContent=Array.isArray(sprites[name])?sprites[name].join('\n'):sprites[name];
 b.append(preview,(get('sprite')===name?'✓ ':'')+name)
 })
}
$('artwork').onclick=artMenu;setArt(Object.hasOwnProperty.call(sprites,get('sprite'))?get('sprite'):'Phantom');
const shortcuts={
 internet:['Internet','M2 12h20M12 2a10 10 0 1 0 .01 0M12 2c-6 5-6 15 0 20 6-5 6-15 0-20'],
 wifi:['Wi-Fi','M2 8Q12 -1 22 8M5 12Q12 5 19 12M8 16Q12 12 16 16M12 19v1'],
 bluetooth:['Bluetooth','M5 6l13 11-6 5V2l6 5L5 18'],
 torch:['Torch','M5 2h14v5l-4 5v10H9V12L5 7zM5 6h14M12 14v2'],
 sound:['Volume','M2 9h5l5-5v16l-5-5H2zM16 8q4 4 0 8M19 4q7 8 0 16'],
 display:['Display','M12 7a5 5 0 1 0 .01 0M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2']
};
function trigger(id){Phone.control(id)}
function controls(){
 panel('controls','QUICK CONTROLS');
 const sliders=document.createElement('div');sliders.id='sliders';
 for(const [label,initial,min,set] of [['Media',Phone.volume(),0,v=>Phone.volumeTo(v)],['Home light',Phone.brightness(),5,v=>Phone.brightnessTo(v)]]){
 const row=document.createElement('label');row.textContent=label;
 const bar=document.createElement('input');bar.type='range';bar.min=min;bar.max=100;bar.value=initial;
 bar.oninput=()=>set(Number(bar.value));row.appendChild(bar);sliders.appendChild(row)
 }
 $('items').appendChild(sliders);
 button('sliders','Auto',()=>{Phone.brightnessTo(-1);setTimeout(()=>{if(mode==='controls')controls()},120)});
 const group=document.createElement('div');group.id='moreControls';$('items').appendChild(group);
 for(const [id,label] of Object.entries({internet:'Internet',wifi:'Wi-Fi',bluetooth:'Bluetooth',torch:'Torch',mobile:'Mobile network',sound:'Volume',display:'Display',airplane:'Airplane mode',location:'Location',battery:'Battery saver'})){
 const b=button('moreControls',label,()=>trigger(id));
 if(id==='torch')b.id='torchAction'
 }
 refreshTorch();action('Notifications',()=>notifications());

 action('App permissions  ↗',()=>trigger('camera'));
 note('Home light affects Phantom Void only. Auto follows system brightness. Torch uses Android camera permission. Phantom Void does not take photos.')
}
for(const [id,[label,path]] of Object.entries(shortcuts)){
 const b=button('radios','',()=>trigger(id));b.id='tile_'+id;
 b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>'+label
}
function refreshTorch(){
 const on=Phone.torch();$('tile_torch').classList.toggle('on',on);$('tile_torch').setAttribute('aria-pressed',on);
 if($('torchAction'))$('torchAction').textContent='Torch · '+(on?'On':'Off')
}
$('net').onclick=()=>trigger('internet');$('controls').onclick=controls;
$('alerts').onclick=$('summary').onclick=()=>notifications();
function notifications(){trigger('shade')}
let focusMinutes=Number(get('focusMinutes')||25),until=Number(get('until')),seconds=Number(get('seconds')||focusMinutes*60);
function timerState(){
 save('until',until);save('seconds',seconds);updateWidgets(new Date())
}
$('startFocus').onclick=()=>{
 trackTime(new Date());
 if(until>Date.now()){seconds=Math.ceil((until-Date.now())/1000);until=0}
 else{if(until||!seconds)seconds=focusMinutes*60;until=Date.now()+1000*seconds}
 timerState()
};
$('resetFocus').onclick=()=>{trackTime(new Date());until=0;seconds=focusMinutes*60;timerState()};
$('alarm').onclick=()=>Phone.launch('alarm');
function updateWidgets(d){
 trackTime(d);refreshWatch();
 if(slots.includes('focusTile')){
 const s=until?Math.max(0,Math.ceil((until-Date.now())/1000)):seconds;
 $('remaining').textContent=s?pad(Math.floor(s/60))+':'+pad(s%60):'Done';
 $('startFocus').textContent=!s?'Restart':until?'Pause':'Start';
 }
 if(slots.includes('dayTile')){
 const minutes=d.getHours()*60+d.getMinutes(),pct=minutes/14.4;
 $('dayPct').textContent=pct.toFixed(1)+'%';
 $('ticks').style.setProperty('--day',pct+'%');
 $('leftDay').textContent=Math.floor((1440-minutes)/60)+'h '+(1440-minutes)%60+'m until midnight'
 }
 if(slots.includes('alarmTile')&&(!$('alarm').textContent||d.getSeconds()===0))$('alarm').textContent=Phone.nextAlarm()+' ↗'
}

