function resize(){
 const target=Math.round(scene.getBoundingClientRect().width*Math.min(2,window.devicePixelRatio||1));
 renderer.resize(clamp(target,390,W));
 const size=clamp(Math.round(target*1.5),560,1220);
 if(bits.width!==size)bits.width=bits.height=size;
 resting=false;wake()
}
resize();
window.addEventListener('resize',resize);
function img(uri){
 return new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=uri})
}
