'use strict';
const restoreKeys=['productivity','appearance','desks','page','zones','sprite','scenePhoto','bank','focusMinutes','mode','fold','silent','noCharge','schedule18','pet18','pomSettings',...Array.from({length:24},(_,i)=>'f'+i)];
function backupPayload(){
 const values=Object.fromEntries(restoreKeys.map(k=>[k,get(k)]));
 values.pomSettings=JSON.stringify({category:chrono.category,pom:chrono.pom,cycles:chrono.cycles,breakMin:chrono.breakMin});
 values.productivity=JSON.stringify({...data,watchAt:0,watchMs:elapsed()});
 values.desks=JSON.stringify(layout);
 values.appearance=JSON.stringify(look);values.zones=JSON.stringify(chosen);values.focusMinutes=String(focusMinutes);
 return JSON.stringify({version:18,created:new Date().toISOString(),values})
}
function validateImport(raw){
 const fail=()=>{throw Error('Invalid backup')};
 const root=JSON.parse(raw);if(root.version!==18)fail();
 const v=root.values;
 for(const k of restoreKeys)if(typeof v[k]!=='string')fail();
 if(Object.keys(v).length!==restoreKeys.length)fail();
 const obj=k=>JSON.parse(v[k]);
 const bound=new Map(layout.pages.flat().filter(t=>t.host).map(t=>[t.host,t]));
 const check=(x,d=0)=>{
  if(d>12)fail();
  if(x&&typeof x==='object')for(const key of Object.keys(x)){
   if(['__proto__','constructor','prototype'].includes(key))fail();check(x[key],d+1)
  }
 };
 const state=obj('productivity'),styles=obj('appearance'),desks=obj('desks'),zones=obj('zones');
 check(state);check(styles);check(desks);
 const color=k=>Object.prototype.hasOwnProperty.call(palette,k);
 if(!color(styles.color)||!(styles.text>=80&&styles.text<=130)||!Number.isInteger(desks.count)||desks.count<1||desks.count>3||!Array.isArray(desks.pages)||desks.pages.length!==3)fail();
 for(const list of desks.pages){
  if(!Array.isArray(list)||list.length>12||new Set(list.map(x=>x.id)).size!==list.length)fail();
  for(const x of list)if((x.host?(!Number.isInteger(x.host)||x.id!=='host'+x.host||typeof x.label!=='string'):!Object.hasOwnProperty.call(names,x.id))||![x.x,x.y,x.w,x.h].every(Number.isInteger)||x.x<0||x.y<0||x.w<minW||x.h<minH||x.x+x.w>1000||x.y+x.h>1000||list.some(y=>x!==y&&hit(x,y))||x.color&&!color(x.color)||x.font&&!(x.font>=80&&x.font<=130))fail()
 }
 const used=new Set();
 desks.pages=desks.pages.map(list=>list.filter(t=>{
  if(!t.host)return true;
  if(used.has(t.host)||bound.get(t.host)?.label!==t.label)return false;
  used.add(t.host);return true
 }));
 v.desks=JSON.stringify(desks);
 if(!Array.isArray(zones)||zones.length!==5)fail();
 for(const [label,tz] of zones){if(typeof label!=='string'||typeof tz!=='string')fail();new Intl.DateTimeFormat('en',{timeZone:tz})}
 if(!/^[0-2]?$/.test(v.page)||!/^[0-3]?$/.test(v.bank)||!Number.isInteger(+v.focusMinutes)||!(+v.focusMinutes>=1&&+v.focusMinutes<=720))fail();
 if(!/^[a-zA-Z0-9+/=]*$/.test(v.scenePhoto))fail();
 if(!state.daily||typeof state.daily!=='object'||Array.isArray(state.daily))fail();
 for(const [k,r] of Object.entries(state.daily))if(!validDate(k)||!r||typeof r!=='object'||Array.isArray(r))fail();
 for(const name of ['tasks','shopping','habits','books','log','expenses','subs','goals','events','projects','courses','cards','diary','samples']){
  if(!Array.isArray(state[name])||state[name].some(x=>!x||typeof x!=='object'||Array.isArray(x)))fail()
 }
 for(const x of state.log)if(!validDate(x.day)||!Number.isFinite(x.sec)||x.sec<0||typeof x.category!=='string')fail();
 for(const x of state.habits)if(!x.days||typeof x.days!=='object')fail();
 for(const x of [...state.courses,...state.projects])if(!Array.isArray(x.steps)||x.steps.some(s=>!s||typeof s.text!=='string'))fail();
 for(const x of state.events)if(!validDate(x.date))fail();
 for(const x of state.cards)if(x.due&& !validDate(x.due))fail();
 for(const k of ['notes','clips'])if(!Array.isArray(state[k])||state[k].some(s=>typeof s!=='string'))fail();
 if(v.pomSettings){
  const x=obj('pomSettings');
  if(typeof x.category!=='string'||typeof x.pom!=='boolean'||!Number.isInteger(x.cycles)||x.cycles<1||x.cycles>24||!Number.isInteger(x.breakMin)||x.breakMin<1||x.breakMin>120)fail()
 }
 if(v.schedule18){const s=obj('schedule18');if(!Array.isArray(s)||![0,3].includes(s.length)||s.some(n=>!Number.isInteger(n)||n<0||n>23))fail()}
 if(v.pet18){const pet=obj('pet18');if(typeof pet.name!=='string'||typeof pet.kind!=='string')fail()}
 return v
}
function csvText(){
 const esc=x=>{let s=String(x??'');if(/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
 const rows=[['Date','Record','Category','Focus seconds','Tasks done','Pages','Water','Sleep minutes','Expenses INR']];
 for(const [d,r] of Object.entries(data.daily).sort())rows.push([d,'Daily','',r.focusSec||0,r.tasks||0,r.pages||0,r.water||0,r.sleep||0,monthSpend(d)/100]);
 for(const x of data.log)rows.push([x.day,x.kind,x.category,x.sec,'','','','','']);
 return '\ufeff'+rows.map(r=>r.map(esc).join(',')).join('\r\n')
}
function fileOp(kind,pass=''){
 const text=kind==='read'?'':kind==='csv'?csvText():backupPayload();
 resetHome();device.document?.(kind,text,pass)
}
function secret(read){
 ask('PASSWORD',read?'Enter the backup password.':'Use at least 10 characters. Keep it somewhere safe.',pass=>{
  if(pass.length<10)return 'Use at least 10 characters.';
  if(read)fileOp('read',pass);
  else{
   ask('REPEAT PASSWORD','Enter it again to confirm.',again=>{
    if(again!==pass)return 'Passwords differ. Try again.';fileOp('write',pass)
   });
   protect()
  }
 });
 protect()
}
function protect(){mode='secret';field.type='password';$('mic').hidden=true;field.autocomplete='new-password'}
function backupMenu(){
 panel('backup','BACKUP & RESTORE');
 action('Export encrypted backup',()=>secret(false));
 action('Restore encrypted backup',()=>secret(true));
 action('Export productivity CSV',()=>fileOp('csv'));
 action('Export unencrypted JSON',()=>{panel('backup','PLAIN TEXT');note('Includes personal entries, expenses, snippets and the keyboard image. Anyone with the file can read it.');action('Export anyway',()=>fileOp('write'))});
 action('Restore JSON',()=>fileOp('read'));
 note('Local data, layouts, shortcuts, photo and preferences. Android widgets need a matching local binding. Permissions, city, history and running timers are excluded. Restore replaces the saved dashboard. Limit 8 MB.')
}
function previewImport(){
 try{
  const v=validateImport(device.imported()),s=JSON.parse(v.productivity);
  panel('backup','RESTORE BACKUP?');
  note(s.log.length+' focus entries · '+s.tasks.length+' tasks · '+s.books.length+' books. This replaces local trackers, settings and layouts, ends timers and removes unmatched Android widgets. Re-add those manually. Export a current backup first.');
  action('Replace local data',()=>{resetHome();device.restore(JSON.stringify(v))});action('Cancel',resetHome)
 }catch{panel('backup','INVALID BACKUP');note('Unsupported or incomplete file. Nothing was changed.')}
}
