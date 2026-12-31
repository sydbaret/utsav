// Usage: node build.mjs  (Node 18 or newer, no package install)
import fs from 'node:fs';
import {voices} from './festival-audio.mjs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
process.chdir(path.dirname(fileURLToPath(import.meta.url)));
const read=f=>fs.readFileSync(f,'utf8');
const rows=JSON.parse(read('festivals.json')).map((r,i)=>[...r,voices(r[0],i)]);
const media=rows.map(([id])=>'data:image/webp;base64,'+fs.readFileSync('art/'+id+'.webp').toString('base64'));
const runtime='// Recording credits and source terms are embedded in each record.\n'+
  '// Audio edits include cropping, EQ, layering and fades. Adaptations incorporating CC BY-SA recordings are offered under CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/).\n'+read('switch.js');
const html=read('layout.html').replace('/* STYLES */',()=>read('gallery.css')).replace('/* RUNTIME */',()=>runtime).replace('/* GALLERY */',()=>read('gallery.js'));
const write=(name,data)=>fs.writeFileSync('../'+name,data);
for (const dir of ['../standalone','../components'])fs.mkdirSync(dir,{recursive:true});
function compile(name,records,media){
  const data=JSON.stringify({records,media});
  write(name+'.html',html.replace('/* DATA */',()=>data));
  write('components/'+name.split('/').pop()+'.js','(function(){\n'+runtime+'\ninstallUtsav('+JSON.stringify(records)+','+JSON.stringify(media)+');\n})();\n')
}
compile('Utsav',rows,media);
rows.forEach((r,i)=>compile('standalone/'+r[0],[r],[media[i]]));
// Keep timing instrumentation out of the downloadable production gallery.
const gallery=fs.readFileSync('../Utsav.html','utf8');
write('Device-Check.html',gallery.replace('</body>',()=>read('check.html')+'\n</body>'));

// GitHub Pages publishes docs/ directly. Both pages work under a project path.
fs.mkdirSync('../docs',{recursive:true});
for (const [input,output] of [['Utsav.html','index.html'],['Device-Check.html','Device-Check.html']]) {
  fs.copyFileSync('../'+input,'../docs/'+output);
}
