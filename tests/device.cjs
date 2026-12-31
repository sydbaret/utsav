const {env,assert,tick}=require('./interaction.cjs'),fs=require('node:fs'),vm=require('node:vm');
(async()=>{
 const {ctx,document,step,get,frames,sw,Switch,audioEvents}=await env('Device-Check.html');
 const src=fs.readFileSync('Device-Check.html','utf8').split('<script>').at(-1).split('</script>')[0];
 const id=x=>get('#'+x);
 document.getElementById=id;
 ctx.PointerEvent=class extends Event{
   constructor(name,init){
     super(name,{bubbles:true});
     for(const key of ['pointerId','pointerType','isPrimary','button','clientX','clientY'])this[key]=init[key]
   }
 };
 ctx.innerWidth=390;ctx.innerHeight=844;const timers=new Map();let next=0;
 ctx.setTimeout=(fn,ms)=>{timers.set(++next,{fn,time:ctx.performance.now()+ms});return next};
 ctx.clearTimeout=id=>timers.delete(id);
 const orig=ctx.matchMedia;ctx.matchMedia=q=>q.includes('pointer')?{matches:true}:orig(q);
 id('scores').rows=[];
 id('scores').insertRow=()=>{const x={labels:[],insertCell(){const label={};x.labels.push(label);return label}};id('scores').rows.push(x);return x};
 id('product').querySelector=()=>sw();
 vm.runInContext(src,ctx);
 let complete=false;id('run').onclick().then(()=>complete=true);
 for(let i=0;i<6000&&!complete;i++){step(1000/60);
 for(const [id,t]of timers)if(t.time<=ctx.performance.now()){timers.delete(id);t.fn()}
 await tick()}
 console.log('device checker',id('result').textContent,'sounds',audioEvents.length,'idle',frames.size);
 assert.equal(complete,true);assert.equal(id('scores').rows.length,16);assert.equal(audioEvents.length,4);
 assert(id('result').textContent.startsWith('64 of 64'));assert.equal(Switch.muted,false);assert.equal(sw().row[0],'durga-puja')
})().catch(e=>{console.error(e);process.exitCode=1})
