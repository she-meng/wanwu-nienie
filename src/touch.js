function addChip(c,force=false){
 if(!c.solid)return;
 const size=rand(.008,.026)*(index===1?1.25:index===12?.75:1);
 const x=c.x,y=c.y;
 crumbs.push({x,y,sx:x,sy:y,angle:index===3?rand(-.95,-.62):Math.random()*6.28,size,w:index===3?rand(1.7,2.7):rand(.6,1.3)});
 if(crumbs.length>97)crumbs.shift();
 if((c.seed||force||Math.random()<.25)&&collectibles.length<24){
  let kind=recipe.mix;
  if(c.seed)kind=5;
  if(kind===-1)return;
  const r=[.017,.039,.026,.022,.013,.041][kind]*rand(.78,1.19);
  collectibles.push({kind,x,y,r,angle:rand(0,6.28),age:0,pop:false,vx:rand(-.085,.085),vy:rand(-.075,.042),z:.04})
 }
}
function findPrize(p){
 return collectibles.find(c=>!c.pop&&(c.kind===1||c.kind===3||c.kind===5)&&dist(c,p)<c.r+.017)
}
function pressPrize(c,now){
 c.pop=true;flashes.push({x:c.x,y:c.y,r:c.r,t:0});
 debris(c.x,c.y,1,5);sound.pan=c.x;sound.play(2,[1.865,.265],.54,1.22);sound.play(1,[.119,.241],.8,1.33,.026);wake()
}
function fxTouch(x,y,now){
 let grind=false;
 for(let p of crumbs){
  if(p.size>.002&&Math.hypot(p.x-x,p.y-y)<.087){grind=true;p.size*=.67;p.angle+=.32}
 }
 if(grind)sound.rustle(now);
 if(index===2&&now-lastGoo>.1){
  tethers.push({x,y,len:0,age:0});lastGoo=now
 }
}
function layerContext(c){
 const z=c.canvas.width/1.58;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,c.canvas.width,c.canvas.height);c.setTransform(z,0,0,z,.29*z,.29*z)
}
function finishBits(dt){
 const g=over;layerContext(g);let active=false;
 for(const p of crumbs){
  if(p.follow){p.x=p.follow.x;p.y=p.follow.y}
  if(p.size<.0015)continue;
  g.save();g.translate(p.x,p.y);g.rotate(p.angle);g.scale(p.size*p.w,p.size);
  g.globalAlpha=phase===2?.72:.91;
  g.beginPath();g.moveTo(-1,-.83);g.lineTo(.62,-.63);g.lineTo(.92,.33);g.lineTo(-.19,1);g.closePath();
  g.fillStyle=index===12?'#fff':'#50362696';g.fill();g.clip();
  const span=p.size*W*2;
  if(p.dust){
   const icy=g.createLinearGradient(-1,-1,1,1);icy.addColorStop(0,'white');icy.addColorStop(.6,'#f0fbff');icy.addColorStop(1,'#b3cedf');
   g.fillStyle=icy;g.fillRect(-1,-1,2,2)
  }else g.drawImage(flat,p.sx*W-span/2,p.sy*W-span/2,span,span,-1,-1,2,1.86);
  g.lineWidth=.16;g.strokeStyle='#fff9eb9c';g.stroke();g.restore()
 }
 for(const c of collectibles){
  c.age+=dt;if(c.pop)continue;
  if(c.follow){c.x=c.follow.x;c.y=c.follow.y}
  else if(c.age<1.2){
   c.x=clamp(c.x+c.vx*dt,.053,.947);c.y=clamp(c.y+c.vy*dt,.064,.946);
   c.vy+=dt*.16;c.vx*=Math.exp(-3*dt);c.vy*=Math.exp(-4*dt);active=true
  }
  g.save();g.translate(c.x,c.y-Math.abs(Math.sin(c.age*10))*.063*Math.exp(-5*c.age));
  g.scale(c.r,c.r);
  if(c.kind===1||c.kind===5||c.kind===3){
   let rad=g.createRadialGradient(.22,.37,0,.22,.37,1.21);
   rad.addColorStop(0,'#301808a8');rad.addColorStop(1,'#492b1300');g.fillStyle=rad;g.fillRect(-1,-.93,2.5,2.5);
   if(c.kind===5){g.rotate(c.angle*.35);g.scale(.85,1)}
   if(c.kind===1)g.drawImage(sheets[4],635,630,610,610,-1.1,-1.1,2.2,2.2);
   else g.drawImage(pearlSprite(c.kind===5?5:11),-1,-1,2,2)
  }else{
   g.rotate(c.angle+(c.follow?c.follow.grind*3:0));
   const color=g.createLinearGradient(-1,-1,1,1);
   if(c.kind===2){
    const lily=index===6,buried=c.follow?clamp(.18+.49*c.follow.grind+mixed*.34):0;
    g.globalAlpha=1-buried*.85;
    g.scale(.68+.15*Math.sin(c.angle*4),.88);
    color.addColorStop(0,lily?'#abcec8':'#e17c8a');color.addColorStop(.27,'#fffffc');
    color.addColorStop(.51,lily?'#f8f8e7':'#ffccd9');color.addColorStop(.81,lily?'#c9d8b2':'#e797aa');color.addColorStop(1,lily?'#749d78':'#c06175');
    g.beginPath();g.moveTo(.09,1.34);g.bezierCurveTo(-1.43,.07,-1.02,-1.43,.06,-.96);g.bezierCurveTo(1.36,-1.3,1,.23,.09,1.34);g.closePath();
    g.save();g.translate(.07,.14);g.fillStyle='#23454c38';g.fill();g.restore();
    g.fillStyle=color;g.fill();g.clip();
    for(let j=-2;j<=2;j++){
     g.beginPath();g.moveTo(.09,1.27);g.quadraticCurveTo(.2+j*.47,.14,j*.26-.12,-1.03);
     g.strokeStyle=j===0?'#ffffffe0':'#80996a36';g.lineWidth=j===0?.09:.038;g.stroke()
    }
   }else{
    const colors=c.kind===0?['#8f4906','#fff4a8','#d39318','#fff9bd']:['#8067c7','#e9f7ff','#7fc4ce','#ffcff4'];
    colors.forEach((a,i)=>color.addColorStop(i/3,a));g.fillStyle=color;
    g.beginPath();for(let k=0;k<8;k++){let a=k*.785,r=k%2?.65:1.2;g.lineTo(Math.sin(a)*r,Math.cos(a)*r)}g.closePath();g.fill()
   }
  }g.restore()
 }
 collectibles=collectibles.filter(c=>!c.pop);
 for(const t of tethers){
  t.age+=dt;let q=t.age/.81;if(q>1)continue;active=true;
  const jam=index===4,x=t.x+(jam?-.064:.032)*Math.sin(q*2.9),y=t.y+.184*q*q;
  g.save();g.lineCap='round';
  g.beginPath();g.moveTo(t.x,t.y);g.quadraticCurveTo(x-.02,y-.045*q,x,y);
  g.strokeStyle=jam?'#a80b2b':'#cc6704';g.lineWidth=(jam?.031:.017)*(1-q);g.stroke();
  g.strokeStyle=jam?'#ef3e4c':'#ffd665';g.lineWidth=(jam?.019:.009)*(1-q);g.stroke();
  g.strokeStyle='#fff9cf';g.lineWidth=.002*(1-q);g.stroke();
  const s=(jam?.032:.023)*clamp((1-q)*4);g.drawImage(pearlSprite(jam?4:2),x-s,y-s,s*2,s*2);g.restore()
 }
 tethers=tethers.filter(t=>t.age<.81);
 for(let m of flashes){
  m.t+=dt;g.save();g.globalAlpha=clamp(1-m.t*4);g.strokeStyle='#fffff3';g.lineWidth=.004;g.beginPath();g.arc(m.x,m.y,m.r+m.t*.36,0,Math.PI*2);g.stroke();g.restore();active=true
 }
 flashes=flashes.filter(m=>m.t<.25);
 return active
}
function wrapModel(){
 bagLines=[];
 for(let j=0;j<4;j++)for(let n=0;n<17;n++)bagLines.push({j,x:rand(.064,.94),length:rand(.02,.19),dx:rand(-.07,.07),a:rand(.18,.53)});
 plastic.canvas.width=plastic.canvas.height=extras.width=extras.height=990;
 film()
}
function film(){
 const c=plastic;layerContext(c);
 if(recipe.bag===0)return;
 const tight=recipe.bag===2,edge=tight?.018:-.036,len=1-edge*2;
 c.save();c.beginPath();c.roundRect(edge,edge,len,len,tight?.065:.035);
 const gradient=c.createLinearGradient(0,0,.75,1);
 for(const [at,col] of [[0,'#e5f1f478'],[.22,'#ffffff03'],[.25,'#ffffff26'],[.285,'#ffffff00'],[.64,'#ffffff08'],[.69,'#ffffff28'],[.73,'#ffffff04'],[1,'#a9bcca47']])gradient.addColorStop(at,col);
 c.fillStyle=gradient;c.fill();c.lineWidth=.0035;c.strokeStyle='#7489855b';c.stroke();c.clip();
 for(let i=0;i<7;i++){
  c.strokeStyle=i%2?'#fff9':'#4d69642d';c.lineWidth=i%2?.002:.001;
  c.beginPath();c.roundRect(edge+i*.003,edge+i*.005,len-i*.006,len-i*.01,.028);c.stroke()
 }
 for(const l of bagLines){
  c.save();c.translate(.5,.5);c.rotate(l.j*1.5708);c.translate(-.5,-.5);
  c.globalAlpha=l.a;c.beginPath();c.moveTo(l.x,edge);
  c.quadraticCurveTo(l.x+l.dx*.25,edge+.04,l.x+l.dx,edge+l.length);
  c.lineTo(l.x+.012,edge);c.fillStyle='#fff';c.fill();c.strokeStyle='#4c676334';c.lineWidth=.0014;c.stroke();c.restore()
 }
 if(tight){
  c.globalAlpha=.22;c.filter='blur(2px)';c.globalCompositeOperation='screen';
  c.drawImage(phase===2?gelCanvas:$('toy'),.009,.006,.982,.988);c.filter='none';c.globalAlpha=1
 }
 for(const f of dents){
  c.save();c.translate(f.x,f.y);c.globalAlpha=clamp(f.pow)*.52;c.lineWidth=.003;c.strokeStyle='#fff';
  for(let i=0;i<8;i++){
   c.rotate(.82);c.beginPath();c.moveTo(.049,0);c.quadraticCurveTo(.105,.02,.206+.036*Math.sin(i),-.02);c.stroke()
  }c.restore()
 }
 c.restore()
}

