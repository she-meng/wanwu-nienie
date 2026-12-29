props.push(
 {title:'冰封铃兰',mat:[.82,.19,.98,1.12],cut:[.64,.94,.98],wall:1.18,rate:.98,pitch:1,flow:.92,color:['#33819f','#a2e2ea','#efffff','#17586f'],bg:['#fffef8','#e9f5f2','#d6e9e7','#c3dee2']},
 {title:'冰裂纹青瓷',mat:[.61,.09,.93,.81],cut:[.77,.88,.83],wall:1.19,rate:.86,pitch:1.18,flow:.62,color:['#749c99','#d6e3da','#ffffff','#3f706c'],bg:['#fffef9','#f5f6ee','#e7ede2','#d6e5de']},
 {title:'焦糖布蕾',mat:[.94,.16,.76,.74],cut:[1,.84,.48],wall:.49,rate:1.35,pitch:.87,flow:.61,color:['#d89840','#ffda83','#fff3dc','#904115'],bg:['#fffcf9','#fff5de','#faead0','#f2dfc2']},
 {title:'海盐珍珠蚌',mat:[.78,.17,.72,1.3],cut:[.65,.82,.91],wall:1.42,rate:.81,pitch:.91,flow:.82,color:['#355d93','#8dc4de','#ebf9ff','#214476'],bg:['#fcfffd','#eaf6fb','#dce7f3','#cbdde6']},
 {title:'玫瑰封蜡',mat:[.92,.12,.89,.6],cut:[.9,.25,.23],wall:.95,rate:.93,pitch:.83,flow:.56,color:['#8c4317','#ebb742','#fff6b9','#652712'],bg:['#fffdf9','#fdf4eb','#f5e1dc','#efd6cf']},
 {title:'冰糖杨梅',mat:[.95,.08,.99,1.16],cut:[1,.52,.41],wall:.68,rate:1.3,pitch:1.13,flow:1,color:['#a31739','#f24d62','#ffcad2','#790c23'],bg:['#fffdfa','#fff4f0','#fae3e6','#f1d6d7']},
 {title:'雪松松果',mat:[.91,.13,.25,1.09],cut:[.87,.87,.79],wall:.98,rate:1.17,pitch:.74,flow:.68,color:['#91b8c9','#d9edf2','#fffefa','#6e8494'],bg:['#fffffa','#ecf3f3','#dfeaea','#d1e1e2']}
);
for(const p of props.slice(6)){names.push(p.title);colors.push(p.color);bg.push(p.bg)}
sources.push([3,0,0,621,625],[3,630,0,624,625],[3,0,627,617,627],[3,620,627,634,627],[4,0,0,625,613],[4,627,0,627,615],[4,0,618,621,636]);
const silver=[5,5,5,615],slush=[5,633,6,614],clay=[5,6,633,614],soda=[5,633,633,614],milk=[2,633,633,614],syrup=[1,106,737,397];
interiors.push([1,735,737,402],silver,milk,slush,syrup,[2,4,634,610],slush);
const order=[6,2,7,8,0,11,5,1,9,10,12,4,3];
const modes=[[0,1,1],[0,2,0],[1,0,0],[0,2,4],[3,0,3],[1,1,1],[0,0,2],[0,1,0],[2,1,-1],[0,2,1],[1,3,0],[2,4,3],[1,2,-1]];
const presets=['戳破珍珠，再揉珠光软馅','轻敲晶簇，碾成紫色晶砂','点破蜂格，抬手拉出蜜丝','顺着叶脉滑动，剥开玉叶','挤一挤鱼尾，看看鱼嘴','按出莲子，再戳一下','按出冰裂，滑动揉开花瓣','沿着釉面，轻按开片','轻敲焦糖，慢慢压进奶冻','撬开蚌壳，按一按珍珠','捏碎封蜡，揉开金箔','一粒粒按，或划过一整排','沿着鳞片揉出细雪'];
const settings=[
 ['shell','脆皮',['冰壳','蜡壳','糖壳','巧克力']],
 ['thickness','厚度',['极薄','薄脆','适中','厚脆','超硬']],
 ['fill','内馅',['爆汁','奶油','冰沙','阻力泥','碳酸']],
 ['mix','藏在里面',['金箔','珍珠','花瓣','果粒','亮片']],
 ['bag','包装',['裸捏','透明袋','真空袋']],
 ['juiciness','爆浆量',['少量','适中','超多']]
];
const fresh=i=>({shell:modes[i][0],thickness:i===8?1:2,fill:modes[i][1],mix:modes[i][2],bag:0,juiciness:1,custom:false});
let sheets,recipe,draft,pourTexture,customs={},collectibles=[],crumbs=[],tethers=[],flashes=[],bagLines=[],lastGoo=-1;
const extras=$('extras'),over=extras.getContext('2d'),wrap=$('wrap'),plastic=wrap.getContext('2d');
const paper=board(168),dust=paper.getContext('2d'),powder=dust.createImageData(168,168);
for(let i=0;i<powder.data.length;i+=4){let r=Math.random()*252;powder.data.set([r,r,r,255],i)}
dust.putImageData(powder,0,0);$('noise').style.backgroundImage='url('+paper.toDataURL()+')';
function art(i,size){
 const [u,x,y,w,h]=sources[i],can=board(size),c=can.getContext('2d',{willReadFrequently:size===W});
 c.imageSmoothingQuality='high';
 const edge=size===W?.044:.023;
 c.drawImage(sheets[u],x,y,w,h,edge*size,edge*size,(1-2*edge)*size,(1-2*edge)*size);
 return can
}
function makeModel(i){
 const sh=art(i,W),a=sh.getContext('2d'),core=board(W),b=core.getContext('2d',{willReadFrequently:true});
 const special=recipe.fill===modes[i][1],def=interiors[i];
 const [v,x,y,s]=special?def:[[2,6,634,614],milk,slush,clay,soda][recipe.fill];
 b.fillStyle=colors[i][1];b.fillRect(0,0,W,W);
 const pad=.025*W;
 b.save();b.translate(W/2,W/2);b.rotate(rand(-.047,.047));b.drawImage(sheets[v],x,y,s,s,-W/2-pad,-W/2-pad,W+pad*2,W+pad*2);b.restore();
 const ins=b.getImageData(0,0,W,W),p=ins.data;
 if(special)for(let k=0;k<p.length;k+=4){
  const r=p[k],g=p[k+1],bl=p[k+2],t=(.29*r+.57*g+.14*bl)/255;
  if(i===1){p[k]=29+205*t*t;p[k+1]=5+217*t*t*t;p[k+2]=42+252*t}
  if(i===3||i===6||i===9||i===12){
   const v=clamp(1-(1-t)*2.35);
   if(i===3){p[k]=12+v*v*229+(bl-r)*.52;p[k+1]=95+v*154+(g-r)*.39;p[k+2]=52+v*168+(bl-g)*.62}
   if(i===6){p[k]=26+v*217;p[k+1]=133+v*122;p[k+2]=159+v*95}
   if(i===9){p[k]=r*.76;p[k+1]=g*.86;p[k+2]=bl*1.13}
   if(i===12){p[k]=158+r*.39;p[k+1]=134+g*.48;p[k+2]=136+bl*.5}
  }
 }
 b.putImageData(ins,0,0);
 const light=b.createRadialGradient(.39*W,.32*W,W*.13,.5*W,.5*W,W*.49);
 light.addColorStop(0,'#ffffeb14');light.addColorStop(.66,'#00000000');light.addColorStop(1,'#26131144');
 b.fillStyle=light;b.fillRect(0,0,W,W);
 for(let j=0;j<(recipe.fill===4?75:21);j++){
  const x=rand(.068,.932)*W,y=rand(.068,.932)*W,r=rand(.003,.018)*W;
  b.strokeStyle='#ffffff65';b.lineWidth=1;b.beginPath();b.arc(x,y,r,0,Math.PI*2);b.stroke();
  b.fillStyle='#ffffff91';b.beginPath();b.ellipse(x-r*.42,y-r*.53,.31*r,.13*r,-.6,0,6.29);b.fill()
 }
 pourTexture=board(W);pourTexture.getContext('2d',{willReadFrequently:true}).drawImage(core,0,0);
 if(recipe.custom&&recipe.shell!==modes[i][0]){
  a.globalCompositeOperation='source-atop';
  a.fillStyle=['#b4e7ff47','#ffdfbf3f','#ffb2251d','#4c210ed9'][recipe.shell];a.fillRect(0,0,W,W);
  const g=a.createLinearGradient(0,0,W*.8,W);
  g.addColorStop(.12,'#fff0');g.addColorStop(.26,'#ffffff59');g.addColorStop(.32,'#fff0');g.addColorStop(.93,'#541a1626');a.fillStyle=g;a.fillRect(0,0,W,W);a.globalCompositeOperation='source-over'
 }
 b.globalCompositeOperation='destination-in';b.drawImage(sh,0,0);b.globalCompositeOperation='source-over';
 return {shell:sh,core,geometry:sculpt(sh,i)}
}
function visit(i){
 let el=$('items').querySelector('[data-idx="'+i+'"]'),tray=$('items');
 const col=getComputedStyle(tray).flexDirection==='column';
 const gap=col?'top':'left',dim=col?'height':'width',r=el.getBoundingClientRect(),b=tray.getBoundingClientRect();
 if(r[gap]<b[gap]+1||r[gap]+r[dim]>b[gap]+b[dim]-1)tray[col?'scrollTop':'scrollLeft']+=r[gap]-b[gap]-(b[dim]-r[dim])/2
}
async function boot(){
 sheets=await Promise.all(assets.atlas.map(img));
 for(let i of order){
  for(let parent of [$('items'),$('shelf')]){
   const btn=document.createElement('button');btn.dataset.idx=i;btn.className=parent===$('items')?'item':'card';btn.title=names[i];btn.setAttribute('aria-label',names[i]);
   btn.append(art(i,212));if(parent===$('shelf')){btn.append(names[i]);btn.style.background='linear-gradient(145deg,'+bg[i][1]+','+bg[i][2]+')'}
   btn.onclick=()=>{if($('catalog').open)$('catalog').close();choose(i)};parent.append(btn)
  }
 }
 ready=true;choose(6)
}

