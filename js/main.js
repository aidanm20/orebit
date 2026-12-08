/* ---------- loop ---------- */
let last=performance.now(),shown=0,uiT=0,saveT=0,geoT=35,autoT=0,floatT=0,secT=0,evT=90;
const goldEl=$('#gold'),fill=$('#barFill'),barEl=$('#bar'),lab=$('#barLab');
function loop(now){let dt=(now-last)/1000;last=now;if(dt>2){away(dt);dt=0}dt=Math.max(0,Math.min(dt,.25));
 earn(R*dt);
 const si=spawnInt(lvl('speed'));prog+=dt/si;if(prog>=1){if(spawn())prog=Math.min(prog-1,.99);else prog=1}
 if(lvl('auto')){autoT+=dt;if(autoT>=autoInt(lvl('auto'))){autoT=0;const by={};S.board.forEach((v,i)=>{if(v>=0&&v<MAX&&!(drag&&drag.i===i)&&i!==sel)(by[v]=by[v]||[]).push(i)});const t=Object.keys(by).map(Number).sort((a,b)=>a-b).find(t=>by[t].length>1);if(t!==undefined)merge(by[t][0],by[t][1],1)}}
 geoT-=dt;if(geoT<=0){geoT=(40+Math.random()*50)*.93**lvl('lucky')/(1+.1*rv('canary')+SB.geo);geode()}
 for(const i in geoExp)if(now>geoExp[i]){if(S.board[i]===-2){S.board[i]=-1;render()}delete geoExp[i]}
 ordersTick(dt);skyFrame(now);
 if(comboT>0){comboT-=dt;$('#comboBar').style.width=Math.max(0,comboT/comboWin())*100+'%';if(comboT<=0){$('#combo').classList.remove('on');combo=0}}
 if(ev){ev.t-=dt;$('#evBar').style.width=Math.max(0,ev.t/ev.d)*100+'%';if(ev.t<=0)endEvent()}else{evT-=dt;if(evT<=0){evT=150+Math.random()*120;startEvent()}}
 floatT-=dt;if(floatT<=0&&R>0){floatT=.7;const o=S.board.map((v,i)=>v>=0?i:-1).filter(i=>i>=0&&!(drag&&drag.i===i));if(o.length){const i=o[Math.random()*o.length|0],[x,y]=center(i);flt(x,y-14,'+'+fmt(inc(S.board[i])),'sm')}}
 shown+=(S.gold-shown)*Math.min(1,dt*9);if(Math.abs(S.gold-shown)<.5)shown=S.gold;goldEl.textContent=fmt(Math.floor(shown));
 const full=!empties().length;fill.style.width=Math.min(prog,1)*100+'%';barEl.classList.toggle('full',full&&prog>=1);
 uiT-=dt;if(uiT<=0){uiT=.25;upd();lab.textContent=full&&prog>=1?'Board full, merge to make room':'Next ore in '+Math.max(0,(1-prog)*si).toFixed(1)+'s'}
 secT-=dt;if(secT<=0){secT=1;checkAch();if(S.dayClaimed!==today()&&shownDay!==today()){shownDay=today();dailyCard()}}
 saveT+=dt;if(saveT>5){saveT=0;save()}
 Art.tick(now);
 cx.clearRect(0,0,innerWidth,innerHeight);parts=parts.filter(p=>p.l>0);cx.lineCap='round';
 for(const p of parts){p.x+=p.vx*dt*60;p.y+=p.vy*dt*60;p.vy+=.26*dt*60;p.l-=dt*1.4;const k=p.z*.9,sp=Math.hypot(p.vx,p.vy)||1;
  cx.strokeStyle=`rgba(${p.c},${Math.max(0,p.l)})`;cx.lineWidth=p.z>4.5?1.6:1;cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(p.x-p.vx/sp*k*(1+sp*.25),p.y-p.vy/sp*k*(1+sp*.25));cx.stroke()}
 requestAnimationFrame(loop)}
let shownDay='';
addEventListener('visibilitychange',()=>{if(document.hidden)save()});addEventListener('pagehide',save);

/* ---------- start ---------- */
load();
{const [c,r]=dims();if(S.board.length!==c*r)newBoard()}
fixSeals();skyCalc();S.board.forEach((v,i)=>{if(v===-2)geoExp[i]=performance.now()+20000});
S.best=Math.max(S.best,...S.board);S.bookBest=Math.max(S.bookBest,S.best);
if(S.mute)$('#sndWave').style.display='none';
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}   // ask the browser not to evict the save
$('#curN').textContent=CUR;$('.purse').dataset.cur=CURC.toUpperCase()+' // RESERVE';
applyBiome();recalc();render();buildShop();buildOrders();updArmed();
const gone=(Date.now()-S.last)/1000;shown=S.gold;if(gone>5)away(gone);
requestAnimationFrame(loop);
