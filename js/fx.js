/* ---------- fx ---------- */
const cv=$('#fx'),cx=cv.getContext('2d');let parts=[];
function fit(){const d=devicePixelRatio||1;cv.width=innerWidth*d;cv.height=innerHeight*d;cx.setTransform(d,0,0,d,0,0)}fit();addEventListener('resize',fit);
/* (0,0) means the source is hidden (e.g. the board while the Sky view is open): skip the effect */
function burst(x,y,c,n){if(!x&&!y||Art.still)return;if(PREFS.fx==='low')n=Math.ceil(n*.4);   // no flying particles with reduced motion
 for(let k=0;k<n;k++){const a=Math.random()*6.283,s=2+Math.random()*6;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-2.5,l:1,c:Math.random()<.35?'255,255,255':hsl(c[0]+(Math.random()-.5)*40,c[1],c[2]),z:2+Math.random()*5,r:Math.random()*3})}if(parts.length>600)parts.splice(0,parts.length-600)}
function hsl(h,s,l){s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1));return[f(0),f(8),f(4)].map(v=>Math.round(v*255)).join(',')}
function flt(x,y,txt,cl){if(!x&&!y)return;const d=document.createElement('div');d.className='fl '+(cl||'');d.textContent=txt;d.style.left=x+'px';d.style.top=y+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),1100)}

/* ---------- sound ---------- */
let AC=null,MG=null;const dest=()=>MG||AC.destination;   // everything plays through one master volume
function unlock(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();MG=AC.createGain();MG.gain.value=PREFS.vol;MG.connect(AC.destination)}catch(e){}}if(AC&&AC.state==='suspended')AC.resume().catch(()=>{})}
function tone(f,d,type,v,w,sl){if(!AC||S.mute)return;try{const t=AC.currentTime+(w||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(sl)o.frequency.exponentialRampToValueAtTime(f*sl,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(dest());o.start(t);o.stop(t+d+.05)}catch(e){}}
/* filtered noise: a whoosh that sweeps the band-pass from f to f*sl */
let NB=null;
function noise(d,f,sl,v,w,q){if(!AC||S.mute)return;try{const t=AC.currentTime+(w||0);if(!NB){NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const a=NB.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
 const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;b.type='bandpass';b.Q.value=q||1.2;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f*(sl||1),t+d);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+d*.3);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b).connect(g).connect(dest());s.start(t);s.stop(t+d+.05)}catch(e){}}
function sfx(k,t,q,c){const v=q?.4:1;switch(k){
 case'spawn':tone(660,.06,'sine',.035,0,1.3);break;
 case'lift':tone(880,.04,'sine',.04);break;
 case'move':tone(520,.06,'sine',.05,0,.8);break;
 case'dig':tone(300,.05,'triangle',.04,0,.7);tone(1200,.03,'sine',.025,.01);break;
 case'merge':{const b=330*2**((Math.min(t,19)*2+Math.min((c||1)-1,12))/12);tone(b,.14,'sine',.1*v);tone(b*1.5,.2,'sine',.07*v,.05);tone(b*2,.3,'triangle',.035*v,.1);break}
 case'buy':[784,988,1175].forEach((f,i)=>tone(f,.14,'sine',.06,i*.05));break;
 case'disc':[523,659,784,1047,1319].forEach((f,i)=>tone(f*(1+(t||0)/40),.3,'sine',.07,i*.08));break;
 case'geo':tone(1568,.12,'sine',.04);tone(2093,.15,'sine',.03,.08);break;
 case'crack':[1047,1319,1568,2093].forEach((f,i)=>tone(f,.2,'sine',.05,i*.04));break;
 case'crate':for(let i=0;i<8;i++)tone(400+i*80,.08,'triangle',.03,i*.1);break;
 case'reveal':[523,659,784,1047,1319,1568].slice(0,3+t).forEach((f,i)=>tone(f,.35,'sine',.07,i*.07));break;
 case'ach':tone(1319,.2,'sine',.05);tone(1760,.3,'sine',.05,.1);break;
 case'event':[392,523,659,784].forEach((f,i)=>tone(f,.25,'triangle',.05,i*.09));break;
 case'cat':[660,990,1320].forEach((f,i)=>tone(f,.12,'square',.022,i*.04));tone(220,.3,'triangle',.05,0,2);break;
 case'boom':tone(90,.45,'sawtooth',.07,0,.4);tone(140,.3,'square',.035,.02,.5);[1319,1760].forEach((f,i)=>tone(f,.25,'sine',.04,.12+i*.06));break;
 case'unseal':tone(180,.18,'triangle',.06,0,1.6);[784,1047,1319,1760].forEach((f,i)=>tone(f,.2,'sine',.05,.06+i*.05));break;
 case'tick':tone(1400,.03,'square',.015);break;
 case'order':[659,880,1175,1568].forEach((f,i)=>tone(f,.18,'triangle',.05,i*.06));break;
 case'give':tone(990,.06,'sine',.05,0,1.2);break;
 case'deny':tone(180,.12,'square',.035,0,.8);break
 /* stars and the sky */
 case'found':noise(.6,300,6,.05);tone(110,.7,'triangle',.06,0,2);[523,784,1047,1568].forEach((f,i)=>tone(f,.5,'sine',.045,.18+i*.07));break;   // ignition
 case'grow':{const b=392*2**((t||1)*2/12);[1,1.25,1.5,2].forEach((m,i)=>tone(b*m,.3,'sine',.05,i*.06));tone(b/2,.4,'triangle',.04);break}   // pitch rises with the star's level
 case'ring':noise(.45,2000,.4,.03,0,4);tone(1760,.5,'sine',.035,0,.5);tone(2637,.4,'sine',.025,.08);break;
 case'link':tone(660,.18,'sine',.05,0,1.5);tone(990,.25,'triangle',.035,.08,1.33);tone(1980,.15,'sine',.02,.16);break;
 case'moon':[1319,1760,2349].forEach((f,i)=>tone(f,.5,'sine',.035,i*.09));tone(660,.6,'triangle',.03,0,.98);break;
 case'unlink':tone(990,.16,'sine',.04,0,.6);break;
 case'constel':[523,659,784,988,1175,1568].forEach((f,i)=>{tone(f,.6,'sine',.045,i*.09);tone(f*2,.3,'sine',.012,i*.09+.02)});noise(1.2,4000,.5,.015,.1,6);break;
 case'nova':tone(55,1.6,'sawtooth',.08,0,.5);tone(82,1.4,'square',.03,0,.4);noise(1.8,150,12,.09);   // collapse, then the flash
  [262,330,392,523,659,784,1047].forEach((f,i)=>tone(f,1.1,'sine',.05,.7+i*.06));noise(1.6,6000,.3,.025,.8,3);break;
 /* catalysts each get their own voice */
 case'wild':[784,1047,1319,1760].forEach((f,i)=>tone(f,.14,'triangle',.035,i*.035));tone(392,.3,'sine',.05,0,2);break;
 case'echo':[0,.12,.24,.36].forEach((w,i)=>tone(880,.12,'sine',.06*(1-i*.22),w,.98));break;
 case'magnet':tone(110,.4,'sawtooth',.03,0,3);tone(220,.4,'sine',.05,0,3);noise(.35,400,5,.03);break}}
