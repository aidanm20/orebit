/* ---------- menu: Log, Settings, Data ----------
   Preferences (volume, motion, effects) live in their own storage key (PREFS in data.js), so resetting or importing a
   save never changes them. Motion and effects apply at load, so changing them saves and reloads the page.
   Saves can be exported as a text code or file and imported again; importing keeps the old save as a backup first. */
function openMenu(){modal(()=>({html:menuHTML()}))}

const CODE_TAG='OREBIT1:';
const toCode=o=>{const b=new TextEncoder().encode(JSON.stringify(o));let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return CODE_TAG+btoa(s)};
function fromCode(t){t=(t||'').trim();if(!t)throw new Error('Nothing to import. Paste a save code first.');
 let j;if(t[0]==='{')j=t;else{if(t.startsWith(CODE_TAG))t=t.slice(CODE_TAG.length);try{j=new TextDecoder().decode(Uint8Array.from(atob(t.replace(/\s+/g,'')),c=>c.charCodeAt(0)))}catch(e){throw new Error('That does not look like an Orebit save code.')}}
 let d;try{d=JSON.parse(j)}catch(e){throw new Error('That save code is damaged.')}
 if(!d||typeof d!=='object'||!Array.isArray(d.board)||typeof d.gold!=='number'||d.board.length>64)throw new Error('That is not an Orebit save.');return d}
const bakInfo=()=>{const d=readSave(KEY+'-bak');return d?{d,ago:fmtT(Math.max(0,(Date.now()-(d.last||0))/1000))}:null};

function menuHTML(){
 const seg=(attr,cur,opts)=>`<div class="seg">${opts.map(([v,l])=>`<button class="${v===cur?'on':''}" ${attr}="${v}">${l}</button>`).join('')}</div>`,bak=bakInfo();
 return`<div class="mtabs"><button class="on" data-mtab="log">Log</button><button data-mtab="set">Settings</button><button data-mtab="dat">Data</button></div>
<div data-mp="log"><dl class="stats"><dt>${CURC} mined (all time)</dt><dd>${fmt(S.total)}</dd><dt>Star system</dt><dd>${S.depth} · ${biome()[0]}</dd><dt>Stardust</dt><dd>${fmt(S.shards)}</dd><dt>Stars founded</dt><dd>${fmt(S.starsFounded)}</dd><dt>Ores merged</dt><dd>${fmt(S.merges)}</dd><dt>Best combo</dt><dd>×${S.bestCombo}</dd><dt>Geodes cracked</dt><dd>${fmt(S.geodes)}</dd><dt>Crates opened</dt><dd>${fmt(S.crates)}</dd><dt>Best ore ever</dt><dd>${NAMES[S.bookBest]}</dd></dl></div>
<div data-mp="set" hidden>
 <div class="setrow"><span>Sound</span><button class="btn q" data-snd>${S.mute?'Off':'On'}</button></div>
 <div class="setrow"><span>Volume</span><input type="range" min="0" max="100" value="${Math.round(PREFS.vol*100)}" data-vol aria-label="Volume"></div>
 <div class="setrow"><span>Motion</span>${seg('data-motion',PREFS.motion,[['auto','Auto'],['reduce','Reduced'],['full','Full']])}</div>
 <p class="hintp">Reduced turns off the spinning ore art, particles and screen flashes. Auto follows your device's setting.</p>
 <div class="setrow"><span>Effects</span>${seg('data-fx',PREFS.fx,[['full','Full'],['low','Low']])}</div>
 <p class="hintp">Low is easier on older phones: fewer particles, a cheaper picture and no sky flashes.</p>
 <div class="setrow"><span>Tutorial</span><button class="btn q" data-help>How to play</button></div>
</div>
<div data-mp="dat" hidden>
 <p class="hintp">Your game saves by itself in this browser. Export a code to back it up or move it to another device.</p>
 <div class="row"><button class="btn q" data-export>Export code</button><button class="btn q" data-savefile>Save file</button></div>
 <textarea class="code" data-code spellcheck="false" autocomplete="off" placeholder="Export shows your code here. To import, paste a code here and press Import."></textarea>
 <p class="hintp" data-msg aria-live="polite">&nbsp;</p>
 <div class="row"><button class="btn q" data-copy>Copy</button><button class="btn q" data-import>Import</button><button class="btn q" data-loadfile>Load file</button></div>
 <input type="file" accept=".txt,.json,text/plain,application/json" data-pick hidden>
 ${bak?`<div class="row"><button class="btn q" data-restore>Restore backup · ${bak.ago} old</button></div>`:''}
 <div class="row"><button class="btn q" data-wipe="0">Reset progress</button></div>
</div>
<div class="row" style="margin-top:14px"><button class="btn" data-x>Back to the mine</button></div>`}

(()=>{
 const msg=t=>{const m=card.querySelector('[data-msg]');if(m)m.textContent=t||' '};
 const reloadInto=()=>{sessionStorage.setItem('skipTitle','2');location.reload()};
 const stamp=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`};
 function doImport(text){let d;try{d=fromCode(text)}catch(e){msg(e.message);return false}
  const btn=card.querySelector('[data-import]');
  if(btn.dataset.sure!=='1'){btn.dataset.sure='1';btn.textContent='Tap again to replace';msg(`Found a save: system ${d.depth||1}, ${fmt(d.total||0)} ${CUR} mined. Your current game is kept as a backup.`);return false}
  save();try{const cur=localStorage.getItem(KEY);if(cur)localStorage.setItem(KEY+'-bak',cur);localStorage.setItem(KEY,JSON.stringify(d))}catch(e){msg('The browser would not store that save.');return false}
  wiping=true;reloadInto();return true}
 ov.addEventListener('click',e=>{const t=e.target;
  const tab=t.closest('[data-mtab]');if(tab){card.querySelectorAll('[data-mtab]').forEach(b=>b.classList.toggle('on',b===tab));card.querySelectorAll('[data-mp]').forEach(p=>p.hidden=p.dataset.mp!==tab.dataset.mtab);return}
  if(t.closest('[data-snd]')){unlock();toggleSnd();t.closest('[data-snd]').textContent=S.mute?'Off':'On';return}
  const mo=t.closest('[data-motion]');if(mo){if(PREFS.motion===mo.dataset.motion)return;PREFS.motion=mo.dataset.motion;savePrefs();save();reloadInto();return}
  const fx=t.closest('[data-fx]');if(fx){if(PREFS.fx===fx.dataset.fx)return;PREFS.fx=fx.dataset.fx;savePrefs();save();reloadInto();return}
  const code=card.querySelector('[data-code]');
  if(t.closest('[data-export]')){save();code.value=toCode(S);code.select();msg('Your save code is ready. Copy it somewhere safe.');return}
  if(t.closest('[data-copy]')){if(!code.value){save();code.value=toCode(S)}code.select();(navigator.clipboard?navigator.clipboard.writeText(code.value).then(()=>msg('Copied.'),()=>{document.execCommand('copy');msg('Copied.')}):(document.execCommand('copy'),msg('Copied.')));return}
  if(t.closest('[data-savefile]')){save();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([toCode(S)],{type:'text/plain'}));a.download=`orebit-save-${stamp()}.txt`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000);msg('Save file downloaded.');return}
  if(t.closest('[data-import]')){doImport(code.value);return}
  if(t.closest('[data-loadfile]')){card.querySelector('[data-pick]').click();return}
  if(t.closest('[data-restore]')){const b=t.closest('[data-restore]');if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Tap again to restore';return}
   try{const bk=localStorage.getItem(KEY+'-bak');if(bk){save();localStorage.setItem(KEY+'-bak',localStorage.getItem(KEY)||bk);wiping=true;localStorage.setItem(KEY,bk);reloadInto()}}catch(x){msg('Could not restore the backup.')}return}
  const w=t.closest('[data-wipe]');if(w){if(w.dataset.wipe==='1'){wipeAll();reloadInto()}else{w.dataset.wipe='1';w.textContent='Tap again to wipe everything'}}});
 ov.addEventListener('change',e=>{const p=e.target.closest('[data-pick]');if(!p||!p.files[0])return;const r=new FileReader();r.onload=()=>{card.querySelector('[data-code]').value=String(r.result).trim();msg('File loaded. Press Import to use it.')};r.readAsText(p.files[0]);p.value=''});
 ov.addEventListener('input',e=>{if(e.target.closest('[data-code]')){const b=card.querySelector('[data-import]');if(b){b.dataset.sure='';b.textContent='Import'}}});
 let vt=0;ov.addEventListener('input',e=>{const v=e.target.closest('[data-vol]');if(!v)return;PREFS.vol=v.value/100;if(MG)MG.gain.value=PREFS.vol;clearTimeout(vt);vt=setTimeout(()=>{savePrefs();unlock();if(MG)MG.gain.value=PREFS.vol;tone(660,.1,'sine',.09)},180)});
})();
