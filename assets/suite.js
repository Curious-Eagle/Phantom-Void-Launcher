'use strict';
for(const k of ['expenses','subs','projects','courses','goals','events','clips','cards','samples','diary'])data[k]??=[];
if(data.goal&&!data.goals.length)data.goals.push(data.goal);
if(data.event&&!data.events.length)data.events.push(data.event);
data.goal=data.goals[0];data.event=data.events[0];data.count=Math.max(0,data.count);
const suiteMenus={expenses:expensesMenu,subs:subscriptions,usageTile:usageMenu,mediaTile:music,batteryTile:batteryPanel,sleepTile:sleepPanel,projects:()=>planMenu('projects'),courses:()=>planMenu('courses'),eventsTile:eventsMenu,networkTile:networkPanel,clips:clipMenu,calcTile:calculator,goal:goalsMenu,countdown:eventsMenu};
function removeItem(list,item,back,label='this entry'){
 action('Remove',()=>confirmRemove(label,()=>{list.splice(list.indexOf(item),1);commit(back)},back))
}
function manageList(id){
 trackPanel('Manage list');const back=()=>checkList(id);
 for(const t of data[id])action(t.text,()=>{
  trackPanel('Item');note(t.text);action('Edit',()=>ask('ITEM','New text',v=>{t.text=v;commit(back)},t.text));
  action('Due date',()=>askDate('DUE DATE',d=>{t.due=d;commit(back)},t.due));
  if(t.due)action('Remove deadline',()=>{delete t.due;commit(back)});
  removeItem(data[id],t,back,t.text)
 })
}
function editBook(b){
 ask('BOOK TITLE','Edit title.',v=>numberInput('TOTAL PAGES',Math.max(1,b.page),999999,total=>{b.title=v;b.total=total;commit(library)},b.total),b.title)
}
function habitHistory(){
 trackPanel('Habit calendar');
 for(const h of data.habits)action(h.name,()=>monthView(h,0))
}
function monthView(h,shift){
 trackPanel('History');const d=new Date(),first=new Date(d.getFullYear(),d.getMonth()+shift,1);
 choiceRow([['‹',()=>monthView(h,shift-1)],[first.toLocaleDateString('en',{month:'short',year:'numeric'}),()=>monthView(h,0)],['›',()=>monthView(h,Math.min(0,shift+1))]]);
 note(h.name+' · tap a date to correct it');
 const grid=document.createElement('div');grid.className='habitGrid';
 for(const s of 'SMTWTFS'){const b=document.createElement('b');b.textContent=s;grid.appendChild(b)}
 for(let i=0;i<first.getDay();i++)grid.appendChild(document.createElement('span'));
 for(let i=1;i<=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();i++){
  const k=dateKey(new Date(first.getFullYear(),first.getMonth(),i));
  const b=document.createElement('button');b.textContent=i;b.disabled=k>dateKey();b.classList.toggle('on',!!h.days[k]);
  b.onclick=()=>{h.days[k]=!h.days[k];storeTrack();monthView(h,shift)};grid.appendChild(b)
 }
 $('items').appendChild(grid);action('‹ All habits',habitHistory)
}
function journal(){
 trackPanel('Journal');
 const write=(v,cb)=>{ask('JOURNAL','Up to 2,000 characters. Entries stay on this device.',s=>{cb(s);commit(journal)},v);field.maxLength=2000};
 action('+ Today’s entry',()=>write('',v=>{const d=daily();if(d.journal)data.diary.unshift({day:dateKey(),text:d.journal});d.journal=v}));
 const rows=Object.entries(data.daily).filter(([,r])=>r.journal).map(([day,r])=>({day,text:r.journal,r})).concat(data.diary).sort((a,b)=>b.day.localeCompare(a.day));
 for(const row of rows){
  note(row.day+'\n'+row.text);
  choiceRow([['Edit',()=>write(row.text,v=>{if(row.r)row.r.journal=v;else row.text=v})],['Delete',()=>confirmRemove(row.day,()=>{if(row.r)delete row.r.journal;else data.diary.splice(data.diary.indexOf(row),1);commit(journal)},journal)]])
 }
}
function cardMenu(keepOrder=false){
 trackPanel('Study cards');
 const cards=data.cards;if(!keepOrder)cards.sort((a,b)=>(a.due||'').localeCompare(b.due||''));
 if(cards.length){
  const c=cards[0];note(c.q+'\nDue '+(c.due||'today')+' · '+(c.reps||0)+' reviews');
  const rate=n=>{c.reps=(c.reps||0)+1;c.interval=n;c.due=dayKey(n);cards.push(cards.shift());commit(cardMenu)};
  const show=action('Reveal answer',()=>{show.textContent=c.a;show.className='answer';show.disabled=true;
   choiceRow([['Again',()=>rate(0)],['Good',()=>rate(Math.min(365,(c.interval||.5)*2))],['Easy',()=>rate(Math.min(365,(c.interval||1)*4))]])});
  action('Next card',()=>{cards.push(cards.shift());storeTrack();cardMenu(true)})
 }
 action('+ New card',()=>ask('QUESTION','Enter the front of the card.',q=>ask('ANSWER','Enter the answer.',a=>{cards.unshift({q,a});commit(cardMenu)})));
 if(cards.length){action('Browse cards',showCardList);removeItem(cards,cards[0],cardMenu,cards[0].q)}
}
function showCardList(){
 trackPanel('Cards');
 for(const c of data.cards)action(c.q+' · '+(c.due||'Today'),()=>{trackPanel('Card');note(c.q+'\n'+c.a);action('Review now',()=>{c.due='';data.cards.splice(data.cards.indexOf(c),1);data.cards.unshift(c);commit(cardMenu)});removeItem(data.cards,c,cardMenu,c.q)})
}
function goalsMenu(){
 trackPanel('Goals');
 const back=()=>{data.goal=data.goals[0];commit(goalsMenu)},g=data.goals[0];
 if(g){
  note(g.name+' · '+g.value+' / '+g.target);
  choiceRow([['− 1',()=>{g.value=Math.max(0,g.value-1);back()}],['+ 1',()=>{g.value=Math.min(g.target,g.value+1);if(g.value===g.target)celebrate();back()}],['Set value',()=>numberInput('PROGRESS',0,g.target,v=>{g.value=v;if(v===g.target)celebrate();back()},g.value)]])
 }
 action('+ New goal',()=>ask('GOAL','Name a measurable goal.',name=>numberInput('TARGET',1,999999,target=>{data.goals.unshift({name,target,value:0});back()})));
 data.goals.slice(1).forEach((x,i)=>action(x.name+' '+x.value+'/'+x.target,()=>{data.goals.splice(i+1,1);data.goals.unshift(x);back()}));
 if(g)removeItem(data.goals,g,back,g.name)
}
function eventsMenu(){
 trackPanel('Countdowns');
 const back=()=>{data.event=data.events[0];commit(eventsMenu)};
 const edit=x=>ask('EVENT','Event name.',name=>askDate('EVENT DATE',date=>{if(x)Object.assign(x,{name,date});else data.events.unshift({name,date});back()},x?.date),x?.name||'');
 action('+ New event',()=>edit());
 for(const x of data.events)action(x.name+' · '+x.date+' · '+daysUntil(x.date),()=>{
  trackPanel('Event');note(x.name);action('Pin to countdown',()=>{data.events.splice(data.events.indexOf(x),1);data.events.unshift(x);back()});action('Edit',()=>edit(x));removeItem(data.events,x,back,x.name)
 })
}
function daysUntil(s){const n=(Date.parse(s)-Date.parse(dateKey()))/86400000;return n===0?'Today':n<0?-n+'d ago':n+'d left'}
function planMenu(key){
 const list=data[key];trackPanel(trackerNames[key]);
 action(key==='courses'?'+ Course':'+ Project',()=>ask('TITLE','Name',name=>{list.unshift({name,steps:[]});commit(()=>steps(list[0]))}));
 for(const x of list)action(x.name+' · '+x.steps.filter(s=>s.done).length+'/'+x.steps.length,()=>steps(x));
 function steps(x){
  trackPanel(x.name);const back=()=>steps(x);
  action(key==='courses'?'+ Lesson':'+ Milestone',()=>ask('STEP','What comes next?',text=>{x.steps.push({text});commit(back)}));
  for(const s of x.steps)action((s.done?'✓ ':'□ ')+s.text,()=>{s.done=!s.done;if(x.steps.every(y=>y.done))celebrate();commit(back)});
  action('Pin to widget',()=>{list.splice(list.indexOf(x),1);list.unshift(x);commit(()=>planMenu(key))});
  action('‹ All '+trackerNames[key],()=>planMenu(key));removeItem(list,x,()=>planMenu(key),x.name)
 }
}
const price=n=>'₹'+(n/100).toLocaleString('en-IN',{maximumFractionDigits:2});
const cost=v=>/^\d{1,8}(\.\d{1,2})?$/.test(v)&&+v>0?Math.round(+v*100):0;
const amount=cb=>ask('AMOUNT','Enter rupees, e.g. 125.50',v=>{if(!cost(v))return 'Enter a positive amount.';cb(cost(v))});
function monthSpend(m=dateKey().slice(0,7)){return data.expenses.filter(x=>x.day.startsWith(m)).reduce((n,x)=>n+x.amount,0)}
function expensesMenu(){
 trackPanel('Expenses');
 note('Today '+price(monthSpend(dateKey()))+' · Month '+price(monthSpend())+' / '+(data.budget?price(data.budget):'No budget'));
 action('+ Expense',()=>amount(n=>ask('CATEGORY','E.g. Food, Travel',category=>{data.expenses.unshift({day:dateKey(),amount:n,category});commit(expensesMenu)})));
 action('Set monthly budget',()=>amount(n=>{data.budget=n;commit(expensesMenu)}));
 const groups=new Map();
 for(const x of data.expenses)if(x.day.startsWith(dateKey().slice(0,7)))groups.set(x.category,(groups.get(x.category)||0)+x.amount);
 for(const [category,total] of groups)note(category+' · '+price(total));
 for(const x of data.expenses)action(x.day+' '+price(x.amount)+' '+x.category,()=>confirmRemove(x.category+' '+price(x.amount),()=>{data.expenses.splice(data.expenses.indexOf(x),1);commit(expensesMenu)},expensesMenu))
}
function subscriptions(){
 trackPanel('Subscriptions');note(price(data.subs.reduce((n,x)=>n+x.amount,0))+' / month');
 action('+ Monthly subscription',()=>ask('SERVICE','Name',name=>amount(n=>askDate('NEXT RENEWAL',date=>{data.subs.push({name,amount:n,date,anchor:+date.slice(-2)});commit(subscriptions)}))));
 for(const x of data.subs.sort((a,b)=>a.date.localeCompare(b.date)))action(x.date+' '+x.name+' '+price(x.amount),()=>{
  trackPanel('Subscription');note(x.name+' · '+daysUntil(x.date));
  action('Mark paid · next month',()=>{const [y,m]=x.date.split('-').map(Number);x.date=dateKey(new Date(y,m,Math.min(x.anchor,new Date(y,m+1,0).getDate())));commit(subscriptions)});
  removeItem(data.subs,x,subscriptions,x.name)
 })
}
function sleepPanel(){
 trackPanel('Sleep');
 const parse=v=>/^([01]\d|2[0-3]):[0-5]\d$/.test(v)?+v.slice(0,2)*60+ +v.slice(-2):-1;
 const input=(label,cb)=>ask(label,'24-hour time · HH:MM or HHMM',v=>{if(/^\d{4}$/.test(v))v=v.slice(0,2)+':'+v.slice(2);if(parse(v)<0)return 'Invalid time';cb(v)});
 action('+ Log night',()=>askDate('WAKE DATE',day=>input('BEDTIME',bed=>input('WAKE TIME',wake=>{
  Object.assign(daily(day),{bed,wake,sleep:(parse(wake)-parse(bed)+1440)%1440});commit(sleepPanel)
 })),dateKey(),true));
 const nights=week().filter(r=>r.sleep);if(nights.length)note('7-day average · '+clockLabel(Math.round(nights.reduce((n,r)=>n+r.sleep,0)/nights.length)));
 for(const day of Object.keys(data.daily).sort().reverse()){const r=data.daily[day];if(r.bed)note(day+' · '+r.bed+' → '+r.wake+' · '+clockLabel(r.sleep))}
}
function clipMenu(){
 trackPanel('Clipboard vault');note('Manual snippets in local app storage. Avoid storing passwords.');
 action('+ Save snippet',()=>ask('SNIPPET','Enter text to reuse.',v=>{data.clips.unshift(v);commit(clipMenu)}));
 data.clips.forEach((v,i)=>action(v,()=>{trackPanel('Snippet');note(v);action('Copy to clipboard',()=>device.copy?.(v));action('Delete',()=>confirmRemove('Snippet',()=>{data.clips.splice(i,1);commit(clipMenu)},clipMenu))}))
}
function calculate(text){
 const s=text.replace(/\s+/g,'').replace(/×/g,'*').replace(/÷/g,'/');
 if(!s||s.length>120)throw Error();
 let i=0;
 function atom(){
  if(s[i]==='-'){i++;return -atom()}
  let v;
  if(s[i]==='('){i++;v=add();if(s[i++]!==')')throw Error()}
  else{const m=/^(?:\d+\.?\d*|\.\d+)/.exec(s.slice(i));if(!m)throw Error();v=+m[0];i+=m[0].length}
  if(s[i]==='%'){i++;v/=100}return v
 }
 function mul(){let v=atom();while(s[i]==='*'||s[i]==='/'){const op=s[i++],n=atom();v=op==='*'?v*n:v/n}return v}
 function add(){let v=mul();while(s[i]==='+'||s[i]==='-'){const op=s[i++],n=mul();v=op==='+'?v+n:v-n}return v}
 const result=add();if(i!==s.length||!Number.isFinite(result))throw Error();return +result.toPrecision(13)
}
function calculator(){
 ask('CALCULATOR','Use + − * / ( ) %. Example 1250*18%',v=>{
  try{data.calc=String(calculate(v));storeTrack();resetHome();log(v+' = '+data.calc)}catch{return 'Check expression.'}
 })
}
let snapshot=[],statsTime=0,latestApps=null,usageAsked=0;
$('hubOpen').onclick=hub;
function sampleStats(){
 if(!device.stats)return;
 snapshot=JSON.parse(device.stats());statsTime=Date.now();
 const last=data.samples[data.samples.length-1];
 if(Phone.percent()>=0&&(!last||Date.now()-last.time>900000||last.plug!==snapshot[4])){
  data.samples.push({time:Date.now(),level:Phone.percent(),temp:snapshot[0],plug:snapshot[4]});
  data.samples=data.samples.slice(-96);save('productivity',JSON.stringify(data))
 }
 renderTrackers()
}
const bytes=n=>n==null||n<0?'—':n>=1073741824?(n/1073741824).toFixed(2)+' GB':(n/1048576).toFixed(1)+' MB';
const temp=n=>n==null||n===-999?'—':(n/10).toFixed(1)+'°C';
function networkPanel(){
 sampleStats();trackPanel('Network');note($('net').textContent+' · device totals since boot\n↓ '+bytes(snapshot[1])+'  ↑ '+bytes(snapshot[2]));
 action('Refresh',networkPanel);action('Internet controls',()=>trigger('internet'))
}
function batteryPanel(){
 sampleStats();trackPanel('Battery');note(Phone.battery()+' · '+temp(snapshot[0])+' · '+(snapshot[4]?'Connected':'On battery'));
 note('Samples while Home is visible');
 for(const x of [...data.samples].reverse().slice(0,24))note(new Date(x.time).toLocaleString()+' · '+x.level+'% '+temp(x.temp))
}
function music(){
 sampleStats();trackPanel('Music');note(snapshot[3]?'Audio active':'Start playback in your music app.');
 choiceRow([['Previous',88],['Play / pause',85],['Next',87]].map(([label,code])=>[label,()=>{device.media?.(code);setTimeout(()=>{if($('title').textContent==='MUSIC')music()},400)}]));
 action('Volume',()=>trigger('sound'))
}
function usageMenu(){
 panel('usage','SCREEN TIME');note('Approximate foreground time since midnight. Usage access lets Phantom Void see app activity on this phone. Results stay in memory.');
 if(latestApps)for(const [pkg,ms] of latestApps.slice(0,15))note((apps.find(a=>a[0].split('/')[0]===pkg)?.[1]||pkg)+' · '+Math.round(ms/60000)+' min');
 action('Manage Android usage access',()=>device.usageSettings?.());
 action('Refresh',()=>device.usage?.());
 if(!latestApps&&Date.now()-usageAsked>2000){usageAsked=Date.now();device.usage?.()}
}
function usageResult(value){
 latestApps=value?.sort((a,b)=>b[1]-a[1])||null;renderTrackers();
 if(mode==='usage'){usageAsked=Date.now();usageMenu()}
}
function terminalWorkspace(){
 trackPanel('Linux workspace');action('Open Termux',linux);
 for(const [id,label] of JSON.parse(device.terminalActions?.()||'[]'))action(label,()=>device.terminalAction(id));
 action('Saved command snippets',clipMenu);
 note('Termux is installed separately. Published app shortcuts appear when Android grants launcher access. Copy a snippet and paste it in Termux yourself.')
}
function renderSuite(){
 const exp=monthSpend(),next=[...data.events].sort((a,b)=>a.date.localeCompare(b.date)).find(x=>x.date>=dateKey());
 tracker('expenses',price(exp),'Spent this month',fraction(exp,data.budget),'Today '+price(monthSpend(dateKey())));
 const bill=[...data.subs].sort((a,b)=>a.date.localeCompare(b.date))[0];
 tracker('subs',price(data.subs.reduce((n,x)=>n+x.amount,0)),bill?bill.name+' · '+daysUntil(bill.date):'+ Subscription');
 tracker('usageTile',latestApps?Math.round(latestApps.reduce((n,x)=>n+x[1],0)/60000)+' min':'Usage access','Foreground today');
 tracker('mediaTile',snapshot[3]?'Playing':'Music','◀   ▶ / Ⅱ   ▶');
 tracker('batteryTile',Phone.battery(),temp(snapshot[0])+' · '+(snapshot[4]?'Plugged':'Battery'),Phone.percent());
 tracker('sleepTile',daily().sleep?clockLabel(daily().sleep):'+ Log sleep','Hours · minutes');
 for(const k of ['projects','courses']){
  const x=data[k][0],n=x?.steps.filter(s=>s.done).length||0;
  tracker(k,x?.name||'+ Add',n+' / '+(x?.steps.length||0)+(k==='courses'?' lessons':' milestones'),fraction(n,x?.steps.length))
 }
 tracker('eventsTile',next?.name||'+ Event',next?daysUntil(next.date):'Upcoming');
 tracker('networkTile',$('net').textContent||'Network','↓ '+bytes(snapshot[1]),null,'↑ '+bytes(snapshot[2])+' since boot');
 tracker('clips',units(data.clips.length,'snippet'),'Tap to copy');
 tracker('calcTile',data.calc||'0','+  −  ×  ÷  %')
}
function commandGuide(){
 trackPanel('Commands');note('focus 45 coding\nlog 30 reading\nwater 2\nexpense 150 coffee\ntask finish portfolio\ncalc 1250*18%\ntoday · report · backup · quiet\nhub · music · projects · courses\nsleep · expenses · subscriptions\nnetwork · battery · journal · snippets\nworkspace · pets · schedule')
}
function hub(){
 trackPanel('Productivity hub');
 choiceRow([['Today',todayPanel],['Focus',focusLog],['Analytics',()=>analytics()]]);
 action('Commands',commandGuide);action('Backups & CSV',backupMenu);
 const grid=document.createElement('div');grid.className='catalog';
 for(const [id,name] of Object.entries(trackerNames)){
  const b=document.createElement('button');b.textContent=name;b.onclick=()=>openTracker(id);grid.appendChild(b)
 }
 $('items').appendChild(grid)
}
function todayPanel(){
 const r=daily();trackPanel('Today · '+dateKey());
 note((r.priority||'No priority yet')+'\n'+durationLabel(totalFocus(dateKey()))+' focus · '+(r.pages||0)+' pages\n'+(r.water||0)+' glasses · '+price(monthSpend(dateKey()))+' spent\n'+(r.tasks||0)+' tasks done · '+data.habits.filter(h=>h.days[dateKey()]).length+'/'+data.habits.length+' habits');
 for(const t of data.tasks.filter(x=>!x.done&&x.due&&x.due<=dateKey()))note('Due '+t.due+' · '+t.text);
 choiceRow([['Tasks',()=>checkList('tasks')],['Focus',focusLog],['Hub',hub]])
}
function suiteCommand(v){
 const [first,...words]=v.split(/\s+/),key=first.toLowerCase(),arg=words.join(' '),[amount,...rest]=words,label=rest.join(' ');
 const routes={today:todayPanel,hub,report:()=>analytics(),backup:backupMenu,quiet:quietMode,projects:()=>planMenu('projects'),courses:()=>planMenu('courses'),music,network:networkPanel,battery:batteryPanel,sleep:sleepPanel,expenses:expensesMenu,subscriptions,workspace:terminalWorkspace,journal,pets:petMenu,schedule:scheduleMenu,snippets:clipMenu,calc:calculator,water:()=>openTracker('water'),task:()=>checkList('tasks'),expense:expensesMenu,log:focusLog};
 if(!arg&&Object.prototype.hasOwnProperty.call(routes,key)){resetHome();routes[key]();return true}
 if(!arg||!['focus','log','water','expense','task','calc'].includes(key))return false;
 resetHome();
 const bad=()=>{log('Check input · see hub → Commands');return true};
 if(key==='calc'){try{data.calc=String(calculate(arg));storeTrack();log(arg+' = '+data.calc)}catch{return bad()}return true}
 if(key==='task'){data.tasks.push({text:arg});storeTrack();log('Task added');return true}
 if(key==='expense'){if(!cost(amount))return bad();data.expenses.unshift({amount:cost(amount),category:label||'General',day:dateKey()});storeTrack();log('Expense added');return true}
 if(!/^\d+$/.test(amount)||+amount<1||+amount>(key==='water'?100:key==='focus'?720:1440))return bad();
 if(key==='water'){if(label)return bad();daily().water=(daily().water||0)+ +amount;storeTrack();log('Water · '+daily().water)}
 if(key==='focus')configureTimer(+amount,label||'General',true);
 if(key==='log'){logFocus(+amount*60,label||'General','Manual');log('Logged '+amount+' min')}
 return true
}
