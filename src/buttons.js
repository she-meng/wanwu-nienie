function choose(i){
 if(!ready)return;
 releaseAll();releaseGel();dents=[];fragments=[];collectibles=[];crumbs=[];tethers=[];flashes=[];
 shake=0;phase=0;lastBurst=lastGoo=lastTail=-1;resting=false;index=i;
 recipe=customs[i]||fresh(i);levels.thickness=recipe.thickness;levels.juiciness=recipe.juiciness;
 materials=[];materials[i]=makeModel(i);
 layer.style.transform='';layer.classList.remove('enter');void layer.offsetWidth;layer.classList.add('enter');
 $('name').textContent=names[i];
 $('tip').textContent=recipe.custom?[settings[0][2][recipe.shell],settings[2][2][recipe.fill],settings[4][2][recipe.bag]].join(' · '):presets[i];
 $('smash').title='直接进入揉捏';$('smash').querySelector('span').textContent='一键捏碎';$('smash').querySelector('use').setAttribute('href','#s-burst');
 scene.setAttribute('aria-label',names[i]+'，轻按或滑动捏碎脆皮，按空格键也可以捏');
 document.querySelectorAll('[data-idx]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.idx===index)));
 visit(i);
 const b=bg[index];
 $('wash').style.background='radial-gradient(ellipse at 47% 39%,'+b[0]+' 0%,'+b[1]+' 38%,'+b[2]+' 80%,'+b[3]+' 100%)';
 read.clearRect(0,0,168,168);read.drawImage(materials[index].shell,0,0,168,168);dots=read.getImageData(0,0,168,168).data;
 fc.clearRect(0,0,W,W);fc.imageSmoothingQuality='high';fc.drawImage(materials[index].shell,0,0,W,W);
 partition();renderer.set(materials[index]);dirty=true;paintParticles(0);wrapModel();wake()
}
function cycle(direction){choose(order[(order.indexOf(index)+direction+order.length)%order.length])}
$('prev').onclick=()=>cycle(-1);$('next').onclick=()=>cycle(1);$('reset').onclick=()=>choose(index);
$('smash').onclick=()=>{
 if(!ready)return;
 releaseAll();sound.unlock();
 if(phase===2)clutch();else toPutty(performance.now()*.001,true)
};
$('sound').onclick=()=>{sound.pan=.5;sound.set(sound.enabled?0:sound.previous);if(sound.enabled){sound.unlock();sound.play(1,[.133,.23],.57,1.23)}};
$('volume').oninput=e=>{sound.set(+e.target.value/100);sound.unlock()};
$('volume').onchange=()=>{sound.pan=.5;sound.play(0,[.385,.228],.81)};
function focusMode(on){
 $('app').classList.toggle('focusing',on);$('leave').hidden=!on;
 for(let node of document.querySelectorAll('.fade'))node.inert=on;
 $('focus').setAttribute('aria-pressed',String(on));if(on)scene.focus({preventScroll:true})
}
$('focus').onclick=()=>focusMode(true);$('leave').onclick=()=>focusMode(false);
for(let d of [options,$('catalog')]){
 d.querySelector('.close').onclick=()=>d.close();
 d.addEventListener('click',e=>{if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})
}
function checkSettings(){
 for(const btn of $('mixer').querySelectorAll('[data-group]'))btn.setAttribute('aria-pressed',String(draft[btn.dataset.group]===+btn.value))
}
for(const [key,label,choices] of settings){
 const part=document.createElement('section');part.className='group';
 const title=document.createElement('strong');title.textContent=label;part.append(title);
 const bar=document.createElement('div');bar.id=key;bar.setAttribute('role','group');bar.setAttribute('aria-label',label);
 choices.forEach((txt,j)=>{
  const b=document.createElement('button');b.value=j;b.dataset.group=key;b.textContent=txt;
  b.onclick=()=>{
   draft[key]=key==='mix'&&draft[key]===j?-1:j;draft.custom=true;checkSettings();
   sound.unlock();sound.pan=.5;
   if(key==='thickness'||key==='shell')sound.play(draft.shell===0?2:0,draft.shell===0?[.266,.284]:[1.71,.3],.47,[1.31,1.15,1,.88,.74][draft.thickness]);
   else if(key==='bag')sound.rustle(performance.now()*.001,true);
   else sound.play(1,[.134,.29],.61,[1,.88,1.19,.72,1.54][draft.fill])
  };
  bar.append(b)
 });
 part.append(bar);$('mixer').append(part)
}
$('tune').onclick=()=>{if(!ready)return;releaseAll();draft={...recipe};checkSettings();options.showModal();options.scrollTop=0};
$('natural').onclick=()=>{draft=fresh(index);checkSettings()};
$('apply').onclick=()=>{customs[index]={...draft};options.close();choose(index)};
$('book').onclick=()=>{if(!ready)return;releaseAll();$('catalog').showModal();$('shelf').querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest'})};
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||options.open||$('catalog').open||!ready)return;
 if(e.code==='Space'||(e.code==='Enter'&&e.target===scene)){
  if(e.target.closest('button,input'))return;
  e.preventDefault();if(!e.repeat){
   let q=keyPoint();if(phase===2){const p=nearestMass(.5,.5);q={x:p.x,y:p.y}}
   start('key',q)
  }
 }else if(!e.repeat){
  if(e.key==='ArrowLeft')cycle(-1);
  if(e.key==='ArrowRight')cycle(1);
  if(e.code==='KeyR')choose(index);
  if(e.code==='KeyM')$('sound').click();
  if(e.key==='Escape')focusMode(false)
 }
});
window.addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='Enter')end('key')});
window.addEventListener('resize',()=>{if(ready)visit(index)});
boot().catch(e=>{console.error(e);$('tip').textContent='载入失败，请用新版浏览器打开'});

