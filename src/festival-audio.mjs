// Utsav's offline sample mixer. Every sound comes from a WAV in samples/.
// Entries are [time in seconds, recording name, level, optional maximum length].
// All excerpts are played forwards at the recorded pitch. The directions have
// different hits and different timing, with the same quiet swish underneath.
import fs from 'node:fs';
export const rate=22050;
const read=name=>fs.readFileSync(new URL('./samples/'+name,import.meta.url));
const {credits,samples}=JSON.parse(read('catalogue.json'));
const buffers=new Map();
const sample=t=>Math.round(t*rate);
const rms=x=>Math.sqrt(x.reduce((s,n)=>s+n*n,0)/x.length);
const shape=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
function sound(name){
  if(buffers.has(name))return buffers.get(name);
  const wav=read(name+'.wav'),start=wav.indexOf('data')+8;
  if(start<8||wav.readUInt32LE(24)!==rate||wav.readUInt16LE(22)!==1||wav.readUInt16LE(34)!==16)
    throw Error(name+' requires a mono 22,050 Hz PCM16 WAV');
  const data=new Float32Array(wav.readUInt32LE(start-4)/2);
  for(let i=0;i<data.length;i++)data[i]=wav.readInt16LE(start+i*2)/32768;
  let loudest=0;
  for(let i=0;i<data.length;i+=882){
    const part=data.subarray(i,i+882);
    if(part.length>100)loudest=Math.max(loudest,rms(part))
  }
  const adjust=.32/Math.max(.12,loudest);
  for(let i=0;i<data.length;i++)data[i]*=adjust;
  buffers.set(name,data);return data
}
const hit=(times,names,amounts)=>times.map((t,i)=>[t,names[i%names.length],amounts[i%amounts.length]]);
const scenes={
 'durga-puja':{
  name:'Durga Puja dhak',
  tap:[[[0,'dhak-flam',.83],[.132,'dhak-bass',1],[.29,'dhak-rim',.68]],[[0,'dhak-round',1],[.215,'dhak-bass',.92],[.322,'dhak-stick',.56]]],
  story:[
    hit([0,.218,.347,.502,.768,.895,1.025,1.292,1.451,1.602,1.75,1.99,2.147],['dhak-round','dhak-flam','dhak-rim','dhak-bass','dhak-open','dhak-flam','dhak-stick'],[1,.54,.68,.98,.8,.55,.95]),
    hit([0,.23,.469,.589,.78,1.022,1.26,1.394,1.536,1.799,1.943,2.128],['dhak-bass','dhak-open','dhak-rim','dhak-flam','dhak-round','dhak-stick'],[1,.91,.57,.62,.96,.85])]
 },
 dussehra:{
  name:'Bowstring & drums',
  tap:[[[0,'twang',1],[.156,'dhak-rim',.52],[.25,'dhak-round',.8]],[[0,'dhak-open',.69],[.095,'pluck',1],[.237,'metal',.3]]],
  story:[
   [[0,'dhak-rim',.72],[.117,'dhak-flam',.58],[.26,'dhak-round',.93],[.54,'twang',1.25],[1.12,'dhak-open',.78],[1.31,'dhak-bass',.98],[1.77,'dhak-stick',1],[1.79,'metal',.38]],
   [[0,'pluck',1.25],[.388,'dhak-open',.78],[.589,'dhak-rim',.69],[.768,'dhak-bass',.89],[1.2,'twang',1.1],[1.66,'metal',.47],[1.7,'dhak-round',1],[1.96,'dhak-bass',.77]]]
 },
 diwali:{
  name:'Fireworks',
  tap:[[[0,'burst',1],[.103,'sky',.78]],[[0,'sky',.97],[.024,'crackers',.89],[.216,'burst',1.1]]],
  story:[
   [[0,'fuse',.69],[.396,'sky',.97],[.75,'fireworks',.91],[1.49,'lights',.81],[1.89,'burst',.78]],
   [[0,'sky',1],[.016,'crackers',.85],[.65,'fuse',.62],[1.025,'lights',.93],[1.278,'burst',1.18],[1.957,'sky',.76]]]
 },
 holi:{
  name:'Dholak & splashes',
  // Leave the attack clear of the gain ramp. Alternate the two drum heads
  // with softer pickup strokes and water between the main accents.
  tap:[
    [[.012,'dholak-bass',1],[.074,'splash',.3],[.155,'dholak-treble',.65],[.277,'dholak-bass',.87]],
    [[.009,'splash',.36],[.032,'dholak-treble',.9],[.123,'dholak-treble',.42],[.228,'dholak-bass',1]]],
  story:[
    [...hit([.014,.312,.463,.607,.817,.906,1.021,1.195,1.496,1.649,1.792,2.011,2.106],
       ['dholak-bass','dholak-treble','dholak-treble','dholak-bass','dholak-treble','dholak-treble','dholak-treble'],
       [1,.7,.39,.82,.36,.76,.42,.98,.7,.42,.86,.5,.78]),[.087,'splash',.28],[1.25,'wash',.27]],
    [[.015,'splash',.34],...hit([.036,.139,.301,.61,.783,.902,1.078,1.21,1.503,1.727,1.815,1.952,2.111],
       ['dholak-treble','dholak-treble','dholak-bass','dholak-bass','dholak-treble','dholak-treble','dholak-bass','dholak-treble','dholak-bass','dholak-treble','dholak-treble','dholak-treble','dholak-bass'],
       [.73,.44,1,.81,.38,.75,.54,.77,.97,.32,.74,.47,1]),[1.525,'splash',.25]]]
 },
 navratri:{
  name:'Sticks & ghungroo',
  tap:[[[0,'wood-a',.97],[.021,'anklet',.42],[.182,'wood-b',.8],[.319,'wood-c',.64]],[[0,'ghungroo',.51],[.045,'wood-c',1],[.26,'wood-a',.98]]],
  story:[
   [[0,'ghungroo',.47],[1.16,'anklet',.47],[1.76,'ghungroo',.31],...hit([0,.18,.58,.757,1.13,1.313,1.7,1.888,2.116],['wood-a','wood-b','wood-c','wood-a'],[.93,.72,.86,.69])],
   [[0,'anklet',.43],[.68,'ghungroo',.43],[1.798,'anklet',.41],...hit([.027,.296,.458,.819,1.009,1.355,1.539,1.897,2.097],['wood-c','wood-b','wood-a'],[.96,.62,.78,.9])]]
 },
 'kali-puja':{
  name:'Conch & bell',
  tap:[[[0,'chime',.39],[.02,'shankh',.94]],[[0,'shell',.97],[.121,'bell',.51]]],
  story:[[[0,'bell',.51],[.089,'shankh',.74],[1.07,'shell',.89],[1.852,'chime',.42]],[[0,'shell',.85],[.127,'chime',.31],[.892,'bell',.46],[1.145,'shankh',.78]]]
 },
 'mysuru-dasara':{
  name:'Trumpet & elephant',
  tap:[[[0,'trumpet',.88],[.196,'elephant',.32]],[[0,'brass',.75],[.052,'elephant',.67]]],
  story:[[[0,'trumpet',.77,.79],[.548,'elephant',.69],[1.414,'brass',.69,.84]],[[0,'elephant',.69],[.16,'brass',.72,1.1],[1.29,'trumpet',.64,.86],[1.69,'elephant',.45]]]
 },
 janmashtami:{
  name:'Bansuri & ghungroo',
  tap:[[[0,'grace',.89],[.15,'anklet',.26]],[[0,'bamboo',.85],[.011,'ghungroo',.26]]],
  story:[[[0,'anklet',.23],[.012,'bansuri',.79],[1.32,'bamboo',.71],[1.94,'grace',.65],[1.78,'ghungroo',.21]],[[0,'bamboo',.7],[.242,'ghungroo',.24],[.692,'grace',.72],[1.035,'bansuri',.78],[1.69,'anklet',.19]]]
 },
 'dhanu-jatra':{
  name:'Tabla & cymbal',
  tap:[[[0,'tabla-b',1],[.101,'metal',.36],[.268,'tabla-a',.8]],[[0,'metal',.37],[.014,'tabla-d',.81],[.183,'tabla-b',1]]],
  story:[
    [[0,'metal',.35],[1.504,'cymbal',.36],...hit([.01,.305,.487,.784,1.096,1.246,1.51,1.804,1.95,2.153],['tabla-b','tabla-d','tabla-a','tabla-e'],[1,.75,.61,.93])],
    [[.37,'cymbal',.37],[1.872,'metal',.36],...hit([0,.124,.371,.714,.982,1.14,1.461,1.78,1.89,2.127],['tabla-a','tabla-c','tabla-b','tabla-e'],[.79,.53,.98,.73])]]
 },
 'naraka-chaturdashi':{
  name:'Drums & bonfire',
  tap:[[[0,'fire',.73],[.014,'dhak-bass',.91],[.161,'sparks',.6]],[[0,'sparks',.77],[.064,'dhak-round',.8],[.211,'fire',.64]]],
  story:[[[0,'fire',.78],[.01,'dhak-open',.8],[.198,'dhak-bass',.98],[.769,'dhak-stick',.75],[1.116,'sparks',.61],[1.637,'dhak-rim',.68],[1.893,'dhak-bass',.81]],[[0,'sparks',.81],[.057,'dhak-bass',.96],[.64,'fire',.77],[.886,'dhak-open',.71],[1.221,'dhak-round',.79],[1.883,'dhak-bass',.93],[2.03,'sparks',.64]]]
 },
 'skanda-sashti':{
  name:'Thappu & bell',
  tap:[[[0,'thappu-a',1],[.126,'chime',.45],[.208,'thappu-e',.82]],[[0,'bell',.48],[.014,'thappu-b',.75],[.133,'thappu-a',.9],[.265,'thappu-c',.89]]],
  story:[
    [[0,'bell',.39],[1.208,'chime',.32],...hit([.012,.168,.325,.604,.739,.904,1.204,1.389,1.488,1.802,1.941,2.12],['thappu-e','thappu-b','thappu-a','thappu-c'],[1,.6,.85,.94])],
    [[.068,'chime',.34],[1.321,'bell',.39],...hit([0,.26,.38,.513,.78,.906,1.198,1.457,1.589,1.827,1.969,2.153],['thappu-c','thappu-a','thappu-b','thappu-e'],[1,.65,.68,.92])]]
 },
 'narasimha-jayanti':{
  name:'Lion & bell',
  tap:[[[0,'roar',.88],[.104,'bell',.33]],[[0,'chime',.33],[.025,'growl',.97]]],
  story:[[[0,'bell',.4],[.029,'roar',1],[1.57,'chime',.41],[1.839,'bell',.26]],[[0,'growl',.86],[.028,'bell',.33],[1.025,'roar',.89],[1.776,'chime',.29]]]
 },
 'tripurari-purnima':{
  name:'Bell & water',
  tap:[[[0,'splash',.89],[.043,'bell',.44]],[[0,'chime',.45],[.044,'wash',.93]]],
  story:[[[0,'wash',.74],[.074,'bell',.52],[.78,'surf',.32],[1.212,'splash',.66],[1.81,'chime',.21]],[[0,'surf',.59],[.051,'chime',.35],[.634,'splash',.69],[1.36,'bell',.42],[1.576,'wash',.46]]]
 },
 padayani:{
  name:'Thappu frame drum',
  tap:[[[0,'thappu-d',1],[.186,'thappu-f',.91]],[[0,'thappu-f',.98],[.151,'thappu-d',1],[.338,'thappu-b',.43]]],
  story:[
    hit([0,.32,.482,.641,.947,1.102,1.264,1.576,1.729,1.885,2.143],['thappu-d','thappu-f','thappu-b','thappu-d'],[1,.82,.55,.96]),
    hit([0,.154,.293,.588,.906,1.066,1.358,1.689,1.808,2.097],['thappu-f','thappu-a','thappu-d','thappu-d'],[.89,.63,1,.88])]
 },
 hemis:{
  name:'Gong & singing bowl',
  tap:[[[0,'bowl',.51],[0,'bronze',.81]],[[0,'bronze',.89],[.109,'singing-bowl',.35]]],
  story:[[[0,'bronze',.85],[.051,'singing-bowl',.38],[1.505,'bowl',.31]],[[0,'bowl',.36],[.15,'bronze',.88],[1.156,'singing-bowl',.33]]]
 },
 kagyed:{
  name:'Cymbals & bell',
  tap:[[[0,'metal',.87],[.052,'ring',.41]],[[0,'cymbal',.75],[.087,'bell',.39]]],
  story:[[[0,'chime',.4],[.15,'metal',.84],[.79,'bell',.3],[1.329,'cymbal',.79]],[[0,'cymbal',.79],[.184,'ring',.35],[.8,'chime',.36],[1.214,'metal',.84],[1.888,'bell',.34]]]
 }
};
function make(events,tap,dark){
  const n=sample(tap ? .42:2.4),mix=new Float32Array(n),glide=new Float32Array(n);
  for(const [when,key,level,limit=3] of events){
    const src=sound(key),start=sample(when),len=Math.min(src.length,sample(limit),n-start);
    for(let j=0;j<len;j++)mix[j+start]+=level*src[j]*shape((len-1-j)/Math.min(.24*len,1600))
  }
  // A quiet, real wash over pebbles. The two envelopes lean in opposite
  // directions. Neither the percussion nor the wind instruments change pitch.
  const air=sound('slide'),offset=sample(tap?(dark ? .11:.54):.03);
  for(let i=0;i<n;i++){
    const u=i/n;
    glide[i]=air[offset+i]*(.5+.5*Math.sin(Math.PI*u))*(dark?1.2-.4*u:.8+.4*u)
  }
  // Carry just a little of the room across cuts in the percussion samples.
  // These quiet reflections are copies of the original hits, with no oscillators.
  const room=mix.slice();
  for(const [delay,gain] of [[.026,.084],[.043,.066],[.068,-.051],[.084,.036],[.109,.028],[.153,.022]]){
    const offset=sample(delay);
    for(let i=offset;i<n;i++)mix[i]+=room[i-offset]*gain
  }
  const trim=.109/rms(mix),slideLevel=.109*Math.pow(10,(tap?-20:-21)/20)/rms(glide);
  const pcm=Buffer.alloc(n*2);
  for(let i=0;i<n;i++){
    const fade=shape(i/56)*shape((n-1-i)/(tap?702:1580));
    const x=mix[i]*trim+glide[i]*slideLevel;
    pcm.writeInt16LE(Math.round(32767*.752*Math.tanh(x/.752)*fade),2*i)
  }
  return pcm.toString('base64')
}
export function voices(id){
  const s=scenes[id];
  const sourceIds=new Set(['water',...[...s.tap,...s.story].flat().map(e=>samples[e[1]].source)]);
  return {name:s.name,credits:[...sourceIds].map(k=>credits[k]),
    tap:s.tap.map((events,d)=>make(events,true,d)),
    story:s.story.map((events,d)=>make(events,false,d))}
}
