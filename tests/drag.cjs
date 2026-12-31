const {env,assert,tick,send,records}=require('./interaction.cjs');
(async()=>{
 const {sw,get,step,ctx,audioEvents:events,advance,Switch}=await env('Utsav.html');
 const timers=new Map();let k=0;
 ctx.setTimeout=(fn,ms)=>{timers.set(++k,{fn,time:ctx.performance.now()+ms});return k};
 ctx.clearTimeout=id=>timers.delete(id);
 function wait(ms){step(ms);for(const [id,t] of timers)if(t.time<=ctx.performance.now()){timers.delete(id);t.fn()}}
 const assertClose=(x,y)=>assert(Math.abs(x-y)<.001,x+' does not match '+y);
 for(const [i,r] of records.entries()){
   get('#rail').children[i].click();await tick();
   const ctrl=sw(),origin=ctrl.intent,unit=ctrl.clientWidth*(1-308/ctrl.atlas.w);
   const ev=(event,progress)=>send(ctrl,'pointer'+event,{isPrimary:true,pointerId:97,button:0,clientX:unit*progress,pointerType:'touch'});
   assert.equal(get('#sound').querySelector('span').textContent,ctrl.row[5].name);
   get('#credits').click();assert.equal(get('#content').children.length,ctrl.audioCredits.length+2);get('#close').click();
   ctrl.go(1,true);
   let n=events.length;
   ev('down',1);wait(150);assert.equal(events.length,n);
   ev('move',.88);wait(16);
   assert.equal(events.length,n+1);const v=events.at(-1);
   assert(v.node.loop);assert.equal(v.node.loopStart,.2);assert.equal(v.node.loopEnd,2.2);
   const end=48510,start=4410;assertClose(v.pcm[end-1],v.pcm[start-1]);
   for(let j=1;j<=34;j++){ev('move',.88-j*.011);wait(90)}
   assert.equal(events.length,n+1);assert(!v.stopped);
   assert.equal(v.node.playbackRate.value,1);assert.equal(v.node.playbackRate.calls.length,0);assert(v.level.gain.calls.filter(r=>r[0]==='ramp').length>25);
   wait(250);assert(v.stopped&&v.stopped<ctx.performance.now()/1000+.02);
   ev('move',.33);wait(16);assert.equal(events.length,n+2);
   ev('move',.64);wait(16);assert.equal(events.length,n+3);assert(events.at(-2).stopped);
   ev('move',.66);wait(16);const last=events.at(-1);
   const time=ctx.performance.now()/1000;ev('up',.66);
   assert.equal(events.length,n+3);assertClose(last.stopped,time+ctrl.anim.duration/1000);
   wait(600);assert.equal(ctrl.intent,1);
   ev('down',1);ev('move',.45);wait(16);
   const canceled=events.at(-1);ev('cancel',.45);assert(canceled.stopped);wait(600);
   assert.equal(ctrl.intent,1);
   ctrl.play();const story=events.at(-1);assertClose(story.stopped-story.time,2.4);
   wait(380);get('#sound').click();assert(story.stopped<story.time+.42);
   wait(2100);assert.equal(ctrl.progress,0);get('#sound').click();
   ctrl.play();wait(850);const first=events.at(-1);ctrl.play();
   assert(first.stopped<=first.time+.88);assert(!events.at(-1).node.loop);wait(2600);
   ctrl.go(1,true);
   console.log('PASS',r[0],ctrl.row[5].name)
 }
})().catch(e=>{console.error(e);process.exitCode=1});
