// Unit tests exercise the bundled event logic on lightweight DOM doubles, with a real 2D renderer.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {createCanvas,Path2D,Image,loadImage}=require('@napi-rs/canvas');
const records=require('../src/festivals.json');
const actions=[],shots=[];
const tick=()=>new Promise(r=>setImmediate(r));
class Element extends EventTarget {
  constructor(){super();this.attrs={};this.children=[];this.style={setProperty(k,v){this[k]=v}};this.dataset={};this.classList={add(){},remove(){},toggle(){}};this.clientWidth=Number(process.env.WIDTH||650);}
  append(el){this.children.push(el);if(el.connectedCallback){el.isConnected=true;el.connectedCallback()}}
  remove(){}
  set innerHTML(str){this.content=str;if(str.includes('class="tile"')){this.children=Array.from(str.matchAll(/data-index=/g),()=>{const item=new Element();item.firstChild=createCanvas(164,164);return item})}}
  get innerHTML(){return this.content}
  setAttribute(key,v){const old=this.attrs[key];this.attrs[key]=String(v);if(this.attributeChangedCallback&&this.constructor.observedAttributes.includes(key))this.attributeChangedCallback(key,old,String(v))}
  removeAttribute(key){delete this.attrs[key]}
  getAttribute(key){return this.attrs[key]??null}
  hasAttribute(key){return key in this.attrs}
  replaceChildren(...items){this.children.forEach(el=>{if(el.disconnectedCallback){el.isConnected=false;el.disconnectedCallback()}});this.children=[];items.forEach(x=>this.append(x))}
  attachShadow(){return {querySelector:()=>createCanvas(300,150)}}
  getBoundingClientRect(){return {width:this.clientWidth,left:0,right:this.clientWidth}}
  querySelector(){return this.sub??=new Element()}
  focus(){}
  setPointerCapture(){}
  scrollBy(){}
  click(){if(this.onclick)this.onclick();else if(this.download)actions.push(this.download)}
  close(){this.open=false}
  showModal(){this.open=true}
}
const node=()=>new Element();
const env=async file=>{
 const html=fs.readFileSync(file,'utf8'),scripts=[...html.matchAll(/<script id="(\w+)"[^>]*>([\s\S]*?)<\/script>/g)];
 assert(!/twilight|data-position="\.5"/i.test(html));assert.equal((html.match(/data-position="/g)||[]).length,2);assert.equal(scripts.length,3);const s=Object.fromEntries(scripts.map(x=>[x[1],x[2]]));
 const data=JSON.parse(s.data);
 const images=new Map();
 for(let [i,r] of data.records.entries()){
   const b=Buffer.from(data.media[i].split(',')[1],'base64');
   assert.deepEqual(b,fs.readFileSync('./src/art/'+r[0]+'.webp'));
   const loaded=await loadImage(b);
   assert.equal(loaded.width,1536);images.set(data.media[i],loaded)
 }
 let i=0;
 const sources=[...images.values()];class Resource{constructor(){const img=sources[i++];Object.defineProperty(img,'src',{get(){return ''},set(x){}});img.decode=()=>Promise.resolve();return img}}
 const frames=new Map();let clock=1000,frame=1,Switch;
 const dom={},get=k=>dom[k]??=node();
 for(const key in s)get('#'+key).textContent=s[key];
 const positions=[0,1].map(x=>{const el=node();el.dataset.position=x;return el});
 const document=Object.assign(node(),{body:node(),documentElement:node(),querySelector:get,querySelectorAll:q=>q==='[data-position]'?positions:[],createElement:tag=>tag==='utsav-switch'?new Switch():tag==='canvas'?createCanvas(1,1):node()});
 document.documentElement.outerHTML=html.slice(html.indexOf('<html'));
 const motion={matches:false,addEventListener(){},removeEventListener(){}};
 const audioEvents=[],soundStore=new Map();
 let contexts=0,starts=0;
 class Param{
   constructor(){this.value=1;this.calls=[]}
   setValueAtTime(v,t){this.calls.push(['set',v,t]);this.value=v}
   linearRampToValueAtTime(v,t){this.calls.push(['ramp',v,t]);this.value=v}
   cancelScheduledValues(t){this.calls.push(['cancel',t])}
   cancelAndHoldAtTime(t){this.calls.push(['hold',t])}
 }
 class AudioContext{
   constructor(){contexts++;this.state='suspended'}
   get currentTime(){return clock/1000}
   resume(){this.state='running';return Promise.resolve()}
   createBuffer(n,count,rate){
      assert.equal(n,1);assert.equal(rate,22050);
      const pcm=new Float32Array(count);return {getChannelData(){return pcm},pcm,duration:count/rate}
   }
   createGain(){return {gain:new Param(),connect(){},disconnect(){}}}
   createBufferSource(){
     const event={};
     return {playbackRate:new Param(),connect(d){event.level=d},disconnect(){},start(t){
       starts++;event.time=t;event.rate=this.playbackRate.value;event.node=this;event.pcm=this.buffer.pcm;audioEvents.push(event)
     },stop(t){event.stopped=t}}
   }
 }
 const ctx=vm.createContext({atob,AudioContext:process.env.SILENT?undefined:AudioContext,
 localStorage:{getItem(k){return soundStore.get(k)},setItem(k,v){soundStore.set(k,v)}},setTimeout:()=>1,clearTimeout(){},document,console,Blob,URL:{createObjectURL:blob=>{shots.push(blob);return 'blob:mock'},revokeObjectURL(){}},HTMLElement:Element,CustomEvent,
 customElements:{get:()=>Switch,define:(k,el)=>{Switch=el}},matchMedia:()=>motion,Path2D,Image:Resource,devicePixelRatio:Number(process.env.DPR||1),
 ResizeObserver:class {observe(){}disconnect(){}},IntersectionObserver:class {observe(){}disconnect(){}},
 requestAnimationFrame(fn){frames.set(++frame,fn);return frame},cancelAnimationFrame(id){frames.delete(id)},
 performance:{now:()=>clock}});
 vm.runInContext(s.runtime,ctx);vm.runInContext(s.gallery,ctx);
 await tick();
 function step(ms){clock+=ms;for(const [id,fun]of [...frames]){frames.delete(id);fun(clock)}}
 return {get,step,Switch,positions,ctx,document,audioEvents,soundStore,contexts:()=>contexts,frames,advance(ms){clock+=ms},sw:()=>get('#product').children[0],motion}
};
function send(el,type,props){el.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),props))}
module.exports={env,send,tick,records,assert};
if(require.main===module)(async()=>{
 const {get,step,sw,positions,motion}=await env('Utsav.html');
 assert.equal(get('#rail').children.length,16);
 const interaction=(type,x)=>send(sw(),type,{isPrimary:true,pointerId:1,clientX:x,button:0,detail:1});
 for(const [i,r] of records.entries()){
   get('#rail').children[i].click();await tick();
   assert(sw().ready);assert.equal(get('#title').textContent,r[1]);
   assert.equal(sw().progress,1);
   sw().clientWidth=Number(process.env.WIDTH||650);sw().resize();assert.equal(sw().canvas.height,Math.round(310*sw().scale));let changes=[];sw().addEventListener('change',evt=>changes.push(evt.detail.mode));
   interaction('pointerdown',440);interaction('pointerup',440);step(1000);assert.equal(sw().progress,0);
   const travel=sw().clientWidth*(1-308/sw().atlas.w);

   // A press at fifty percent is transient. Release must complete in either direction.
   const dragTo=(start,target)=>{
     const x=110+(target-start)*travel;
     interaction('pointerdown',110);interaction('pointermove',x);step(16);
     assert(Math.abs(sw().progress-target)<1e-8);
     interaction('pointerup',x);step(710);
     assert([0,1].includes(sw().progress))
   };
   dragTo(0,.5);assert.equal(sw().progress,1);
   dragTo(1,.5);assert.equal(sw().progress,0);
   dragTo(0,.45);assert.equal(sw().progress,0);
   dragTo(0,.55);assert.equal(sw().progress,1);
   interaction('pointerdown',110);interaction('pointermove',110-.51*travel);step(16);
   interaction('pointercancel',110);step(620);assert.equal(sw().progress,1);
   for(const [key,target] of [['ArrowLeft',0],['ArrowRight',1],['Home',0],['End',1],[' ',0],['Enter',1]]){
     send(sw(),'keydown',{key});step(1000);assert.equal(sw().progress,target)
   }
   assert.equal(sw().getAttribute('role'),'switch');assert.equal(sw().getAttribute('aria-checked'),'true');
   get('#play').click();step(1184);const before=sw().progress;step(16);const middle=sw().progress;step(16);
   const after=sw().progress;assert(before>middle&&middle>after);assert(Math.abs(middle-.5)<1e-7);
   assert(Math.abs(before+after-1)<1e-7);
   step(1300);assert.equal(sw().progress,0);
   get('#play').click();step(1100);const prev=sw().progress;
   get('#play').click();assert.equal(sw().progress,prev);step(120);assert(sw().progress<prev);step(2400);assert.equal(sw().progress,0);
   positions[1].click();step(590);assert.equal(sw().progress,1);positions[0].click();step(590);assert.equal(sw().progress,0);
   assert(changes.every(m=>m==='light'||m==='dark'));
   sw().go(.5);step(610);assert.equal(sw().progress,1);
   sw().setAttribute('mode','twilight');assert.equal(sw().mode,'dark');assert.equal(sw().getAttribute('mode'),'dark');
   get('#play').click();step(1200);assert.equal(sw().progress,.5);
   get('#download').click();let opts=get('#content').children;assert.equal(opts.length,5);
   opts[1].click();const dynamic=await shots.at(-1).text();
   const inner=JSON.parse(dynamic.match(/<script id="data"[^>]*>([\s\S]*?)<\/script>/)[1]);assert.equal(inner.initial,0);step(1300);assert.equal(sw().progress,0);sw().go(1,true);assert.equal(inner.records.length,1);assert.equal(inner.records[0][0],r[0]);
   opts[2].click();const script=await shots.at(-1).text();new vm.Script(script);
   assert.equal(actions.at(-1),r[0]+'.js');
   let standalone=await env('standalone/'+r[0]+'.html');
   assert.equal(standalone.sw().row[0],r[0]);assert(standalone.sw().ready);standalone.motion.matches=true;standalone.sw().toggle();assert.equal(standalone.sw().progress,0);
   const canvas=createCanvas(318,180);assert(standalone.sw().renderFrame(canvas,.5));assert(canvas.height>100);const control=createCanvas(318,180);standalone.sw().renderFrame(control,1);assert.deepEqual(control.data(),canvas.data());
   console.log('PASS',r[0])
 }
 get('#next').click();await tick();assert.equal(sw().row[0],'durga-puja');
 get('#prev').click();await tick();assert.equal(sw().row[0],'kagyed');
 get('#all').click();assert.equal(get('#content').children[0].children.length,16);get('#content').children[0].children[7].click();await tick();assert.equal(sw().row[0],'janmashtami');
 get('#embed').click();assert(get('#snippet').value.includes('janmashtami.js'));
 console.log('PASS navigation, exports, per-festival bundles, demo controls and accessibility states')
})().catch(e=>{console.error(e);process.exitCode=1});
