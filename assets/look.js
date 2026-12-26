'use strict';
const palette={
 CRT:['#ffb337',-123],Arctic:['#6acfff',62],Cyber:['#eb80ff',143],Mono:['#f5f5f5',0],Green:['#42f994',0],Ice:['#54defd',48],Amber:['#ffc75c',-107],
 Lilac:['#c0a1ff',113],Rose:['#ff88b5',-176],White:['#e4efed',0]
};
const look=Object.assign({color:'Green',text:100,skin:1,pet:true},JSON.parse(get('appearance')||'{}'));
const accent=t=>palette[t?.color||look.color][0],hostStyle=t=>t.skin??look.skin;
function tintVars(el,name){
 const [color,angle]=palette[name];
 const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
 const mix=(k,white=0)=>'rgb('+rgb.map(x=>Math.round(x*k+white)).join(',')+')';
 for(const [key,v] of Object.entries({fg:color,line:mix(.55),soft:mix(.65,84),shade:mix(.14),dim:mix(.29),bg:mix(.022,2),artTint:['White','Mono'].includes(name)?'grayscale(1)':'hue-rotate('+angle+'deg)'}))
  el.style.setProperty('--'+key,v)
}
function paintTile(el,t){
 const name=t?.color||look.color;
 if(el.dataset.palette!==name){el.dataset.palette=name;tintVars(el,name)}
}
function applyLook(){
 document.body.classList.toggle('retro',look.color==='CRT');
 tintVars(document.documentElement,look.color);
 document.documentElement.style.setProperty('--scale',look.text/100);
 save('appearance',JSON.stringify(look));
 if(typeof resizeWall==='function'&&$('wall').children.length)resizeWall();
 petState()
}
function optionsColor(name,choose){
 const row=document.createElement('div');row.className='swatches';
 for(const k of Object.keys(palette)){
  const b=document.createElement('button');b.style.color=palette[k][0];b.textContent=(name===k?'✓ ':'')+k;b.onclick=()=>choose(k);row.appendChild(b)
 }
 $('items').appendChild(row)
}
function textScale(n,change){
 const row=document.createElement('label');row.className='fontSize';
 const desc=document.createElement('span');desc.textContent='Text '+n+'%';
 const bar=document.createElement('input');bar.type='range';bar.min=80;bar.max=130;bar.step=5;bar.value=n;
 bar.oninput=()=>{desc.textContent='Text '+bar.value+'%';change(+bar.value)};
 row.append(desc,bar);$('items').appendChild(row)
}
function skinOptions(value,change){
 choiceRow(['Original','Terminal','Invert'].map((k,i)=>[k,()=>change(i),value===i]))
}
function appearance(){
 panel('look','APPEARANCE');
 textScale(look.text,n=>{look.text=n;applyLook()});
 optionsColor(look.color,k=>{look.color=k;applyLook();appearance()});
 action(companion.name+' · '+companion.kind+'  '+(look.pet?'On':'Off'),petMenu);
 note('Android widget style');
 skinOptions(look.skin,i=>{look.skin=i;applyLook();drawWall();appearance()});
 action('Restore appearance defaults',()=>{Object.assign(look,{color:'Green',text:100,pet:true,skin:1});applyLook();drawWall();appearance()})
}
function tileStyle(t){
 editPanel('WIDGET STYLE');
 textScale(t.font||look.text,v=>{t.font=v;sizeText($(t.id))});
 optionsColor(t.color||look.color,k=>{t.color=k;drawWall();tileStyle(t)});
 if(t.host){
  skinOptions(hostStyle(t),i=>{t.skin=i;drawWall();tileStyle(t)});
  note('Text size controls the title. The app supplies the content. Save to see the tint.')
 }
 action('Use global style',()=>{delete t.font;delete t.color;delete t.skin;drawWall();tileStyle(t)});
 action('‹ Back',()=>editTile(t.id))
}
function snapEdge(value,list,id,axis,len){
 if(activeLayout().snap===false)return Math.round(value);
 let closest=null,distance=24;
 const guides=[0,250,333,500,667,750,1000];
 for(const t of list)if(t.id!==id)guides.push(t[axis],t[axis]+t[len]);
 for(const v of guides)if(Math.abs(value-v)<=distance){closest=v;distance=Math.abs(value-v)}
 return closest??Math.round(value/25)*25
}
function snapPosition(value,list,t,axis,len){
 const a=snapEdge(value,list,t.id,axis,len),b=snapEdge(value+t[len],list,t.id,axis,len)-t[len];
 return clip(Math.abs(value-a)<=Math.abs(value-b)?a:b,0,1000-t[len])
}
function balance(){
 if(!draft)return;
 const list=entries().slice().sort((a,b)=>a.y-b.y||a.x-b.x);
 if(!list.length)return;
 const rows=list.length<=2?1:2;
 const first=Math.ceil(list.length/rows);
 for(let i=0;i<rows;i++){
  const row=list.slice(i*first,(i+1)*first).sort((a,b)=>a.x-b.x);
  row.forEach((t,j)=>{
   t.x=Math.round(j*1000/row.length);t.w=Math.round((j+1)*1000/row.length)-t.x;
   t.y=i*1000/rows;t.h=1000/rows
  })
 }
 editMenu()
}
// Pip rests between short walks. All frames are drawn on a 22 × 18 pixel grid.
const pet=$('pet'),ctx=pet.querySelector('canvas').getContext('2d');
let petTimer,petX=0,petDirection=1,petStep=0,petRun=0;
function cat(pose='rest'){
 const fg=accent(),bg='#03100d';
 ctx.clearRect(0,0,22,18);
 ctx.save();
 if(petDirection<0){ctx.translate(22,0);ctx.scale(-1,1)}
 const box=(x,y,w,h,c=fg)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 const sleep=pose==='sleep',walk=pose==='walk',happy=pose==='happy';
 ctx.translate(0,happy?-2:walk&&petStep%2?-1:0);
 box(4,10,13,6);box(6,9,8,1);
 box(2,12,3,2);box(1,9,2,4);box(petStep%2?0:2,8,2,2);
 if(sleep){
  box(10,10,10,6);box(11,8,2,3);box(17,8,2,3);
  box(12,13,2,1,bg);box(17,13,2,1,bg);box(3,3,3,1);box(4,4,1,1);box(3,5,3,1)
 }else{
  box(10,6,10,7);box(11,3,2,4);box(17,3,2,4);box(13,5,4,2);
  box(12,8,2,pose==='blink'||happy?1:2,bg);box(17,8,2,pose==='blink'||happy?1:2,bg);box(15,10,1,1,bg);
  box(9,11,2,1);box(20,11,2,1)
 }
 const stride=walk?(petStep%2?1:-1):0;
 box(5+stride,15,3,2);box(14-stride,15,3,2);
 dressPet(box,pose,fg,bg);
 if(happy){box(4,4,2,1,'#ff88ab');box(3,3,4,1,'#ff88ab');box(3,2,1,1,'#ff88ab');box(6,2,1,1,'#ff88ab')}
 ctx.restore()
}
function stopPet(){clearTimeout(petTimer)}
function petState(){
 stopPet();pet.hidden=!look.pet;pet.setAttribute('aria-label','Pet '+companion.name);
 if(!look.pet||document.body.classList.contains('paused'))return;
 const hour=new Date().getHours();
 if((hour>=23||hour<6)&&until<=Date.now()||get('mode')==='Low Power'||matchMedia('(prefers-reduced-motion: reduce)').matches){cat('sleep');return}
 cat();petTimer=setTimeout(petIdle,3500)
}
function petIdle(){
 if(!petRun){
  if(Math.random()<.55){cat('blink');petTimer=setTimeout(petState,150);return}
  petRun=6+Math.floor(Math.random()*9)
 }
 const limit=Math.max(0,$('petLane').clientWidth-pet.offsetWidth);
 if(petX>=limit)petDirection=-1;
 if(petX<=0)petDirection=1;
 petX=Math.min(limit,Math.max(0,petX+petDirection*3));
 pet.style.transform='translateX('+petX+'px)';petStep++;cat('walk');
 petTimer=setTimeout(--petRun?petIdle:petState,160)
}
pet.onclick=()=>{stopPet();cat('happy');petTimer=setTimeout(petState,1300)};
applyLook();
