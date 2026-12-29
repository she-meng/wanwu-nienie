// Build shared, jagged fracture edges from a jittered Voronoi tessellation.
function solid(x,y){
 if(x<=0||x>=1||y<=0||y>=1)return false;
 return dots[4*(Math.floor(x*168)+168*Math.floor(y*168))+3]>95
}
function partition(){
 grid=[];cleared=0;full=0;
 const n=[14,17,13,14,16,13,14,13,16,13,12,22,16][index],points=[];
 if(index===2){
  for(let row=-1;row<=10;row++)for(let col=-1;col<=10;col++){
   const y=.125+row*.078;
   const x=.497+(col-5+(row%2===0?0:.5))*.096;
   if(x>0&&x<1&&y>0&&y<1)points.push({x:x+rand(-.002,.002),y:y+rand(-.002,.002)})
  }
 }else{
  if(index===5)points.push(...lotus);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const q={x:(i+rand(.04,.96))/n,y:(j+rand(.04,.96))/n};
   if(index===5&&lotus.some(s=>dist(s,q)<.088))continue;
   points.push(q)
  }
 }
 for(let a of points){
  let p=[[0,0],[1,0],[1,1],[0,1]];
  for(let b of points){
   if(a===b||dist(a,b)>.265)continue;
   const A=b.x-a.x,B=b.y-a.y,C=((b.x+a.x)*A+(b.y+a.y)*B)*.5;
   let next=[];
   for(let k=0;k<p.length;k++){
    const [x,y]=p[k],[u,v]=p[(k+1)%p.length],d=A*x+B*y-C,e=A*u+B*v-C;
    if(d<=0)next.push([x,y]);
    if((d<0&&e>0)||(d>0&&e<0))next.push([x+(u-x)*d/(d-e),y+(v-y)*d/(d-e)])
   }
   p=next
  }
  // A partially covered edge cell can be broken even if its center lies off the toy.
  let active=solid(a.x,a.y),hits=p.filter(pt=>solid(...pt));
  if(!active&&hits.length===0)continue;
  let contact=active?[a.x,a.y]:hits[0];
  const path=new Path2D();path.moveTo(p[0][0]*W,p[0][1]*W);
  for(let k=0;k<p.length;k++){
   const [x,y]=p[k],[u,v]=p[(k+1)%p.length],L=Math.hypot(u-x,v-y);
   const midX=(x+u)/2,midY=(y+v)/2;
   let hash=Math.sin(Math.round(midX*900)*3.234+Math.round(midY*900)*1.344);
   if(L>.015){
    let offset=(u>x?1:-1)*hash*(index===2?.16:index===5?.64:1);
    for(let z=1;z<=3;z++){
     let w=z*.25,dev=(z===2?.073:-.032)*offset;
     path.lineTo(W*(x+(u-x)*w+(v-y)*dev),W*(y+(v-y)*w-(u-x)*dev))
    }
   }
   path.lineTo(u*W,v*W)
  }
  path.closePath();
  grid.push({x:contact[0],y:contact[1],path,stage:0,seed:!!a.seed,weight:a.seed?1:rand(.83,1.2),solid:active});
  if(active)full++
 }
}
function fallbackSkin(){
 skin.globalCompositeOperation='copy';skin.drawImage(flat,0,0);skin.globalCompositeOperation='source-over';
 skin.save();if(renderer.mode==='canvas')skin.globalCompositeOperation='source-atop';
 skin.lineJoin='round';skin.lineCap='round';
 const line=W/900;
 const open=new Path2D(),split=new Path2D();
 for(let c of grid){if(c.stage===1)split.addPath(c.path);else if(c.stage===2)open.addPath(c.path)}
 if(cleared<full){
  skin.save();skin.translate(line,2*line);skin.strokeStyle='#fffbeace';skin.lineWidth=4*line;skin.stroke(split);skin.restore();
  skin.strokeStyle=[2,4,5].includes(index)?'#70442249':'#6b3c3f88';skin.lineWidth=2.2*line;skin.stroke(split);
  skin.strokeStyle='#6d293854';skin.lineWidth=13*line;skin.stroke(open);
  skin.strokeStyle='rgb('+props[index].cut.map(x=>Math.floor(x*255)).join(',')+')';skin.lineWidth=8*line;skin.stroke(open);
  skin.strokeStyle='#ad5949';skin.lineWidth=5*line;skin.stroke(open);
  skin.globalCompositeOperation='destination-out';skin.fillStyle='black';skin.fill(open);
  skin.strokeStyle='black';skin.lineWidth=2.7*line;skin.stroke(open)
 }else{skin.clearRect(0,0,W,W)}
 skin.restore();dirty=true
}
