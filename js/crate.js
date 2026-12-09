/* ---------- crate ritual: hold the crate to charge it ----------
   Three gyroscope rings tumble around the crate in 3D (perspective, far side dims and passes behind the crate,
   near side passes in front). Holding speeds them up and pulls light in; at full charge they implode into a flash
   and the relic is revealed. Let go early and it cools down. Skip button, and a single tap with reduced motion. */
const{ritualHTML,crateRitual,crateFlash}=(()=>{
 let LITE=false;   // set when the machine is too slow for the full ritual: fewer segments, no glow
 const TAU=Math.PI*2,CAM=1.7,TILT=.32,RC=['#9aa0aa','#4dd2ff','#c77dff','#ffc83d'],clamp=v=>Math.max(0,Math.min(1,v));
 /* 3D: units are fractions of the stage width, +z is away from the viewer */
 function R3([x,y,z],ax=0,ay=0,az=0){let c,s;
  c=Math.cos(ax);s=Math.sin(ax);[y,z]=[y*c-z*s,y*s+z*c];
  c=Math.cos(ay);s=Math.sin(ay);[x,z]=[x*c+z*s,z*c-x*s];
  c=Math.cos(az);s=Math.sin(az);[x,y]=[x*c-y*s,x*s+y*c];
  c=Math.cos(TILT);s=Math.sin(TILT);[y,z]=[y*c-z*s,y*s+z*c];   // camera looks slightly down
  return[x,y,z]}
 const PJ=(p,W)=>{const f=CAM/(CAM+p[2]);return[W/2+p[0]*W*f,W/2+p[1]*W*f,f]};
 const near=(z,r=.42)=>clamp(.5-z/(2*r));                     // 1 = closest point, 0 = farthest
 const side=(B,F,z)=>z>0?B:F;                                  // the far half is drawn behind the crate
 function ring3(B,F,W,r,rot,col,a,lw){if(r<=0)return;const N=LITE?32:96;let pv=null;
  for(let i=0;i<=N;i++){const t=i/N*TAU,p=R3([Math.cos(t)*r,Math.sin(t)*r,0],...rot),q=PJ(p,W);
   if(pv){const z=(p[2]+pv[2])/2,c=side(B,F,z),d=near(z,r);c.globalAlpha=a*(.15+.85*d);c.lineWidth=lw*(.45+d);c.strokeStyle=col;c.beginPath();c.moveTo(pv[0],pv[1]);c.lineTo(q[0],q[1]);c.stroke()}
   pv=[q[0],q[1],p[2]]}}
 function dot3(B,F,W,p,rad,col){const q=PJ(p,W),c=side(B,F,p[2]),d=near(p[2]);c.globalAlpha=.3+.7*d;c.fillStyle=col;c.shadowColor=col;c.shadowBlur=LITE?0:10*d;c.beginPath();c.arc(q[0],q[1],rad*q[2]*(.55+.6*d),0,TAU);c.fill();c.shadowBlur=0}
 function trail3(B,F,W,fn,t0,len,n,col,a,lw){let pv=null;
  for(let i=0;i<=n;i++){const p=fn(t0-len*i/n),q=PJ(p,W);if(pv){const c=side(B,F,p[2]),d=near(p[2]),k=1-i/n;c.globalAlpha=a*k*(.2+.8*d);c.lineWidth=lw*(.3+.7*k)*(.5+d);c.strokeStyle=col;c.beginPath();c.moveTo(pv[0],pv[1]);c.lineTo(q[0],q[1]);c.stroke()}pv=q}}
 function pull3(st,B,F,W,ch,col,dt){      // light streaks falling in from every direction
  if(Math.random()<ch*1.4*dt*60){const u=Math.random()*2-1,a=Math.random()*TAU,s=Math.sqrt(1-u*u);st.push({v:R3([s*Math.cos(a),s*Math.sin(a),u]),d:.62,sp:(.3+ch*1.2)})}
  for(const p of st){p.d-=p.sp*dt;const A=p.v.map(x=>x*p.d),Z=p.v.map(x=>x*(p.d+.03+ch*.07)),qa=PJ(A,W),qb=PJ(Z,W),c=side(B,F,A[2]);c.globalAlpha=Math.min(1,p.d/.3)*(.25+.75*near(A[2],.6));c.strokeStyle=col;c.lineWidth=1;c.beginPath();c.moveTo(qa[0],qa[1]);c.lineTo(qb[0],qb[1]);c.stroke()}
  for(let i=st.length-1;i>=0;i--)if(st[i].d<.07)st.splice(i,1)}

 const ritualHTML=()=>`<div class="chg" tabindex="0" role="button" aria-label="Hold to charge the crate"><canvas class="cb"></canvas><div class="big">${crateHTML}</div><canvas class="cf"></canvas></div><small class="chint">${Art.still?'Tap the crate':'Hold the crate'}</small><div class="row"><button class="btn q" data-skip>Skip</button></div>`;

 /* r = rarity of the relic already rolled (it tints the charge); done() swaps in the reveal card */
 function crateRitual(r,done){const st=card.querySelector('.chg');if(!st)return done();
  const cb=st.querySelector('.cb'),cf=st.querySelector('.cf'),B=cb.getContext('2d'),F=cf.getContext('2d'),big=st.querySelector('.big'),hint=card.querySelector('.chint'),skip=card.querySelector('[data-skip]');
  let ch=0,hold=false,fin=false,gone=false,osc=null,gain=null,spin=0,imp=1,W=0,raf=0,tp=0;const pull=[],orbs=[0,1,2];
  const col=()=>ch<.5?'#dfe6ee':ch<.8?RC[Math.min(r,1)]:RC[Math.min(r,2)];
  const stopHum=()=>{if(osc){try{gain.gain.setTargetAtTime(0,AC.currentTime,.02);osc.stop(AC.currentTime+.12)}catch(e){}osc=null}};
  const end=()=>{if(gone)return;gone=true;cancelAnimationFrame(raf);stopHum();st.style.transform='';done()};
  const startHum=()=>{if(osc||!AC||S.mute)return;try{osc=AC.createOscillator();gain=AC.createGain();osc.type='sawtooth';gain.gain.value=0;osc.connect(gain).connect(dest());osc.start()}catch(e){osc=null}};
  const down=()=>{if(fin||gone)return;unlock();hold=true;startHum()},up=()=>{hold=false};
  skip.addEventListener('click',()=>{if(fin||gone)return;fin=true;end()});
  if(Art.still){st.addEventListener('click',()=>{if(fin||gone)return;fin=true;end()});return}
  st.addEventListener('pointerdown',e=>{try{st.setPointerCapture(e.pointerId)}catch(x){}down()});
  st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
  st.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)down()}});st.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')up()});
  st.focus({preventScroll:true});
  let nf=0,sum=0;
  const frame=t=>{if(gone)return;if(!card.contains(st)){stopHum();return}
   try{step(t)}catch(e){console.error(e);if(!fin&&!gone){fin=true;end()}return}
   raf=requestAnimationFrame(frame)};
  const step=t=>{
   const raw=tp?(t-tp)/1000:.016,dt=Math.min(.05,raw);tp=t;
   if(!LITE&&tp&&++nf>10&&nf<=40){sum+=raw;if(nf===40&&sum/30>.045){LITE=true;W=0}}   // under ~22fps: switch to the light version
   const w=st.clientWidth,d=LITE?1:(Art.DPR||1);if(w!==W){W=w;cb.width=cb.height=cf.width=cf.height=Math.round(W*d)}
   B.setTransform(d,0,0,d,0,0);F.setTransform(d,0,0,d,0,0);B.clearRect(0,0,W,W);F.clearRect(0,0,W,W);
   if(!fin)ch=clamp(ch+(hold?.66:-.96)*Math.min(.25,raw));else imp=Math.max(0,imp-3.6*dt);        // after full charge the rings implode
   spin+=(.48+ch*5.4)*dt;
   if(gain&&AC&&!fin){gain.gain.setTargetAtTime(ch>0?.03+ch*.03:0,AC.currentTime,.05);osc.frequency.setTargetAtTime(70+ch*260,AC.currentTime,.05)}
   if(!fin){big.style.transform=`scale(${1-ch*.18})`;const s=ch*3.5;st.style.transform=s>.2?`translate(${(Math.random()-.5)*s}px,${(Math.random()-.5)*s}px)`:''}
   if(imp>0){B.lineCap=F.lineCap='round';const c=col();
    for(const k of orbs){const rr=(.29+.065*k)*imp,rot=[1.1+.45*k+Math.sin(spin*.35+k)*.3,spin*(k%2?.7:-.85)+k,k*1.05];
     ring3(B,F,W,rr,rot,c,.3+ch*.6,W*.0045);
     const fn=q=>R3([Math.cos(q)*rr,Math.sin(q)*rr,0],...rot),a=spin*(2.4+k*.7)+k*2;
     trail3(B,F,W,fn,a,1,LITE?5:16,c,.9,W*.007);dot3(B,F,W,fn(a),W*.011,c)}
    pull3(pull,B,F,W,fin?0:ch,c,dt);B.globalAlpha=F.globalAlpha=1}
   if(ch>=1&&!fin){fin=true;hint.textContent='';hint.style.animation='none';stopHum();
    big.style.transition='transform .28s ease-in,opacity .28s';big.style.transform='scale(0)';big.style.opacity='0';st.style.transform='';
    tone(60,.6,'sawtooth',.07,0,.4);noise(.6,200,10,.09);setTimeout(end,380)}
  };
  raf=requestAnimationFrame(frame)}

 /* a colour flash over the whole screen as the relic appears; stronger for rarer relics */
 function crateFlash(r){const f=document.createElement('div');f.className='cflash';f.style.background=r?RC[r]:'#fff';f.style.setProperty('--fa',[.16,.3,.5,.75][r]);ov.appendChild(f);setTimeout(()=>f.remove(),700)}
 return{ritualHTML,crateRitual,crateFlash}})();
