// A triangulated, material-dependent surface. Edge distance gives a rounded cross-section.
function sculpt(surface,type){
 const n=144,N=n+1;
 const t=board(N),ctx=t.getContext('2d',{willReadFrequently:true});ctx.drawImage(surface,0,0,N,N);
 const rgba=ctx.getImageData(0,0,N,N).data,dist=new Float32Array(N*N),z=new Float32Array(N*N);
 for(let i=0;i<dist.length;i++)dist[i]=rgba[i*4+3]<105?0:999;
 for(let s of [1,-1]){
  const start=s>0?1:n-1,end=s>0?n:0;
  for(let y=start;y!==end;y+=s)for(let x=start;x!==end;x+=s){
   const i=y*N+x;
   dist[i]=Math.min(dist[i],1+dist[i-s],1+dist[i-s*N],1.414+dist[i-s*N-1],1.414+dist[i-s*N+1])
  }
 }
 const v=new Float32Array(N*N*4),tri=[];
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
  const id=j*N+i,x=i/n,y=j/n,X=x-.5,Y=y-.5,d=dist[id]/N;
  const b=id*4,l=.00392*(.27*rgba[b]+.62*rgba[b+1]+.11*rgba[b+2]);
  const dome=Math.sqrt(clamp(1-sq(1-d*2.46))),edge=clamp(d*25),r=Math.hypot(X,Y),a=Math.atan2(X,.916-y);
  let h=0;
  switch(type){
   case 0:h=dome*(.156+.016*Math.cos(a*54))+.009*l;break;
   case 1:h=.137*dome-.084*Math.exp(-r*r*24)+.065*l;break;
   case 2:h=.116*(1-Math.exp(-d*41))+.045*(.5+y)+.018*l;break;
   case 3:h=.223*dome+.066*l;break;
   case 4:h=.149*dome+.032*l;break;
   case 5:{
    h=.152*dome+.025*l-.017*y;
    for(const seed of lotus){
     const r=sq((x-seed.x)/.055)+sq((y-seed.y)/.046);
     if(r<2)h+=.032*Math.sqrt(clamp(1-r))-.008*Math.exp(-sq((r-1)*3.7))
    }
    break;
   }
   case 6:h=.154*(1-Math.exp(-d*45))+.057*(.5-Y)+.007*l;break;
   case 7:h=.033+.105*Math.pow(clamp(r/.432),3)+.012*l;break;
   case 8:h=.127*(1-Math.exp(-d*52))+.037*(1-y)+.014*l;break;
   case 9:h=dome*.216+.043*l;break;
   case 10:h=.066*dome+.042*l+.026*Math.exp(-sq((r-.33)/.04));break;
   case 11:h=.268*dome+.021*l;break;
   case 12:h=.18*dome+.065*l;break;
  }
  z[id]=Math.max(.001,h)*edge;
  v[b]=x;v[b+1]=y;v[b+3]=edge;
  if(i<n&&j<n)tri.push(id,id+1,id+N,id+1,id+N+1,id+N)
 }
 for(let i=0;i<z.length;i++){
  v[i*4+2]=(i<N||i>=N*n)?0:z[i]*.5+.125*(z[i-1]+z[i+1]+z[i-N]+z[i+N])
 }
 return {v,tri:new Uint16Array(tri)}
}
function makeRenderer(){
 const gl=toy.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:true,depth:true,stencil:false});
 if(!gl||!gl.getExtension('OES_standard_derivatives')){if(!gl)return software(toy);throw Error('normal derivatives unavailable')}
 const vs=`precision highp float;
 attribute vec4 vertex;
 varying vec2 uv;
 varying vec3 world;
 varying vec3 rest;
 varying vec3 response;
 uniform vec4 fingers[4];
 uniform vec2 pull[4];
 uniform vec4 body;
 uniform float softened;
 void main(){
  uv=vertex.xy;
  vec3 v=vertex.xyz;rest=v;
  float press=0.,bulge=0.;
  vec2 drag=vec2(0.);
  for(int k=0;k<4;k++){
   vec4 touch=fingers[k];if(abs(touch.z)<.001)continue;
   vec2 d=uv-touch.xy;float a=dot(d,d)/(touch.w*touch.w);
   float center=exp(-a*1.38),wide=exp(-a*.34);
   float rim=exp(-1.55*(a-1.4)*(a-1.4));
   float force=touch.z;
   v.xy+=force*(d*(.19*wide-.42*center)+pull[k]*wide*.56);
   v.xy+=force*(uv-.5)*vec2(.062,-.038)*wide;
   drag+=pull[k]*wide*force;
   press+=center*force;bulge+=force*rim;
  }
  float pliability=mix(body.x,1.12,softened);
  float h=clamp(v.z*5.8,.13,1.);
  float dent=press*min(v.z*.8,.125)*pliability;
  float displacement=bulge*h*.024*pliability;
  v.z=max(.002,v.z*(1.-softened*.30)-dent+displacement);
  v.xy=mix(uv,v.xy,clamp(.36+h*.74,.48,1.)*pliability);
  v.y-=.13*(v.z-rest.z);
  v.xy=.5+(v.xy-.5)*(1.+(v.z-rest.z)*.16);
  v.xy+=vec2(.016*sin(uv.y*8.7+uv.x*2.2),.021*sin(uv.x*6.28+1.8)+.007)*softened*vertex.w;
  world=v;response=vec3(press,drag);
  gl_Position=vec4(2.*v.x-1.,1.-2.*v.y,.6-2.*v.z,1.);
 }`;
 const fs=`#extension GL_OES_standard_derivatives : enable
 precision highp float;
 varying vec2 uv;
 varying vec3 world;
 varying vec3 rest;
 varying vec3 response;
 uniform sampler2D picture, gel, damage;
 uniform vec4 body;
 uniform vec3 cutColor;
 uniform float time;
 uniform float thick;
 uniform float crackStrength;
 vec3 normal(vec3 v){return normalize(cross(dFdy(v),dFdx(v)));}
 float openAt(vec2 t){return texture2D(damage,t).g;}
 void main(){
  vec3 normalNow=normal(world),normalOld=normal(rest);
  vec4 base=texture2D(picture,uv);
  if(base.a<.01)discard;
  vec2 wear=texture2D(damage,uv).rg;
  float press=clamp(response.x,0.,1.3);
  vec3 N=normalNow;
  vec3 L=normalize(vec3(-.54,-.74,.92));
  float value=dot(N,L)-dot(normalOld,L);
  float h=thick;
  vec2 d=vec2(.52,.84);
  vec2 scale=d*h;
  float lightCut=openAt(uv-scale);
  float darkCut=openAt(uv+scale);
  float spill=1.-openAt(uv-scale*2.6);
  float rim=max(0.,wear.g-lightCut);
  float farRim=max(0.,wear.g-darkCut);
  float shine=max(0.,darkCut-wear.g);
  float wet=wear.g;
  vec2 delta=normalNow.xy-normalOld.xy;
  vec2 flow=uv-response.yz*.3-delta*(.023+.014*body.w);
  flow+=vec2(sin(uv.y*41.+time*3.),cos(uv.x*33.-time*2.))*.012*press*body.w;
  vec3 syrup=texture2D(gel,clamp(flow,.001,.999)).rgb;
  float dry=1.-wear.g;
  float strength=mix(.64,.31,body.y)*crackStrength;
  vec3 top=base.rgb*(1.-wear.r*strength);
  top+=vec3(.26,.21,.17)*clamp(texture2D(damage,uv+scale*.35).r-wear.r,0.,1.)*crackStrength;
  top+=shine*vec3(.19,.14,.09);
  vec3 filling=syrup*(1.-.33*spill-.13*rim);
  vec3 side=mix(cutColor,texture2D(picture,uv-scale*1.2).rgb,.38);
  filling=mix(filling,side*.59,clamp(rim,0.,1.));
  filling=mix(filling,side*1.13,farRim*.73);
  vec3 rgb=mix(top,filling,wet);
  float gloss=mix(body.z,.97,wet);
  vec3 halfVector=normalize(L+vec3(0.,0.,1.));
  float spec=pow(max(0.,dot(N,halfVector)),mix(14.,57.,gloss));
  float spec0=pow(max(0.,dot(normalOld,halfVector)),mix(14.,57.,gloss));
  float shineDelta=max(0.,spec-spec0)*gloss;
  rgb*=clamp(1.+.44*value-press*.145,.48,1.42);
  rgb=mix(rgb,vec3(1.,.99,.96),.38*shineDelta);
  float satin=clamp((1.-N.z)*.18*body.z,0.,.1);
  rgb+=vec3(.29,.17,.28)*satin;
  gl_FragColor=vec4(rgb,base.a);
 }`;
 const prog=gl.createProgram();
 function compile(kind,code){
  const s=gl.createShader(kind);gl.shaderSource(s,code);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(prog,s)
 }
 compile(gl.VERTEX_SHADER,vs);compile(gl.FRAGMENT_SHADER,fs);
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 const loc=name=>gl.getUniformLocation(prog,name),coords=gl.getAttribLocation(prog,'vertex');
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.enableVertexAttribArray(coords);gl.vertexAttribPointer(coords,4,gl.FLOAT,false,0,0);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
 const f=loc('fingers[0]'),pl=loc('pull[0]'),time=loc('time'),body=loc('body'),color=loc('cutColor'),thick=loc('thick');
 const tex=['picture','gel','damage'].map((name,i)=>{
  const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);
  for(const dim of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,dim,gl.CLAMP_TO_EDGE);
  for(const dim of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,dim,gl.LINEAR);
  gl.uniform1i(loc(name),i);return t
 });
 let initialized=false,count=0;
 const soften=loc('softened'),contrast=loc('crackStrength');
 function upload(i,canvas){
  gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex[i]);
  if(i===2&&initialized)gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,canvas);
  else{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);if(i===2)initialized=true}
 }
 const positions=new Float32Array(16),pulls=new Float32Array(8);
 return {
  mode:'webgl',
  resize(size){if(toy.width===size)return;toy.width=toy.height=size;gl.viewport(0,0,size,size)},
  set(mat){
   const geometry=mat.geometry;
   gl.bufferData(gl.ARRAY_BUFFER,geometry.v,gl.STATIC_DRAW);
   gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,geometry.tri,gl.STATIC_DRAW);count=geometry.tri.length;
   upload(0,mat.shell);upload(1,mat.core);
   const matl=[...props[index].mat];matl[0]*=[.84,1.22,1,.92][recipe.shell];matl[2]=recipe.custom?[.95,.46,.84,.7][recipe.shell]:matl[2];
   gl.uniform4fv(body,matl);gl.uniform3fv(color,props[index].cut);
   gl.uniform1f(contrast,[.96,1,.51,.84,.48,.44,.69,.86,.62,.81,.83,.65,.56][index]);
   dirty=true
  },
  draw(t){
   if(dirty)upload(2,shell);
   positions.fill(0);pulls.fill(0);
   dents.forEach((d,i)=>{if(i<4){positions.set([d.x,d.y,d.pow,d.size],i*4);pulls.set([d.dx,d.dy],i*2)}});
   gl.uniform4fv(f,positions);gl.uniform2fv(pl,pulls);gl.uniform1f(time,t%240);
   gl.uniform1f(thick,[.0025,.0042,.0074,.012,.0155][levels.thickness]*props[index].wall);
   gl.uniform1f(soften,clamp(cleared/Math.max(full,1))**2);
   gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0)
  }
 }
}

