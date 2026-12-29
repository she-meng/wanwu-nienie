function software(c){
 c.width=c.height=W;
 const ctx=c.getContext('2d'),cache=board(W),b=cache.getContext('2d');
 return {mode:'canvas',
  set(){dirty=true},resize(){},
  draw(t){
   if(dirty){b.clearRect(0,0,W,W);b.drawImage(materials[index].core,0,0,W,W);b.drawImage(shell,0,0)}
   ctx.clearRect(0,0,W,W);const d=dents[0];
   if(!d){ctx.drawImage(cache,0,0);return}
   ctx.save();ctx.translate(W/2,W/2);ctx.scale(1+d.pow*.03,1-d.pow*.025);ctx.translate(-W/2,-W/2);
   ctx.drawImage(cache,0,0);
   for(const p of dents){
    let x=p.x*W,y=p.y*W,r=p.size*W;
    ctx.save();ctx.beginPath();ctx.arc(x,y,r*1.37,0,Math.PI*2);ctx.clip();
    ctx.clearRect(0,0,W,W);
    for(let i=20;i>0;i--){
     const k=i/20,s=1+p.pow*(.095-.33*Math.exp(-3*k*k));
     ctx.save();ctx.beginPath();ctx.arc(x,y,r*1.4*k,0,Math.PI*2);ctx.clip();
     ctx.translate(x+p.dx*p.pow*W*(1-k),y+p.dy*p.pow*W*(1-k));ctx.scale(s,s);ctx.drawImage(cache,-x,-y);ctx.restore()
    }
    ctx.globalCompositeOperation='source-atop';ctx.globalAlpha=clamp(p.pow);
    let g=ctx.createRadialGradient(x-r*.17,y-r*.23,r*.09,x,y,r*1.29);
    g.addColorStop(0,'#83304072');g.addColorStop(.49,'#96303f29');g.addColorStop(.78,'#fff9eb55');g.addColorStop(1,'#fff0');ctx.fillStyle=g;ctx.fillRect(0,0,W,W);ctx.restore()
   }
   ctx.restore()
  }
 }
}
let renderer;
function prepare(){
 try{return makeRenderer()}catch(e){
  console.warn(e.message);const c=toy.cloneNode(false);toy.replaceWith(c);return software(c)
 }
}
renderer=prepare();
toy.addEventListener('webglcontextlost',e=>{e.preventDefault();releaseAll()});
toy.addEventListener('webglcontextrestored',()=>{renderer=prepare();if(ready){renderer.set(materials[index]);wake()}});


