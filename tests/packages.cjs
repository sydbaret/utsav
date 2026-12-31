const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const records=JSON.parse(fs.readFileSync('src/festivals.json'));
const unique=new Set();
const html=f=>JSON.parse(fs.readFileSync(f,'utf8').split('type="application/json">')[1].split('</script>')[0]);
const gallery=html('Utsav.html');assert.equal(gallery.records.length,16);
assert.deepEqual(gallery,html('Device-Check.html'));
assert.deepEqual(fs.readFileSync('docs/index.html'),fs.readFileSync('Utsav.html'));
assert.deepEqual(fs.readFileSync('docs/Device-Check.html'),fs.readFileSync('Device-Check.html'));
const credits=fs.readFileSync('Audio-credits.md','utf8');
for (const record of gallery.records) {
  for (const source of record[5].credits) {
    assert(credits.includes(source.link) && credits.includes(source.terms),source.title);
  }
}
const codeFor=(id)=>fs.readFileSync('components/'+id+'.js','utf8');
const all=codeFor('Utsav');
new vm.Script(all);
for(let [i,row] of records.entries()){
 const [id]=row,stand=html('standalone/'+id+'.html'),code=codeFor(id);
 assert.equal(stand.records.length,1);
 assert.deepEqual(stand.records[0],gallery.records[i]);
 assert.deepEqual(stand.records[0].slice(0,5),row);
 assert.equal(stand.media[0],gallery.media[i]);
 assert.equal(stand.media[0].split(',')[1],fs.readFileSync('src/art/'+id+'.webp').toString('base64'));
 assert(!code.includes('cueSample')&&!code.includes('Pluck'));
 assert(code.includes(JSON.stringify(stand.records)));
 assert(all.includes(JSON.stringify(stand.records[0])));
 const audio=stand.records[0][5];
 assert(audio.name.length>5);
 for(const type of ['tap','story'])for(const dir of [0,1]){
   const source=audio[type][dir];unique.add(source);
   const pcm=Buffer.from(source,'base64'),length=pcm.length/2;
   assert.equal(length,type==='tap'?9261:52920);
   let peak=0;assert.equal(pcm.readInt16LE(0),0);assert.equal(pcm.readInt16LE(pcm.length-2),0);
   for(let j=0;j<length;j+=882){
     let energy=0;const end=Math.min(j+882,length);
     for(let n=j;n<end;n++){
       let s=pcm.readInt16LE(n*2);peak=Math.max(peak,Math.abs(s));energy+=s*s
     }
     assert(Math.sqrt(energy/(end-j))>22,id+' '+type+' '+dir+' '+j)
   }
   assert(peak>2000&&peak<25500);
 }
 new vm.Script(code);
 console.log('PASS',id,audio.name)
}
assert.equal(unique.size,64);
console.log('64 unique embedded sounds. All 16 standalone files and 17 component bundles match.')
