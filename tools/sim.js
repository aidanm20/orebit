/* ---------- balance simulator (dev tool, not loaded by the game) ----------
   Runs the real game code at high speed with a bot player, to check pacing.
   Use on the localhost page: load this script, call `simStart({...})`, then `simStep(10)` repeatedly (each runs 10 more
   simulated minutes synchronously and returns the log so far; timers are avoided because the pane throttles them).
   It blocks saving (localStorage.setItem) for the whole page, so it never touches a real save;
   reload the page afterwards to get the game back.

   The bot: presses Dig `dig` times a second, merges the lowest matching pair up to `mps` times a second,
   cracks geodes, uses catalysts, fills orders, and buys the cheapest affordable thing (shop, crate, star,
   star level, ring, planned link) every second. It goes Supernova as soon as it can. */
let SIM=null;
function simStart(o={}){
 const O=Object.assign({dig:.5,mps:1,orders:false,styles:['poly','stel','gyro','solar','neb'],log:5,crates:true,crew:false},o);
 Storage.prototype.setItem=()=>{};
 const nop=()=>{};
 window.requestAnimationFrame=()=>0;
 modal=nop;flt=nop;burst=nop;toast=nop;sfx=nop;save=nop;Art.tick=nop;skyFlash=nop;
 const src={};let SRC='passive';const E0=earn;earn=g=>{src[SRC]=(src[SRC]||0)+g;E0(g)};
 const mass={},bm=()=>S.board.reduce((a,v)=>a+(v>=0?2**v:0),0);let depth=0;
 for(const f of ['merge','crack','deliver','charge','openSeal','openCrate','claimDaily','spawn','catAct','armEcho']){const F=window[f];window[f]=(...a)=>{const p=SRC;SRC=f;const m0=depth?0:bm();depth++;try{return F(...a)}finally{depth--;if(!depth){const d=bm()-m0;mass[f]=(mass[f]||0)+d}SRC=p}}}
 S=fresh();S.mute=true;S.dayClaimed=today();view='mine';newBoard();fixSeals();skyCalc();recalc();render();buildShop();buildOrders();updArmed();
 ev=null;prog=0;combo=0;comboT=0;geoT=35;evT=90;autoT=0;
 let t=performance.now();last=t;performance.now=()=>t;const t0=t,out={log:[],marks:{}},mark=(k,v)=>{if(!(k in out.marks))out.marks[k]=v};
 const min=()=>(t-t0)/60000,plan=k=>k?[[k,k-1],...(k%3===2?[[k,k-2]]:[])]:[];
 let nextLog=0;
 function bot(sec){
  // geodes, catalysts
  S.board.forEach((v,i)=>{if(v===-2)crack(i)});
  const ores=()=>S.board.map((v,i)=>[v,i]).filter(([v])=>v>=0);
  S.board.forEach((v,i)=>{if(!isCat(v))return;const o=ores();if(!o.length)return;
   if(v===-12)return armEcho(i);
   if(v===-10){const hi=o.filter(([x])=>x<MAX&&x<=S.best-2).sort((a,b)=>b[0]-a[0])[0];if(hi)catAct(i,hi[1]);return}
   if(v===-11){const val=j=>[j,...around(j)].reduce((a,x)=>a+(S.board[x]>=0?3**S.board[x]:0),0);const lo=S.board.map((_,j)=>j).sort((a,b)=>val(a)-val(b))[0];catAct(i,lo);return}
   if(v===-13){const c={};o.forEach(([x])=>c[x]=(c[x]||0)+1);const best=o.filter(([x])=>c[x]>1).sort((a,b)=>b[0]-a[0])[0];if(best)catAct(i,best[1]);else{S.board[i]=-1;render()}}});
  // orders
  if(O.orders)S.orders.forEach((od,k)=>{for(const it of od.items)if(it[2]<it[1]){const j=S.board.indexOf(it[0]);if(j>=0){deliver(j,k);return}}});
  // buy
  for(let n=0;n<20;n++){const c=[];
   UPS.forEach(u=>{const l=lvl(u.id);if(l<u.max&&(O.crew||u.id!=='crew'))c.push([u.c(l),()=>{S.gold-=u.c(l);S.up[u.id]=l+1;if(u.id==='size')resize(l,l+1);recalc();render();buildShop()},u.id])});
   if(O.crates&&RELICS.some(q=>rv(q[0])<RMAX))c.push([crateCost()*3,()=>{const p=crateCost();S.gold-=p;S.bought++;openCrate(0,p)},'crate']);   // ×3: players buy crates less eagerly than upgrades
   if(!O.noStars&&S.stars.length<SLOTS.length){const k=S.stars.length;c.push([foundCost(),()=>{foundStar(SLOTS.findIndex((_,s)=>starAt(s)<0),O.styles[k%O.styles.length]);if(S.stars.length===1)mark('star1',min())},'found'])}
   S.stars.forEach((s,i)=>{if(s.l<MAXL)c.push([levelCost(s),()=>levelStar(i),'level']);if(s.r<MAXR&&s.l>=2)c.push([ringCost(s),()=>ringStar(i),'ring'])});
   S.stars.forEach((_,k)=>plan(k).forEach(([a,b])=>{if(!S.links.some(([x,y])=>lkey(x,y)===lkey(a,b))){const A=nbrs();if(A[a].size<MAXLINKS&&A[b].size<MAXLINKS)c.push([linkCost(),()=>toggleLink(a,b),'link'])}}));
   c.sort((a,b)=>a[0]-b[0]);const x=c[0];if(!x||S.gold<x[0])break;x[1]()}
  UPS.forEach(u=>{if(lvl(u.id)>=u.max)mark('max_'+u.id,+min().toFixed(1))});
  for(let k=1;k<=MAX;k++)if(S.best>=k)mark('t'+k,+min().toFixed(1));
  for(let k=6;k<=MAX;k+=3)if(S.best>=k)mark('r'+k,+min().toFixed(1));
  if(S.links.length)mark('link1',min());if(S.patternsSeen)mark('pattern1',min());
  if(!O.noNova&&novaReady()){out.marks['nova'+S.depth]=+min().toFixed(1);out.runs=(out.runs||[]);out.runs.push({sys:S.depth,at:+min().toFixed(1),gain:novaGain(),mass:Object.fromEntries(Object.entries(mass).map(([k,v])=>[k,(v/2**need()).toFixed(2)])),tiers:Object.fromEntries(Object.entries(out.marks).filter(([k])=>k[0]==='r'))});for(const k in out.marks)if(k[0]==='r')delete out.marks[k];for(const k in mass)mass[k]=0;descend()}}
 let step=0,botT=0,digT=0,mergeT=0;
 SIM={out,run(m){const end=min()+m;
 while(min()<end){t+=250;step++;
  digT+=.25*O.dig;while(digT>=1){digT--;if(empties().length)prog+=.34*(1+.15*rv('boots'))}
  mergeT+=.25*O.mps;while(mergeT>=1){mergeT--;const by={};S.board.forEach((v,i)=>{if(v>=0&&v<MAX)(by[v]=by[v]||[]).push(i)});const k=Object.keys(by).map(Number).sort((a,b)=>a-b).find(k=>by[k].length>1);if(k!==undefined)merge(by[k][0],by[k][1])}
  loop(t);
  botT+=.25;if(botT>=1){botT=0;bot()}
  if(min()>=nextLog){nextLog+=O.log;out.log.push({min:Math.round(min()),sys:S.depth,best:NAMES[S.best],rate:fmt(R),run:fmt(S.runGold),gold:fmt(S.gold),dust:S.shards,stars:S.stars.map(s=>s.st[0]+s.l+(s.r?'r'+s.r:'')).join(' '),links:S.links.length,shop:UPS.map(u=>u.id[0]+lvl(u.id)).join(''),relics:Object.values(S.relics).reduce((a,b)=>a+b,0),combo:S.bestCombo,src:Object.fromEntries(Object.entries(src).map(([k,v])=>[k,fmt(v)]))});for(const k in src)src[k]=0}
  }
 return out}};return 'started'}
const simStep=m=>SIM.run(m);
