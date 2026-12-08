/* ---------- board ---------- */
const board=$('#board'),slab=$('#slab');
let R=0,sel=-1,drag=null,ghost=null,geoExp={},prog=0,combo=0,comboT=0,builtFor='';
const dims=()=>SIZES[lvl('size')];
function recalc(){let r=0;S.board.forEach(v=>{if(v>=0)r+=3**v*tierMul(v)});R=r*mult();$('#rate').textContent=fmt(R)}
function empties(){const e=[];S.board.forEach((v,i)=>{if(v===-1)e.push(i)});return e}
function render(anim){const [c]=dims();if(sel>=0&&!movable(S.board[sel]))sel=-1;
 const sig=c+'x'+S.board.length;if(builtFor!==sig){builtFor=sig;board.style.gridTemplateColumns=`repeat(${c},minmax(0,1fr))`;board.style.gap=c>5?'6px':'8px';board.innerHTML=S.board.map((_,i)=>`<div class="cell" data-i="${i}" data-v="x"></div>`).join('')}
 const dOn=drag&&drag.on,hv=dOn?drag.v:sel>=0?S.board[sel]:null,hi=dOn?drag.i:sel;
 S.board.forEach((v,i)=>{const el=board.children[i],key=v===-3?sealKey(i):String(v);if(el.dataset.v!==key){el.dataset.v=key;el.innerHTML=pieceHTML(v,i)}
  el.classList.toggle('sel',i===sel);el.classList.toggle('hint',hv!==null&&i!==hi&&(isCat(hv)?(hv===-10&&v>=0&&v<=S.best-2)||(hv===-13&&v>=0):v===hv&&v<MAX));const o=el.firstElementChild;if(o&&movable(v))o.classList.toggle('drag',!!(dOn&&drag.i===i))});
 if(anim)for(const [i,cl] of anim){const o=board.children[i]&&board.children[i].firstElementChild;if(o){o.classList.remove('pop','spawn');void o.offsetWidth;o.classList.add(cl)}}
 wantOrders();tip()}
const T=()=>'';
function tip(){const b=S.board;$('#tip').textContent=S.merges===0?'Drag one ore onto a matching one to merge them':S.merges<6?'Merge again within 2 seconds to build a combo':b.includes(-2)?'A geode appeared! Tap it before it fades':
 !S.cats&&b.some(isCat)?(c=>c[1]+': '+c[2])(catInfo(b.find(isCat))):!S.sealsOpened&&b.includes(-3)?'Merge next to a sealed cell to crack it open':!S.ordersDone&&S.orders.length?'Drag ores onto an order to fill it':''}
function center(i){const r=board.children[i].getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]}
function discover(t){if(t>S.best)S.best=t;if(t>S.bookBest){S.bookBest=t;modal(()=>({html:`<div class="big"><div class="rays"></div>${oreHTML(t)}</div><small>New ore discovered · tier ${t+1}</small><h2>${NAMES[t]}</h2><p>Each one earns ${fmt(inc(t))} ${CUR} every second.</p><button class="btn" data-x>Beautiful</button>`}));sfx('disc',t)}}
function place(i,t,cl){S.board[i]=t;recalc();render([[i,cl]]);discover(t)}
function spawn(){const e=empties();if(!e.length)return false;const i=e[Math.random()*e.length|0];let t=lvl('deep');
 if(Math.random()<catChance()){S.board[i]=rollCat();render([[i,'spawn']]);sfx('spawn');return true}const r=Math.random();
 if(r<.04*rv('echo'))t+=2;else if(r<.04*rv('echo')+lvl('rich')*.06+rv('chisel')*.03+SB.rich)t++;place(i,Math.min(t,MAX),'spawn');sfx('spawn');return true}
function earn(g){S.gold+=g;S.runGold+=g;S.total+=g}
function merge(a,b,auto){let t=S.board[a]+1,jumped=false;
 if(t<MAX&&Math.random()<.03*rv('dyn')+(ev&&ev.id==='lucky'?.25:0)){t++;jumped=true}
 S.board[a]=-1;S.board[b]=t;S.merges++;
 if(!auto){combo=comboT>0?combo+1:1;comboT=comboWin();if(combo>S.bestCombo)S.bestCombo=combo;if(combo>1){const cb=$('#combo');$('#comboN').textContent='×'+combo;cb.classList.add('on');cb.classList.remove('bump');void cb.offsetWidth;cb.classList.add('bump')}}
 const cm=!auto&&combo>1?1+(combo-1)*.5*(1+.5*rv('wheel'))*(setDone(1)?2:1)*(1+SB.comboPay):1,g=inc(t)*2*(1+.5*rv('sack')+SB.merge)*cm;earn(g);
 if(Math.random()<.05*rv('ratio')&&t>=1){S.board[a]=t-1}
 if(!auto&&S.echo>0){S.echo--;S.board[a]=t;updArmed();const [ex,ey]=center(a);flt(ex,ey,'Echo!','big')}
 sealTick(b);
 recalc();render(S.board[a]>=0?[[b,'pop'],[a,'spawn']]:[[b,'pop']]);
 const [x,y]=center(b);burst(x,y,COL[t],12+t*2+(cm>1?combo*3:0));flt(x,y-10,(jumped?'Jump! ':'')+'+'+fmt(g),t>=7||cm>1?'big':'');sfx('merge',t,auto,combo);
 if(t>=9||combo>=5){slab.classList.remove('shake');void slab.offsetWidth;slab.classList.add('shake')}
 discover(t)}
function act(a,b){const va=S.board[a],vb=S.board[b];
 if(isCat(va)||isCat(vb))return catAct(a,b);
 if(vb===-3){sealInfo(b);return render()}
 if(vb===va&&va<MAX)return merge(a,b);
 if(vb===va){const [x,y]=center(b);flt(x,y,'Top tier!');sfx('deny')}
 else if(vb===-1){S.board[b]=va;S.board[a]=-1;sfx('move')}
 else if(vb>=0){S.board[a]=vb;S.board[b]=va;sfx('move')}
 render()}
function crack(i){S.board[i]=-1;delete geoExp[i];S.geodes++;const L=lvl('lucky'),[x,y]=center(i);burst(x,y,[280,90,70],34);sfx('crack');const r=Math.random();
 if(r<.08){S.keys++;flt(x,y,'Geode! +1 crate key','big');render();toast('<b>Lucky!</b> A geode held a crate key')}
 else if(r<.16&&S.merges>=8){S.board[i]=rollCat();flt(x,y,'Geode! '+catInfo(S.board[i])[1],'big');render([[i,'pop']])}
 else if(r<.66||S.best<3){const g=Math.max(25,R*8*(1+L*.25)*(1+.4*rv('pouch')));earn(g);flt(x,y,'Geode! +'+fmt(g),'big');render()}
 else{const t=Math.max(lvl('deep'),S.best-4-(Math.random()<.6?1:0)-(Math.random()<.3?1:0));flt(x,y,'Geode! '+NAMES[t],'big');place(i,t,'pop')}}
function resize(o,n){const [oc2,orr]=SIZES[o],[nc,nr]=SIZES[n],b=Array(nc*nr).fill(-1),ns={};
 for(let y=0;y<nr;y++)for(let x=0;x<nc;x++){const j=y*nc+x;if(x<oc2&&y<orr){const k=y*oc2+x,v=S.board[k];b[j]=v===-2?-1:v;if(v===-3)ns[j]=S.seal[k]}else{b[j]=-3;ns[j]=mkSeal(2+n,0)}}
 S.board=b;S.seal=ns;geoExp={};sel=-1}
function newBoard(){const [c,r]=dims();S.board=Array(c*r).fill(-1);S.seal={};S.board[5]=0;S.board[6]=0;geoExp={};addSeals(S.descends?3:2)}
function geode(){const e=empties();if(!e.length)return;const i=e[Math.random()*e.length|0];S.board[i]=-2;geoExp[i]=performance.now()+20000;render([[i,'spawn']]);sfx('geo')}

/* ---------- input ---------- */
const cellAt=(x,y)=>{const el=document.elementFromPoint(x,y);return el&&el.closest?el.closest('#board .cell'):null};
board.addEventListener('pointerdown',e=>{unlock();const c=e.target.closest('.cell');if(!c)return;e.preventDefault();const i=+c.dataset.i,v=S.board[i];
 if(v===-2)return crack(i);
 if(v===-3){if(sel>=0){const s=sel;sel=-1;return act(s,i)}return sealInfo(i)}
 if(v===-1){if(sel>=0){const s=sel;sel=-1;act(s,i)}return}
 drag={i,v,x:e.clientX,y:e.clientY,on:false}});
addEventListener('pointermove',e=>{if(!drag)return;
 if(!drag.on&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6){drag.on=true;sel=-1;const w=board.children[drag.i].getBoundingClientRect().width;ghost=document.createElement('div');ghost.className='ghost';ghost.style.width=ghost.style.height=w*.9+'px';ghost.innerHTML=pieceCanvasHTML(drag.v);document.body.appendChild(ghost);render();sfx('lift')}
 if(drag.on){ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'}});
addEventListener('pointerup',e=>{if(!drag)return;const d=drag;drag=null;
 if(d.on){ghost.remove();ghost=null;const c=cellAt(e.clientX,e.clientY);if(S.board[d.i]!==d.v)return render();
  const oe=document.elementFromPoint(e.clientX,e.clientY),od=oe&&oe.closest&&oe.closest('#orders .order');if(od&&d.v>=0)return deliver(d.i,+od.dataset.o);
  if(c&&+c.dataset.i!==d.i)act(d.i,+c.dataset.i);else render()}
 else{if(sel===-1){if(d.v===-12)return armEcho(d.i);sel=d.i;sfx('lift')}else if(sel===d.i)sel=-1;else{const s=sel;sel=-1;return act(s,d.i)}render()}});
addEventListener('pointercancel',()=>{if(ghost){ghost.remove();ghost=null}drag=null;render()});
$('#pick').addEventListener('click',()=>{unlock();const r=$('#pick').getBoundingClientRect();if(!empties().length){flt(r.left+r.width/2,r.top,'Board full!');sfx('deny');return}prog+=.34*(1+.15*rv('boots'));sfx('dig');burst(r.left+r.width/2,r.top+8,[S.depth*40,60,80],6)});
