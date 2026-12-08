/* ---------- catalysts, sealed cells, merchant orders ----------
   Board codes: >=0 ore tier, -1 empty, -2 geode, -3 sealed (details in S.seal[i]), -10..-13 catalysts (CATS). */
const isCat=v=>v<=-10&&v>=-13,movable=v=>v>=0||isCat(v);
const catInfo=v=>CATS.find(c=>c[0]===v);
const near=(a,b)=>{const c=dims()[0];return Math.abs(a%c-b%c)<=1&&Math.abs((a/c|0)-(b/c|0))<=1};
const around=i=>S.board.map((_,j)=>j).filter(j=>j!==i&&near(i,j));
const pieceHTML=(v,i)=>v>=0?oreHTML(v,T(v)):v===-2?`<div class="ore geo" aria-label="Geode">${geoHTML}</div>`:v===-3?sealHTML(i):isCat(v)?catHTML(v):'';

/* ===== catalysts ===== */
const catChance=()=>S.merges<8?0:(.035+SB.cat)*(ev&&ev.id==='lucky'?2:1);
function rollCat(){let x=Math.random()*CATS.reduce((a,c)=>a+c[3],0);for(const c of CATS){if(x<c[3])return c[0];x-=c[3]}return -11}
function catUsed(i,v){S.cats++;const [x,y]=center(i);burst(x,y,[80,100,62],22);sfx({'-10':'wild','-12':'echo','-13':'magnet'}[v]||'cat');flt(x,y-16,catInfo(v)[1],'big')}
function deny(i,txt){const [x,y]=center(i);flt(x,y,txt);sfx('deny');render()}
/* a = where the drag/tap started, b = where it ended. Returns after rendering. */
function catAct(a,b){const va=S.board[a],vb=S.board[b];
 if(vb===-2||vb===-3)return deny(b,'Not there');
 if(isCat(va)&&isCat(vb)){S.board[a]=vb;S.board[b]=va;sfx('move');return render()}
 if(va===-11)return charge(b,a);                                   // Charge goes off wherever it lands
 if(isCat(va)&&vb===-1){S.board[b]=va;S.board[a]=-1;sfx('move');return render()}
 if(vb===-11)return charge(b,b);
 const c=isCat(va)?a:b,o=c===a?b:a,v=S.board[c],t=S.board[o];       // catalyst cell, ore cell
 if(v===-12){S.board[c]=-1;S.echo++;catUsed(c,v);updArmed();return render()}
 if(v===-10){if(t>=MAX)return deny(o,'Top tier!');if(t>S.best-2)return deny(o,'Too rare to copy');S.board[c]=t;catUsed(c,v);return merge(a,b)}
 if(v===-13)return magnet(c,o)}
function charge(at,from){S.board[from]=-1;let g=0,n=0;
 for(const j of [at,...around(at)]){const v=S.board[j];
  if(v>=0){g+=inc(v)*60;n++;S.board[j]=-1;const [x,y]=center(j);burst(x,y,COL[v],8)}
  else if(v===-3)sealHit(j,2,1)}
 S.cats++;earn(g);recalc();render([[at,'spawn']]);const [x,y]=center(at);burst(x,y,[80,100,62],40);sfx('boom');
 flt(x,y-10,n?`Charge! +${fmt(g)}`:'Charge!','big');slab.classList.remove('shake');void slab.offsetWidth;slab.classList.add('shake')}
function magnet(c,o){const t=S.board[o],far=S.board.map((v,j)=>v===t&&j!==o&&!near(j,o)?j:-1).filter(j=>j>=0);
 if(!far.length)return deny(o,'Nothing to pull');
 S.board[c]=-1;const slots=around(o).filter(j=>S.board[j]!==t&&(S.board[j]===-1||movable(S.board[j]))).sort((p,q)=>(S.board[q]===-1)-(S.board[p]===-1));
 const anim=[];for(const j of slots){const m=far.shift();if(m===undefined)break;S.board[m]=S.board[j];S.board[j]=t;anim.push([j,'pop'])}
 catUsed(o,-13);render(anim)}
function armEcho(i){S.board[i]=-1;S.echo++;catUsed(i,-12);updArmed();render()}
function updArmed(){const a=$('#armed');a.hidden=!S.echo;a.textContent=`ECHO ×${S.echo}`;a.title='Your next merge makes two'}

/* ===== sealed cells ===== */
function mkSeal(n,core){const r=Math.random();return{n,m:n,c:core?1:0,l:r<.4?'g':r<.65?'c':r<.82?'k':'o'}}
const sealKey=i=>{const s=S.seal[i];return s?`s${s.n}${s.c?'c':''}`:'s'};
function sealHTML(i){const s=S.seal[i]||{n:0,m:1,c:0};
 return`<div class="seal${s.c?' core':''}" title="${s.c?'Core seal: any merge counts':'Merge next to it to open'}"><b>${s.n}</b><span>${s.c?'ANY':'NEAR'}</span><i style="width:${(1-s.n/s.m)*100}%"></i></div>`}
function addSeals(k){const e=empties().filter(i=>i!==5&&i!==6);
 for(let q=0;q<k&&e.length;q++){const i=e.splice(Math.random()*e.length|0,1)[0];S.board[i]=-3;S.seal[i]=q===0?mkSeal(10+2*Math.min(S.depth,5),1):mkSeal(3+(q%2),0)}}
/* every merge: adjacent seals and core seals count down */
function sealTick(b){for(const k in S.seal){const j=+k;if(S.seal[k].c||near(j,b))sealHit(j,1)}}
function sealHit(j,n,quiet){const s=S.seal[j];if(!s)return;s.n-=n;if(s.n<=0)return openSeal(j);if(!quiet){const [x,y]=center(j);flt(x,y,'−'+n,'sm')}render()}
function openSeal(j){const s=S.seal[j];delete S.seal[j];S.sealsOpened++;if(s.c)S.coresOpened++;S.board[j]=-1;const [x,y]=center(j);let txt='';
 if(s.l==='c'){S.board[j]=rollCat();txt=catInfo(S.board[j])[1]+'!'}
 else if(s.l==='k'){S.keys++;txt='+1 crate key'}
 else if(s.l==='o'&&S.best>=2){const t=Math.max(lvl('deep'),S.best-2);S.board[j]=t;txt=NAMES[t]+'!';discover(t)}
 else{const g=Math.max(60,R*60);earn(g);txt='+'+fmt(g)}
 burst(x,y,[80,100,62],34);sfx('unseal');flt(x,y,'Unsealed! '+txt,'big');recalc();render([[j,'pop']])}
function sealInfo(i){const s=S.seal[i],[x,y]=center(i);flt(x,y,s.c?`${s.n} more merges, anywhere`:`Merge next to it ${s.n}× more`);sfx('tick')}
function fixSeals(){S.board.forEach((v,i)=>{if(v===-3&&!S.seal[i])S.board[i]=-1});for(const k in S.seal)if(S.board[k]!==-3)delete S.seal[k]}

/* ===== merchant orders ===== */
const ordersEl=$('#orders');
function genOrder(){const hi=Math.max(1,S.best-1),lo=Math.max(lvl('deep'),hi-3),two=hi>lo&&Math.random()<.45,items=[];
 for(let k=0;k<(two?2:1);k++){let t;do t=lo+(Math.random()*(hi-lo+1)|0);while(items.some(x=>x[0]===t));items.push([t,Math.min(4,Math.max(1,Math.round((hi-t+1)*(.7+Math.random()*.8)))),0])}
 items.sort((p,q)=>q[0]-p[0]);
 const val=items.reduce((a,[t,n])=>a+n*inc(t)*300,0)*(two?1.25:1)*(1+SB.orders),r=Math.random(),rw=r<.18?{k:two?2:1}:r<.4?{c:rollCat(),g:val*.4}:{g:val};
 const d=150+Math.random()*120+(two?60:0);S.orders.push({items,rw,t:d,d});buildOrders();ordersEl.lastElementChild.classList.add('new');sfx('geo')}
const rwHTML=rw=>[rw.c?`<span class="mini">${pieceCanvasHTML(rw.c)}</span>${catInfo(rw.c)[1]}`:'',rw.g?'+'+fmt(rw.g):'',rw.k?`+${rw.k} key${rw.k>1?'s':''}`:''].filter(Boolean).join(' · ');
const mmss=s=>{s=Math.ceil(s);return`${s/60|0}:${String(s%60).padStart(2,'0')}`};
function buildOrders(){ordersEl.hidden=!S.orders.length;
 ordersEl.innerHTML=S.orders.map((o,k)=>`<div class="order" data-o="${k}"><div class="oh"><span>Order</span><em>${mmss(o.t)}</em></div><div class="oi">${o.items.map(([t,n,h])=>`<span class="it${h>=n?' ok':''}" title="${NAMES[t]}"><span class="mini">${oreCanvasHTML(t)}</span><b>${h}/${n}</b></span>`).join('')}</div><div class="rw">[ ${rwHTML(o.rw)} ]</div><i class="ob"></i></div>`).join('');
 wantOrders()}
function wantOrders(){const t=drag&&drag.on?drag.v:sel>=0?S.board[sel]:null;
 [...ordersEl.children].forEach((el,k)=>{const o=S.orders[k];el.classList.toggle('want',t!==null&&t>=0&&!!o&&o.items.some(x=>x[0]===t&&x[2]<x[1]))})}
function deliver(i,k){const o=S.orders[k],t=S.board[i];if(!o||!(t>=0))return;const it=o.items.find(x=>x[0]===t&&x[2]<x[1]);
 const el=ordersEl.children[k],r=el.getBoundingClientRect();
 if(!it){flt(r.left+r.width/2,r.top+12,'Not on this order');sfx('deny');return render()}
 it[2]++;S.board[i]=-1;recalc();render();burst(r.left+r.width/2,r.top+r.height/2,COL[t],10);sfx('give');
 if(o.items.every(x=>x[2]>=x[1])){S.orders.splice(k,1);S.ordersDone++;const rw=o.rw;
  if(rw.g)earn(rw.g);if(rw.k)S.keys+=rw.k;
  if(rw.c){const e=empties();if(e.length){const j=e[Math.random()*e.length|0];S.board[j]=rw.c;render([[j,'spawn']])}else earn(rw.g*1.5)}
  burst(r.left+r.width/2,r.top+r.height/2,[80,100,62],40);sfx('order');flt(r.left+r.width/2,r.top+10,'Order filled! '+rwHTML(rw).replace(/<[^>]+>/g,''),'big');save()}
 buildOrders()}
function ordersTick(dt){S.orderT-=dt;
 if(S.orderT<=0){S.orderT=45+Math.random()*45;if(S.orders.length<SB.slots&&S.merges>=15&&S.best>=2)genOrder()}
 let gone=false;S.orders.forEach((o,k)=>{o.t-=dt;const el=ordersEl.children[k];if(!el)return;el.querySelector('.ob').style.width=Math.max(0,o.t/o.d)*100+'%';const e=el.querySelector('em'),s=mmss(Math.max(0,o.t));if(e.textContent!==s)e.textContent=s;if(o.t<=0)gone=true});
 if(gone){S.orders=S.orders.filter(o=>o.t>0);buildOrders()}}
ordersEl.addEventListener('click',e=>{const c=e.target.closest('.order');if(!c)return;unlock();
 if(sel>=0&&S.board[sel]>=0){const s=sel;sel=-1;deliver(s,+c.dataset.o)}else{const r=c.getBoundingClientRect();flt(r.left+r.width/2,r.top+12,'Drag a matching ore here');sfx('tick')}});
