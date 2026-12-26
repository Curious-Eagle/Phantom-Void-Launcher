'use strict';
const trackerNames={expenses:'Expenses',subs:'Subscriptions',usageTile:'Screen time',mediaTile:'Music',batteryTile:'Battery',sleepTile:'Sleep',projects:'Projects',courses:'Learning',eventsTile:'Events',networkTile:'Network',clips:'Clipboard vault',calcTile:'Calculator',books:'Reading',tasks:'Tasks',habits:'Habits',weekly:'Weekly review',priority:'Daily priority',notes:'Quick notes',water:'Water',countdown:'Countdown',goal:'Goal',streak:'Habit streak',shopping:'Shopping',counter:'Counter',sessions:'Focus log',readingLog:'Pages read',year:'Year progress',stopwatch:'Stopwatch',cards:'Flashcards',journal:'Daily journal',targetTime:'Focus goal',linuxTile:'Linux terminal'};
Object.assign(names,trackerNames);
for(const [id,name] of Object.entries(trackerNames)){
 tile(id,'<button class="tracker" aria-label="'+name+'"></button>');
 $(id).querySelector('button').onclick=()=>openTracker(id)
}
const data=Object.assign({books:[],tasks:[],shopping:[],habits:[],notes:[],daily:{},count:0,waterGoal:8},JSON.parse(get('productivity')||'{}'));
const dateKey=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
function dayKey(offset){const d=new Date();d.setDate(d.getDate()+offset);return dateKey(d)}
function daily(day=dateKey()){return data.daily[day]||(data.daily[day]={})}
function storeTrack(){save('productivity',JSON.stringify(data));renderTrackers()}
let lastDay='',submitEntry;
function minutesOf(r){return r.minutes??((r.sessions||0)*25)}
function ask(title,hint,next,value=''){
 panel('entry',title,'input >');fold(false);note(hint);
 field.value=String(value);field.select();
 const error=document.createElement('p');$('items').appendChild(error);
 submitEntry=v=>{if(!v){error.textContent='Enter a value.';return}const result=next(v);if(typeof result==='string')error.textContent=result};
 action('✓ Continue  ↵',()=>submitEntry(field.value.trim()))
}
function numberInput(title,min,max,next,value=''){
 ask(title,'Whole number from '+min+' to '+max,v=>{
  if(!/^\d+$/.test(v)||+v<min||+v>max)return 'Number outside the allowed range.';
  next(+v)
 },value)
}
function confirmRemove(label,yes,no){
 panel('confirm','REMOVE?');note(label);action('Remove',yes);action('Keep',no)
}
function trackPanel(title){panel('tracker',title.toUpperCase());$('items').scrollTop=0}
function commit(view){storeTrack();view()}
const fraction=(v,n)=>n?Math.max(0,Math.min(100,v*100/n)):0;
function units(n,singular){return n+' '+singular+(n===1?'':'s')}
function tracker(id,value,sub,pct,detail){
 if(!slots.includes(id))return;
 const b=$(id).querySelector('button');b.textContent='';
 function line(tag,text){const el=document.createElement(tag);el.textContent=text;b.appendChild(el);return el}
 line('strong',value);line('span',sub);
 if(pct!=null)line('i','').style.setProperty('--fill',pct+'%');
 if(detail)line('small',detail)
}
function streak(h){
 if(!h)return 0;
 let n=0,i=h.days[dayKey(0)]?0:1;
 while(h.days[dayKey(-i++)])n++;
 return n
}
function week(){
 return Array.from({length:7},(_,i)=>data.daily[dayKey(i-6)]||{})
}
function renderTrackers(){
 renderSuite();
 const d=new Date(),today=daily(),book=data.books[0],done=data.habits.filter(h=>h.days[dateKey()]).length;
 tracker('books',book?book.title:'+ Add a book',book?book.page+' / '+book.total+' · '+Math.floor(fraction(book.page,book.total))+'%':'Track your reading',book?fraction(book.page,book.total):0,book?(book.page===book.total?'Finished ✓':(book.total-book.page)+' pages left'):'');
 for(const id of ['tasks','shopping']){
  const all=data[id],left=all.filter(t=>!t.done);
  tracker(id,all.length?(all.length-left.length)+' / '+all.length:'+ Add item',left[0]?.text||(all.length?'All done ✓':id==='tasks'?'Plan your day':'Build a list'),fraction(all.length-left.length,all.length),left.slice(1,4).map(t=>'□ '+t.text).join('\n'))
 }
 tracker('habits',data.habits.length?done+' / '+data.habits.length:'+ Add habit','Checked today',fraction(done,data.habits.length),data.habits.slice(0,3).map(h=>(h.days[dateKey()]?'✓ ':'□ ')+h.name).join('\n'));
 const best=data.habits.map(h=>[h.name,streak(h)]).sort((a,b)=>b[1]-a[1])[0];
 tracker('streak',units(best?.[1]||0,'day'),best?.[0]||'Start a habit');
 tracker('water',(today.water||0)+' / '+data.waterGoal,'Glasses today',fraction(today.water||0,data.waterGoal));
 tracker('priority',today.priority||'+ Set priority',today.complete?'Complete ✓':'Today',today.complete?100:0);
 tracker('notes',data.notes.length?data.notes[0]:'+ Write note',data.notes.length+' saved',null,data.notes.slice(1,4).join('\n'));
 tracker('goal',data.goal?data.goal.value+' / '+data.goal.target:'+ Set goal',data.goal?.name||'Choose a target',data.goal?fraction(data.goal.value,data.goal.target):0);
 tracker('counter',data.count,data.countName||'Tap to count');
 const diff=data.event?(Date.parse(data.event.date)-Date.parse(dateKey()))/86400000:0;
 tracker('countdown',!data.event?'+ Set date':diff===0?'Today':Math.abs(diff)+(diff<0?'d ago':'d left'),data.event?.name||'Upcoming event',null,data.event?.date);
 const history=week(),sum=k=>history.reduce((v,r)=>v+(r[k]||0),0);
 tracker('sessions',durationLabel(totalFocus(dateKey())),'Focus today',null,sum('sessions')+' sessions in 7 days');
 tracker('readingLog',units(today.pages||0,'page'),'Read today',null,sum('pages')+' in 7 days');
 tracker('weekly',history.reduce((n,r)=>n+minutesOf(r),0)+' min focus',units(sum('pages'),'page')+' · '+units(sum('tasks'),'task'),null);
 if(slots.includes('weekly')){
  const graph=document.createElement('div');graph.className='bars';
  const values=history.map(r=>r.focusSec||0);
  graph.setAttribute('aria-label','Focus time over the last seven days. Today is on the right.');
  for(const v of values){const bar=document.createElement('i');bar.style.height=Math.max(1,fraction(v,Math.max(...values,1)))+'%';graph.appendChild(bar)}
  $('weekly').querySelector('button').appendChild(graph)
 }
 const y=d.getFullYear(),elapsed=(Date.parse(dateKey())-Date.UTC(y,0,1))/86400000,total=(Date.UTC(y+1,0,1)-Date.UTC(y,0,1))/86400000;
 renderExtras();
 tracker('year',fraction(elapsed,total).toFixed(1)+'%',(total-elapsed)+' days left',fraction(elapsed,total))
}
function library(){
 trackPanel('Reading list');petState();
 const b=data.books[0];
 if(b){
  note(b.title+' · '+b.page+' / '+b.total+' pages · '+(b.total-b.page)+' left');
  action('Edit title or page count',()=>editBook(b));
  const setPage=n=>{
   const day=daily(),key=dateKey();
   if(b.day!==key){b.day=key;b.start=b.page}
   day.pages=Math.max(0,(day.pages||0)+Math.max(0,n-b.start)-Math.max(0,b.page-b.start));
   b.page=n;commit(library)
  };
  choiceRow([['− 1',()=>setPage(Math.max(0,b.page-1))],['+ 1',()=>setPage(Math.min(b.total,b.page+1))],['Set page',()=>numberInput('CURRENT PAGE',0,b.total,setPage,b.page)]]);
 }
 action('+ Add book',()=>ask('BOOK TITLE','Enter the title.',title=>numberInput('TOTAL PAGES',1,999999,total=>numberInput('STARTING PAGE',0,total,page=>{
  data.books.unshift({title,total,page});commit(library)
 },0))));
 data.books.slice(1).forEach((item,i)=>action((item.page===item.total?'✓ ':'› ')+item.title+' · '+item.page+'/'+item.total,()=>{data.books.splice(i+1,1);data.books.unshift(item);commit(library)}));
 if(b)action('Remove current book',()=>confirmRemove(b.title,()=>{data.books.shift();commit(library)},library))
}
function checkList(id){
 trackPanel(trackerNames[id]);const list=data[id],back=()=>checkList(id);
 action('+ Add item',()=>ask('NEW ITEM','Enter an item.',text=>{list.push({text});commit(back)}));
 for(const item of list){
  action((item.done?'✓ ':'□ ')+item.text+(item.due?' · '+item.due:''),()=>{
   if(id==='tasks'){
    const r=daily(item.done||dateKey());r.tasks=Math.max(0,(r.tasks||0)+(item.done?-1:1))
   }
   item.done=item.done?'':dateKey();if(item.done)celebrate();commit(back)
  })
 }
 if(list.length)action('Edit, delete or set due date',()=>manageList(id));
 if(list.some(x=>x.done))action('Clear checked items',()=>confirmRemove('All checked items',()=>{data[id]=list.filter(t=>!t.done);commit(back)},back))
}
function habits(){
 trackPanel('Daily habits');
 action('+ New habit',()=>ask('NEW HABIT','What do you want to repeat each day?',name=>{data.habits.push({name,days:{}});commit(habits)}));
 for(const h of data.habits)action((h.days[dateKey()]?'✓ ':'□ ')+h.name+' · '+streak(h)+'d',()=>{h.days[dateKey()]=!h.days[dateKey()];if(h.days[dateKey()])celebrate();commit(habits)});
 if(data.habits.length)action('History & corrections',habitHistory);
 if(data.habits.length)action('Manage habits',()=>{trackPanel('Remove habit');data.habits.forEach((h,i)=>action(h.name,()=>confirmRemove(h.name,()=>{data.habits.splice(i,1);commit(habits)},habits)))})
}
function notesList(){
 trackPanel('Quick notes');
 action('+ New note',()=>ask('NEW NOTE','Saved locally on this device.',v=>{data.notes.unshift(v);commit(notesList)}));
 data.notes.forEach((v,i)=>action(v,()=>{
  trackPanel('Note');note(v);action('Edit',()=>ask('EDIT NOTE','Change the text.',s=>{data.notes[i]=s;commit(notesList)},v));
  action('Pin to top',()=>{data.notes.splice(i,1);data.notes.unshift(v);commit(notesList)});
  action('Remove',()=>confirmRemove(v,()=>{data.notes.splice(i,1);commit(notesList)},notesList))
 }))
}
function review(){
 trackPanel('Last 7 days');mode='report';
 note('Date    Focus    Pages    Tasks');
 for(let i=0;i<7;i++){
  const day=dayKey(-i),r=data.daily[day]||{};
  note(day.slice(5)+'   '+String(minutesOf(r)+'m').padEnd(9)+String(r.pages||0).padEnd(9)+(r.tasks||0))
 }
 action('Analytics & reports',()=>analytics());
 note('The bars show daily focus time, with today on the right. Focus counts the duration of finished sessions. Pages count reading progress. Tasks count checked items.')
}
function openTracker(id){
 if(suiteMenus[id])return suiteMenus[id]();
 const day=daily(),back=()=>openTracker(id),done=()=>commit(back);
 trackPanel(trackerNames[id]);
 if(extraMenus[id])return extraMenus[id]();
 switch(id){
 case 'books':return library();
 case 'habits':case 'streak':return habits();
 case 'tasks':case 'shopping':return checkList(id);
 case 'notes':return notesList();
 case 'sessions':return focusLog();case 'weekly':case 'readingLog':return review();
 case 'water':
  note((day.water||0)+' / '+data.waterGoal+' glasses today');
  choiceRow([['− One',()=>{daily().water=Math.max(0,(daily().water||0)-1);done()}],['+ One',()=>{daily().water=(daily().water||0)+1;done()}]]);
  action('Change daily target',()=>numberInput('GLASSES',1,100,v=>{data.waterGoal=v;done()},data.waterGoal));break;
 case 'priority':
  if(day.priority){note(day.priority);action(day.complete?'Undo completion':'Mark complete',()=>{daily().complete=!daily().complete;done()})}
  action(day.priority?'Edit priority':'+ Set priority',()=>ask('PRIORITY','One thing to finish today.',v=>{daily().priority=v;daily().complete=false;done()},day.priority||''));break;
 case 'counter':
  note((data.countName||'Count')+' · '+data.count);
  choiceRow([['− 1',()=>{data.count=Math.max(0,data.count-1);done()}],['+ 1',()=>{data.count=Math.min(999999,data.count+1);done()}]]);
  action('Rename',()=>ask('COUNTER','Enter a label.',v=>{data.countName=v;done()}));
  action('Set value',()=>numberInput('COUNT',0,999999,v=>{data.count=v;done()}));break;
 case 'year':note('Year progress is based on your local date.');action('View weekly review',review)
 }
}
