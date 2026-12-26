'use strict';
let pendingWidget=null,voiceRange=null,plugged=false,chargeTimer;
$('mic').onclick=()=>{
 voiceRange={mode,start:field.selectionStart,end:field.selectionEnd,value:field.value};
 Phone.dictate()
};
function insertSpeech(text){
 const r=voiceRange;voiceRange=null;
 if(!r||mode!==r.mode||draft||r.value!==field.value||!text)return;
 field.focus();
 const space=r.start&&!/\s/.test(r.value[r.start-1])?' ':'';
 field.setRangeText((space+text.trim()).slice(0,field.maxLength-r.value.length+r.end-r.start),r.start,r.end,'end');
 field.oninput()
}
function charging(status){
 const now=status.includes(' AC');
 if(now!==plugged){
  plugged=now;clearTimeout(chargeTimer);
  $('charge').hidden=true;
  if(now)celebrate();
  if(now&&get('mode')!=='Low Power'&&!get('noCharge')){
   $('charge').querySelector('strong').textContent='⚡ POWER · '+status.split(' ')[0];
   $('charge').hidden=false;chargeTimer=setTimeout(()=>$('charge').hidden=true,3100)
  }
 }
}
function appHold(b,a,slotIndex=-1){
 let timer,fired=false;
 const show=()=>{
  if(fired||draft)return;
  fired=true;clearTimeout(timer);
  panel('appMenu',a[1]);
  action('Open '+a[1],()=>launch(a));
  action('Android widgets  ›',()=>widgetPicker(a[0].split('/')[0]));
  if(slotIndex>=0)action('Change shortcut',()=>slotIndex<6?search('',slotIndex):assignQuick(slotIndex));
  action('App info  ↗',()=>Phone.appInfo(a[0]))
 };
 b.onpointerdown=e=>{
  if(e.button!==0)return;
  fired=false;
  timer=setTimeout(show,530);
  b.onpointermove=v=>{if(Math.hypot(v.clientX-e.clientX,v.clientY-e.clientY)>9)clearTimeout(timer)}
 };
 b.onpointerup=b.onpointercancel=b.onpointerleave=()=>clearTimeout(timer);
 b.oncontextmenu=e=>{e.preventDefault();show()};
 b.addEventListener('click',e=>{if(fired){e.preventDefault();e.stopImmediatePropagation();fired=false}},true)
}
function widgetPicker(pkg='',replacement=''){
 if(!draft)layoutMenu();
 const all=JSON.parse(Phone.widgetCatalog());
 const list=all.filter(a=>!pkg||a[1]===pkg).sort((a,b)=>a[2].localeCompare(b[2]));
 editPanel('ANDROID WIDGETS');
 note(list.length?'Drag the grip onto a block or empty space. Tap the name to place automatically.':'No compatible widgets from this app.');
 if(pkg)action('Browse all app widgets',()=>widgetPicker('',replacement));
 for(const [key,provider,label] of list){
  const row=document.createElement('div');row.className='provider';
  const name=document.createElement('button');name.textContent=label+' · '+provider.split('.').pop();
  const grip=document.createElement('button');grip.textContent='⠿ Drag';grip.className='dragProvider';
  const put=point=>{
   if(pendingWidget||!draft)return;
   const target=point?entries().find(t=>contains(t,point)):entries().find(t=>t.id===replacement);
   const rect=target||gap(entries(),point?.x,point?.y);
   if(!rect){$('title').textContent='Drop on a widget to replace';return}
   const add=()=>{
    const r=$('wall').getBoundingClientRect();
    pendingWidget={label,replace:target?.id,page,...coords(rect)};
    editPanel('WIDGET SETUP');note('Complete Android’s widget setup.');
    Phone.bindWidget(key,Math.round(rect.w*r.width/1000),Math.round(rect.h*r.height/1000))
   };
   if(target){
    editPanel('REPLACE WIDGET?');note('Replace '+(target.label||names[target.id])+' with '+label+'?');
    action('Replace',add);action('Back',()=>widgetPicker(pkg,replacement))
   }else add()
  };
  name.onclick=()=>put(null);
  grip.onpointerdown=e=>{
   e.preventDefault();grip.setPointerCapture(e.pointerId);
   const ghost=document.createElement('b');ghost.id='dragGhost';ghost.textContent=label;document.body.appendChild(ghost);
   function move(v){
    ghost.style.left=v.clientX+'px';ghost.style.top=v.clientY+'px';
    const point=wallPoint(v);
    for(const el of document.querySelectorAll('[data-tile]'))el.classList.toggle('drop',contains(entries().find(t=>t.id===el.dataset.tile),point))
   }
   move(e);grip.onpointermove=move;
   grip.onpointerup=grip.onpointercancel=v=>{
    ghost.remove();grip.onpointermove=grip.onpointerup=grip.onpointercancel=null;
    document.querySelectorAll('.drop').forEach(el=>el.classList.remove('drop'));
    const p=wallPoint(v);
    if(v.type==='pointerup'&&p.x>=0&&p.x<1000&&p.y>=0&&p.y<1000)put(p)
   }
  };
  row.append(grip,name);$('items').append(row)
 }
 action('‹ Page options',editMenu)
}
function widgetResult(id){
 const item=pendingWidget;pendingWidget=null;
 if(!draft||!item){keepWidgets();return}
 if(id<0){editMenu();$('title').textContent='Widget not added';return}
 const t={id:'host'+id,host:id,label:item.label,...coords(item)};
 page=item.page;draft.pages[page]=entries().filter(r=>r.id!==item.replace).concat(t);
 editTile(t.id)
}
function keepWidgets(){
 const ids=[];for(const list of layout.pages)for(const t of list)if(t.host)ids.push(t.host);
 Phone.keepWidgets(JSON.stringify(ids))
}
function hostVisibility(ids){
 if(draft)return;
 for(const t of entries())if(t.host)$(t.id).classList.toggle('pendingHost',ids.includes(t.host))
}
function syncWidgets(){
 if(quiet){Phone.showWidgets("[]");return}
 const rows=[];
 if(!draft)for(const t of entries())if(t.host){
  const r=$(t.id).getBoundingClientRect();
  const style=hostStyle(t),offset=style?Math.min(r.height*.24,Math.ceil(parseFloat(getComputedStyle($(t.id)).fontSize)*1.7)):2;
  rows.push([t.host,(r.left+2)/innerWidth,(r.top+offset)/innerHeight,(r.width-4)/innerWidth,(r.height-offset-2)/innerHeight,parseInt(accent(t).slice(1),16),style])
 }
 Phone.showWidgets(JSON.stringify(rows))
}
