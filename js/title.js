/* ---------- title screen ----------
   Shown on every load (add #play to the address to skip it). Waits for a click, which also unlocks audio.
   With progress: Continue (primary) and New game (asks twice, then wipes). Without: just New game. */
(()=>{const t=$('#title');if(!t)return;
 {const sk=sessionStorage.getItem('skipTitle');if(location.hash==='#play'||sk){sessionStorage.removeItem('skipTitle');t.remove();if(sk==='welcome')setTimeout(()=>Tut.welcome(),500);return}}   // 'welcome': came here from New game; any other value: a settings change or import reloaded the page
 /* the centrepiece is a random star style at its final form, never the same one twice in a row */
 {let last='';try{last=localStorage.getItem('orebit-hero')||''}catch(e){}
  const ids=STARS.map(x=>x[0]).filter(x=>x!==last),pick=ids[Math.random()*ids.length|0];
  try{localStorage.setItem('orebit-hero',pick)}catch(e){}
  $('#tStar').innerHTML=`<canvas class="oc" data-k="s:${pick}:${MAXL}" aria-hidden="true"></canvas>`}
 const fresh=!S.bookBest&&S.depth<=1&&!S.stars.length&&S.total<50,cont=$('#contBtn'),nw=$('#newBtn');
 $('#tOres').innerHTML=[14,15,16,17,18,19].filter(k=>k<=MAX).map((k,i)=>`<div class="to" style="animation-delay:${i*.4}s">${oreHTML(k)}</div>`).join('');
 /* backdrop: real constellations that draw themselves in, star by star, hold, fade, and give way to another.
    Each is a hand-placed stick figure (x, y in -1..1, then index pairs for the lines). Tinted by the current system. */
 {const CON=[
   ['Orion',[[0,-.95],[-.55,-.8],[.55,-.75],[-.25,.05],[0,0],[.25,-.05],[-.5,.85],[.55,.8]],[[0,1],[0,2],[1,3],[2,5],[3,4],[4,5],[3,6],[5,7]]],
   ['Ursa Major',[[.9,-.3],[.75,.25],[.25,.3],[.2,-.15],[-.2,-.2],[-.55,-.35],[-.95,-.1]],[[0,1],[1,2],[2,3],[3,0],[3,4],[4,5],[5,6]]],
   ['Cassiopeia',[[-1,-.2],[-.5,.4],[0,-.1],[.5,.5],[1,-.15]],[[0,1],[1,2],[2,3],[3,4]]],
   ['Cygnus',[[0,-.95],[0,-.1],[0,.95],[-.85,.15],[.85,-.35]],[[0,1],[1,2],[3,1],[1,4]]],
   ['Lyra',[[-.4,-.85],[-.1,-.2],[.3,-.3],[.55,.45],[.15,.6]],[[0,1],[1,2],[2,3],[3,4],[4,1]]],
   ['Leo',[[-.9,.55],[-.85,.1],[-.6,-.35],[-.3,-.6],[-.05,-.45],[.35,-.3],[.95,.05],[.35,.25]],[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,5]]],
   ['Scorpius',[[-.85,-.65],[-.6,-.55],[-.45,-.25],[-.35,.1],[-.2,.4],[.1,.6],[.45,.55],[.65,.3],[.55,.1]],[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8]]],
   ['Crux',[[0,-.95],[0,.95],[-.6,.1],[.6,-.2]],[[0,1],[2,3]]],
   ['Gemini',[[-.5,-.9],[.35,-.85],[-.45,-.2],[.3,-.25],[-.3,.45],[.25,.4],[-.1,.9]],[[0,2],[2,4],[1,3],[3,5],[2,3],[4,6],[5,6]]],
   ['Vela',[[-.6,-.8],[.3,-.9],[.8,-.2],[.4,.5],[-.3,.9],[-.8,.2]],[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[1,3]]],
   ['Draco',[[.9,-.6],[.6,-.9],[.3,-.6],[.55,-.2],[.1,-.1],[-.3,.1],[-.15,.5],[-.6,.55],[-.9,.9]],[[0,1],[1,2],[2,3],[3,0],[3,4],[4,5],[5,6],[6,7],[7,8]]],
   ['Andromeda',[[-.95,.5],[-.45,.25],[0,0],[.5,-.2],[.95,-.5],[-.1,-.55],[.35,.4]],[[0,1],[1,2],[2,3],[3,4],[1,5],[2,6]]],
   ['Pegasus',[[-.7,-.5],[.2,-.5],[.2,.4],[-.7,.4],[.95,-.9],[-.95,.85]],[[0,1],[1,2],[2,3],[3,0],[1,4],[3,5]]],
  ],SLOTS=[[.2,.13],[.8,.1],[.22,.88],[.8,.9],[.12,.5],[.88,.5]];   // corners first; the side slots only on wide screens
  const cv=$('#tBg'),c=cv.getContext('2d'),h=+getComputedStyle(document.documentElement).getPropertyValue('--h1')||220,rnd=(a,b)=>a+Math.random()*(b-a),clamp=v=>Math.max(0,Math.min(1,v)),D=Math.min(2,devicePixelRatio||1);
  let W=0,H=0,tp=0,bg=[],inst=[];
  const home=CON.findIndex(x=>x[0]===biome()[0].split(' ')[0]);   // your current system's constellation (none for Kepler Belt) always takes the top-left slot
  const used=()=>new Set(inst.map(o=>o.n)),pick=()=>{const u=used(),ids=CON.map((_,i)=>i).filter(i=>!u.has(i)&&i!==home);return ids[Math.random()*ids.length|0]};
  const spawn=(slot,wait)=>{const n=slot===0&&home>=0?home:pick();inst[slot]={n,slot,age:-wait,rot:rnd(-.35,.35),fl:Math.random()<.5?-1:1}};
  const fit=()=>{W=cv.clientWidth;H=cv.clientHeight;cv.width=Math.round(W*D);cv.height=Math.round(H*D);
   bg=[...Array(Math.max(60,Math.min(170,Math.round(W*H/7000))))].map(()=>({x:Math.random(),y:Math.random(),r:rnd(.5,1.3),ph:rnd(0,6.28),sp:rnd(.6,2.2),z:Math.random()}));
   if(!inst.length)for(let k=0;k<(W>700?6:4);k++)spawn(k,k*2.4)};
  const draw=(dt,still)=>{c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H);const T=tp/1000,S=Math.min(W*.2,H*.17)+Math.min(W,H)*.04;
   for(const s of bg){s.y-=dt*.003*(.3+s.z);if(s.y<0){s.y=1;s.x=Math.random()}c.fillStyle=`rgba(255,255,255,${(.18+.5*(.5+.5*Math.sin(T*s.sp+s.ph)))*(.4+.6*s.z)})`;c.fillRect(s.x*W,s.y*H,s.r,s.r)}
   inst.forEach((o,k)=>{if(!o)return;const [name,pts,ed]=CON[o.n];if(still)o.age=5;else o.age+=dt;if(o.age<0)return;
    const draws=1+ed.length*.45,hold=7,fade=1.6,life=draws+hold+fade;if(o.age>life){spawn(o.slot,rnd(.5,3));return}
    const A=clamp(o.age/.6)*(o.age>draws+hold?clamp(1-(o.age-draws-hold)/fade):1),[sx,sy]=SLOTS[o.slot],cx=sx*W,cy=sy*H,cr=Math.cos(o.rot),sr=Math.sin(o.rot);
    const P=pts.map(([x,y])=>{x*=o.fl;return[cx+(x*cr-y*sr)*S,cy+(x*sr+y*cr)*S]});
    c.lineCap='round';
    ed.forEach(([a,b],e)=>{const p=clamp((o.age-.5-e*.45)/.45);if(p<=0)return;c.strokeStyle=`hsla(${h+30},75%,74%,${.5*A})`;c.lineWidth=1;c.beginPath();c.moveTo(P[a][0],P[a][1]);c.lineTo(P[a][0]+(P[b][0]-P[a][0])*p,P[a][1]+(P[b][1]-P[a][1])*p);c.stroke()});
    P.forEach(([x,y],i)=>{const a=clamp((o.age-i*.3)/.5)*A*(.82+.18*Math.sin(T*1.6+i*2+k)),r=1.5+((i*7+o.n)%4)*.45;
     const g=c.createRadialGradient(x,y,0,x,y,r*5);g.addColorStop(0,`hsla(${h+20},80%,85%,${.5*a})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-r*5,y-r*5,r*10,r*10);
     c.fillStyle=`rgba(255,255,255,${a})`;c.beginPath();c.arc(x,y,r,0,6.283);c.fill();
     if(r>3){c.strokeStyle=`rgba(255,255,255,${.5*a})`;c.beginPath();c.moveTo(x-r*3,y);c.lineTo(x+r*3,y);c.moveTo(x,y-r*3);c.lineTo(x,y+r*3);c.stroke()}});
    c.font='9px JetBrains Mono,monospace';c.textAlign='center';c.fillStyle=`rgba(190,205,230,${.38*A*clamp((o.age-draws)/1.2+.5)})`;const lx=P.reduce((a,p)=>a+p[0],0)/P.length,ly=Math.max(...P.map(p=>p[1]))+16;c.fillText(name.toUpperCase().split('').join(' '),lx,ly)})};
  let nf=0,sum=0;
  const still=()=>{try{tp=5000;draw(0,true)}catch(e){console.error(e)}};
  const loop=now=>{if(!t.isConnected)return;
   try{if(cv.clientWidth!==W||cv.clientHeight!==H)fit();const raw=tp?(now-tp)/1000:.016,dt=Math.min(.05,raw);
    if(tp&&++nf>10&&nf<=40){sum+=raw;if(nf===40&&sum/30>.055){still();return}}   // slow machine: freeze it to a still sky instead of stuttering
    tp=now;draw(dt,false)}catch(e){console.error(e);still();return}
   requestAnimationFrame(loop)};
  fit();if(Art.still||PREFS.fx==='low')still();else requestAnimationFrame(loop)}
 const go=()=>{if(t.classList.contains('out'))return;unlock();sfx('buy');t.classList.add('out');setTimeout(()=>t.remove(),700)};
 if(fresh)nw.addEventListener('click',()=>{go();setTimeout(()=>Tut.welcome(),500)});
 else{cont.hidden=false;nw.classList.add('q');cont.addEventListener('click',go);
  nw.addEventListener('click',()=>{if(nw.dataset.sure!=='1'){nw.dataset.sure='1';nw.textContent='Tap again to erase your save';return}
   wipeAll();sessionStorage.setItem('skipTitle','welcome');location.reload()});
  nw.addEventListener('blur',()=>{nw.dataset.sure='';nw.textContent='New game'})}
 (fresh?nw:cont).focus({preventScroll:true});
 /* touch has no hover: a tap gives the ore its flourish too */
 $('#tOres').addEventListener('pointerdown',e=>{const o=e.target.closest('.to');if(!o)return;o.classList.add('hit');setTimeout(()=>o.classList.remove('hit'),800)})})();
