/* ---------- stars, the sky view and constellations ----------
   S.stars: [{slot, st (style id), l (level 0..6), r (rings 0..3), p (price paid to found it),
              m (moon ids, at most one per ring), hue (null = style colour, -1 = white), liq, cor (cosmetics)}]
   S.links: [[a,b]] star indexes. S.bestStyle: best level each style ever reached (kept through Supernova).
   SB holds the summed sky bonuses; the game formulas read it (mult, comboWin, merge, spawn, geodes, events, orders). */
const MAXL=6,MAXR=3,MAXLINKS=4,TAU=Math.PI*2,SKYPASS=[[2.6,.16],[1,1]];   // two glow passes in the sky (ores use three)
const starStyle=id=>STARS.find(s=>s[0]===id);
/* The first five stars climb steeply with the early economy (the 5th gates the first Supernova).
   Past that, income grows slowly (the top ore is reached), so each extra star is only 1.5x the last.
   Prices don't rise per star system: later systems ask for more stars and a better ore instead, and
   stardust and relics make each run a little quicker (checked with tools/sim.js). */
const foundCost=(n=S.stars.length)=>1e5*2500**Math.min(n,4)*1.5**Math.max(0,n-4);
const levelCost=s=>s.p*1.6*2.3**s.l*(s.l<(S.bestStyle[s.st]||0)?.25:1);   // levels you've reached before with this style cost 75% less
const ringCost=s=>s.p*3*4**s.r;
const moonCost=s=>s.p*2*3**(s.m||[]).length;
const hueOf=s=>s.hue!=null?s.hue:starStyle(s.st)[2];
const liqOK=s=>s.l>=4;                                                    // liquid unlocks at LV4
const coronaOK=()=>!!S.ach[ACH.findIndex(a=>a[0]==='Perfected')];        // corona unlocks with an achievement
const linkCost=()=>1e6*30**S.links.length;
const starNeed=()=>Math.min(8,4+S.depth);
const lkey=(a,b)=>a<b?a+'-'+b:b+'-'+a;
const pct=x=>Math.round(x*100)+'%';
function nbrs(){const A=S.stars.map(()=>new Set());for(const[a,b]of S.links){A[a].add(b);A[b].add(a)}return A}

/* ===== constellations ===== */
function patterns(){const A=nbrs(),n=S.stars.length,on=new Set(),hot=new Set(),twins=new Set(),mark=(...p)=>{for(let i=0;i<p.length-1;i++)hot.add(lkey(p[i],p[i+1]))};
 for(let a=0;a<n;a++)for(const b of A[a])for(const c of A[b])if(c!==a&&A[c].has(a)){on.add('tri');mark(a,b,c,a)}
 const dfs=p=>{if(p.length===5){on.add('chain');mark(...p);return true}for(const x of A[p[p.length-1]])if(!p.includes(x)&&dfs([...p,x]))return true;return false};
 for(let a=0;a<n&&!on.has('chain');a++)dfs([a]);
 for(let a=0;a<n;a++)if(A[a].size>=4){on.add('hub');for(const b of A[a])mark(a,b)}
 for(const[a,b]of S.links)if(S.stars[a].st===S.stars[b].st){on.add('twin');mark(a,b);twins.add(a);twins.add(b)}
 return{on,hot,twins}}

/* ===== bonuses ===== */
let SB={inc:0,combo:0,comboPay:0,geo:0,evt:0,orders:0,merge:0,rich:0,slots:2,cat:0},PAT={on:new Set(),hot:new Set(),twins:new Set()};
const starPower=(s,i)=>(s.l+1)*(1+.25*s.r)*(PAT.twins.has(i)?2:1);
function starBonus(s,i){const n=starPower(s,i);
 return{poly:`+${pct(.12*n)} all income`,stel:`combos +${(.15*n).toFixed(2)}s longer, pay +${pct(.15*n)}`,solar:`geodes +${pct(.05*n)} more often, events +${pct(.1*n)} longer`,
  neb:`order rewards +${pct(.15*n)}; its links count double`,gyro:`merge bonus +${pct(.2*n)}, +${(n).toFixed(1)}% higher-tier ore`}[s.st]}
function skyCalc(announce){const P=patterns();PAT=P;const b={inc:0,combo:0,comboPay:0,geo:0,evt:0,orders:0,merge:0,rich:0,slots:2,cat:0};
 S.stars.forEach((s,i)=>{const n=starPower(s,i);
  if(s.st==='poly')b.inc+=.12*n;else if(s.st==='stel'){b.combo+=.15*n;b.comboPay+=.15*n}else if(s.st==='solar'){b.geo+=.05*n;b.evt+=.1*n}
  else if(s.st==='neb')b.orders+=.15*n;else if(s.st==='gyro'){b.merge+=.2*n;b.rich+=.01*n}
  for(const m of s.m||[])if(m==='gold')b.inc+=.04;else if(m==='tide')b.combo+=.1;else if(m==='spark')b.cat+=.004});   // moon perks don't scale with the star
 for(const[a,c]of S.links)b.inc+=.03*(S.stars[a].st==='neb'?2:1)*(S.stars[c].st==='neb'?2:1);
 if(P.on.has('tri'))b.inc+=.25;if(P.on.has('chain'))b.slots=3;if(P.on.has('hub'))b.evt+=.5;
 if(announce)for(const p of PATTERNS)if(P.on.has(p[0])&&!SB.pat?.has(p[0])){toast(`<b>Constellation formed: ${p[1]}</b> · ${p[3]}`);S.patternsSeen++;sfx('constel')}
 for(const id of P.on)S.pats[id]=1;   // patterns ever formed (for achievements), also catches ones already standing in a save
 b.pat=new Set(P.on);SB=b;S.patternsMax=Math.max(S.patternsMax,P.on.size);recalc()}
function bonusLines(){const b=SB,L=[];
 if(b.inc)L.push(['All income','+'+pct(b.inc)]);if(b.combo)L.push(['Combos',`+${b.combo.toFixed(2)}s, pay +${pct(b.comboPay)}`]);
 if(b.geo)L.push(['Geodes','+'+pct(b.geo)+' more often']);if(b.evt)L.push(['Events','+'+pct(b.evt)+' longer']);if(b.orders)L.push(['Order rewards','+'+pct(b.orders)]);
 if(b.merge)L.push(['Merge bonus','+'+pct(b.merge)]);if(b.rich)L.push(['Higher-tier ore','+'+(b.rich*100).toFixed(1)+'%']);if(b.slots>2)L.push(['Order slots',String(b.slots)]);if(b.cat)L.push(['Catalysts','+'+(b.cat*100).toFixed(1)+'% chance']);
 return L.length?`<ul class="rs">${L.map(([k,v])=>`<li><span>${k}</span><b>${v}</b></li>`).join('')}</ul>`:'<p class="sub">Nothing yet. Found your first star.</p>'}

/* ===== actions ===== */
function pay(c){if(S.gold<c){sfx('deny');return false}S.gold-=c;shown=S.gold;return true}
function foundStar(slot,st){if(S.stars.length>=SLOTS.length||S.stars.some(s=>s.slot===slot))return;const c=foundCost();if(!pay(c))return;
 S.stars.push({slot,st,l:0,r:0,p:c,m:[],hue:S.styleHue[st]??null,liq:false,cor:false});S.starsFounded++;S.bestStyle[st]=Math.max(S.bestStyle[st]||0,0);skySel=S.stars.length-1;
 skyCalc(1);skyFlash(slot);sfx('found');toast(`<b>A ${starStyle(st)[1]} star is lit</b>`);save();skyPanel()}
function levelStar(i){const s=S.stars[i];if(!s||s.l>=MAXL||!pay(levelCost(s)))return;s.l++;S.bestStyle[s.st]=Math.max(S.bestStyle[s.st]||0,s.l);skyCalc(1);skyFlash(s.slot);sfx('grow',s.l);save();skyPanel()}
function ringStar(i){const s=S.stars[i];if(!s||s.r>=MAXR||!pay(ringCost(s)))return;s.r++;skyCalc(1);skyFlash(s.slot);sfx('ring');save();skyPanel()}
function moonStar(i,id){const s=S.stars[i];if(!s)return;s.m=s.m||[];if(s.m.length>=s.r||!MOONS.some(x=>x[0]===id)||!pay(moonCost(s)))return;
 s.m.push(id);skyCalc(1);skyFlash(s.slot);sfx('moon');toast(`<b>${MOONS.find(x=>x[0]===id)[1]} moon</b> · ${MOONS.find(x=>x[0]===id)[2]}`);save();skyPanel()}
/* cosmetics are free */
function setHue(i,h){const s=S.stars[i];if(!s)return;s.hue=h;S.styleHue[s.st]=h;sfx('tick');save();skyPanel()}
function toggleLook(i,k){const s=S.stars[i];if(!s||(k==='liq'&&!liqOK(s))||(k==='cor'&&!coronaOK()))return;s[k]=!s[k];sfx(s[k]?'ring':'tick');save();skyPanel()}
function toggleLink(a,b){const k=lkey(a,b),ix=S.links.findIndex(([x,y])=>lkey(x,y)===k);
 if(ix>=0){S.links.splice(ix,1);toast('Link removed');sfx('unlink')}
 else{const A=nbrs();if(A[a].size>=MAXLINKS||A[b].size>=MAXLINKS){toast(`A star can hold ${MAXLINKS} links`);sfx('deny');return}
  const c=linkCost();if(S.gold<c){toast(`Linking costs ${fmt(c)} ${CUR}`);sfx('deny');return}pay(c);S.links.push([a,b]);sfx('link');toast('Stars linked')}
 skyCalc(1);save();skyPanel()}

/* ===== sky view ===== */
const skyV=$('#skyv'),skyC=$('#skyc'),skyX=skyC.getContext('2d'),skyP=$('#skyp');
let view='mine',skySel=null,skyDrag=null,skyHover=null,skyW=0,skyH=0,flashes=[];   // skySel: null overview, a number (star index), or {slot}
const dust=[...Array(150)].map(()=>[Math.random(),Math.random(),Math.random()*.9+.4,Math.random()]);
new ResizeObserver(()=>{const r=skyC.getBoundingClientRect(),D=Art.DPR;skyW=r.width;skyH=r.height;skyC.width=Math.round(skyW*D);skyC.height=Math.round(skyH*D)}).observe(skyC);
const spos=slot=>[SLOTS[slot][0]*skyW,SLOTS[slot][1]*skyH];
const coreR=()=>Math.max(15,Math.min(skyW*.065,skyH*.075));
const starAt=slot=>S.stars.findIndex(s=>s.slot===slot);
function skyFlash(slot){if(!Art.still&&PREFS.fx!=='low')flashes.push({slot,t:0})}
/* a liquid star is drawn into a sprite first, so the shader only lands on the star's own lines */
const spr=document.createElement('canvas'),sprX=spr.getContext('2d');
function drawStar(c,s,i,x,y,R,t,cols){const items=Art.STAR_G[s.st](s.l,t+i*7.3);
 if(!s.liq){c.save();c.translate(x,y);Art.strokeItems(c,R,.8+R/55,cols,items,SKYPASS);c.restore();return}
 const D=Art.DPR,sz=Math.ceil(R*3*D);if(spr.width!==sz){spr.width=spr.height=sz}sprX.setTransform(1,0,0,1,0,0);sprX.clearRect(0,0,sz,sz);sprX.setTransform(D,0,0,D,sz/2,sz/2);
 Art.strokeItems(sprX,R,.8+R/55,cols,items,SKYPASS);const h=hueOf(s);Art.liquid(sprX,sz,h<0?200:h,i*3.1,t);c.drawImage(spr,x-sz/D/2,y-sz/D/2,sz/D,sz/D)}
function drawCorona(c,x,y,R,t,cols){const g=c.createRadialGradient(x,y,R*.5,x,y,R*2.1);g.addColorStop(0,cols[0]);g.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha=.22;c.fillStyle=g;c.beginPath();c.arc(x,y,R*2.1,0,TAU);c.fill();
 c.strokeStyle=cols[1];c.lineWidth=.8;for(let k=0;k<24;k++){const a=k/24*TAU+t*.05,l=R*(1.35+.35*(.5+.5*Math.sin(t*1.3+k*1.7)));c.globalAlpha=.35;c.beginPath();c.moveTo(x+Math.cos(a)*R*1.12,y+Math.sin(a)*R*1.12);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke()}c.globalAlpha=1}
function skyFrame(now){if(view!=='sky'||!skyW)return;const t=Art.still?5:now/1000,c=skyX,D=Art.DPR,R=coreR(),h=biome()[1];
 c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,skyW,skyH);
 for(const[x,y,r,ph]of dust){c.globalAlpha=.1+.1*Math.sin(t*.8+ph*9);c.fillStyle=ph<.35?`hsl(${h},80%,72%)`:'#fff';c.fillRect(x*skyW,y*skyH,r,r)}
 c.globalAlpha=1;c.lineWidth=1;
 for(const[a,b]of S.links){const[x1,y1]=spos(S.stars[a].slot),[x2,y2]=spos(S.stars[b].slot),hot=PAT.hot.has(lkey(a,b));c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);
  if(hot){c.setLineDash([6,6]);c.lineDashOffset=-t*20;c.strokeStyle='#c6ff3d';c.globalAlpha=.8}else{c.setLineDash([]);c.strokeStyle='#fff';c.globalAlpha=.25}c.stroke()}
 c.setLineDash([]);c.globalAlpha=1;
 if(skyDrag&&skyDrag.moved){const[x1,y1]=spos(S.stars[skyDrag.i].slot);c.beginPath();c.moveTo(x1,y1);c.lineTo(skyDrag.x,skyDrag.y);c.strokeStyle='#c6ff3d';c.globalAlpha=.7;c.setLineDash([3,5]);c.stroke();c.setLineDash([]);c.globalAlpha=1}
 c.font='600 10.5px "JetBrains Mono",monospace';
 SLOTS.forEach((_,slot)=>{if(starAt(slot)>=0)return;const[x,y]=spos(slot),k=7,on=skyHover===-1-slot||(skySel&&skySel.slot===slot);c.strokeStyle=on?'#c6ff3d':'#3c3c3c';c.beginPath();c.moveTo(x-k,y);c.lineTo(x+k,y);c.moveTo(x,y-k);c.lineTo(x,y+k);c.stroke();
  if(on){const tx=`FOUND [ ${fmt(foundCost())} ]`,w=c.measureText(tx).width;c.fillStyle='#c6ff3d';c.fillText(tx,x+11+w>skyW-6?x-11-w:x+11,y-9)}});
 S.stars.forEach((s,i)=>{const[x,y]=spos(s.slot),cols=Art.starCols(hueOf(s));if(s.cor)drawCorona(c,x,y,R,t,cols);
  for(let k=1;k<=s.r;k++){const rr=R*(1.25+.32*k),mi=.26+.1*k,az=-.3+(k-1)*.5+t*.03*(k%2?1:-1);c.strokeStyle=cols[1];c.globalAlpha=.45;c.lineWidth=.8;c.beginPath();c.ellipse(x,y,rr,rr*mi,az,0,TAU);c.stroke();
   const a=t*(.8/k)+k*2.1,ex=Math.cos(a)*rr,ey=Math.sin(a)*rr*mi,mx=x+ex*Math.cos(az)-ey*Math.sin(az),my=y+ex*Math.sin(az)+ey*Math.cos(az),mo=s.m&&MOONS.find(q=>q[0]===s.m[k-1]);
   c.globalAlpha=Math.sin(a)<0?.5:1;   // behind the star: dimmer
   if(mo){c.fillStyle=mo[3];c.beginPath();c.arc(mx,my,3.4,0,TAU);c.fill();c.globalAlpha*=.3;c.beginPath();c.arc(mx,my,6.5,0,TAU);c.fill()}
   else{c.fillStyle='#fff';c.globalAlpha*=.5;c.beginPath();c.arc(mx,my,1.3,0,TAU);c.fill()}}
  c.globalAlpha=1;try{drawStar(c,s,i,x,y,R,t,cols)}catch(e){}
  c.fillStyle=skySel===i?'#c6ff3d':'#5a5a5a';c.fillText(`LV${s.l}`,x-10,y+R*1.35+12);
  if(skySel===i||skyHover===i){const b=R*1.5,q=R*.35;c.strokeStyle=skySel===i?'#c6ff3d':'#555';c.lineWidth=1.4;c.beginPath();for(const[sx,sy]of[[-1,-1],[1,-1],[1,1],[-1,1]]){c.moveTo(x+sx*b,y+sy*(b-q));c.lineTo(x+sx*b,y+sy*b);c.lineTo(x+sx*(b-q),y+sy*b)}c.stroke();c.lineWidth=1}});
 flashes=flashes.filter(f=>(f.t+=1/60)<1);for(const f of flashes){const[x,y]=spos(f.slot);c.strokeStyle='#c6ff3d';c.globalAlpha=1-f.t;c.beginPath();c.arc(x,y,R*(1+f.t*2),0,TAU);c.stroke()}c.globalAlpha=1}
function skyHit(e){const r=skyC.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,R=coreR()*1.25;
 const i=S.stars.findIndex(s=>{const[sx,sy]=spos(s.slot);return Math.hypot(sx-x,sy-y)<R});
 const slot=i<0?SLOTS.findIndex((_,k)=>{const[sx,sy]=spos(k);return starAt(k)<0&&Math.hypot(sx-x,sy-y)<(e.pointerType==='touch'?28:20)}):-1;return{x,y,i,slot}}
skyC.addEventListener('pointerdown',e=>{unlock();const h=skyHit(e);
 if(h.i>=0){skyDrag={i:h.i,x:h.x,y:h.y,sx:h.x,sy:h.y,moved:false};skyC.setPointerCapture(e.pointerId)}
 else{skySel=h.slot>=0?{slot:h.slot}:null;sfx('tick');skyPanel()}});
skyC.addEventListener('pointermove',e=>{const h=skyHit(e);skyHover=h.i>=0?h.i:h.slot>=0?-1-h.slot:null;skyC.style.cursor=h.i>=0||h.slot>=0?'pointer':'default';
 if(skyDrag){skyDrag.x=h.x;skyDrag.y=h.y;if(Math.hypot(h.x-skyDrag.sx,h.y-skyDrag.sy)>8)skyDrag.moved=true}});
skyC.addEventListener('pointerup',e=>{if(!skyDrag)return;const d=skyDrag,h=skyHit(e);skyDrag=null;
 if(!d.moved){skySel=d.i;sfx('lift');skyPanel()}else if(h.i>=0&&h.i!==d.i)toggleLink(d.i,h.i)});
skyC.addEventListener('pointercancel',()=>{skyDrag=null});

/* ===== sky panel ===== */
const icon=p=>`<div class="ic"><svg viewBox="0 0 24 24">${p}</svg></div>`;
const MOONI='<circle cx="12" cy="12" r="4"/><ellipse cx="12" cy="12" rx="10" ry="4"/><circle cx="21" cy="12" r="1.6" fill="currentColor"/>';
const LINKI='<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="12" r="2.5"/><path d="M7.5 12h9"/>';
const costBtn=(attr,c,done,label)=>done?`<button class="btn" disabled>${label||'Maxed'}</button>`:`<button class="btn" ${attr} data-cost="${c}" ${S.gold<c?'disabled':''}>${fmt(c)}</button>`;
function novaBlock(){const ok1=S.best>=need(),ok2=S.stars.length>=starNeed(),ok=ok1&&ok2;
 return`<p class="sec">Supernova</p><ul class="rs"><li><span>Make ${NAMES[need()]}</span><b class="${ok1?'ok':''}">${ok1?'done':'best: '+NAMES[S.best]}</b></li><li><span>Light ${starNeed()} stars</span><b class="${ok2?'ok':''}">${S.stars.length}/${starNeed()}</b></li></ul>
 <button class="btn nova" data-nova ${ok?'':'disabled'}>Go Supernova${ok?` · +${fmt(novaGain())} stardust`:''}</button>`}
function overviewHTML(){return`<div class="kick">System ${S.depth} · ${biome()[0]}</div><h2 class="ph">Your sky</h2>
 <p class="sub">Tap a <b>+</b> to found a star with ${CUR}. Tap a star to grow it. Drag from one star to another to link them; linked stars form constellations.</p>
 <p class="sec">Sky bonuses · ${S.stars.length} star${S.stars.length===1?'':'s'}, ${S.links.length} link${S.links.length===1?'':'s'}</p>${bonusLines()}
 <p class="sec">Constellations · ${PAT.on.size}/${PATTERNS.length}</p><div class="pats">${PATTERNS.map(p=>`<div class="pat${PAT.on.has(p[0])?' on':''}"><div><b>${p[1]}</b><span>${p[2]}</span></div><em>${p[3]}</em></div>`).join('')}</div>${novaBlock()}`}
function foundHTML(slot){const c=foundCost();return`<div class="kick">Empty point</div><h2 class="ph">Found a star</h2><p class="sub">Pick a style. It's locked in once the star is lit, and it decides how the star grows and what it boosts.</p>
 <div class="styles">${STARS.map(st=>{const best=S.bestStyle[st[0]]||0;return`<div class="sty"><div class="sv"><canvas class="oc" data-k="s:${st[0]}:${Math.max(3,best)}"></canvas></div><div><h3>${st[1]} <i>${st[3]}</i></h3><p>Each level: ${st[4]}</p>${best?`<p class="mem">Best ever: LV${best}. Levels up to it cost 75% less</p>`:''}</div>
  <button class="btn" data-found="${st[0]}" data-slot="${slot}" data-cost="${c}" ${S.gold<c?'disabled':''}>${fmt(c)}</button></div>`}).join('')}</div>
 <div class="row"><button class="btn q" data-back>Back to sky</button></div>`}
function starHTML(i){const s=S.stars[i],sty=starStyle(s.st),A=nbrs(),best=S.bestStyle[s.st]||0,disc=s.l<best;
 return`<div class="kick">Star ${String(i+1).padStart(2,'0')} · ${sty[1]} · ${sty[3]}</div><h2 class="ph">${sty[5][s.l]}</h2>
 <div class="sbig"><canvas class="oc" data-k="s:${s.st}:${s.l}:${hueOf(s)}:${s.liq?1:0}"></canvas></div>
 <div class="track">${sty[5].map((n,k)=>`<i class="${k<=s.l?'on':''}${k===s.l?' cur':''}" title="LV${k} · ${n}">${k}</i>`).join('')}</div>
 <p class="sub">Now gives <b>${starBonus(s,i)}</b>${PAT.twins.has(i)?' (doubled by Gemini)':''}.</p>
 <div class="list">
  <div class="up">${icon(ICON.rich)}<div><h3>Grow the star</h3><p>${s.l<MAXL?`LV${s.l+1}: ${sty[5][s.l+1]}`:'It has reached its final form'}</p><div class="lvl">${disc?'<em>75% off</em> · you have reached this before':'each level: '+sty[4]}</div></div>${costBtn('data-lv',levelCost(s),s.l>=MAXL)}</div>
  <div class="up">${icon(ICON.polish)}<div><h3>Add a ring</h3><p>Rings ${s.r}/${MAXR}. Each adds 25% to this star's bonus</p></div>${costBtn('data-ring',ringCost(s),s.r>=MAXR)}</div>
  <div class="up">${icon(MOONI)}<div><h3>Moons ${(s.m||[]).length}/${s.r}</h3><p>${(s.m||[]).length<s.r?'Each ring holds one moon. Pick its perk:':s.r<MAXR?'Add a ring to hold another moon':'Every ring has its moon'}</p>
   ${(s.m||[]).length?`<div class="lvl">${s.m.map(id=>`<em style="color:${MOONS.find(q=>q[0]===id)[3]}">●</em> ${MOONS.find(q=>q[0]===id)[1]}`).join(' · ')}</div>`:''}
   ${(s.m||[]).length<s.r?`<div class="moons">${MOONS.map(q=>`<button class="mo" data-moon="${q[0]}" data-cost="${moonCost(s)}" ${S.gold<moonCost(s)?'disabled':''}><i style="background:${q[3]}"></i><b>${q[1]}</b><span>${q[2]}</span></button>`).join('')}</div>`:''}</div>
   ${(s.m||[]).length<s.r?`<span class="mprice">[ ${fmt(moonCost(s))} ]</span>`:'<span></span>'}</div>
  <div class="up">${icon(LINKI)}<div><h3>Links ${A[i].size}/${MAXLINKS}</h3><p>Drag from this star to another to link them (${fmt(linkCost())} ${CUR}). Drag along a link again to remove it.</p></div><span></span></div>
 </div>
 <p class="sec">Look · free</p>
 <div class="sws">${HUES.map(h=>{const v=h===null?starStyle(s.st)[2]:h,on=(s.hue??null)===h;return`<button class="sw${on?' on':''}" data-hue="${h===null?'':h}" title="${h===null?'Style colour':h<0?'White':'Hue '+h}" style="background:${v<0?'#e8e8e8':`hsl(${v},92%,66%)`}"></button>`}).join('')}</div>
 <div class="looks"><button class="lk${s.liq?' on':''}" data-look="liq" ${liqOK(s)?'':'disabled'}><b>Liquid</b><span>${liqOK(s)?(s.liq?'On':'Off'):'Unlocks at LV4'}</span></button>
  <button class="lk${s.cor?' on':''}" data-look="cor" ${coronaOK()?'':'disabled'}><b>Corona</b><span>${coronaOK()?(s.cor?'On':'Off'):'Unlocks with the Perfected achievement'}</span></button></div>
 <div class="row"><button class="btn q" data-back>Back to sky</button></div>`}
function skyPanel(){if(view!=='sky')return;const sel=skySel;
 skyP.innerHTML=typeof sel==='number'&&S.stars[sel]?starHTML(sel):sel&&sel.slot!==undefined&&starAt(sel.slot)<0?foundHTML(sel.slot):overviewHTML()}
function skyUpd(){$$('#skyp [data-cost]').forEach(b=>b.disabled=S.gold<+b.dataset.cost);
 const nb=$('#skyp [data-nova]');if(nb)nb.disabled=!(S.best>=need()&&S.stars.length>=starNeed());
 const afford=S.stars.length<SLOTS.length&&S.gold>=foundCost()||S.stars.some(s=>s.l<MAXL&&S.gold>=levelCost(s));$('#dot-sky').classList.toggle('on',view!=='sky'&&afford)}
skyP.addEventListener('click',e=>{unlock();const t=e.target.closest('button');if(!t||t.disabled)return;
 if(t.dataset.found)foundStar(+t.dataset.slot,t.dataset.found);else if(t.hasAttribute('data-lv'))levelStar(skySel);else if(t.hasAttribute('data-ring'))ringStar(skySel);
 else if(t.dataset.moon)moonStar(skySel,t.dataset.moon);else if(t.hasAttribute('data-hue'))setHue(skySel,t.dataset.hue===''?null:+t.dataset.hue);else if(t.dataset.look)toggleLook(skySel,t.dataset.look);
 else if(t.hasAttribute('data-back')){skySel=null;skyPanel()}else if(t.hasAttribute('data-nova'))novaPrompt()});

/* ===== MINE / SKY toggle ===== */
function setView(v){view=v;$$('.vt').forEach(x=>x.classList.toggle('on',x.dataset.view===v));$('#mainv').hidden=v!=='mine';skyV.hidden=v!=='sky';if(v==='sky'){skySel=null;skyPanel()}skyUpd()}
$$('.vt').forEach(b=>b.addEventListener('click',()=>{unlock();sfx('tick');setView(b.dataset.view)}));
