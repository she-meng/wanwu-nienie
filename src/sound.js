const sound={
 ctx:null,gain:null,samples:[],voices:new Set(),enabled:true,volume:.72,previous:.72,lastCrack:-1,lastSquish:-1,
 unlock(){
  if(!this.enabled)return;
  if(!this.ctx){
   try{
    let ac=this.ctx=new (window.AudioContext||window.webkitAudioContext)();
    this.gain=ac.createGain();this.gain.gain.value=this.volume;
    const cmp=ac.createDynamicsCompressor();
    cmp.threshold.value=-10;cmp.knee.value=8;cmp.ratio.value=5;cmp.attack.value=.002;cmp.release.value=.14;
    this.gain.connect(cmp);cmp.connect(ac.destination);
    // Decode the embedded mono PCM once, during the first trusted gesture.
    this.samples=assets.sounds.map(uri=>{
     const raw=atob(uri.split(',')[1]),n=(raw.length-44)>>1,buf=ac.createBuffer(1,n,24000),c=buf.getChannelData(0);
     for(let i=0,j=44;i<n;i++,j+=2)c[i]=((raw.charCodeAt(j)|(raw.charCodeAt(j+1)<<8))<<16>>16)/32768;
     return buf
    });
   }catch(e){this.ctx=null;return}
  }
  if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{});
 },
 stop(){
  for(const src of this.voices){try{src.stop()}catch{}}
  this.voices.clear();this.lastCrack=this.lastSquish=this.friction=-1
 },
 pan:.5,friction:-1,
 play(kind,clip,vol,pitch=1,delay=0){
  if(!this.ctx||!this.enabled||!this.samples.length)return;
  const ac=this.ctx,src=ac.createBufferSource(),gain=ac.createGain(),start=ac.currentTime+delay,rate=rand(.93,1.09)*pitch*props[index].pitch;
  src.buffer=this.samples[kind];src.playbackRate.value=rate;
  src.connect(gain);
  if(ac.createStereoPanner){
   const panner=ac.createStereoPanner();panner.pan.value=clamp((this.pan-.5)*1.61,-.91,.91);gain.connect(panner);panner.connect(this.gain)
  }else gain.connect(this.gain);
  let [offset,span]=clip,end=start+span/rate;
  gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(vol,start+.003);
  gain.gain.setValueAtTime(vol,Math.max(start+.004,end-.036));gain.gain.linearRampToValueAtTime(0,end);
  if(this.voices.size>7){const old=this.voices.values().next().value;old.stop();this.voices.delete(old)}
  this.voices.add(src);src.onended=()=>{this.voices.delete(src);src.disconnect();gain.disconnect()};
  src.start(start,offset,span)
 },
 crack(now,major=false){
  if(now-this.lastCrack<(major?.092:.12))return;
  this.lastCrack=now;
  const pitch=[1.31,1.15,1,.88,.74][levels.thickness];
  if(recipe.shell===0){
   this.play(2,pick(major?[[.223,.397],[.67,.45]]:[[1.88,.23],[.232,.19],[.463,.158]]),major?.72:.58,pitch);
   if(major)this.play(0,[1.706,.34],.39,pitch,.024)
  }else this.play(0,pick(major?[[1.702,.356],[3.234,.424],[1.85,.395]]:[[.382,.199],[.672,.191],[2.102,.154],[.472,.201]]),major?.79:.86,pitch*[1,.8,1.13,.91][recipe.shell]);
 },
 rustle(now,film=false){
  if(now-this.friction<.126)return;
  this.friction=now;
  this.play(0,pick([[.29,.194],[.592,.25],[.717,.203]]),film?.35:.23,film?1.34:.67);
  if(!film)this.play(2,[.96,.374],.42,.78,.02)
 },
 squish(now,strong=false){
  if(now-this.lastSquish<(strong?.17:.247))return;
  this.lastSquish=now;
  const clip=pick(strong?[[.109,.416],[1.13,.43]]:[[.034,.34],[.77,.27],[1.13,.272],[1.477,.38]]);
  const boost=clip[0]===.77?3:clip[0]===1.477?4:1;
  this.play(1,clip,(strong?.9:.69)*boost*(recipe.fill===2?.45:1),(strong?.97:1.12)*[1,.91,1.06,.7,1.4][recipe.fill],strong?.034:0)
 },
 set(vol){
  this.enabled=vol>0;this.volume=vol;if(vol>0)this.previous=vol;else this.stop();
  if(this.gain)this.gain.gain.value=vol;
  $('sound').setAttribute('aria-pressed',String(this.enabled));$('sound').title=this.enabled?'关闭音效':'开启音效';
  $('volume').value=Math.round(vol*100);
  $('loud').textContent=$('volume').value+'%';$('sound').querySelector('use').setAttribute('href',this.enabled?'#s-on':'#s-off');
 }
};
