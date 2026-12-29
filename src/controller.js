function wake(){
 if(!waitFrame)waitFrame=requestAnimationFrame(frame)
}
function frame(ts){
 waitFrame=0;if(!ready)return;
 const now=ts*.001,dt=prevTime?clamp(now-prevTime,.001,.175):.016;prevTime=now;
 const steps=Math.ceil(dt/.017),step=dt/steps;
 for(const d of dents){
  if(d.down&&d.soft){
   d.age+=dt;
   if(!d.lock&&now-d.lastWet>.55&&d.age<.79){sound.pan=d.x;sound.squish(now);d.lastWet=now}
  }else if(d.down&&!d.lock){
   if(solid(d.x,d.y))d.age+=dt;
   if(now-d.last>.03&&solid(d.x,d.y)){
    chip(d,now);d.last=now
   }
  }
  let target=d.down&&(d.soft||solid(d.x,d.y))?(.76+.15*Math.sin(d.age*9)+.09*Math.cos(d.age*13)):0;
  for(let i=0;i<steps;i++){d.vel+=(target-d.pow)*step*[331,227,311,282][recipe.shell];d.vel*=Math.exp(-step*[15,12,16,14][recipe.shell]);d.pow+=d.vel*step}
  d.size=.124+clamp(d.age,0,.74)*.048+.015*clamp(d.travel);
  d.dx*=Math.exp(-dt*6.7);d.dy*=Math.exp(-dt*6.7);
 }
 dents=dents.filter(d=>d.down||Math.abs(d.pow)>.004||Math.abs(d.vel)>.025);
 if(phase===2){
  if(settle>0||dents.length||gelChanged)advanceGel(dt)
 }else{
  if(dirty)restoreSkin();
  if(dirty||dents.length||!resting)renderer.draw(now);
 }
 resting=!dents.length;dirty=false;
 const animate=finishBits(dt);
 paintParticles(dt);
 if(recipe.bag)film();
 shake*=Math.exp(-dt*19);
 const w=Math.max(0,...dents.map(d=>d.pow));
 layer.style.transform=phase!==2&&(dents.length||shake>.0004)?'translate('+(reduced?0:Math.cos(now*96)*shake*70)+'%,'+(w*.73)+'%) scale('+(1+w*.017)+','+(1-w*.027)+')':'';
 if(animate||settle>0||dents.length||fragments.length||shake>.0004)wake();else prevTime=0
}
function local(e){
 const b=scene.getBoundingClientRect();
 return {x:(e.clientX-b.left)/b.width,y:(e.clientY-b.top)/b.height}
}
function start(id,p){
 if(!ready||fingers.size>=4||fingers.has(id))return false;
 const prize=findPrize(p);
 if(!prize&&!(phase===2?doughHit(p.x,p.y):solid(p.x,p.y)))return false;
 sound.pan=p.x;sound.unlock();
 $('app').classList.add('touching');
 let now=performance.now()*.001;
 const f={...p,age:0,last:now,lastWet:now-.22,travel:0,rub:0,dx:0,dy:0,pow:.09,size:.128,vel:3.4,down:true};
 fingers.set(id,f);dents.unshift(f);
 if(dents.length>4){
  for(let k=dents.length-1;k>=0;k--)if(!dents[k].down){dents.splice(k,1);break}
 }
 f.soft=phase===2;
 if(prize){f.lock=prize;pressPrize(prize,now)}
 if(f.soft){
  grasp(f);fxTouch(f.x,f.y,now);
  if(!prize)sound.squish(now,true);
  if(recipe.bag)sound.rustle(now,true)
 }else if(!prize)chip(f,now,true);
 wake();return true
}
function move(id,p){
 const f=fingers.get(id);if(!f)return;
 p.x=clamp(p.x,-.03,1.03);p.y=clamp(p.y,-.03,1.03);
 let len=dist(p,f),now=performance.now()*.001;
 const dx=p.x-f.x,dy=p.y-f.y;
 f.dx=clamp(f.dx+dx*.89,-.12,.12);f.dy=clamp(f.dy+dy*.89,-.12,.12);
 if(f.lock&&(f.lockTravel=(f.lockTravel||0)+len)>.012){f.lock=null;if(f.soft)grasp(f)}
 const steps=Math.ceil(len/.018);
 for(let i=0;i<steps;i++){
  if(f.soft){
   if(!f.lock)squeeze(f,dx/steps,dy/steps);
   f.x+=dx/steps;f.y+=dy/steps;f.rub+=len/steps;sound.pan=f.x;
   if(f.rub>.064){
    f.rub=0;fxTouch(f.x,f.y,now);sound.squish(now);
    if(recipe.bag||recipe.fill===2||recipe.fill===3)sound.rustle(now,!!recipe.bag);
    if(recipe.fill===4&&now-lastBurst>.096){
     lastBurst=now;debris(f.x,f.y,1,3);sound.play(1,[.11,.16],.63,1.69)
    }
   }
   continue
  }
  f.x+=dx/steps;f.y+=dy/steps;
  if(solid(f.x,f.y)){
   f.travel+=len/steps;f.rub+=len/steps;
   // Pressure follows the hand. Sweeping a path relieves pressure at the previous point.
   f.age*=Math.exp(-len/steps*13);
   if(len>.003)chip(f,now)
  }else{f.age=0;f.travel=0;f.rub=0}
 }
 wake()
}
function end(id,cancelled=false){
 const f=fingers.get(id);if(!f)return;f.down=false;fingers.delete(id);
 if(!fingers.size)$('app').classList.remove('touching');
 if(f.soft){settle=.88;f.grip=[]}
 if(index===2&&!cancelled&&(phase===2?doughHit(f.x,f.y):solid(f.x,f.y)))tethers.push({x:f.x,y:f.y,age:0,len:0});
 if(typeof id==='number'&&scene.hasPointerCapture&&scene.hasPointerCapture(id))scene.releasePointerCapture(id);
 if(f.age<.095){f.pow=Math.max(.42,f.pow);f.vel=2}
 wake()
}
function releaseAll(){
 for(let id of [...fingers.keys()])end(id,true);
 sound.stop();wake()
}
scene.addEventListener('pointerdown',e=>{
 if(e.target.closest('button')||e.button!==0)return;
 if(start(e.pointerId,local(e))){if(scene.setPointerCapture)scene.setPointerCapture(e.pointerId);e.preventDefault()}
});
scene.addEventListener('pointermove',e=>move(e.pointerId,local(e)));
for(const k of ['pointerup','pointercancel','lostpointercapture'])scene.addEventListener(k,e=>end(e.pointerId,k!=='pointerup'));
scene.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('blur',releaseAll);
document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseAll()});
function keyPoint(){let best={x:.5,y:.5};if(solid(.5,.5))return best;let min=2;for(let g of grid)if(g.solid&&Math.hypot(g.x-.5,g.y-.5)<min){min=Math.hypot(g.x-.5,g.y-.5);best={x:g.x,y:g.y}}return best}
