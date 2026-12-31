(()=>{
  'use strict';
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const bundle=$('#data').textContent;
  const shell='<!doctype html>\n'+document.documentElement.outerHTML;
  const {records,media,initial=1}=JSON.parse(bundle);
  installUtsav(records,media);
  const Switch=customElements.get('utsav-switch');
  const icons={
    volume:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
    silent:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
    reverse:'<path d="M3 4v7h7M3 11a9 9 0 1 1 2.5 8"/>',
    sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    moon:'<path d="M21 13A9 9 0 1 1 11 3a7.4 7.4 0 0 0 10 10Z"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
    code:'<path d="m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18"/>',
    move:'<path d="M3 12h18m-5-5 5 5-5 5M8 7l-5 5 5 5"/>',
    play:'<path d="M6 3.8a.8.8 0 0 1 1.2-.7l13.2 8.2a.8.8 0 0 1 0 1.4L7.2 20.9a.8.8 0 0 1-1.2-.7Z" fill="currentColor"/>',
    download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
    left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',down:'<path d="m5 9 7 7 7-7"/>',
    close:'<path d="M5 5l14 14M19 5 5 19"/>',
    file:'<path d="M14 2H5v20h14V7l-5-5v6h5M8 12h8M8 16h6"/>',
    photo:'<rect x="2" y="3" width="20" height="18" rx="3"/><circle cx="8" cy="9" r="2"/><path d="m4 20 10-10 8 7"/>',
    copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>'
  };
  const icon=id=>'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[id]+'</svg>';
  $$('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i));
  const sound=$('#sound');
  let voiceLabel=records[0][5].name;
  const audioSupported=!!(globalThis.AudioContext||globalThis.webkitAudioContext);
  function reflectSound(){
    const on=audioSupported&&!Switch.muted;
    sound.disabled=!audioSupported;
    sound.innerHTML=icon(on?'volume':'silent')+'<span></span>';
    sound.querySelector('span').textContent=audioSupported?(on?voiceLabel:'Sound off'):'Sound unavailable';
    sound.setAttribute('aria-label','Sound · '+voiceLabel);
    sound.setAttribute('aria-pressed',String(on));
    sound.title=audioSupported?(on?'Mute sound':'Enable sound'):'Audio unavailable in this browser'
  }
  try{Switch.muted=localStorage.getItem('utsav.silent')==='true'}catch{}
  reflectSound();
  sound.onclick=()=>{
    Switch.muted=!Switch.muted;reflectSound();
    try{localStorage.setItem('utsav.silent',String(Switch.muted))}catch{}
    notice(Switch.muted?'Sound off':voiceLabel+' · Sound on')
  };
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  $('#petals').innerHTML=repeat(12,i=>'<path transform="rotate('+i*30+' 26 26)" d="M26 19Q16 11 26 1Q36 11 26 19" fill="'+['#ffa73a','#ff7253','#f48440','#e25462'][i%4]+'"/>');
  const ring=(n,path)=>repeat(n,i=>'<g transform="rotate('+i*360/n+')">'+path+'</g>');
  const lace='<svg viewBox="-360 -360 720 720" fill="none" stroke="currentColor" stroke-width="1">'+
    [63,80,85,156,163,170,212,218,286,298,303].map(r=>'<circle r="'+r+'"/>').join('')+
    ring(24,'<path d="M0-86Q-35-115 0-154Q35-115 0-86ZM0-93Q-18-118 0-141Q18-118 0-93ZM0-170Q-45-229 0-283Q45-229 0-170ZM0-185Q-30-230 0-270Q30-230 0-185Z"/><circle cy="-232" r="6"/><path d="M0-304Q-37-330 0-351Q37-330 0-304Z"/>')+
    ring(72,'<circle cy="-292" r="2.3" fill="currentColor"/><circle cy="-73" r="2"/>')+
    ring(12,'<path d="M0-8Q-32-29 0-61Q32-29 0-8"/>')+'</svg>';
  // One cached SVG image keeps the decorative geometry out of page style updates.
  const ornament=lace.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replaceAll('currentColor','#d79652');
  const motif='url("data:image/svg+xml,'+encodeURIComponent(ornament)+'")';
  $$('.pattern').forEach(el=>el.style.backgroundImage=motif);
  const random=i=>Math.abs(Math.sin(25.82*i)*1241.831)%1;
  $('.stars').innerHTML=repeat(84,i=>{
    const r=i%7===0?6+random(i)*7:1+random(i)*2;
    return '<i class="'+(i%7===0?'big':'')+'" style="width:'+r+'px;height:'+r+'px;left:'+random(2*i+7)*100+'%;top:'+random(i*3+4)*76+'%;--o:'+(random(i*9)*.45+.18)+'"></i>'
  });
  let current=0,scene=-1,sw,lastBg=-1,timer;
  const modal=$('#modal'),content=$('#content'),rail=$('#rail');
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const states=['light','dark'];
  const grid=()=>records.map((r,i)=>'<button class="tile" data-index="'+i+'" aria-current="'+(i===current)+'"><canvas aria-hidden="true" width="164" height="164"></canvas><span>'+r[1]+'</span></button>').join('');
  function fillTiles(el){
    el.innerHTML=grid();
    [...el.children].forEach((button,i)=>{
      Switch.preview(button.firstChild,records[i][0]);
      button.onclick=()=>{if(modal.open)modal.close();select(i,sw.intent)}
    })
  }
  if(records.length===1)document.body.classList.add('single');else fillTiles(rail);
  const root=document.documentElement, light=$('.daylight');
  const caption=$('#caption'), buttons=$$('[data-position]');
  function sync(){
    const p=sw.progress;
    // Opacity changes on the background layers avoid rebuilding page gradients each frame.
    light.style.opacity=String(1-p);
    // Small hysteresis avoids repeated palette flips under a wavering pointer.
    const palette=Number(p>(lastBg===1 ? .46 : .54)),slot=palette;
    if(palette!==lastBg){root.setAttribute('data-palette',states[palette]);lastBg=palette}
    caption.style.opacity=String(Math.min(1,Math.max(0,Math.abs(p-.5)-.04)*6));
    if(scene!==slot){
      scene=slot;caption.textContent=records[current][scene+3];
      buttons.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.position===scene))
    }
  }
  function playLabel(){
    const play=$('#play'),label=sw.playing?'reverse':'play';
    if(play.dataset.state===label)return;
    play.dataset.state=label;play.innerHTML=sw.playing?icon('reverse')+'Reverse':icon('play')+'Play story'
  }
  function select(index,progress){
    current=(index+records.length)%records.length;scene=-1;
    const row=records[current];voiceLabel=row[5].name;reflectSound();

    $('#title').textContent=row[1];$('#title').classList.toggle('long',row[1].length>12);
    $('#region').textContent=row[2];document.title=row[1]+' • Utsav';
    $('#counter').textContent=String(current+1).padStart(2,'0')+' / '+records.length;
    sw=document.createElement('utsav-switch');sw.setAttribute('festival',row[0]);sw.setAttribute('mode',states[Number(progress>=.5)]);
    sw.setAttribute('aria-describedby','use');
    sw.addEventListener('input',sync);sw.addEventListener('artworkerror',()=>notice('Artwork unavailable. Reopen the file in a recent browser.'));sw.addEventListener('playstate',playLabel);
    const product=$('#product');product.classList.remove('enter');
    sw.addEventListener('ready',()=>product.classList.add('enter'));
    product.replaceChildren(sw);sync();playLabel();
    if(records.length===1)return;
    [...rail.children].forEach((b,i)=>b.setAttribute('aria-current',i===current));
    const tile=rail.children[current],tb=tile.getBoundingClientRect(),rb=rail.getBoundingClientRect();
    if(tb.left<rb.left||tb.right>rb.right+.5)rail.scrollBy({left:tb.left+tb.width/2-rb.left-rb.width/2,behavior:reduce.matches?'instant':'smooth'})
  }
  select(0,initial);
  $('#prev').onclick=()=>select(current-1,sw.intent);
  $('#next').onclick=()=>select(current+1,sw.intent);
  $('#play').onclick=()=>sw.play();
  $$('[data-position]').forEach(b=>b.onclick=()=>sw.go(+b.dataset.position));
  document.addEventListener('keydown',e=>{
    if(modal.open||e.defaultPrevented||e.target===sw||e.altKey||e.metaKey||e.ctrlKey||records.length===1)return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();select(current+(e.key==='ArrowLeft'?-1:1),sw.intent)}
  });
  function open(title,large=false){
    $('#dialogtitle').textContent=title;modal.className=large?'collectionDialog':'';
    content.replaceChildren();modal.showModal();modal.scrollTop=0
  }
  $('#credits').onclick=()=>{
    open('Recording credits');
    const heading=document.createElement('p');
    heading.textContent=sw.row[1]+' · '+sw.row[5].name;
    content.append(heading);
    const link=(label,href)=>{
      const a=document.createElement('a');
      a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=label;
      return a
    };
    for(const c of sw.audioCredits){
      const row=document.createElement('div');row.className='audioSource';
      row.append(link(c.title,c.link),document.createElement('br'),c.author+' · ',link(c.license,c.terms));
      content.append(row)
    }
    const notes=document.createElement('p');
    notes.append('Excerpts trimmed, filtered, layered and faded. The sliding sound comes from water washing over pebbles. ');
    const sa=sw.audioCredits.some(c=>c.license.includes('BY-SA'));
    if(sa)notes.append('Audio adaptation under ',link('CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'),'.');
    content.append(notes)
  };
  $('#all').onclick=()=>{open('All festivals',true);const el=document.createElement('div');el.className='grid';content.append(el);fillTiles(el)};
  $('#close').onclick=()=>modal.close();
  modal.addEventListener('click',e=>{
    const r=modal.getBoundingClientRect();
    if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close()
  });
  function notice(text){clearTimeout(timer);$('#status').textContent=text;timer=setTimeout(()=>$('#status').textContent='',2900)}
  function save(blob,name){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);a.download=name;
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
    modal.close();notice('Download requested · '+name)
  }
  const selected=()=>JSON.stringify({records:[records[current]],media:[media[current]],initial:exportMode});
  function html(all){
    const doc=shell.replace(bundle,()=>all?bundle:selected());
    save(new Blob([doc],{type:'text/html;charset=utf-8'}),all?'Utsav.html':records[current][0]+'.html')
  }
  function component(){
    const code=$('#runtime').textContent+'\ninstallUtsav('+JSON.stringify([records[current]])+','+JSON.stringify([media[current]])+');\n';
    save(new Blob(['(function(){\n',code,'})();\n'],{type:'text/javascript'}),records[current][0]+'.js')
  }
  let exportMode=initial;
  function png(){
    if(!sw.ready)return;
    const c=document.createElement('canvas');c.width=sw.atlas.w*2;
    sw.renderFrame(c,exportMode,sw.lastTime);
    const name=records[current][0]+'-'+states[exportMode]+'.png';
    c.toBlob(blob=>{if(blob)save(blob,name)},'image/png')
  }
  function option(symbol,label,hint,action){
    const node=document.createElement('button');node.className='option';node.innerHTML=icon(symbol)+'<span>'+label+'<small>'+hint+'</small></span>'+icon('download');
    node.onclick=action;content.append(node)
  }
  $('#download').onclick=()=>{
    exportMode=sw.intent;
    open('Download');
    const p=document.createElement('p');p.textContent=records[current][1]+' · '+['Light','Dark'][exportMode];content.append(p);
    option('file','Interactive switch','Standalone HTML · Works offline',()=>html(false));
    option('code','Web component','JavaScript · Artwork and sound included',component);
    option('photo',exportMode?'Dark artwork':'Light artwork','Transparent PNG · '+sw.atlas.w*2+' × 620',png);
    if(records.length>1)option('grid','Full collection','All '+records.length+' switches in one HTML file',()=>html(true))
  };
  $('#embed').onclick=()=>{
    open('Embed this switch');
    const id=records[current][0];
    content.innerHTML='<p>Download the component and place it beside your HTML file. Paste this code where you want the switch.</p><textarea id="snippet" rows="5" aria-label="Embed code" readonly></textarea><p>Listen for the <code>change</code> event and read <code>event.detail.mode</code> to update your page theme.</p><div class="actions"><button class="primary" id="getjs">'+icon('download')+'Get JS</button><button class="outline" id="copy">'+icon('copy')+'Copy code</button></div>';
    const field=$('#snippet');field.value='<script src="./'+id+'.js" defer><'+'/script>\n<utsav-switch festival="'+id+'"\n  mode="'+sw.mode+'">\n</utsav-switch>';
    $('#getjs').onclick=component;
    $('#copy').onclick=async()=>{
      try{await navigator.clipboard.writeText(field.value);$('#copy').textContent='Copied'}
      catch{field.focus();field.select();$('#copy').textContent=document.execCommand('copy')?'Copied':'Text selected'}
    }
  };
})();
