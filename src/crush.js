let lastTail=-1,foldTime=0;
function clutch(){
 if(phase!==2)return;
 if(!paste.length)return;
 const mid=paste.reduce((p,q)=>[p[0]+q.x/paste.length,p[1]+q.y/paste.length],[0,0]);
 const angle=rand(-.26,.26);
 const cos=Math.cos(angle),sin=Math.sin(angle);
 const axis=foldTime++%2===0?1:-1;
 let shift=0;
 for(const p of paste){
  const x=p.x-mid[0],y=p.y-mid[1],u=x*cos+y*sin,v=y*cos-x*sin;
  const s=axis===1?u:v,k=axis===1?v:u;
  const z=s>.057?.057-(s-.057)*.74:s;
  shift+=z/paste.length;
  p.foldX=.5+(axis===1?z:k*1.015)-p.x;p.foldY=.5+(axis===1?k*1.015:z)-p.y;
  p.vx=0;p.vy=0;p.lift=s>.057?.95:-.24;p.grind=clamp(p.grind+.14)
 }
 for(const p of paste){
  if(axis===1)p.foldX-=shift;else p.foldY-=shift;
  if(reduced){p.x+=p.foldX;p.y+=p.foldY;p.h+=p.lift}
 }
 foldProgress=reduced?1:0;
 for(let c of crumbs)c.size*=.77;
 for(let c of collectibles)if(c.kind!==1&&c.kind!==5&&c.kind!==3)c.r=Math.max(.006,c.r*.89);
 mixed=clamp(mixed+.24);settle=.94;gelChanged=true;
 sound.pan=.5;sound.squish(performance.now()/1000,true);wake()
}
function toPutty(now,fast=false){
 if(phase===2)return;
 if(fast){
  const closed=grid.filter(c=>c.stage<2&&c.solid);
  for(let i=0;i<closed.length;i+=Math.max(1,Math.floor(closed.length/16))){
   const c=closed[i];addChip(c,i===0);
   if(i%2===0)debris(c.x,c.y,0,2)
  }
  sound.pan=.5;sound.crack(now,true);
  sound.play(0,[3.20,.43],.51,.83,.045);
  sound.squish(now,true)
 }
 for(const c of grid)c.stage=2;
 cleared=full;phase=2;foldTime=0;
 $('tip').textContent='拖着揉，双指拉开，松手留形';
 scene.setAttribute('aria-label',names[index]+'软馅，拖动揉捏，双指拉伸，按空格键按压');
 $('smash').querySelector('span').textContent='对折软馅';
 $('smash').title='把软馅叠在一起再揉开';
 $('smash').querySelector('use').setAttribute('href','#s-re');
 pour();wake()
}
function chip(f,now,first=false){
 if(f.lock||phase===2)return;
 sound.pan=f.x;
 const speed=[1.69,1.31,1,.74,.53][recipe.thickness]*props[index].rate*[1,.91,1.18,.86][recipe.shell];
 const t=f.age*speed;
 const local=index===2||index===5||index===11;
 let reach=local?.043:.078;
 if(index===11)reach=.031;
 if(index===1||index===12)reach=.058;
 const stroke=f.travel>.026;
 let radius=first?0:clamp((t-.105)*.52,0,local?reach:.157)+.013;
 if(stroke)radius=Math.max(radius,reach*(.8+.3*speed));
 let nearest=null,near=Infinity,split=false,broken=[];
 function crack(c){
  if(c.stage===2)return;
  c.stage=2;dirty=true;
  if(c.solid){cleared++;broken.push(c)}
 }
 for(const c of grid){
  if(c.stage===2)continue;
  const x=c.x-f.x,y=c.y-f.y;
  let d=(index===3?Math.hypot((x+y)*1.51,(x-y)*(stroke?.22:.39)):index===0?Math.hypot(x*1.24,y*.84):Math.hypot(x,y))*c.weight;
  if(d<near){nearest=c;near=d}
  if(!first&&d<radius&&(t>.109||stroke))crack(c);
  else if(c.stage===0&&d<radius+(local?.048:.06)&&(first||t>.023||stroke)){c.stage=1;split=true;dirty=true}
 }
 if(nearest&&near<.089){
  if(first){
   if(nearest.prev&&nearest.stage===1)crack(nearest);
   else {nearest.prev=true;nearest.stage=1;dirty=true;split=true}
  }else if(t>.165&&near<(local?.064:.078))crack(nearest)
 }
 if(!first&&!f.popped&&!broken.length&&t>.22&&solid(f.x,f.y)){
  let bestCell=null,nearestDistance=.132;
  for(const cell of grid){
   if(!cell.solid||cell.stage===2)continue;
   const d=Math.hypot(cell.x-f.x,cell.y-f.y);
   if(d<nearestDistance){bestCell=cell;nearestDistance=d}
  }
  if(bestCell)crack(bestCell)
 }
 if(broken.length)f.popped=true;
 if(first&&recipe.bag)sound.rustle(now,true);
 if(first&&!broken.length&&near<.092)sound.play(0,[.29,.125],.38,1.09);
 if(split&&!first)sound.crack(now,false);
 if(broken.length){
  const c=broken.find(c=>c.seed)||broken[0];
  for(const b of broken)addChip(b,(cleared===broken.length&&b===c)||b.seed);
  if(now-lastBurst>.049){
   debris(c.x,c.y,0,Math.min(7,broken.length+2));
   if(index!==12)debris(c.x,c.y,1,[1,2,5][recipe.juiciness],f.dx*4,f.dy*4);
   if(index===12||index===1)snow(c.x,c.y,index===12);
   lastBurst=now
  }
  if(index===4&&f.x>.60&&now-lastTail>.21){
   debris(.124,.243,1,8,-.36,-.1);lastTail=now;
   tethers.push({x:.124,y:.242,age:0,len:0})
  }
  if(index===2)fxTouch(c.x,c.y,now);
  sound.crack(now,true);shake=reduced?0:.006;
  if(now-f.lastWet>.22){sound.squish(now,true);f.lastWet=now}
  if(phase===0){phase=1;$('tip').textContent=index===5||index===0||index===9?'戳戳滚出来的小颗粒':'继续揉开脆皮，捏完就能拉伸'}
  if(cleared>=full*.915)toPutty(now)
 }else if(!split&&near>.073&&(first||f.rub>.093||now-f.lastWet>.63)){
  f.rub=0;f.lastWet=now;fxTouch(f.x,f.y,now);
  sound.squish(now,false);
  if(now-lastBurst>.15){debris(f.x,f.y,1,[1,2,5][recipe.juiciness],f.dx*3,f.dy*3);lastBurst=now}
 }
}
function snow(x,y,white){
 for(let i=0;i<6;i++){
  const q={x:clamp(x+rand(-.058,.058)),y:clamp(y+rand(-.058,.058)),sx:x,sy:y,size:rand(.002,.013),w:rand(.6,1),angle:rand(0,6.28),dust:white};
  crumbs.push(q)
 }
 if(crumbs.length>120)crumbs.splice(0,crumbs.length-120)
}

