'use strict';
const $=id=>document.getElementById(id);
const scene=$('surface'),layer=$('layer'),toy=$('toy'),bits=$('bits'),fx=bits.getContext('2d'),options=$('options');
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(v,b)),rand=(a,b)=>a+(b-a)*Math.random(),pick=a=>a[Math.floor(Math.random()*a.length)],sq=n=>n*n,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const W=Math.round(clamp(scene.getBoundingClientRect().width*(window.devicePixelRatio||1),636,770));
function board(s){const c=document.createElement('canvas');c.width=c.height=s;return c}
const flat=board(W),fc=flat.getContext('2d',{willReadFrequently:true});
const shell=board(W),skin=shell.getContext('2d',{willReadFrequently:true}),mask=board(168),read=mask.getContext('2d',{willReadFrequently:true});
let index=0,ready=false,materials=[],dots=[],grid=[],fragments=[],fingers=new Map(),dents=[],levels={thickness:1,juiciness:1},cleared=0,full=0,phase=0;
let waitFrame=0,dirty=true,prevTime=0,lastBurst=-1,shake=0,resting=false;
