// Utsav • dependency-free festival switch. The host owns its page theme.
function installUtsav(records, media) {
  'use strict';
  const existing = customElements.get('utsav-switch');
  if (existing) { existing.register(records,media); return; }
  const entries = new Map(), cache = new Map(), modes = ['light','dark'];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const TAU = 2*Math.PI, {abs,min,max,round}=Math;
  const clamp = n=>max(0,min(n,1));
  function smooth(a,b,n){const t=clamp((n-a)/(b-a));return t*t*(3-2*t)}
  function circle(c,x,y,r){ c.beginPath(); c.arc(x,y,r,0,TAU) }
  function box(c,x,y,w,h){c.beginPath();c.roundRect(x,y,w,h,h/2)}
  function paint(c,colors) {
    const g=c.createLinearGradient(0,-150,5,149);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  // Register the independent day scene, night scene and two thumb windows in each atlas.
  function art(id) {
    if(cache.has(id))return cache.get(id);
    const hero=id==='durga-puja', src=new Image();
    src.src=entries.get(id).url;
    const piece={src, w:hero?960:890, day:hero?[383,48,974,321]:[188,30,550,216],
      night:hero?[159,475,978,320]:[797,30,550,216],
      sun:hero?[326,207,176]:[157,138,115],moon:hero?[1194,634,176]:[1380,138,114]};
    cache.set(id,piece);
    return piece;
  }
  function thumb(c,piece,side,r){
    const [x,y,rad]=side?piece.moon:piece.sun;
    c.drawImage(piece.src,x-rad,y-rad,2*rad,2*rad,-r,-r,r*2,r*2);
  }
  // Rasterise the two ends once per size. Each frame just reveals matching areas
  // of the two tracks, then translates the knob over the join.
  function prepare(row,atlas,scale){
    const w=atlas.w;
    const layer=(width,height,draw)=>{
      const sheet=document.createElement('canvas');
      sheet.width=round(width*scale);sheet.height=round(height*scale);
      const c=sheet.getContext('2d');
      c.setTransform(sheet.width/width,0,0,sheet.height/height,0,sheet.height/2);
      c.imageSmoothingQuality='high';draw(c);
      return sheet
    };
    const metal=c=>paint(c,['#8c4417','#ffdf87','#ffe99b','#994812','#fff1a4','#f7ac39','#813607','#ffc462']);
    const track=night=>layer(w,310,c=>{
      box(c,7,-145,w-14,290);c.fillStyle=metal(c);c.fill();c.strokeStyle='#ad6b29';c.lineWidth=1.3;c.stroke();
      box(c,10,-142,w-20,284);c.strokeStyle='#fff1ab';c.lineWidth=2;c.stroke();
      box(c,14,-138,w-28,276);c.strokeStyle='#6d3008';c.lineWidth=3.5;c.stroke();
      box(c,17,-136,w-34,272);c.clip();c.fillStyle='#351c38';c.fillRect(0,-141,w,282);
      c.drawImage(atlas.src,...(night?atlas.night:atlas.day),night?17:151,-137,w-168,274);
      const inset=c.createLinearGradient(0,-136,0,136);
      inset.addColorStop(0,'#1808107d');inset.addColorStop(.093,'#10000800');inset.addColorStop(.89,'#15020800');inset.addColorStop(1,'#19000660');
      c.fillStyle=inset;c.fillRect(0,-136,w,272);
    });
    const coin=night=>layer(310,310,c=>{
      c.translate(155,0);
      circle(c,0,0,152);c.fillStyle=metal(c);c.fill();c.lineWidth=1.4;c.strokeStyle='#924a18';c.stroke();
      circle(c,0,0,149);c.lineWidth=2;c.strokeStyle='#fff1ac';c.stroke();
      circle(c,0,0,145);c.lineWidth=3;c.strokeStyle='#9b501a';c.stroke();
      circle(c,0,0,144);c.clip();thumb(c,atlas,night,145);
      const shine=c.createLinearGradient(-80,-150,25,150);
      shine.addColorStop(0,'#fff8ce2c');shine.addColorStop(.43,'#fff8ce00');shine.addColorStop(1,'#2a05130d');
      c.fillStyle=shine;c.fillRect(-145,-145,290,290)
    });
    const shade=layer(410,310,c=>{
      c.translate(205,0);
      const g=c.createRadialGradient(0,6,143,0,6,189);
      g.addColorStop(0,'#100516bd');g.addColorStop(.35,'#10051669');g.addColorStop(1,'#10051600');
      c.fillStyle=g;c.fillRect(-205,-137,410,274)
    });
    const moon=coin(true);
    // Remove the rim once. The moving portrait can then be revealed by drawing
    // adjacent strips without allocating a layer or rebuilding a mask every frame.
    const face=layer(310,310,c=>{
      circle(c,155,0,144);c.clip();c.drawImage(moon,0,-155,310,310)
    });
    return {day:track(false),night:track(true),sun:coin(false),moon,shade,face}
  }
  // Reveal the incoming illustration under a single travelling gold rim.
  // No extra state, flash, cross-fade of faces, or animation-specific artwork.
  function render(c,row,atlas,p,time,scale,moving,layers){
    const {day,night,sun,moon,shade,face}=layers||prepare(row,atlas,scale);
    const w=atlas.w,x=154+p*(w-308),W=day.width,H=day.height;
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);
    const split=round(W*x/w);
    c.drawImage(night,0,0,split,H,0,0,split,H);
    c.drawImage(day,split,0,W-split,H,split,0,W-split,H);
    c.setTransform(W/w,0,0,H/310,0,H/2);
    // Only the curved ends of the track can clip this shadow.
    const endcap=x<343||x>w-343;
    if(endcap){c.save();box(c,17,-136,w-34,272);c.clip()}
    c.drawImage(shade,x-205,-155,410,310);
    if(endcap)c.restore();
    c.translate(x,0);
    const reveal=smooth(.24,.76,p);
    if(reveal===0||reveal===1){
      c.drawImage(reveal?moon:sun,-155,-155,310,310)
    }else{
      c.drawImage(sun,-155,-155,310,310);
      const size=face.width,left=(x-155)*W/w;
      const edge=left+size*(1.18*reveal-.09),radius=.085*size;
      const begin=round(edge-radius),end=round(edge+radius);
      const strip=(l,r,alpha)=>{
        if(r<=l||r<=left||l>=left+size)return;
        c.save();c.setTransform(1,0,0,1,0,0);
        c.beginPath();c.rect(l,0,r-l,H);c.clip();
        c.globalAlpha=alpha;c.drawImage(face,left,0,310*W/w,H);c.restore()
      };
      strip(Math.floor(left),begin,1);
      const bands=16;
      let prev=begin;
      for(let j=1;j<=bands;j++){
        const next=round(begin+(end-begin)*j/bands);
        strip(prev,next,1-smooth(0,1,(j-.5)/bands));prev=next
      }
    }
  }

  // A single continuous glide with smooth acceleration at each end.
  // The centre is crossed at full velocity, with no rest or magnetic stop.
  function pathAt(t){
    t=clamp(t);
    const ramp=.32, speed=1/(1-ramp);
    if(t>1-ramp)return 1-pathAt(1-t);
    if(t>=ramp)return (t-ramp/2)*speed;
    return (t-ramp*Math.sin(Math.PI*t/ramp)/Math.PI)*speed/2
  }
  // One gesture owns the output at a time. Buffers are local, so no requests or
  // codec startup can delay a gesture. Keep only the active festival decoded.
  let audio,voice,muted=false,bank,decoded;
  function unlock(){
    const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
    if(muted||!Audio)return false;
    try{
      if(!audio||audio.state==='closed'){
        audio=new Audio({latencyHint:'interactive'});bank=null
      }
      if(audio.state!=='running')audio.resume().catch(()=>{});
      return true
    }catch{return false}
  }
  function getSound(sound,kind,dark){
    if(bank!==sound){decoded=new Map();bank=sound}
    const key=kind+dark;
    if(decoded.has(key))return decoded.get(key);
    const source=kind==='drag'?'story':kind;
    const bytes=atob(sound[source][dark]);
    const clip=audio.createBuffer(1,bytes.length/2,22050);
    const data=clip.getChannelData(0);
    for(let i=0;i<data.length;i++){
      const word=bytes.charCodeAt(i*2)+256*bytes.charCodeAt(i*2+1);
      data[i]=(word>=32768?word-65536:word)/32768
    }
    if(kind==='drag'){
      // An open-ended slow drag can outlast the story. Join a 60 ms overlap
      // before looping so a held gesture never produces a click or a gap.
      const a=4410,b=48510,width=1323;
      for(let i=0;i<width;i++){
        const t=(i+1)/width;
        data[b-width+i]=data[b-width+i]*Math.cos(t*Math.PI/2)+data[a-width+i]*Math.sin(t*Math.PI/2)
      }
    }
    decoded.set(key,clip);return clip
  }
  function hold(param,now){
    if(param.cancelAndHoldAtTime){param.cancelAndHoldAtTime(now);return}
    const value=param.value;param.cancelScheduledValues(now);param.setValueAtTime(value,now)
  }
  function hush(owner,fade=.014){
    if(!voice||owner&&voice.owner!==owner)return;
    const v=voice;voice=null;clearTimeout(v.idle);
    try{
      const now=audio.currentTime;
      hold(v.gain,now);v.gain.linearRampToValueAtTime(0,now+fade);
      v.node.stop(now+fade+.002)
    }catch{}
  }
  function endAt(v,now,length,volume){
    const attack=Math.min(.012,length*.25),tail=Math.min(.036,length*.25);
    v.gain.linearRampToValueAtTime(volume,now+attack);
    v.gain.setValueAtTime(volume,now+length-tail);
    v.gain.linearRampToValueAtTime(0,now+length);
    v.node.stop(now+length);
    v.ends=now+length
  }
  function startVoice(owner,dark,kind,seconds=0){
    const sound=owner.row?.[5];
    if(!sound||owner.hasAttribute('muted')||!unlock())return null;
    try{
      const clip=getSound(sound,kind,dark);
      hush(null,.021);
      const node=audio.createBufferSource(),level=audio.createGain(),gain=level.gain;
      const now=audio.currentTime;
      node.buffer=clip;node.loop=kind==='drag';
      if(node.loop){node.loopStart=.2;node.loopEnd=2.2}
      // Preserve the original timbre. Short reversals trim the playing time.
      node.playbackRate.value=1;
      gain.setValueAtTime(0,now);
      node.connect(level);level.connect(audio.destination);
      const v=voice={node,gain,owner,kind,dark,extreme:owner.progress};
      node.onended=()=>{
        clearTimeout(v.idle);node.disconnect();level.disconnect();if(voice===v)voice=null
      };
      node.start(now);
      if(!node.loop)endAt(v,now,seconds,1);
      return v
    }catch{hush(owner);return null}
  }
  function follow(owner,p,previous,speed){
    if(muted||owner.hasAttribute('muted')||p===previous||motion.matches)return;
    let v=voice?.owner===owner&&voice.kind==='drag'&&!voice.ends?voice:null;
    let dark=Number(p>previous);
    // A tiny wobble shouldn't retrigger the opposite rhythm.
    if(v&&v.dark!==dark&&abs(p-v.extreme)<.022)dark=v.dark;
    if(!v||v.dark!==dark)v=startVoice(owner,dark,'drag');
    if(!v)return;
    try{
      v.extreme=dark?max(p,v.extreme):min(p,v.extreme);
      const now=audio.currentTime,amount=clamp(abs(speed)*230);
      // Follow speed with level only, preserving the recorded pitch.
      const volume=.72+.28*amount;
      hold(v.gain,now);
      v.gain.linearRampToValueAtTime(volume,now+.016);
      v.gain.setValueAtTime(volume,now+.073);
      v.gain.linearRampToValueAtTime(0,now+.156);
      clearTimeout(v.idle);
      v.idle=setTimeout(()=>{if(voice===v&&!v.ends)hush(owner)},215);
      if(p===0||p===1)hush(owner,.022)
    }catch{hush(owner)}
  }
  function transitionSound(owner,target,story,duration,release){
    // Keep the sliding sound continuous from the last drag frame through
    // release. For a spring back, turn the sound around with the thumb.
    const v=voice,seconds=duration/1000;
    if(release&&v?.owner===owner&&v.kind==='drag'&&v.dark===target&&!v.ends){
      clearTimeout(v.idle);
      try{
        const now=audio.currentTime;hold(v.gain,now);
        endAt(v,now,seconds,.86);return
      }catch{hush(owner)}
    }
    startVoice(owner,target,story?'story':'tap',seconds)
  }
  class UtsavSwitch extends HTMLElement {
    static get muted(){return muted}
    static set muted(value){muted=!!value;if(muted)hush()}
    static get observedAttributes(){return ['festival','mode','muted']}
    static register(rows,images){rows.forEach((row,i)=>{entries.set(row[0],{row,url:images[i]});cache.delete(row[0])})}
    static preview(canvas,id,night=false){
      const a=art(id);
      a.src.decode().then(()=>{
        const c=canvas.getContext('2d'),r=canvas.width/2;
        c.setTransform(1,0,0,1,r,r);thumb(c,a,night,r);
      }).catch(()=>{})
    }
    static pathAt(t){return pathAt(t)}
    constructor(){
      super();
      const root=this.attachShadow({mode:'open'});
      root.innerHTML='<style>:host{display:inline-block;vertical-align:middle;width:100%;max-width:680px;min-width:48px;outline:none;border-radius:9999px;touch-action:pan-y;cursor:pointer;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}canvas{display:block;width:100%;height:auto;pointer-events:none;transform:translateZ(0)}:host(:focus-visible){outline:3px solid var(--utsav-focus,#ea9a36);outline-offset:7px}:host([dragging]){cursor:grabbing}</style><canvas aria-hidden="true"></canvas>';
      this.canvas=root.querySelector('canvas');this.ctx=this.canvas.getContext('2d');
      this.progress=1;this.ready=false;this.intent=1;this.anim=null;
      this.resizeObserver=new ResizeObserver(()=>this.resize());
      this.updateMotion=()=>{if(motion.matches)hush(this);if(motion.matches&&this.anim)this.finish(this.intent);else this.wake()};
      this.addEventListener('pointerdown',e=>{
        if(e.button!==0||!e.isPrimary||!this.ready||this.drag)return;
        this.focus({preventScroll:true});
        const travel=this.getBoundingClientRect().width*(1-308/this.atlas.w);
        // Pick up a moving knob exactly where it was last seen.
        if(this.anim){this.anim=null;hush(this);this.emit('playstate')}
        this.drag={x:e.clientX,at:this.progress,origin:this.intent,id:e.pointerId,travel:max(1,travel),
          moved:false,raw:this.progress,velocity:0,time:performance.now(),played:false,
          tapSlop:min(e.pointerType==='touch'?6:3,travel*.08),extent:0};
        try{this.setPointerCapture(e.pointerId)}catch{}
        this.setAttribute('dragging','');
        if(!this.hasAttribute('muted'))unlock()
      });
      // Sample at input rate. Present only the most recent position on each display frame.
      const sample=e=>{
        const d=this.drag;
        if(!d||d.id!==e.pointerId)return;
        const dx=e.clientX-d.x;
        d.extent=max(d.extent,abs(dx));
        if(!d.moved&&d.extent<min(3,d.tapSlop))return;
        d.moved=true;
        const now=performance.now(),elapsed=now-d.time;
        const next=clamp(d.at+dx/d.travel);
        if(next!==d.raw){
          if(elapsed>0){
            const speed=(next-d.raw)/max(elapsed,4);
            d.velocity=elapsed>95?0:.35*d.velocity+.65*speed
          }
          d.time=now;d.raw=next;this.wake()
        }
      };
      this.addEventListener('pointermove',sample);
      const release=(e,cancelled)=>{
        const d=this.drag;if(!d||d.id!==e.pointerId)return;
        if(!cancelled)sample(e);
        this.drag=null;this.removeAttribute('dragging');
        if(cancelled){
          hush(this);this.travelTo(d.origin,false,0,true,true);return
        }
        if(!d.moved||d.extent<d.tapSlop){this.toggle();return}
        if(!this.hasAttribute('muted'))unlock();
        const speed=performance.now()-d.time<65?d.velocity:0;
        const projected=d.raw+max(-.16,min(.16,speed*48));
        const target=abs(projected-.5)<.00001?1-d.origin:Number(projected>.5);
        // A fast release may arrive between display frames. Keep the last pointer
        // coordinate as the starting point of the settle without a second draw.
        if(!motion.matches)this.progress=d.raw;
        const arrived=abs(d.raw-target)<.00001;
        if(arrived&&d.played)hush(this,.019);
        this.travelTo(target,false,speed,true,arrived&&d.played)
      };
      this.addEventListener('pointerup',e=>release(e,false));
      this.addEventListener('pointercancel',e=>release(e,true));
      this.addEventListener('lostpointercapture',e=>release(e,true));
      this.addEventListener('click',e=>{if(!e.detail&&!e.pointerType&&!this.drag)this.toggle()});
      this.addEventListener('keydown',e=>{
        const target={ArrowRight:1,ArrowUp:1,ArrowLeft:0,ArrowDown:0,Home:0,End:1,' ':1-this.intent,Enter:1-this.intent};
        if(Object.hasOwn(target,e.key)){e.preventDefault();if(!e.repeat)this.go(target[e.key])}
      });
    }
    connectedCallback(){
      this.setAttribute('role','switch');if(!this.hasAttribute('tabindex'))this.tabIndex=0;
      this.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight Home End Space Enter');
      this.progress=this.intent=this.initial();this.reflect();
      this.load();this.resizeObserver.observe(this);
      motion.addEventListener('change',this.updateMotion)
    }
    disconnectedCallback(){
      hush(this);this.resizeObserver.disconnect();cancelAnimationFrame(this.frame);
      this.frame=0;this.anim=null;this.drag=null;this.layers=null;this.ready=false;
      this.removeAttribute('dragging');motion.removeEventListener('change',this.updateMotion)
    }
    initial(){return this.getAttribute('mode')==='light'?0:1}
    attributeChangedCallback(k,old,v){
      if(!this.isConnected||this.reflecting||old===v||!this.hasAttribute('role'))return;
      if(k==='muted'){if(v!==null)hush(this);return}
      if(k==='festival'){hush(this);this.stop();this.load()}
      else if(modes.includes(v))this.go(this.initial());
      else this.reflect()
    }
    load(){
      const id=entries.has(this.getAttribute('festival'))?this.getAttribute('festival'):entries.keys().next().value;
      this.ready=false;this.row=entries.get(id).row;const a=this.atlas=art(id);
      this.layers=null;
      this.resize();this.setAttribute('aria-label',this.row[1]+' dark mode');
      a.src.decode().then(()=>{
        if(this.atlas!==a||!this.isConnected)return;
        this.ready=true;this.resize();this.wake();this.emit('ready')
      }).catch(()=>this.emit('artworkerror'))
    }
    resize(){
      if(!this.atlas)return;
      const w=this.atlas.w, desired=(this.clientWidth||w)*devicePixelRatio;
      // The source portraits are 230–352 px across. Limit oversampling on
      // high-DPI screens so large panels stay within a fast display's frame budget.
      const scale=min(1.25,max(.5,round(desired/w*20)/20));
      if(this.scale!==scale||this.canvas.width!==round(w*scale)){
        this.canvas.width=round(w*scale);this.canvas.height=round(310*scale);
        this.scale=scale;this.layers=null
      }
      if(this.ready&&!this.layers){
        this.layers=prepare(this.row,this.atlas,scale);this.draw()
      }
    }
    reflect(){
      this.setAttribute('aria-checked',String(!!this.intent));
      this.reflecting=true;this.setAttribute('mode',this.mode);this.reflecting=false
    }
    emit(name){
      this.dispatchEvent(new CustomEvent(name,{bubbles:true,composed:true,
        detail:{festival:this.row[0],progress:this.progress,mode:this.mode,playing:this.playing}}))
    }
    draw(t=performance.now()){
      this.lastTime=motion.matches?0:t/1000;
      if(this.ready)render(this.ctx,this.row,this.atlas,this.progress,this.lastTime,this.scale,!!this.anim,this.layers)
    }
    present(p,now){
      this.progress=p;this.draw(now);this.emit('input')
    }
    get audioCredits(){return this.row?.[5]?.credits.map(c=>({...c}))||[]}
    get playing(){return !!this.anim?.story}
    get mode(){return modes[this.intent]}
    set mode(v){if(modes.includes(v))this.go(modes.indexOf(v))}
    toggle(){this.go(1-this.intent)}
    stop(){hush(this);if(this.anim||this.drag||this.progress!==this.intent)this.finish(this.intent)}
    finish(p){
      if(this.drag){this.drag=null;this.removeAttribute('dragging')}
      if(this.anim&&voice?.owner===this&&voice.ends>audio.currentTime+.018)hush(this,.01);
      this.anim=null;this.intent=Number(p>=.5);this.reflect();
      this.present(this.intent,performance.now());
      this.emit('change');this.emit('playstate');this.wake()
    }
    go(p,immediate=false){
      if(!Number.isFinite(p))return;
      const target=Number(p>=.5);
      if(immediate){hush(this);this.finish(target);return}
      this.travelTo(target,false)
    }
    play(){this.travelTo(1-this.intent,true)}
    travelTo(target,story,speed=0,release=false,silent=false){
      target=Number(target>=.5);
      if(this.anim?.to===target&&this.anim.story===story)return;
      if(this.drag){this.drag=null;this.removeAttribute('dragging')}
      const distance=target-this.progress,amount=abs(distance),changed=this.intent!==target;
      this.intent=target;this.reflect();
      const instant=!this.ready||motion.matches||amount<.00001;
      const duration=story?2400*Math.sqrt(amount):release?90+230*amount:420*Math.sqrt(amount);
      const slope=release?min(2.8,max(0,speed*duration/distance||0)):.78;
      if(this.ready&&!silent){
        if(instant&&changed)startVoice(this,target,'tap',.42);
        else if(!instant&&(changed||release))transitionSound(this,target,story,duration,release)
      }
      if(instant){this.finish(target);return}
      this.anim={from:this.progress,to:target,start:performance.now(),duration,story,slope};
      this.emit('playstate');this.wake()
    }
    wake(){
      if(this.frame||!this.ready||!this.isConnected||(!this.anim&&!this.drag?.moved))return;
      this.frame=requestAnimationFrame(now=>{
        this.frame=0;
        const a=this.anim,d=this.drag;
        if(d?.moved){
          const next=motion.matches?Number(d.raw>=.5):d.raw;
          if(next!==this.progress){
            if(d.extent>=d.tapSlop&&!motion.matches){
              follow(this,next,this.progress,d.velocity);d.played=true
            }
            this.present(next,now)
          }
          return
        }
        if(!a)return;
        const u=clamp((now-a.start)/a.duration);
        if(u>=1){this.finish(a.to);return}
        // Hermite motion starts promptly on taps, matches the velocity of a drag
        // on release, and reaches zero velocity at the selected endpoint.
        const ratio=a.story?pathAt(u):u*u*(3-2*u)+a.slope*u*(1-u)**2;
        this.present(a.from+(a.to-a.from)*ratio,now);
        this.wake()
      })
    }
    // Static exports always depict an endpoint, including during a running transition.
    renderFrame(canvas,p=this.intent,time=0){
      if(!this.ready)return false;
      canvas.height=round(canvas.width*310/this.atlas.w);
      render(canvas.getContext('2d'),this.row,this.atlas,Number(p>=.5),time,canvas.width/this.atlas.w,false);
      return true
    }
  }
  UtsavSwitch.register(records,media);
  customElements.define('utsav-switch',UtsavSwitch);
}
