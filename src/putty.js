// Plastic, cohesive particle sheet. Its rest lengths creep independently of the moving surface.
// The sampled density is used for both finger picking and shading, including pulled-out lobes.
let gelCanvas=$('slime');
const N=184,PX=N*N;
const rho=new Float32Array(PX),uu=new Float32Array(PX),vv=new Float32Array(PX),elev=new Float32Array(PX);
const texture=new Uint8Array(PX*4);
let paste=[],bonds=[],gelDraw,settle=0,mixed=0,gelChanged=false,foldProgress=1;
const buckets=new Int32Array(34*34),link=new Int32Array(1024);
function doughHit(x,y){
 if(x<0||y<0||x>=1||y>=1)return false;
 return rho[Math.floor(x*N)+N*Math.floor(y*N)]>.77
}
function releaseGel(){
 paste=[];bonds=[];settle=0;mixed=0;gelChanged=false;foldProgress=1;rho.fill(0);
 gelCanvas.hidden=true;$('toy').hidden=false
}
function pour(){
 const spacing=.041,dy=spacing*.866;
 let row=0;
 for(let y=.045;y<.966;y+=dy,row++){
  for(let x=.036+(row%2)*spacing*.5;x<.974;x+=spacing){
   if(!solid(x,y))continue;
   const p={x:.5+.91*(x-.5),y:.5+.91*(y-.5),u:x,v:y,vx:0,vy:0,h:0,grind:0};
   for(let o of paste){
    const l=dist(o,p);
    if(l<.044)bonds.push({p,o,len:l,home:l})
   }
   paste.push(p)
  }
 }
 settle=.82;gelChanged=true;
 if(!gelDraw){
  try{gelDraw=fluidRenderer()}catch(e){
   const swap=gelCanvas.cloneNode(false);gelCanvas.replaceWith(swap);gelCanvas=swap;gelDraw=simpleGel()
  }
 }
 gelDraw.set(pourTexture);
 for(const p of collectibles)pin(p);
 let every=Math.ceil(crumbs.length/64);
 crumbs=crumbs.filter((p,i)=>i%every===0);
 for(const p of crumbs)pin(p);
 for(const f of fingers.values()){f.soft=true;f.age=0;f.rub=0;f.lock=null;f.grip=[];grasp(f)}
 gelCanvas.hidden=false;$('toy').hidden=true;
 sampleGel();gelDraw.paint()
}
function nearestMass(x,y){
 let found=null,near=10;
 for(let p of paste){let d=sq(p.x-x)+sq(p.y-y);if(d<near){found=p;near=d}}
 return found
}
function pin(c){
 c.follow=nearestMass(c.x,c.y);
 if(c.follow){c.x=c.follow.x;c.y=c.follow.y}
}
function grasp(f){
 foldProgress=1;
 f.grip=[];
 for(let p of paste){
  const d=dist(p,f);
  if(d<.18)f.grip.push({p,w:sq(1-sq(d/.18)),ox:p.x-f.x,oy:p.y-f.y})
 }
 if(!f.grip.length){const p=nearestMass(f.x,f.y);if(p)f.grip.push({p,w:.9,ox:0,oy:0})}
 settle=1
}
function squeeze(f,dx,dy){
 const len=Math.hypot(dx,dy);
 if(len<.00001)return;
 const c=recipe.fill,fac=[.87,1,.96,.81,.99][c],width=[.228,.217,.189,.161,.198][c];
 const strain=Math.min(1,len/.025);
 for(let p of paste){
  const x=p.x-f.x,y=p.y-f.y,dist2=x*x+y*y;
  const w=Math.exp(-dist2/(width*width))*.79*fac;
  // Lateral contraction makes necks, release leaves the relaxed fold intact.
  const cross=(dx*y-dy*x)/(len+.0001);
  p.x+=w*(dx+.44*dy*cross);p.y+=w*(dy-.44*dx*cross);
  p.vx+=dx*w*.084;p.vy+=dy*w*.084;
  p.grind=clamp(p.grind+w*len*1.5);
  p.h=clamp(p.h+strain*w*(.16*(dx*x+dy*y)/len-.012),-.5,.6)
 }
 for(const g of f.grip){
  const p=g.p;
  p.x+=clamp((f.x+dx+g.ox*.73-p.x)*g.w*.65,-.024,.024);
  p.y+=clamp((f.y+dy+g.oy*.73-p.y)*g.w*.65,-.024,.024);
 }
 for(const c of crumbs){
  if(c.size>.002&&dist(c,f)<.152)c.size*=Math.exp(-len*3.24)
 }
 mixed=clamp(mixed+len*.159);settle=.86;gelChanged=true;relax(2)
}
// Bonds hold a piece together, while contacts keep distant layers from collapsing into each other.
function separate(bag){
 const gap=recipe.fill===3?.031:.029,limit=gap*gap;
 buckets.fill(-1);
 for(let i=0;i<paste.length;i++){
  const p=paste[i];
  p.x=clamp(p.x,bag,1-bag);p.y=clamp(p.y,bag,1-bag);
  const a=1+(p.x*32|0)+34*(1+(p.y*32|0));
  for(let start=a-35;start<=a+33;start+=34){
   for(let cell=start;cell<start+3;cell++){
    for(let j=buckets[cell];j>=0;j=link[j]){
     const q=paste[j];let x=p.x-q.x,y=p.y-q.y,s=x*x+y*y;
     if(s>=limit)continue;
     if(s<1e-12){x=i%2?1e-5:-1e-5;y=j%2?1e-5:-1e-5;s=2e-10}
     const push=.37*(gap/Math.sqrt(s)-1);
     p.x+=x*push;p.y+=y*push;q.x-=x*push;q.y-=y*push
    }
   }
  }
  link[i]=buckets[a];buckets[a]=i
 }
}
function relax(count){
 const rate=recipe.fill===3?.12:.08,maximum=recipe.fill===3?.057:.065;
 const bag=recipe.bag===2?.105:recipe.bag===1?.083:.056;
 for(let k=0;k<count;k++){
  for(const b of bonds){
   const {p,o}=b,dx=o.x-p.x,dy=o.y-p.y,d=Math.sqrt(dx*dx+dy*dy)+.000001;
   b.len=clamp(b.len+rate*(d-b.len),b.home*.67,maximum);
   const coeff=(d>maximum?.425:d<b.home*.51?.39:.094);
   const m=(d-b.len)/d*coeff;
   p.x+=dx*m;p.y+=dy*m;o.x-=dx*m;o.y-=dy*m
  }
  separate(bag);
  for(let p of paste){p.x=clamp(p.x,bag,1-bag);p.y=clamp(p.y,bag,1-bag)}
 }
}
function advanceGel(dt){
 const n=Math.min(5,Math.ceil(dt/.017)),t=dt*60/n;
 for(let step=0;step<n;step++){
  if(foldProgress<1){
   const old=foldProgress;
   foldProgress=clamp(old+dt/(.32*n));
   const f=(Math.cos(old*Math.PI)-Math.cos(foldProgress*Math.PI))*.5;
   for(const p of paste){
    p.x+=p.foldX*f;p.y+=p.foldY*f;p.h+=p.lift*f
   }
  }
  for(const p of paste){
   p.x+=p.vx*t;p.y+=p.vy*t;p.vx*=.69;p.vy*=.69;
   p.h*=Math.pow(.92,t);
   for(const f of fingers.values()){
    if(!f.soft||f.lock)continue;
    const x=p.x-f.x,y=p.y-f.y,m=(x*x+y*y)/.020;
    if(m>6.5)continue;
    const press=Math.exp(-m*1.16),rim=Math.exp(-sq(m-1.35)*1.47);
    const impulse=Math.exp(-9*f.age)*t*press;
    p.x+=x*.131*impulse;p.y+=y*.131*impulse;
    p.h+=(-.68*press+.32*rim-p.h)*.41;
    p.grind=clamp(p.grind+.006*t*press)
   }
  }
  relax(2)
 }
 settle=Math.max(0,settle-dt);sampleGel();gelDraw.paint();gelChanged=false
}
function sampleGel(){
 rho.fill(0);uu.fill(0);vv.fill(0);elev.fill(0);
 const radius=.088*N,sc=1/(radius*radius);
 for(const p of paste){
  const x=p.x*N,y=p.y*N;
  const top=Math.max(0,Math.floor(y-radius)),bottom=Math.min(N-1,Math.ceil(y+radius)),
     left=Math.max(0,Math.floor(x-radius)),right=Math.min(N-1,Math.ceil(x+radius));
  for(let j=top;j<=bottom;j++){
   const row=1-(j-y)*(j-y)*sc;
   if(row<=0)continue;
   for(let i=left;i<=right;i++){
    const a=row-(i-x)*(i-x)*sc;if(a<=0)continue;
    const w=a*a*a*a,k=j*N+i;rho[k]+=w;uu[k]+=w*p.u;vv[k]+=w*p.v;elev[k]+=w*p.h
   }
  }
 }
 for(let i=0,j=0;i<PX;i++,j+=4){
  const d=rho[i];
  if(d<.025){texture[j]=texture[j+1]=texture[j+2]=texture[j+3]=0;continue}
  let height=(1-Math.exp(-d*.33))*(1+.6*elev[i]/d);
  texture[j]=clamp(height)*255;texture[j+1]=clamp(uu[i]/d)*255;texture[j+2]=clamp(vv[i]/d)*255;texture[j+3]=clamp((d-.5)*2)*255
 }
}
function fluidRenderer(){
 gelCanvas.width=gelCanvas.height=W;
 const gl=gelCanvas.getContext('webgl',{antialias:false,alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:true,depth:false});
 if(!gl)return simpleGel();
 const prog=gl.createProgram();
 function shader(type,code){
  const sh=gl.createShader(type);gl.shaderSource(sh,code);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(prog,sh)
 }
 shader(gl.VERTEX_SHADER,'attribute vec2 point;varying vec2 v;void main(){v=point;gl_Position=vec4(2.*point.x-1.,1.-2.*point.y,0.,1.);}');
 shader(gl.FRAGMENT_SHADER,`precision highp float;
 varying vec2 v;
 uniform sampler2D field,material;
 uniform vec3 tint,shellTint;
 uniform float mixin,matte;
 float h(vec2 q){return texture2D(field,q).r;}
 void main(){
 vec4 f=texture2D(field,v);if(f.a<.008)discard;
 vec2 e=vec2(.007,0.);
 vec2 normalS=vec2(h(v-e)-h(v+e),h(v-e.yx)-h(v+e.yx));
 vec3 n=normalize(vec3(normalS*5.3,1.));
 vec2 uv=mix(f.gb,v,.16)+n.xy*.045;
 float fold=sin((uv.x*19.+uv.y*5.+f.r*7.)+2.25*sin(uv.y*15.+f.r));
 uv+=mixin*.032*vec2(fold,sin(uv.x*19.+f.r*8.));
 vec3 base=texture2D(material,clamp(uv,.023,.977)).rgb;
 float brightness=dot(base,vec3(.27,.64,.09));
 vec3 cream=mix(base,tint*(.76+.36*brightness),(.25+.37*mixin)*(.52+.48*fold));
 cream=mix(cream,mix(mix(tint,shellTint,.46),base,.34),.56*mixin);
 vec3 l=normalize(vec3(-.53,-.68,.71)),vdir=vec3(0.,0.,1.);
 float diff=dot(l,n);
 float edge=1.-smoothstep(.22,.65,f.r);
 vec3 rgb=cream*(.76+.31*diff+.11*f.r-.084*edge);
 float spec=pow(max(0.,dot(n,normalize(l+vdir))),41.);
 float rim=pow(1.-n.z,2.);
 float glint=pow(max(0.,dot(n,normalize(vec3(.61,.46,.74)))),85.);
 rgb=mix(rgb,vec3(1.,.997,.974),(.51*spec+.3*glint+.39*rim)*(1.-matte));
 rgb+=vec3(.03,.017,.01)*max(0.,diff);
 gl_FragColor=vec4(rgb,smoothstep(.04,.91,f.a));}`);
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);
 const a=gl.getAttribLocation(prog,'point'),loc=name=>gl.getUniformLocation(prog,name);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);
 gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(a);
 for(const [i,n] of ['field','material'].entries()){
  gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  for(let t of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,t,gl.LINEAR);
  for(let t of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,t,gl.CLAMP_TO_EDGE);
  gl.uniform1i(loc(n),i)
 }
 const mixLoc=loc('mixin'),m=loc('matte'),tint=loc('tint');
 return {set(bitmap){
  gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bitmap);
  gl.uniform3fv(tint,props[index].cut);
  const hue=recipe.custom&&recipe.shell!==modes[index][0]?['#b4e7ff','#ffdfbf','#f6ad30','#6c3525'][recipe.shell]:colors[index][1];
  gl.uniform3fv(loc('shellTint'),[1,3,5].map(i=>parseInt(hue.slice(i,i+2),16)/255));
  gl.uniform1f(m,[.04,.35,.19,.83,0][recipe.fill])
 },paint(){
  gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,texture);
  gl.uniform1f(mixLoc,mixed);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
 }}
}
function simpleGel(){
 gelCanvas.width=gelCanvas.height=N;
 const ctx=gelCanvas.getContext('2d'),pixels=ctx.createImageData(N,N),dst=pixels.data;let src;
 return {set(bitmap){src=bitmap.getContext('2d').getImageData(0,0,W,W).data},paint(){
 for(let i=0;i<texture.length;i+=4){
  dst[i+3]=texture[i+3];if(!texture[i+3])continue;
  const j=(Math.floor(texture[i+1]*(W-1)/255)+W*Math.floor(texture[i+2]*(W-1)/255))*4;
  const g=.84+texture[i]/1150+.003*(texture[i+4]+texture[i+N*4]-texture[i-4]-texture[i-N*4]);
  for(let c=0;c<3;c++)dst[i+c]=(src[j+c]*(1-.38*mixed)+props[index].cut[c]*255*.38*mixed)*g
 }ctx.putImageData(pixels,0,0)
 }}
}

