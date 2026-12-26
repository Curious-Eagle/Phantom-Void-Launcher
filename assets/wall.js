'use strict';
// Positions in thousandths of the dashboard survive rotation and keyboard changes.
const minW=205,minH=350;
const presets=[
 JSON.parse(get('wall')||'null')||['world',get('city')?'weather':'controlsTile','statsPanel','calendar'],
 ['tasks','focusTile','weekly','priority','notes'],
 ['books','habits','water','countdown','goal','streak']
];
function upgrade(t){
 if(t.x!=null)return t;
 const [w,h]=({S:[250,500],M:[500,500],Wide:[1000,500],Large:[500,1000]})[t.size];
 return {id:t.id,x:t.pos%4*250,y:Math.floor(t.pos/4)*500,w,h}
}
function preset(i){
 const positions=[[0,2,4,6],[0,2,4,6,7],[0,2,4,5,6,7]][i];
 return presets[i].map((id,k)=>upgrade({id,pos:positions[k],size:k<[4,3,2][i]?'M':'S'}))
}
let layout=JSON.parse(get('desks')||'null')||{count:3,pages:[0,1,2].map(preset)};
layout.pages=layout.pages.map(list=>list.map(upgrade));
let page=Math.min(+get('page')||0,layout.count-1),draft=null,previousPage=page,selected='';
const activeLayout=()=>draft||layout,entries=()=>activeLayout().pages[page];
const titles=['Home','Work','Life'];
const clip=(v,a,b)=>Math.min(b,Math.max(a,Math.round(v)));
const hit=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h;
function gap(list,x=0,y=0){
 const options=[];
 const xs=[0,...list.map(r=>r.x+r.w)],ys=[0,...list.map(r=>r.y+r.h)];
 for(const left of xs)for(const top of ys){
  for(const w of [250,minW])for(const h of [500,minH]){
   const t={x:left,y:top,w,h};
   if(left+w<=1000&&top+h<=1000&&!list.some(r=>hit(r,t)))options.push(t)
  }
 }
 return options.sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]
}
function position(el,t){
 Object.assign(el.style,{left:t.x/10+'%',top:t.y/10+'%',width:'calc('+t.w/10+'% - 4px)',height:'calc('+t.h/10+'% - 3px)'})
}
function sizeText(el){
 const w=el.clientWidth,h=el.clientHeight;
 if(!w||!h)return;
 const tight=w<innerHeight*.43;
 el.dataset.size=tight?'S':h>innerHeight*.35?'Large':'M';
 const demand={world:[12,9],calendar:[14,11],weather:[15,10],statsPanel:[13,8],controlsTile:[12,10],focusTile:[11,8]};
 const [cols,rows]=demand[el.id]||[10,8];
 const t=entries().find(a=>a.id===el.id);
 const ratio=(t?.font||look.text)/100;
 const px=Math.max(6,Math.min(innerHeight*.032,w/cols,h/rows,innerWidth*.016)*ratio);
 paintTile(el,t);
 if(el.id==='calendar')el.style.setProperty('--dateMax',Math.max(5,(h-3.35*px)/7)+'px');
 el.style.fontSize=px+'px';
 el.style.setProperty('--unit',px+'px');
}
function resizeWall(){
 for(const id of slots)sizeText($(id));
 syncWidgets()
}
function drawWall(){
 const wall=$('wall');
 for(const el of Array.from(wall.querySelectorAll('section')))if(!el.classList.contains('hosted'))$('pool').appendChild(el);
 wall.textContent='';$('pages').textContent='';
 for(let i=0;i<activeLayout().count;i++){
  const b=button('pages',titles[i],()=>switchPage(i));b.classList.toggle('on',page===i);
  b.setAttribute('aria-pressed',i===page)
 }
 slots=entries().map(t=>t.id);
 for(const t of entries()){
  let el=$(t.id);
  if(t.host){
   el=document.createElement('section');el.id=t.id;el.className='hosted';el.classList.toggle('framed',!!hostStyle(t));
   const label=document.createElement('b');label.textContent='[ '+t.label.toUpperCase()+' ]';el.appendChild(label);
   const msg=document.createElement('span');msg.textContent=draft?'Android widget · Save to view':'Widget unavailable';el.appendChild(msg);if(!draft)el.classList.add('pendingHost')
  }
  position(el,t);el.inert=!!draft;wall.appendChild(el);
  if(draft){
   const b=button('wall','',()=>editTile(t.id));b.setAttribute('aria-label',t.label||names[t.id]);b.dataset.tile=t.id;
   b.className='cover'+(selected===t.id?' picked':'');position(b,t);
   if(selected===t.id)for(const corner of ['nw','ne','sw','se']){
    const grip=document.createElement('i');grip.dataset.grip=corner;b.appendChild(grip)
   }
   dragTile(b,t.id)
  }
 }
 if(draft){
  const rect=gap(entries());
  if(rect){const b=button('wall','+ Add',()=>catalog());b.className='cover empty';position(b,rect)}
 }else if(!slots.length){
  const b=button('wall','Empty page · Edit widgets',layoutMenu);b.style.cssText='width:100%;height:100%'
 }
 renderTrackers();updateWidgets(new Date());resizeWall();
 if(slots.includes('alarmTile'))$('alarm').textContent=Phone.nextAlarm()+' ↗'
}
function switchPage(i){
 if(i<0||i>=activeLayout().count||pendingWidget)return;
 page=i;selected='';
 if(draft)return editMenu();
 save('page',page);resetHome();drawWall()
}
function layoutMenu(){
 if(draft)return finishEdit(true);
 previousPage=page;draft=JSON.parse(JSON.stringify(layout));
 document.body.classList.add('editing');$('layout').textContent='✓ SAVE';$('close').textContent='[ CANCEL ]';
 for(const el of document.querySelectorAll('header > button:not(#layout),footer,#strip,#command'))el.inert=true;
 editMenu()
}
function finishEdit(commit){
 if(pendingWidget&&commit)return;
 if(commit){layout=draft;save('desks',JSON.stringify(layout));save('page',page)}
 else page=previousPage;
 draft=null;selected='';document.body.classList.remove('editing');
 $('layout').textContent='✎ EDIT';$('close').textContent='[ CLOSE ]';
 for(const el of document.querySelectorAll('header > button,footer,#strip,#command'))el.inert=false;
 panel('');drawWall();keepWidgets()
}
function editPanel(title){panel('layout',title);field.blur();$('items').scrollTop=0}
function choiceRow(options){
 const box=document.createElement('div');box.className='choiceRow';
 for(const [label,fn,on] of options){
  const b=document.createElement('button');b.textContent=label;b.onclick=fn;b.classList.toggle('on',!!on);box.appendChild(b)
 }
 $('items').appendChild(box)
}
function editMenu(){
 selected='';drawWall();editPanel('EDIT / '+titles[page].toUpperCase());
 note('Drag a corner to resize. Align rows spaces widgets evenly. Cancel restores the previous layout.');
 choiceRow([1,2,3].map(n=>[n+' page'+(n===1?'':'s'),()=>{draft.count=n;page=Math.min(page,n-1);editMenu()},draft.count===n]));
 choiceRow([['Align rows',balance],['Snap · '+(draft.snap===false?'Off':'On'),()=>{draft.snap=draft.snap===false;editMenu()},draft.snap!==false]]);
 action('+ Add widget',()=>catalog());
 action('+ Android app widgets',()=>widgetPicker());
 action('Restore this page’s layout',()=>{draft.pages[page]=preset(page);editMenu()})
}
function catalog(replace=''){
 if(!draft)return;
 selected=replace;drawWall();editPanel(replace?'REPLACE WIDGET':'ADD WIDGET');
 const old=entries().find(t=>t.id===replace);
 const rect=old||gap(entries());
 if(!rect){note('Turn Snap off and shrink a widget, or replace one.');action('‹ Back',editMenu);return}
 const available=Object.keys(names).filter(id=>!slots.includes(id));
 const group=document.createElement('div');group.className='catalog';
 for(const id of available){
  const b=document.createElement('button');b.textContent='+ '+names[id];
  b.onclick=()=>{
   const {x,y,w,h}=rect;draft.pages[page]=entries().filter(t=>t!==old).concat({id,x,y,w,h});editTile(id)
  };group.appendChild(b)
 }
 $('items').appendChild(group);action('‹ Back',editMenu)
}
function editTile(id){
 if(!draft)return;
 const t=entries().find(t=>t.id===id);if(!t)return;
 selected=id;drawWall();editPanel((t.label||names[id]).toUpperCase());
 note('Drag a bright corner. Snap keeps shared edges together.');
 noteSize(t);
 action('Text, color & style',()=>tileStyle(t));
 choiceRow([['Replace',()=>catalog(id)],['App widgets',()=>widgetPicker('',id)]]);
 action('− Remove from this page',()=>{draft.pages[page]=entries().filter(x=>x.id!==id);editMenu()});
 action('‹ Page options',editMenu)
}
function noteSize(t){
 let el=$('measure');if(!el){el=document.createElement('p');el.id='measure';$('items').appendChild(el)}
 el.textContent=(t.w/10)+'% wide · '+(t.h/10)+'% high'
}
// A growing edge can trim its neighbors, but never below their minimum.
function stretch(list,id,corner,dx,dy){
 const out=list.map(t=>({...t})),a=out.find(t=>t.id===id);
 for(const [axis,len,back,delta,min] of [['x','w',corner.includes('w'),dx,minW],['y','h',corner.includes('n'),dy,minH]]){
  const cross=axis==='x'?'y':'x',span=cross==='x'?'w':'h';
  const peers=out.filter(t=>t!==a&&t[cross]<a[cross]+a[span]&&t[cross]+t[span]>a[cross]);
  const start=a[axis],end=start+a[len];
  const desired=snapEdge((back?start:end)+delta,list,id,axis,len);
  if(back){
   const left=peers.filter(t=>t[axis]+t[len]<=start);
   const edge=clip(desired,Math.max(0,...left.map(t=>t[axis]+min)),end-min);
   a[axis]=edge;a[len]=end-edge;
   for(const t of left){
    const joined=activeLayout().snap!==false&&t[axis]+t[len]===start&&t[cross]>=a[cross]&&t[cross]+t[span]<=a[cross]+a[span];
    t[len]=joined?edge-t[axis]:Math.min(t[len],edge-t[axis])
   }
  }else{
   const right=peers.filter(t=>t[axis]>=end);
   const edge=clip(desired,start+min,Math.min(1000,...right.map(t=>t[axis]+t[len]-min)));
   a[len]=edge-start;
   for(const t of right){
    const joined=activeLayout().snap!==false&&t[axis]===end&&t[cross]>=a[cross]&&t[cross]+t[span]<=a[cross]+a[span];
    if(joined||t[axis]<edge){t[len]-=edge-t[axis];t[axis]=edge}
   }
  }
 }
 return out
}
function dragTile(button,id){
 button.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary)return;
  const rect=$('wall').getBoundingClientRect(),start=entries(),t=start.find(a=>a.id===id),corner=e.target.dataset.grip;
  let moved=false,next=start;
  button.setPointerCapture(e.pointerId);
  button.onpointermove=v=>{
   if(v.pointerId!==e.pointerId||!draft)return;
   const dx=v.clientX-e.clientX,dy=v.clientY-e.clientY;
   if(!moved&&Math.hypot(dx,dy)<4)return;
   moved=true;
   if(corner){
    next=stretch(start,id,corner,dx*1000/rect.width,dy*1000/rect.height);
    for(const tile of next){
     position($(tile.id),tile);position(document.querySelector('[data-tile="'+tile.id+'"]'),tile);sizeText($(tile.id))
    }
    noteSize(next.find(a=>a.id===id));
    const empty=$('wall').querySelector('.empty');if(empty)empty.hidden=true
   }else{
    const dest={...t,x:snapPosition(t.x+dx*1000/rect.width,start,t,'x','w'),y:snapPosition(t.y+dy*1000/rect.height,start,t,'y','h')};
    const point=wallPoint(v),other=start.find(a=>a!==t&&contains(a,point));
    next=other?start.map(a=>a===t?{...a,...coords(other)}:a===other?{...a,...coords(t)}:a):
     start.some(a=>a!==t&&hit(dest,a))?start:start.map(a=>a===t?dest:a);
    button.style.transform='translate('+dx+'px,'+dy+'px)';button.classList.add('moving');
    button.textContent=other?'Swap':next===start?'No room':'Move'
   }
  };
  const end=v=>{
   button.onpointermove=button.onpointerup=button.onpointercancel=null;
   if(!draft||!moved)return;
   if(v.type==='pointerup')draft.pages[page]=next;
   editTile(id)
  };
  button.onpointerup=button.onpointercancel=end
 }
}
function coords(t){return {x:t.x,y:t.y,w:t.w,h:t.h}}
function wallPoint(e){const r=$('wall').getBoundingClientRect();return {x:(e.clientX-r.left)*1000/r.width,y:(e.clientY-r.top)*1000/r.height}}
function contains(t,p){return p.x>=t.x&&p.y>=t.y&&p.x<t.x+t.w&&p.y<t.y+t.h}
$('layout').onclick=layoutMenu;
new ResizeObserver(resizeWall).observe($('wall'));
drawWall();keepWidgets();

