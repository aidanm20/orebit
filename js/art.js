/* ---------- line art (Liquid Line ores) ----------
   Every ore, relic, geode and crate is a <canvas class="oc" data-k="..."> drawn here.
   The game builds HTML strings, so a MutationObserver picks up new canvases, a ResizeObserver sizes them,
   and Art.tick(now) redraws the animated ones that are on screen.
   Liquid texture on the rare tiers adapted from collidingScopes/liquid-logo (MIT, (c) 2025 Alan Ang). */
const Art=(()=>{
const TAU=Math.PI*2,PHI=(1+Math.sqrt(5))/2,DPR=Math.min(PREFS.fx==='low'?1:2,window.devicePixelRatio||1);
const still=PREFS.motion==='reduce'||(PREFS.motion!=='full'&&matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ===== 2D geometry ===== */
const reg=(n,r=1,rot=-Math.PI/2)=>Array.from({length:n},(_,i)=>[Math.cos(rot+i/n*TAU)*r,Math.sin(rot+i/n*TAU)*r]);
const starO=(n,ri,rot=-Math.PI/2)=>Array.from({length:2*n},(_,i)=>{const a=rot+i/(2*n)*TAU,r=i%2?ri:1;return[Math.cos(a)*r,Math.sin(a)*r]});
const trill=()=>{const p=[];for(const c of[-90,30,150])for(const d of[-24,24]){const a=(c+d)*Math.PI/180;p.push([Math.cos(a),Math.sin(a)])}return p};
const rose=()=>Array.from({length:16},(_,i)=>{const a=-Math.PI/2+i/16*TAU,r=i%2?.3:(i%4?.62:1);return[Math.cos(a)*r,Math.sin(a)*r]});
function norm(p){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[x,y]of p){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 const cx=(x0+x1)/2,cy=(y0+y1)/2,s=2/Math.max(x1-x0,y1-y0);return p.map(([x,y])=>[(x-cx)*s,(y-cy)*s])}
const xf=(p,s=1,r=0,dx=0,dy=0)=>p.map(([x,y])=>[(x*Math.cos(r)-y*Math.sin(r))*s+dx,(x*Math.sin(r)+y*Math.cos(r))*s+dy]);
const gcd=(a,b)=>b?gcd(b,a%b):a;
const L=(p,a=1,w=1,c=1,cl=1)=>({p,a,w,c,cl});           // a polyline: points, alpha, width, colour slot (1 main, 2 accent), closed
const D=(d,r=1,a=1,c=1)=>({d,r,a,c});                   // a dot

const BASE=[reg(3),reg(4,1,-Math.PI/4),reg(5),reg(6),[[0,-1],[.62,0],[0,1],[-.62,0]],[[-.55,-.42],[.55,-.42],[.95,.42],[-.95,.42]],reg(8,1,-Math.PI/8),
 [[0,-1],[.42,-.6],[.42,.55],[0,1],[-.42,.55],[-.42,-.6]],starO(4,.42),trill(),starO(5,.48),
 [[-.45,-1],[.45,-1],[.7,-.75],[.7,.75],[.45,1],[-.45,1],[-.7,.75],[-.7,-.75]]].map(norm);
const SHARDS=norm([[0,-1],[.18,-.72],[.18,-.2],[.45,-.62],[.66,-.4],[.42,.4],[.2,1],[-.2,1],[-.42,.4],[-.66,-.4],[-.45,-.62],[-.18,-.2],[-.18,-.72]]);
const CROWN=norm([[-1,-.3],[-.7,-.85],[-.35,-.45],[0,-1],[.35,-.45],[.7,-.85],[1,-.3],[0,1]]);

function baseG(t,time){const sh=BASE[t],n=sh.length,out=[L(sh)],rings=Math.floor(t/3);
 for(let k=1;k<=rings;k++){const sp=t>=6?time*.12*(k%2?1:-1):0;out.push(L(xf(sh,1-.17*k,k*Math.PI/n+sp),.75-.1*k,.7))}
 if(t>=6)for(const v of sh)out.push(L([[0,0],v],.3,.45,1,0));return out}
function ringed(sh,count,time,spd=.15,c2=1){const n=sh.length,out=[L(sh)],st=.8/(count+1);
 for(let k=1;k<=count;k++)out.push(L(xf(sh,1-st*k,k*Math.PI/n+time*spd*(k%2?1:-1)),.85-.1*k,.7,k===count?c2:1));return out}
const spokes=(sh,a=.3)=>sh.map(v=>L([[0,0],v],a,.45,1,0));
function pursuit(p,u,N,a0=1,c=1){const out=[];let q=p;for(let k=0;k<N;k++){out.push(L(q,a0*(1-k/N*.55),k?.6:1,c));q=q.map((v,i)=>{const w=q[(i+1)%q.length];return[v[0]+(w[0]-v[0])*u,v[1]+(w[1]-v[1])*u]})}return out}
function brilliant(n,rot=0,s=1,dy=0){const A=i=>-Math.PI/2+rot+i*TAU/n,P=(a,r)=>[Math.cos(a)*r*s,Math.sin(a)*r*s+dy];
 const Tb=[...Array(n)].map((_,j)=>P(A(j+.5),.5)),St=[...Array(n)].map((_,j)=>P(A(j),.76)),G=[...Array(2*n)].map((_,i)=>P(A(i/2),i%2?1:.94));
 const out=[L(Tb,1,.9),L(G,1,1.1)];
 for(let j=0;j<n;j++){const jn=(j+1)%n;out.push(L([St[j],Tb[j],St[jn]],.8,.6,1,0),L([G[(2*j-1+2*n)%(2*n)],St[j],G[2*j+1]],.65,.55,1,0),L([Tb[j],G[2*j+1]],.35,.45,1,0))}
 return out}
const xf2=(sh,a,rot,s=1)=>[L(xf(sh,s,rot),a,.6)];

/* ===== 3D ===== */
const unit=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)};
function signs(v){let out=[[]];for(const x of v)out=out.flatMap(o=>x?[[...o,x],[...o,-x]]:[[...o,0]]);return out}
const cyc=([a,b,c])=>[[a,b,c],[b,c,a],[c,a,b]];
function edgesMin(V,tol){let m=1e9;const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++)m=Math.min(m,d(V[i],V[j]));
 const E=[];for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++)if(d(V[i],V[j])<=m*tol)E.push([i,j]);return E}
const solid=(V,tol=1.05)=>{V=V.map(unit);return{V,E:edgesMin(V,tol)}};
const SOL={tetra:solid([[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]]),tetra2:solid([[-1,-1,-1],[-1,1,1],[1,-1,1],[1,1,-1]]),cube:solid(signs([1,1,1])),
 octa:solid([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]),icosa:solid(signs([0,1,PHI]).flatMap(cyc)),dodeca:solid([...signs([1,1,1]),...signs([0,1/PHI,PHI]).flatMap(cyc)])};
{const V=[...SOL.icosa.V,...SOL.icosa.E.map(([i,j])=>unit(SOL.icosa.V[i].map((x,k)=>x+SOL.icosa.V[j][k])))];SOL.geo={V,E:edgesMin(V,1.22)}}
function P3(v,ax,ay,az=0){let[x,y,z]=v,c=Math.cos(ay),s=Math.sin(ay);[x,z]=[x*c+z*s,-x*s+z*c];c=Math.cos(ax);s=Math.sin(ax);[y,z]=[y*c-z*s,y*s+z*c];c=Math.cos(az);s=Math.sin(az);[x,y]=[x*c-y*s,x*s+y*c];
 const k=.9/(1-z*.2);return[x*k,y*k,z]}
const dep=z=>.2+.8*Math.max(0,Math.min(1,(z+1)/2));
function wire(sol,ax,ay,az=0,s=1,c=1,w=1){const P=sol.V.map(v=>P3(v,ax,ay,az));return sol.E.map(([i,j])=>L([[P[i][0]*s,P[i][1]*s],[P[j][0]*s,P[j][1]*s]],dep((P[i][2]+P[j][2])/2),w,c,0))}
function seg3(P,s,c,w,chunk=5){const out=[];for(let i=0;i<P.length-1;i+=chunk-1){const q=P.slice(i,i+chunk);let z=0;q.forEach(v=>z+=v[2]);out.push(L(q.map(v=>[v[0]*s,v[1]*s]),dep(z/q.length),w,c,0))}return out}
function orbit(time,r,tilt,c=2,dots=1,spin=.3){tilt=Math.PI/2-tilt;const P=[];for(let i=0;i<=72;i++){const a=i/72*TAU;P.push(P3([Math.cos(a)*r,0,Math.sin(a)*r],tilt,0,spin))}
 const out=seg3(P,1,c,.6,4);for(let k=0;k<dots;k++){const a=time*.9+k*TAU/dots,q=P3([Math.cos(a)*r,0,Math.sin(a)*r],tilt,0,spin);out.push(D([q[0],q[1]],1.5,dep(q[2]),c))}return out}
const rot3=t=>[.5+.18*Math.sin(t*.37),t*.45];

/* ===== the 20 ore tiers ===== */
const RARE=[
 t=>[...ringed(norm(starO(6,.58)),4,t),...spokes(norm(starO(6,.58)))],
 t=>brilliant(8,t*.05),
 t=>[...ringed(norm(starO(8,.62)),5,t,.12),...spokes(norm(starO(8,.62)),.25)],
 t=>[...xf2(norm(starO(12,.82)),.35,t),...brilliant(12,t*.05,.86)],
 t=>[...ringed(norm(rose()),4,t,.1),...spokes(norm(rose()),.3)],
 t=>[L(SHARDS),...pursuit(SHARDS,.12,7,.8),L([[0,-1],[0,1]],.4,.5,1,0),L([[.555,-.51],[.31,.7]],.4,.5,1,0),L([[-.555,-.51],[-.31,.7]],.4,.5,1,0)],
 t=>[...ringed(norm(starO(16,.55)),2,t,.1),...brilliant(8,-t*.08,.5)],
 t=>[...xf2(norm(starO(12,.8)),.3,-t*.6,1.12),L(CROWN),...brilliant(12,t*.05,.56,.12),...orbit(t,1.15,1.25,1,2)]];
const oreGen=(t,time)=>t>=12?RARE[t-12](time):baseG(t,time);

/* relics: polygon per slot, rings and spokes by rarity, an orbit for legendaries */
function relicGen(q,time){const j=RELICS.filter(r=>r[2]===q[2]).indexOf(q),r=q[3],n=[3,4,5,6,8,12][j];
 const sh=n===4?reg(4,1,-Math.PI/4):r>=2?norm(starO(n,.55)):reg(n);
 const out=ringed(sh,1+r,time,.12,r?2:1);if(r>=1)out.push(...spokes(sh,.25));if(r===3)out.push(...orbit(time,1.12,1.25,2,1));return out}
/* radioactive relics (Uranium Rod, Radium Shard): a radiation trefoil inside, and the whole thing flickers unevenly */
const RAD=['dyn','echo'];
const trefoil=t=>{const out=[L(reg(12,.09),1,1,2)];for(let k=0;k<3;k++){const c=-Math.PI/2+k*TAU/3+t*.25,p=[];
 for(let i=0;i<=8;i++){const a=c-.52+i/8*1.04;p.push([Math.cos(a)*.44,Math.sin(a)*.44])}for(let i=8;i>=0;i--){const a=c-.52+i/8*1.04;p.push([Math.cos(a)*.17,Math.sin(a)*.17])}out.push(L(p,1,.9,2))}return out};
const flick=t=>Math.max(.35,Math.min(1,.78+.22*Math.sin(t*2.3)+.18*Math.sin(t*11.7)*Math.sin(t*3.9)-(Math.sin(t*1.3)>.97?.4:0)));
function radGen(q,time){const f=flick(time),sh=norm(starO(q[0]==='dyn'?6:5,.5));
 return[...ringed(sh,2,time,.08),...trefoil(time)].map(l=>(l.a*=f,l))}
/* geode: a turning geodesic sphere with a counter-turning core */
const geoGen=time=>{const[ax,ay]=rot3(time*1.4);return[...wire(SOL.geo,ax,ay,0,.95,1,.7),...wire(SOL.octa,-ax,-ay*1.5,0,.4,2,.9)]};
/* crate: a slowly turning cube holding a star tetrahedron */
const crateGen=time=>{const ax=.55,ay=time*.35;return[...wire(SOL.cube,ax,ay,0,1.05,1,1),...wire(SOL.tetra,ax,-ay*1.6,0,.62,2,.8),...wire(SOL.tetra2,ax,-ay*1.6,0,.62,2,.8)]};

/* ===== the five star styles, levels 0..6 (from drafts/star-styles-3d.html) ===== */
for(const s of Object.values(SOL)){s.N=s.V.map(()=>[]);for(const[i,j]of s.E){s.N[i].push(j);s.N[j].push(i)}}
const sc=(v,s)=>v.map(x=>x*s);
const dep3=z=>.18+.82*Math.max(0,Math.min(1,(z+1)/2));
function segs(pairs,vw,c=1,w=1,s=1,a=1){return pairs.map(([p,q])=>{const A=P3(sc(p,s),...vw),B=P3(sc(q,s),...vw);return L([[A[0],A[1]],[B[0],B[1]]],a*dep3((A[2]+B[2])/2),w,c,0)})}
function curve(pts,vw,c=1,w=1,s=1,a=1,chunk=5,closed=0){const P=pts.map(v=>P3(sc(v,s),...vw));if(closed)P.push(P[0]);const out=[];
 for(let i=0;i<P.length-1;i+=chunk-1){const q=P.slice(i,i+chunk);let z=0;q.forEach(v=>z+=v[2]);out.push(L(q.map(v=>[v[0],v[1]]),a*dep3(z/q.length),w,c,0))}return out}
const pairsOf=sol=>sol.E.map(([i,j])=>[sol.V[i],sol.V[j]]);
const view=t=>[.45+.16*Math.sin(t*.37),t*.42,0];
const counter=(t,k=1.5)=>[.45+.16*Math.sin(t*.37),-t*.42*k,0];
const TV4=[...Array(16)].map((_,i)=>[i&1?1:-1,i&2?1:-1,i&4?1:-1,i&8?1:-1]),TE4=[];for(let i=0;i<16;i++)for(let j=i+1;j<16;j++){const x=i^j;if(!(x&(x-1)))TE4.push([i,j])}
function tess4(t,s,c){const a=t*.45,b=t*.27,P=TV4.map(([x,y,z,w])=>{let c1=Math.cos(a),s1=Math.sin(a);[x,w]=[x*c1-w*s1,x*s1+w*c1];c1=Math.cos(b);s1=Math.sin(b);[y,z]=[y*c1-z*s1,y*s1+z*c1];const k=1/(2.4-w*.6);return[x*k,y*k,z*k]});
 return segs(TE4.map(([i,j])=>[P[i],P[j]]),[.5,t*.15,0],c,.9,s*1.4)}
function stellate(sol,apex,base){const pr=pairsOf(sol).map(([p,q])=>[sc(p,base),sc(q,base)]);sol.V.forEach((v,i)=>{for(const j of sol.N[i])pr.push([sc(v,apex),sc(sol.V[j],base)])});return pr}
const fib=n=>Array.from({length:n},(_,i)=>{const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*Math.PI*(3-Math.sqrt(5));return[Math.cos(a)*r,y,Math.sin(a)*r]});
const FIB90=fib(90);
const raysFrom=(dirs,r0,r1,t=0,alt=0)=>dirs.map((d,i)=>{const e=alt&&i%2?r0+(r1-r0)*.55:r1+(t?.07*Math.sin(t*2.3+i*1.7):0);return[sc(d,r0),sc(d,e)]});
function sspiral(arms,turns,rot,r=1,dir=1){return Array.from({length:arms},(_,k)=>Array.from({length:90},(_,i)=>{const th=.12+i/89*(Math.PI-.24),ph=dir*th*turns*2+k/arms*TAU+rot;return[Math.sin(th)*Math.cos(ph)*r,Math.cos(th)*r,Math.sin(th)*Math.sin(ph)*r]}))}
const hash=i=>{const x=Math.sin(i*12.9898)*43758.5453;return x-Math.floor(x)};
function rot3v(v,ax,ay,az=0){let[x,y,z]=v,c=Math.cos(ay),s=Math.sin(ay);[x,z]=[x*c+z*s,-x*s+z*c];c=Math.cos(ax);s=Math.sin(ax);[y,z]=[y*c-z*s,y*s+z*c];c=Math.cos(az);s=Math.sin(az);[x,y]=[x*c-y*s,x*s+y*c];return[x,y,z]}
function dots3(pts,vw,r=1,s=1,c=1){return pts.map(p=>{const q=P3(sc(p,s),...vw);return D([q[0],q[1]],r*(.6+.4*dep3(q[2])),dep3(q[2]),c)})}
function gyroRings(count,t,ticks=0,doubled=0){const out=[];for(let i=0;i<count;i++){const r=1-i*.065,tx=i*.72+.3,tz=i*1.31,spin=t*(.5+.13*i)*(i%2?-1:1),arcs=3+(i%3);
  for(const rr of doubled?[r,r-.035]:[r]){for(let a=0;a<arcs;a++){const pts=[];for(let k=0;k<=16;k++){const th=spin+a/arcs*TAU+k/16*(TAU/arcs*.78);pts.push(rot3v([Math.cos(th)*rr,0,Math.sin(th)*rr],tx,0,tz))}out.push({pts,i})}}
  if(ticks)for(let k=0;k<24;k++){const th=spin*.5+k/24*TAU,p1=rot3v([Math.cos(th)*r,0,Math.sin(th)*r],tx,0,tz),p2=rot3v([Math.cos(th)*(r-.06),0,Math.sin(th)*(r-.06)],tx,0,tz);out.push({pts:[p1,p2],i,tick:1})}}
 return out}
const gyro=(count,t,vw,ticks,doubled)=>gyroRings(count,t,ticks,doubled).flatMap(g=>curve(g.pts,vw,g.i%2?2:1,g.tick?.45:.85,1,g.tick?.6:1,5));
const FIBC={};const fibc=n=>FIBC[n]||(FIBC[n]=fib(n));
function cloud(n,spread,t){return fibc(n).map((p,i)=>{const r=1-spread*hash(i+1),w=.06*Math.sin(t*.6+i);return sc(p,r+w)})}
function nearThreads(pts,k=1){const pr=[];pts.forEach((p,i)=>{const d=pts.map((q,j)=>[Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]),j]).filter(x=>x[1]!==i).sort((a,b)=>a[0]-b[0]);for(let m=0;m<k;m++)pr.push([p,pts[d[m][1]]])});return pr}
function galaxy(arms,N,t,wind=3.2){const A=[];for(let a=0;a<arms;a++){const pts=[];for(let i=0;i<N;i++){const f=i/(N-1),r=.12+.9*f,th=a/arms*TAU+f*wind+t*.12+(hash(i*7+a)-.5)*.25;pts.push([Math.cos(th)*r,(hash(i*3+a*11)-.5)*.12*(1-f*.5),Math.sin(th)*r])}A.push(pts)}return A}
const gview=t=>[.95+.12*Math.sin(t*.3),t*.08,.25];
const TT=()=>[...pairsOf(SOL.tetra),...pairsOf(SOL.tetra2)];
const STAR_G={
 poly:(l,t)=>{const v=view(t),cv=counter(t);return[
  ()=>segs(pairsOf(SOL.tetra),v,1,1,.92),
  ()=>segs(pairsOf(SOL.octa),v,1,1,.95),
  ()=>[...segs(pairsOf(SOL.cube),v,1,1,1.08),...segs(pairsOf(SOL.octa),v,2,.8,.98)],
  ()=>[...segs(pairsOf(SOL.icosa),v,1,1,1),...segs(pairsOf(SOL.tetra),cv,2,.8,.4)],
  ()=>[...segs(pairsOf(SOL.icosa),v,1,1,1),...segs(pairsOf(SOL.dodeca),v,2,.8,.86)],
  ()=>[...segs(pairsOf(SOL.geo),v,1,.7,1),...segs(pairsOf(SOL.icosa),cv,2,.9,.5)],
  ()=>[...segs(pairsOf(SOL.geo),v,1,.6,1),...segs(pairsOf(SOL.dodeca),cv,2,.7,.64),...tess4(t,.4,1)]][l]()},
 stel:(l,t)=>{const v=view(t),cv=counter(t,1.4);return[
  ()=>segs(pairsOf(SOL.octa),v,1,1,.9),
  ()=>[...segs(pairsOf(SOL.tetra),v,1,1,1.05),...segs(pairsOf(SOL.tetra2),v,2,1,1.05)],
  ()=>segs(stellate(SOL.cube,1.05,.55),v,1,1),
  ()=>segs(stellate(SOL.icosa,1.05,.5),v,1,1),
  ()=>[...segs(stellate(SOL.dodeca,1.05,.6),v,1,.9),...segs(TT(),cv,2,.8,.35)],
  ()=>[...segs(stellate(SOL.icosa,1.05,.48),v,1,.9),...segs(stellate(SOL.dodeca,.72,.4),cv,2,.75)],
  ()=>[...segs(stellate(SOL.icosa,1.08,.42),v,1,.85),...segs(stellate(SOL.dodeca,.78,.36),cv,2,.7),...segs(TT(),view(t*2),1,.8,.25)]][l]()},
 solar:(l,t)=>{const v=view(t*.6),cv=counter(t,2.2),dO=SOL.octa.V,dD=SOL.dodeca.V,dG=SOL.geo.V;return[
  ()=>[...segs(pairsOf(SOL.octa),v,1,1,.4),...segs(raysFrom(dO,.45,1),v,1,.7)],
  ()=>[...segs(pairsOf(SOL.octa),v,1,1,.42),...segs(pairsOf(SOL.cube),cv,2,.8,.28),...segs(raysFrom(dO,.47,1),v,1,.7)],
  ()=>[...segs(pairsOf(SOL.icosa),v,1,1,.42),...segs(pairsOf(SOL.cube),cv,2,.8,.26),...segs(raysFrom(dD,.46,1.02,0,1),v,1,.6)],
  ()=>[...segs(pairsOf(SOL.icosa),v,1,1,.38),...segs(pairsOf(SOL.cube),cv,2,.8,.24),...segs(raysFrom(dD,.44,1.02,0,1),v,1,.5,1,.7),...sspiral(4,1,t*.3,.72).flatMap(p=>curve(p,v,1,.7))],
  ()=>[...segs(pairsOf(SOL.icosa),v,1,1,.36),...segs(pairsOf(SOL.octa),cv,2,.8,.24),...segs(raysFrom(dG,.42,1.04,t,1),v,1,.45,1,.7),...sspiral(6,1,t*.3,.72).flatMap(p=>curve(p,v,1,.7))],
  ()=>[...segs(pairsOf(SOL.icosa),v,1,1,.34),...segs(pairsOf(SOL.octa),cv,2,.8,.22),...segs(raysFrom(dG,.42,1.04,t,1),v,1,.4,1,.6),...sspiral(6,1,t*.3,.72).flatMap(p=>curve(p,v,1,.7)),...sspiral(6,1,-t*.3,.72,-1).flatMap(p=>curve(p,v,2,.55,1,.7))],
  ()=>[...segs(pairsOf(SOL.geo),v,1,.8,.34),...segs(pairsOf(SOL.octa),cv,2,.8,.2),...segs(raysFrom(FIB90,.42,1.08,t,1),v,1,.35,1,.55),...sspiral(8,1.2,t*.3,.74).flatMap(p=>curve(p,v,1,.6)),...sspiral(8,1.2,-t*.3,.74,-1).flatMap(p=>curve(p,v,2,.5,1,.65))]][l]()},
 neb:(l,t)=>{const v=view(t*.3),gv=gview(t),cv=counter(t,2);
  const arms=(n,N,a=.75)=>galaxy(n,N,t).flatMap(p=>[...curve(p,gv,1,.7,1,a,6),...dots3(p.filter((_,i)=>i%2===0),gv,1.1,1,2)]);
  return[
  ()=>dots3(cloud(34,.5,t),v,1.4),
  ()=>{const c=cloud(50,.45,t);return[...segs(nearThreads(c,1),v,1,.5,1,.6),...dots3(c,v,1.3)]},
  ()=>{const c=cloud(80,.35,t);return[...segs(nearThreads(c,2),v,1,.45,1,.5),...dots3(c,v,1.1)]},
  ()=>[...arms(2,26),...dots3(cloud(30,.2,t),v,.9,1)],
  ()=>[...arms(2,30),...segs(pairsOf(SOL.icosa),cv,2,.9,.2),...dots3(cloud(24,.15,t),v,.8,1)],
  ()=>{const c=cloud(40,.1,t);return[...arms(3,30),...segs(pairsOf(SOL.icosa),cv,2,.9,.2),...segs(nearThreads(c,1),v,1,.3,1,.35),...dots3(c,v,.8)]},
  ()=>{const c=cloud(50,.08,t);return[...arms(4,34),...segs(pairsOf(SOL.geo),cv,2,.7,.2),...segs(nearThreads(c,1),v,1,.3,1,.35),...dots3(c,v,.8)]}][l]()},
 gyro:(l,t)=>{const v=view(t*.35),cv=counter(t,2.4);return[
  ()=>[...gyro(1,t,v),...segs(pairsOf(SOL.octa),cv,2,.9,.3)],
  ()=>[...gyro(2,t,v),...segs(pairsOf(SOL.octa),cv,2,.9,.3)],
  ()=>[...gyro(3,t,v),...segs(pairsOf(SOL.octa),cv,2,.9,.3)],
  ()=>[...gyro(3,t,v,1),...segs(pairsOf(SOL.icosa),cv,2,.9,.3)],
  ()=>[...gyro(5,t,v,1),...segs(pairsOf(SOL.icosa),cv,2,.9,.28),...segs(pairsOf(SOL.cube),view(t*1.5),1,.8,.16)],
  ()=>[...gyro(7,t,v,1,1),...segs(pairsOf(SOL.geo),cv,2,.6,.26)],
  ()=>[...gyro(9,t,v,1,1),...segs(pairsOf(SOL.dodeca),cv,2,.7,.26),...segs(pairsOf(SOL.tetra),view(t*1.5),1,.8,.15)]][l]()}};
const starCols=h=>h<0?['#d8d8d8','#ffffff']:[hsl(h,92,66),hsl(h+50,92,72)];   // a hue below 0 means white

/* catalysts: lime symbols, so they never read as ores */
const CGEN={
 10:t=>[L(xf(reg(4,.95,-Math.PI/4),1,t*.4)),L(xf(reg(4,.95,-Math.PI/4),1,-t*.4+Math.PI/4),.7,.8),L(xf(starO(4,.28),1,t*.9),1,1,2)],
 11:t=>{const k=1+.05*Math.sin(t*5);return[L(xf(reg(6),k),.9),L(xf(reg(6),.8*k,Math.PI/6),.35,.6),L(xf(norm([[.15,-.95],[-.38,.1],[.04,.1],[-.15,.95],[.4,-.14],[0,-.14]]),.62),1,1.1,2)]},
 12:t=>{const out=[L(reg(3,.3),1,1,2)];for(let k=0;k<3;k++){const s=(t*.45+k/3)%1;out.push(L(reg(3,.32+.68*s),Math.max(0,1-s*1.1),.8))}return out},
 13:t=>{const U=r=>{const p=[[-r,-.62]];for(let i=0;i<=16;i++){const a=Math.PI-i/16*Math.PI;p.push([Math.cos(a)*r,Math.sin(a)*r*.95+.05])}p.push([r,-.62]);return p};
  const out=[L(U(.78),1,1,1,0),L(U(.36),1,1,1,0),L([[-.78,-.62],[-.36,-.62]],1,1.1,2,0),L([[.78,-.62],[.36,-.62]],1,1.1,2,0)];
  for(let k=0;k<2;k++){const s=(t*.6+k/2)%1,y=-.75-.25*s,w=.2*s;out.push(L([[-.57-w,y],[-.57+w,y]],1-s,.6,2,0),L([[.57-w,y],[.57+w,y]],1-s,.6,2,0))}return out}};

/* ===== kinds: what each data-k draws ===== */
const hsl=(h,s,l,a=1)=>`hsla(${h},${s}%,${l}%,${a})`;
const oreColors=t=>{const[h,s,l]=COL[t],ll=Math.max(62,l);return[hsl(h,s,ll),hsl(h+50,s,ll)]};
function kind(k){
 if(k[0]==='o'){const t=+k.slice(1);return{gen:time=>oreGen(t,time),col:oreColors(t),anim:t>=6,liq:t>=12?COL[t][0]:null}}
 if(k[0]==='r'&&RAD.includes(k.slice(2))){const q=RELICS.find(x=>x[0]===k.slice(2));return{gen:time=>radGen(q,time),col:['#8dff2e','#e9ffb3'],anim:true,liq:null}}
 if(k[0]==='r'){const q=RELICS.find(x=>x[0]===k.slice(2)),h=SETS[q[2]][2];return{gen:time=>relicGen(q,time),col:[hsl(h,85,70),'#c6ff3d'],anim:q[3]>=2,liq:q[3]===3?h:null}}
 if(/^c\d+$/.test(k)){const n=+k.slice(1);return{gen:CGEN[n],col:['#c6ff3d','#ffffff'],anim:true,liq:null}}
 if(k.startsWith('s:')){const[,st,l,hc,lq]=k.split(':'),h=hc!==undefined&&hc!==''?+hc:STARS.find(x=>x[0]===st)[2];   // s:<style>:<level>[:<hue>:<liquid 0/1>]
  return{gen:t=>STAR_G[st](+l,t),col:starCols(h),anim:true,liq:(lq!==undefined?lq==='1':+l===6)?(h<0?200:h):null}}
 if(k==='geo')return{gen:geoGen,col:[hsl(285,90,72),'#c6ff3d'],anim:true,liq:285};
 if(k==='crate')return{gen:crateGen,col:['#e6e6e6','#c6ff3d'],anim:true,liq:null};
 return null}
const KC={};const kindOf=k=>KC[k]||(KC[k]=kind(k));

/* ===== renderer: Path2D batched by colour/alpha/width, three glow passes ===== */
const PASSES=[[4,.1],[2,.25],[1,1]];
function draw(c,S,K,items){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,S,S);c.translate(S/2,S/2);strokeItems(c,S*.41,DPR*(.7+S/DPR/160),K.col,items)}
/* draws items around the current origin at radius R; the sky uses this to place many stars on one canvas */
function strokeItems(c,R,lw,col,items,passes=PASSES){c.lineJoin='round';c.lineCap='round';const K={col};
 const g=new Map();for(const it of items){if(it.d)continue;const a=Math.round(it.a*8),key=it.c*100+a*10+it.w;let e=g.get(key);if(!e){e={c:it.c,a:a/8,w:it.w,P:new Path2D()};g.set(key,e)}
  const P=e.P;it.p.forEach(([x,y],i)=>i?P.lineTo(x*R,y*R):P.moveTo(x*R,y*R));if(it.cl)P.closePath()}
 for(const[m,al]of passes)for(const e of g.values()){c.globalAlpha=al*e.a;c.strokeStyle=K.col[e.c-1];c.lineWidth=lw*e.w*m;c.stroke(e.P)}
 for(const d of items){if(!d.d)continue;const col=K.col[d.c-1],r=d.r*lw*1.1;
  c.globalAlpha=.22*d.a;c.fillStyle=col;c.beginPath();c.arc(d.d[0]*R,d.d[1]*R,r*3.2,0,TAU);c.fill();
  c.globalAlpha=d.a;c.beginPath();c.arc(d.d[0]*R,d.d[1]*R,r,0,TAU);c.fill()}
 c.globalAlpha=1}

/* ===== liquid texture: one shared WebGL canvas, composited onto the lines with source-atop ===== */
const GLS=512,glc=document.createElement('canvas');glc.width=glc.height=GLS;
let gl=null,U={};
try{gl=glc.getContext('webgl',{preserveDrawingBuffer:true,premultipliedAlpha:false})}catch(e){}
if(gl){const FS=`precision highp float;uniform vec2 R;uniform float T,seed;uniform vec3 c0,c1,c2;
vec4 th(vec4 x){vec4 e=exp(2.*clamp(x,-9.,9.));return(e-1.)/(e+1.);}
void main(){vec2 p=(gl_FragCoord.xy*2.-R)/R.y;float t=T*.45+seed;float an=seed*1.7+t*.05;p=mat2(cos(an),sin(an),-sin(an),cos(an))*p;
 float lx=abs(.7-dot(p,p));vec2 v=p*(1.-lx)/.2+vec2(seed+t*.4);float ph=sin(t*.8)*.9;vec4 o=vec4(0.);
 for(float i=1.;i<9.;i++){v+=cos(v.yx*i+vec2(0.,i)+ph)/i+.7;o+=(sin(vec4(v.x,v.y,v.y,v.x))+1.)*abs(v.x-v.y);}
 o=th(2.*exp(lx-p.y*vec4(-1.,1.,2.,0.)*.6)/o);float f=clamp(dot(o.rgb,vec3(.3,.45,.25)),0.,1.);
 vec3 col=f<.5?mix(c0,c1,f*2.):mix(c1,c2,(f-.5)*2.);gl_FragColor=vec4(col,1.);}`;
 const sh=(ty,src)=>{const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(s));return s};
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
 if(!gl.getProgramParameter(pr,gl.LINK_STATUS))gl=null;
 else{gl.useProgram(pr);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  for(const n of['R','T','seed','c0','c1','c2'])U[n]=gl.getUniformLocation(pr,n)}}
function hsl2rgb(h,s,l){h=((h%360)+360)%360/360;s/=100;l/=100;const f=n=>{const k=(n+h*12)%12,a=s*Math.min(l,1-l);return l-a*Math.max(-1,Math.min(k-3,9-k,1))};return[f(0),f(8),f(4)]}
function liquid(c,S,h,seed,time){if(!gl)return;const s=Math.min(S,GLS);gl.viewport(0,0,s,s);gl.uniform2f(U.R,s,s);gl.uniform1f(U.T,time);gl.uniform1f(U.seed,seed);
 gl.uniform3fv(U.c0,hsl2rgb(h-30,95,52));gl.uniform3fv(U.c1,hsl2rgb(h+40,100,64));gl.uniform3fv(U.c2,[1,.97,.95]);gl.drawArrays(gl.TRIANGLES,0,3);
 c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-atop';c.drawImage(glc,0,GLS-s,s,s,0,0,S,S);c.globalCompositeOperation='source-over'}

/* ===== canvas registry ===== */
const all=new Set(),live=new Set();   // every hydrated canvas / the animated ones
const ro=new ResizeObserver(es=>{for(const e of es){const o=e.target._o;if(!o)continue;const S=Math.round(e.contentRect.width*DPR);if(S&&S!==o.S){o.S=e.target.width=e.target.height=S;paint(o,now())}}});
const io=new IntersectionObserver(es=>{for(const e of es)if(e.target._o)e.target._o.vis=e.isIntersecting},{rootMargin:'60px'});
const now=()=>still?4:performance.now()/1000;
function paint(o,time){if(!o.S||o.bad)return;try{const tm=time+o.toff;draw(o.c,o.S,o.K,o.K.gen(tm));if(o.K.liq!==null)liquid(o.c,o.S,o.K.liq,o.seed,tm)}catch(e){o.bad=1;console.error('art: could not draw',o.cv.dataset.k,e)}}   // a drawing bug must never stop the game loop
function hydrate(cv){if(cv._o)return;const K=kindOf(cv.dataset.k);if(!K)return;
 const o={cv,c:cv.getContext('2d'),K,S:0,seed:Math.random()*40,toff:Math.random()*50,vis:false,anim:K.anim&&!still&&!cv.closest('.lock')};
 cv._o=o;all.add(o);ro.observe(cv);if(o.anim){io.observe(cv);live.add(o)}}
function scan(root){if(root.nodeType!==1)return;if(root.matches('canvas.oc'))hydrate(root);else root.querySelectorAll('canvas.oc').forEach(hydrate)}
new MutationObserver(ms=>{for(const m of ms){m.addedNodes.forEach(scan);if(m.removedNodes.length)dirty=true}}).observe(document.body,{childList:true,subtree:true});
let dirty=false;
function prune(){for(const o of all)if(!o.cv.isConnected){all.delete(o);live.delete(o);io.unobserve(o.cv);ro.unobserve(o.cv)}dirty=false}
let frame=0;
function tick(t){if(dirty)prune();if(still)return;frame++;const time=t/1000;
 for(const o of live)if(o.vis&&o.S&&(o.K.liq===null||live.size<24||(frame&1)===0))paint(o,time)}   // busy boards repaint liquid ores at 30fps
scan(document.body);

return{tick,strokeItems,STAR_G,starCols,DPR,still,reg,starO,norm,xf,brilliant,pursuit,ringed,spokes,SOL,P3,dep,wire,seg3,orbit,L,D,draw,liquid,hsl2rgb,kindOf}})();

/* ---------- HTML for the game's string templates ---------- */
const oreCol=t=>`hsla(${COL[t][0]},${COL[t][1]}%,62%,${t<2?.2:.45})`;
const oreCanvasHTML=t=>`<canvas class="oc" data-k="o${t}" role="img" aria-label="${NAMES[t]}"></canvas>`;
const oreHTML=(t,cl)=>`<div class="ore${cl?' '+cl:''}" style="--c:${oreCol(t)}">${oreCanvasHTML(t)}</div>`;
const pieceCanvasHTML=v=>v<=-10?`<canvas class="oc" data-k="c${-v}" role="img" aria-label="${CATS.find(c=>c[0]===v)[1]} catalyst"></canvas>`:oreCanvasHTML(v);
const catHTML=(v,cl)=>`<div class="ore cat${cl?' '+cl:''}" title="${CATS.find(c=>c[0]===v).slice(1,3).join(': ')}">${pieceCanvasHTML(v)}</div>`;
const relicHTML=q=>`<canvas class="oc" data-k="r:${q[0]}" aria-hidden="true"></canvas>`;
const geoHTML=`<canvas class="oc" data-k="geo" aria-hidden="true"></canvas>`;
const crateHTML=`<canvas class="oc" data-k="crate" aria-hidden="true"></canvas>`;
