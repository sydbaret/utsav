const {env,send,tick,records,assert}=require('./interaction.cjs');
const fs=require('node:fs');
const {hrtime}=require('node:process');
const hz=+(process.env.HZ||60),dt=1000/hz,pointerType=process.env.POINTER||'mouse',silent=!!process.env.SILENT;
const profile=[process.env.WIDTH,process.env.DPR,hz,pointerType];
let framesTested=0,worstDelta=0,firstDelta=1,oneFire=0;
const timings=[],framesByType={};
const same=(v,w,tolerance=1e-8)=>assert(Math.abs(v-w)<tolerance,`value ${v} expected ${w}`);
async function execute(){
 const {get,step,Switch,positions,sw,motion,audioEvents,soundStore,frames,contexts,advance}=await env('Utsav.html');
 const width=sw().clientWidth;
 const pointer=(type,x,id=1)=>send(sw(),type,{isPrimary:id===1,pointerType,pointerId:id,clientX:x,button:0,detail:1});
 const down=x=>pointer('pointerdown',x),up=x=>pointer('pointerup',x),move=x=>pointer('pointermove',x);
 const press=()=>{down(width*.5);advance(17);up(width*.5);pointer('click',width*.5)};
 const frame=(ms=dt,tag='move')=>{
   const start=hrtime.bigint();
   step(ms);
   if(!process.env.LOGIC)sw().canvas.data();
   const diff=Number(hrtime.bigint()-start)/1e6;
   timings.push(diff);(framesByType[tag]??=[]).push(diff);
   assert(frames.size<=1);framesTested++;
   assert(sw().progress>=-1e-12&&sw().progress<=1+1e-12)
 };
 const settle=(target,tag='snap',stepLimit=60)=>{
   let previous=sw().progress,n=0;
   while(sw().anim||frames.size){
     frame(dt,tag);
     let now=sw().progress;
     assert((now-previous)*(target?1:-1)>=-1e-9,'moved away from selected endpoint');
     assert(Math.abs(now-previous)<=stepLimit/100,'large skip');
     if(tag==='tap'){
       worstDelta=Math.max(worstDelta,Math.abs(now-previous));
       if(n===0)firstDelta=Math.min(firstDelta,Math.abs(now-previous));
     }
     previous=now;assert(++n<hz*3)
   }
   same(sw().progress,target);assert.equal(sw().intent,target);assert.equal(sw().getAttribute('aria-checked'),String(!!target));
   assert.equal(get('#caption').textContent,sw().row[target+3]);assert.equal(+get('.daylight').style.opacity,1-target)
 };
 function cueCheck(index,goal){
   assert.equal(audioEvents.length,index+(silent?0:1),'cue count');
   if(silent)return;
   const evt=audioEvents.at(-1),type=evt.pcm.length===9261?'tap':'story';
   const expected=Buffer.from(sw().row[5][type][goal],'base64');
   for(let i=0;i<expected.length/2;i+=751){
     if(!evt.node.loop||i<47000||i>48510)same(evt.pcm[i],expected.readInt16LE(i*2)/32768)
   }
   if(!evt.node.loop)same(evt.stopped-evt.time,type==='tap'?.42:2.4);
   oneFire++;
 }
 for(const [i,r] of records.entries()){
   get('#rail').children[i].click();await tick();
   assert.equal(sw().row[0],r[0]);assert(sw().ready);
   const unit=width*(1-308/sw().atlas.w),x0=(width-unit)/2;
   const coord=p=>x0+unit*p;
   assert.equal(contexts(),i&&!silent?1:0);
   for(const dir of [0,1]){
     const before=audioEvents.length;
     press();settle(dir,'tap',7);cueCheck(before,dir);
     positions[dir].click();assert.equal(audioEvents.length,before+Number(!silent));
   }
   for(const origin of [1,0]){
     let cues=audioEvents.length;
     const goal=1-origin;
     down(coord(origin));
     const count=Math.round(hz*.42);
     for(let n=1;n<=count;n++){
       for(let sub=0;sub<3;sub++){
         advance(dt/3);
         const t=(n-1+(sub+1)/3)/count;
         move(coord(origin+(goal-origin)*t*.82))
       }
       frame(0,'drag');same(sw().progress,origin+(goal-origin)*.82*n/count);
     }
     up(coord(origin+(goal-origin)*.835));settle(goal,'snap',8);cueCheck(cues,goal);
   }
   for(const origin of [1,0]){
     let cues=audioEvents.length;
     const goal=1-origin;
     down(coord(origin));move(coord(.5));frame();advance(110);
     up(coord(.5));settle(goal);cueCheck(cues,goal)
   }
   for(const origin of [1,0]){
     const goal=1-origin;down(coord(origin));advance(5);
     move(coord(origin+.1*(goal-origin)));advance(7);up(coord(origin+.4*(goal-origin)));
     same(sw().progress,origin+.4*(goal-origin));settle(goal);
   }
   let n=audioEvents.length;
   down(coord(1));advance(120);move(coord(.7));frame();advance(90);up(coord(.7));settle(1);assert.equal(audioEvents.length,n+(silent?0:2));n=audioEvents.length;
   down(coord(1));pointer('pointermove',0,2);assert.equal(sw().drag.raw,1);move(coord(.7));frame();pointer('pointercancel',coord(.7));settle(1);assert.equal(audioEvents.length,n+(silent?0:1));
   down(coord(1));move(coord(.87));frame();pointer('lostpointercapture',0);settle(1);
   press();for(let j=0;j<Math.round(.15*hz);j++)frame();
   const last=sw().progress;assert(last>0&&last<1);
   down(coord(last));frame();same(sw().progress,last);
   move(coord(last-.14));frame();same(sw().progress,last-.14);
   up(coord(.29));settle(0);
   for(let j=0;j<7;j++){const from=sw().progress;press();same(sw().progress,from);frame();frame()}
   settle(1);
   if(!silent){
     n=audioEvents.length;
     down(coord(1));move(coord(.29));frame();cueCheck(n,0);
     for(const p of [.298,.302,.285,.294]){move(coord(p));frame()}
     assert.equal(audioEvents.length,n+1);move(coord(.91));frame();up(coord(.91));settle(1);cueCheck(n+1,1);
     if(pointerType==='touch'){down(coord(1));move(coord(1)-4);up(coord(1)-4);settle(0);press();settle(1)}
     n=audioEvents.length;get('#sound').click();assert(Switch.muted);assert.equal(get('#sound').getAttribute('aria-pressed'),'false');
     assert.equal(soundStore.get('utsav.silent'),'true');assert(audioEvents.at(-1).stopped);
     press();settle(0);press();settle(1);assert.equal(audioEvents.length,n);
     get('#sound').click();assert(!Switch.muted);
     sw().setAttribute('muted','');press();settle(0);press();settle(1);assert.equal(audioEvents.length,n);sw().removeAttribute('muted');
   }
   for(const dir of [0,1]){
     n=audioEvents.length;get('#play').click();step(1199);const a=sw().progress;
     step(2);const b=sw().progress;assert((dir===1?a<b:b<a));same(a+b,1);
     step(1200);settle(dir);cueCheck(n,dir)
   }
   motion.matches=true;press();same(sw().progress,0);press();same(sw().progress,1);motion.matches=false;
   assert.equal(frames.size,0);assert(!sw().anim&&!sw().drag);
 }
 if(!silent){
   assert.equal(contexts(),1);
   const buf=Buffer.from(JSON.parse(fs.readFileSync('Utsav.html','utf8').split('type="application/json">')[1].split('</script>')[0]).records[0][5].tap[0],'base64'),pcm=audioEvents[0].pcm;assert.equal(buf.length,pcm.length*2);
   for(let i=0;i<pcm.length;i++)same(pcm[i],buf.readInt16LE(i*2)/32768)
 }
 const stats=v=>{v.sort((a,b)=>a-b);return [.5,.95,.99,1].map(p=>+v[Math.floor((v.length-1)*p)].toFixed(3))};
 console.log(JSON.stringify({profile,festivals:records.length,framesTested,oneFire,firstDelta,worstDelta,all:stats(timings),tap:stats(framesByType.tap),drag:stats(framesByType.drag),overBudget:timings.filter(x=>x>dt).length}));
}
execute().catch(e=>{console.error(profile,e);process.exitCode=1});
