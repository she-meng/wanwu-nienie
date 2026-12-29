function restoreSkin(){
 const line=W/900,open=new Path2D(),split=new Path2D();
 for(let c of grid){if(c.stage===1)split.addPath(c.path);else if(c.stage===2)open.addPath(c.path)}
 if(renderer.mode==='webgl'){
  skin.save();skin.lineJoin='round';skin.lineCap='round';
  skin.fillStyle=cleared===full?'#00ff00':'#000';skin.fillRect(0,0,W,W);
  if(cleared!==full){
   skin.lineWidth=2.64*line;skin.strokeStyle='#ff0000';skin.stroke(split);
   skin.fillStyle=skin.strokeStyle='#00ff00';skin.fill(open);skin.lineWidth=1.55;skin.stroke(open)
  }
  skin.restore();return
 }
 fallbackSkin()
}
// Portable physical material swatches for small, ballistic splinters, pearls and syrup.
const sprites={};
function pearlSprite(i){
 if(sprites[i])return sprites[i];
 const S=108,c=board(S),ctx=c.getContext('2d'),pixels=ctx.createImageData(S,S);
 const tint=[[235,208,200],[108,32,166],[233,128,3],[80,179,123],[193,21,12],[211,201,89],[121,216,242],[214,219,215],[250,200,115],[101,173,225],[234,154,49],[197,17,44],[189,223,244]][i];
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){
  let a=(x+.5)/54-1,b=(y+.5)/54-1,r=Math.sqrt(a*a+b*b),p=4*(y*S+x);
  if(r>1)continue;
  const z=Math.sqrt(1-r*r),d=clamp(.53*z-.45*a-.7*b),angle=Math.atan2(b,a);
  const refl=(u,v,w,h)=>Math.exp(-sq((a-u)/w)-sq((b-v)/h));
  const spot=refl(-.33,-.46,.18,.13)+.68*refl(-.045,-.5,.053,.051);
  const strip=refl(.75,-.255,.05,.218)+.48*refl(-.72,.12,.035,.164);
  for(let ch=0;ch<3;ch++){
   let tone;
   if(i===0){
    const spectral=[0,2.23,4.28][ch];
    const nacre=13*Math.cos(9*z+spectral+angle*.94)+4*Math.sin(39*z+spectral+angle*3);
    tone=tint[ch]*(.51+.44*d+.18*z)+nacre+41*refl(.2,.62,.68,.24)+58*refl(.49,.53,.2,.13);
    tone+=36*(1-z)+26*Math.sin(z*6.2)*Math.cos(angle*2)
   }else if(i===5){
    tone=tint[ch]*(.62+.46*d)+10*z+22*Math.sin(z*4.1)+2*Math.sin(a*35)*Math.cos(b*44);
    tone-=58*refl(.2,-.48,.082,.054)
   }else{
    const caustic=refl(.334,.47,.38,.251);
    tone=tint[ch]*(.54+.35*d+.47*z+.45*caustic)+38*caustic+29*refl(.42,.674,.35,.086)+62*Math.pow(1-z,4)
   }
   const spec=i===5?.22:1;
   tone+=spec*(spot*241+strip*125+53*refl(-.36,-.47,.38,.36));
   pixels.data[p+ch]=tone
  }
  pixels.data[p+3]=255*clamp((1-r)*54)
 }
 ctx.putImageData(pixels,0,0);sprites[i]=c;return c
}
function debris(x,y,kind,amount,aim=0,speed=0){
 const juice=levels.juiciness,profile=props[index],seed=kind&&(index===0||index===5);
 if(!kind&&index===4)amount+=3;
 for(let i=0;i<amount;i++){
  const angle=rand(0,Math.PI*2),power=rand(.093,.52)*(reduced?.47:1),wet=kind===1;
  let vx=power*Math.cos(angle),vy=power*Math.sin(angle)-.112;
  if(wet){vx=vx*profile.flow+aim*.47;vy=vy*profile.flow+speed*.47}
  const orb=seed&&(i===0||Math.random()<.56);
  const size=orb?rand(.018,.041):wet?rand(.006,.022):rand(.005,.024);
  const rad=size*(wet?[.83,1,1.2][juice]:index===4?.64:1);
  const duration=rand(.52,.96)*(orb?1.4:wet?1.04:.88);
  let sx=clamp(x+rand(-.023,.023),rad,1-rad),sy=clamp(y+rand(-.023,.023),rad,1-rad);
  if(!solid(sx,sy)){sx=x;sy=y}
  const verts=[];
  for(let j=0;j<5;j++){let t=j*1.25664;verts.push([Math.cos(t)*rand(.53,1.48),Math.sin(t)*rand(.62,1.28)])}
  fragments.push({x,y,sx,sy,ox:x,oy:y,vx,vy,rad,duration,age:0,z:0,vz:rand(.22,.67),rot:angle,spin:rand(-13,13),kind,orb,verts,stretch:rand(.56,1.17),bounces:0})
 }
 if(fragments.length>100)fragments.splice(0,fragments.length-100)
}
function paintParticles(dt){
 const L=bits.width/1.58;
 fx.setTransform(1,0,0,1,0,0);fx.clearRect(0,0,bits.width,bits.height);if(!fragments.length)return;
 fx.setTransform(L,0,0,L,L*.29,L*.29);
 const cs=colors[index],cut=props[index].cut.map(x=>Math.round(255*x)),gel=pearlSprite(index);let next=[];
 for(let p of fragments){
  p.age+=dt;
  if(p.age>=p.duration)continue;
  const a=p.age/p.duration;
  p.vy+=dt*(p.orb?.37:p.kind===1?.67:1.16);
  if(p.kind&&!p.orb){p.vx*=Math.exp(-dt*1.35);p.vy*=Math.exp(-dt*.48)}
  p.x+=dt*p.vx;p.y+=dt*p.vy;
  p.z+=p.vz*dt-.89*dt*dt;p.vz-=dt*1.78;
  if(p.z<0){p.z=0;p.vz*=-1*(p.orb?.46:.16);p.vx*=p.orb?.88:.54;p.vy*=.67;p.bounces++}
  let r=p.rad*(1+.16*Math.sin(a*Math.PI))*(1-Math.pow(a,4)*.49);
  let ty=p.y-p.z*.68;
  fx.save();fx.globalAlpha=clamp((1-a)*3.7);
  fx.save();fx.globalAlpha*=.32*clamp(1-p.z*6);fx.translate(p.x+.008+p.z*.22,p.y+.009);
  fx.scale(r*1.3,r*.71);
  const shadow=fx.createRadialGradient(0,0,0,0,0,1);shadow.addColorStop(0,'#421807');shadow.addColorStop(1,'#42180700');
  fx.fillStyle=shadow;fx.fillRect(-1,-1,2,2);fx.restore();
  const stretch=index===2?.89:index===4?.67:.49;
  if(!p.orb&&p.kind===1&&a<stretch&&p.rad>.009){
   const dx=p.x-p.ox,dy=ty-p.oy,len=Math.hypot(dx,dy);
   fx.save();fx.translate(p.ox,p.oy);fx.rotate(Math.atan2(dy,dx));
   const k=r*Math.pow(clamp(1-a/stretch),1.48);
   const gradient=fx.createLinearGradient(0,-k,0,k);
   gradient.addColorStop(0,cs[0]);gradient.addColorStop(.27,cs[1]);gradient.addColorStop(.33,cs[2]);gradient.addColorStop(.45,cs[1]);gradient.addColorStop(.86,cs[0]);gradient.addColorStop(1,cs[3]);
   fx.fillStyle=gradient;
   fx.beginPath();fx.moveTo(0,-k*1.45);
   fx.bezierCurveTo(len*.33,k*.31,len*.82,-k*.13,len,-r*.95);
   fx.lineTo(len,r*.95);fx.bezierCurveTo(len*.75,-k*.26,len*.44,k*.02,0,k*1.56);
   fx.bezierCurveTo(-k*1.43,k*1.55,-k*1.43,-k*1.55,0,-k*1.45);fx.fill();fx.restore()
  }
  fx.translate(p.x,ty);fx.scale(r,r);
  if(p.kind===1){
   if(!p.orb){
    const direction=Math.atan2(p.vy-p.vz*.68,p.vx);
    fx.rotate(direction);fx.scale(1+Math.min(.86,Math.hypot(p.vx,p.vy)*1.45)*(1-a),.92);fx.rotate(-direction)
   }
   if(p.orb&&index===5){fx.rotate(p.rot+a*.8);fx.scale(.8,1)}
   fx.drawImage(gel,-1,-1,2,2)
  }else{
   fx.rotate(p.rot+p.age*p.spin);
   const flip=Math.cos(p.age*p.spin*1.52),top=Math.abs(flip);
   fx.scale(p.stretch,.18+.82*top);
   fx.beginPath();p.verts.forEach(([u,v],i)=>i?fx.lineTo(u,v):fx.moveTo(u,v));fx.closePath();
   fx.fillStyle='rgb('+cut.join(',')+')';fx.fill();
   fx.lineWidth=.115;fx.strokeStyle='rgba(64,22,12,.63)';fx.stroke();
   if(flip>0){
    fx.clip();
    const src=p.rad*W*2.52;
    fx.drawImage(flat,p.sx*W-src*.5,p.sy*W-src*.5,src,src,-1.38,-1.47,2.76,2.72);
    fx.fillStyle='rgba(255,252,240,'+(.21*(1-top))+')';fx.fill()
   }
  }
  fx.restore();next.push(p)
 }
 fragments=next
}

