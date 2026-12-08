/* ---------- panels ---------- */
const coinI='';
function buildShop(){$('#shop').innerHTML=UPS.map(u=>{const l=lvl(u.id),m=l>=u.max;return`<div class="up"><div class="ic"><svg viewBox="0 0 24 24">${ICON[u.id]}</svg></div><div><h3>${u.n}</h3><p>${u.d}</p><div class="lvl">${u.v(l)}${m?'':` → <em>${u.v(l+1)}</em>`}</div></div><button class="btn" data-up="${u.id}" ${m?'disabled':''}>${m?'Maxed':fmt(u.c(l))}</button></div>`}).join('')}
$('#shop').addEventListener('click',e=>{const b=e.target.closest('[data-up]');if(!b||b.disabled)return;unlock();const u=UPS.find(x=>x.id===b.dataset.up),l=lvl(u.id);if(l>=u.max)return;const c=u.c(l);if(S.gold<c)return;
 S.gold-=c;shown=S.gold;S.up[u.id]=l+1;if(u.id==='size')resize(l,l+1);recalc();render();buildShop();sfx('buy');const r=b.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,[S.depth*40+200,90,75],14);save()});
function buildRelics(){const own=RELICS.filter(q=>rv(q[0])).length;
 $('#relics').innerHTML=`<div class="crate"><div class="art">${crateHTML}</div><div><h3>Glass crate</h3><p>Holds one random relic. Duplicates level a relic up, to level ${RMAX}. You own ${own} of ${RELICS.length}.</p><div class="row"><button class="btn" id="buyCrate"></button><button class="btn q" id="useKey"></button></div><div class="odds">${RAR.map((r,i)=>`<b class="r${i} rtxt">${r[0]}</b> ${r[1]}%`).join(' · ')}</div></div></div>`+
 SETS.map((s,k)=>{const n=RELICS.filter(q=>q[2]===k&&rv(q[0])).length;return`<div class="set${setDone(k)?' done':''}"><h4>${s[0]}<span>${n}/6</span></h4><div class="bon">${setDone(k)?'Complete: ':'Collect all 6: '}${s[1]}</div><div class="slots">${RELICS.filter(q=>q[2]===k).map(q=>{const l=rv(q[0]);return`<div class="rl r${q[3]}${l?'':' no'}" data-rl="${q[0]}" title="${l?q[1]+': '+q[4](l):RAR[q[3]][0]+' relic'}">${relicHTML(q)}${l?`<span class="lv">${l}</span>`:''}<b>${l?q[1]:'?'}</b></div>`}).join('')}</div></div>`}).join('');updRelics()}
function updRelics(){const b=$('#buyCrate'),k=$('#useKey');if(!b)return;const c=crateCost();b.textContent='Open · '+fmt(c);b.disabled=S.gold<c;k.textContent=`Use key · ${S.keys}`;k.disabled=S.keys<1}
$('#relics').addEventListener('click',e=>{unlock();if(e.target.closest('#buyCrate')){const c=crateCost();if(S.gold<c)return;S.gold-=c;shown=S.gold;S.bought++;openCrate(0,c)}
 else if(e.target.closest('#useKey')){if(S.keys<1)return;S.keys--;openCrate(0)}
 else{const r=e.target.closest('[data-rl]');if(r){const q=RELICS.find(x=>x[0]===r.dataset.rl),l=rv(q[0]);toast(l?`<b>${q[1]}</b> · level ${l}: ${q[4](l)}`:`<b>Unknown ${RAR[q[3]][0].toLowerCase()} relic</b> · open crates to find it`)}}});
function roll(minR){let x=Math.random()*100,r=0;for(;r<3;r++){if(x<RAR[r][1])break;x-=RAR[r][1]}r=Math.max(r,minR||0);const pool=RELICS.filter(q=>q[3]===r);return pool[Math.random()*pool.length|0]}
function openCrate(minR,paid){S.crates++;const q=roll(minR),before=rv(q[0]),setBefore=setDone(q[2]);let refund=0;
 if(before>=RMAX){refund=paid?paid*.5:Math.max(100,R*60);earn(refund)}else S.relics[q[0]]=before+1;
 const l=rv(q[0]),nowSet=!setBefore&&setDone(q[2]);recalc();save();
 const reveal=()=>{crateFlash(q[3]);card.innerHTML=`<div class="big r${q[3]}"><div class="rays"></div>${relicHTML(q)}</div><small class="r${q[3]} rtxt">${RAR[q[3]][0]} relic · ${SETS[q[2]][0]}</small><h2>${q[1]}</h2><p>${refund?`Already at max level. Melted down for ${fmt(refund)} ${CUR}.`:before?`Level ${before} → <b style="color:#fff">${l}</b>. ${q[4](l)}.`:`New! ${q[4](l)}.`}${nowSet?`<br><b style="color:#fff">Set complete: ${SETS[q[2]][1]}!</b>`:''}</p><div class="row">${S.keys?`<button class="btn q" data-again>Open another · ${S.keys} key${S.keys>1?'s':''}</button>`:''}<button class="btn" data-x>Keep it</button></div>`;
  mLock=0;const r=card.querySelector('.big').getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,[[215,30,80],[195,95,70],[280,90,75],[42,100,65]][q[3]],30+q[3]*25);sfx('reveal',q[3]);if(nowSet)toast(`<b>${SETS[q[2]][0]} complete!</b> ${SETS[q[2]][1]}`);buildRelics()};
 modal(()=>({html:ritualHTML(),lock:1,run:()=>crateRitual(q[3],reveal)}))}
function buildGoals(){const st=S.streak,claimed=S.dayClaimed===today(),pos=claimed?(st-1)%7:(S.dayClaimed===yday()?st:0)%7;
 $('#goals').innerHTML=`<div class="streak"><h3>${st?`${st}-day streak`:'Start a streak'}</h3><p>${claimed?'Come back tomorrow to keep it going. Miss a day and it resets.':'Today\'s reward is ready.'}</p><div class="days">${DAILY.map((d,i)=>`<div class="day${i<pos||(claimed&&i===pos)?' got':''}${i===pos?' now':''}"><b>Day ${i+1}</b>${d[0]}</div>`).join('')}</div>${claimed?'':'<div style="margin-top:12px"><button class="btn" id="claimBtn">Claim today\'s reward</button></div>'}</div>
 <p class="sec">Achievements · ${Object.keys(S.ach).length} of ${ACH.length}. Each one gives crate keys.</p><div class="list">${ACH.map((a,i)=>`<div class="ach${S.ach[i]?' done':''}"><div class="ck">${S.ach[i]?'<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>':''}</div><div><b>${a[0]}</b><span>${a[1]}</span></div><em>+${a[3]} key${a[3]>1?'s':''}</em></div>`).join('')}</div>`}
$('#goals').addEventListener('click',e=>{if(e.target.closest('#claimBtn'))claimDaily()});
function buildBook(){$('#bookHead').textContent=`Found ${S.bookBest+1} of ${NAMES.length} ores. Each tier earns 3× the one before it.`;
 $('#bookGrid').innerHTML=NAMES.map((n,t)=>t<=S.bookBest?`<div class="co">${oreHTML(t)}<b>${n}</b><span>${fmt(inc(t))}/s</span></div>`:`<div class="co lock">${oreHTML(t)}<b>???</b><span>Tier ${t+1}</span></div>`).join('')}
let tab='shop';
$$('.tab').forEach(b=>b.addEventListener('click',()=>{tab=b.dataset.tab;$$('.tab').forEach(x=>x.classList.toggle('on',x===b));['shop','relics','goals','book'].forEach(id=>$('#'+id).hidden=id!==tab);({shop:buildShop,relics:buildRelics,goals:buildGoals,book:buildBook})[tab]();upd()}));
function upd(){let any=false;$$('#shop [data-up]').forEach(b=>{const u=UPS.find(x=>x.id===b.dataset.up),l=lvl(u.id);if(l>=u.max)return;const ok=S.gold>=u.c(l);b.disabled=!ok;if(ok)any=true});
 if(tab==='shop'&&!$$('#shop [data-up]').length)buildShop();
 updRelics();
 $('#dot-shop').classList.toggle('on',tab!=='shop'&&UPS.some(u=>lvl(u.id)<u.max&&S.gold>=u.c(lvl(u.id))));
 $('#dot-relics').classList.toggle('on',tab!=='relics'&&(S.keys>0||S.gold>=crateCost()));
 $('#dot-goals').classList.toggle('on',tab!=='goals'&&S.dayClaimed!==today());
 const d=$('#depth'),ok=novaReady(),b=biome();$('#dName').textContent=`System ${S.depth} · ${b[0]}`;
 $('#dGoal').textContent=ok?`Ready! Go Supernova for +${fmt(novaGain())} stardust (+1% income each, forever)`:`Make ${NAMES[need()]} ${S.best>=need()?'✓':`(best ${NAMES[S.best]})`} and light ${starNeed()} stars (${S.stars.length}/${starNeed()}) to go Supernova`;
 $('#dBtn').disabled=!ok;d.classList.toggle('ready',ok);
 const st=$('#shardTag');st.hidden=!S.shards;st.textContent=`${fmt(S.shards)} stardust · ×${fmt(1+.01*S.shards)}`;skyUpd()}
function applyBiome(){const b=biome(),r=document.documentElement.style;r.setProperty('--h1',b[1]);r.setProperty('--h2',b[2]);$('#biomeName').textContent='· '+b[0]}

/* ---------- modal queue ---------- */
const ov=$('#ov'),card=$('#card');let mq=[],mOpen=false,mLock=0;
function modal(f){mq.push(f);if(!mOpen)setTimeout(nextModal,mq.length>1?0:300)}
function nextModal(){if(mOpen||!mq.length)return;const r=mq.shift()();mOpen=true;mLock=r.lock||0;card.innerHTML=r.html;ov.classList.add('on');card.style.animation='none';void card.offsetWidth;card.style.animation='';if(r.run)r.run()}
function closeModal(){ov.classList.remove('on');mOpen=false;setTimeout(nextModal,200)}
ov.addEventListener('click',e=>{if(mLock)return;
 if(e.target.closest('[data-x]'))return closeModal();
 if(e.target.closest('[data-again]')){if(S.keys<1)return;S.keys--;mOpen=false;openCrate(0);return}
 if(e.target.closest('[data-help]')){closeModal();setTimeout(()=>Tut.run(),250);return}
 if(e.target.closest('[data-claim]')){claimDaily();return}
 if(e.target.closest('[data-desc]')){descend();return}
});
function dailyCard(){const claimed=S.dayClaimed===today();if(claimed)return;const st=S.dayClaimed===yday()?S.streak+1:1,d=DAILY[(st-1)%7];
 modal(()=>({html:`<small>Daily reward</small><h2>Day ${st}${st>1?' streak':''}</h2><div class="days" style="margin:14px 0 18px">${DAILY.map((x,i)=>`<div class="day${i<(st-1)%7?' got':''}${i===(st-1)%7?' now':''}"><b>${i+1}</b>${x[0]}</div>`).join('')}</div><button class="btn" data-claim>Claim ${d[0]}</button>`}))}
function claimDaily(){if(S.dayClaimed===today())return;S.streak=S.dayClaimed===yday()?S.streak+1:1;S.dayClaimed=today();const d=DAILY[(S.streak-1)%7][1];
 if(mOpen&&card.querySelector('[data-claim]'))closeModal();
 if(d.k){S.keys+=d.k;toast(`<b>+${d.k} crate key${d.k>1?'s':''}</b> · day ${S.streak} reward`)}
 if(d.g){const g=Math.max(500,R*d.g);earn(g);toast(`<b>+${fmt(g)} ${CUR}</b> · day ${S.streak} reward`)}
 if(d.e)setTimeout(()=>openCrate(2),300);
 sfx('buy');save();if(tab==='goals')buildGoals();upd()}
/* ---------- Supernova (the reset; replaces Descend) ---------- */
const novaReady=()=>S.best>=need()&&S.stars.length>=starNeed();
const novaGain=()=>shardGain();
function novaPrompt(){if(!novaReady())return;const g=novaGain(),nb=BIOMES[S.depth%BIOMES.length];
 modal(()=>({html:`<small>System ${S.depth} → ${S.depth+1}</small><h2>Go Supernova?</h2><p>Your sky collapses into stardust and you start again in <b style="color:#fff">${nb[0]}</b>, stronger for good.</p><ul class="rs"><li><span>You gain</span><b>+${fmt(g)} stardust (+${fmt(g)}% income)</b></li><li><span>You keep</span><b>Relics, keys, ore book, achievements, each style's best level</b></li><li><span>Resets</span><b>${CURC}, board, shop, stars and links</b></li></ul><div class="row"><button class="btn q" data-x>Not yet</button><button class="btn" data-desc>Supernova</button></div>`}))}
$('#dBtn').addEventListener('click',()=>{unlock();novaPrompt()});
function descend(){if(!novaReady())return closeModal();const g=novaGain();S.shards+=g;S.depth++;S.descends++;S.gold=0;S.runGold=0;S.up={};S.best=0;shown=0;prog=0;combo=0;comboT=0;S.orders=[];S.echo=0;
 S.stars=[];S.links=[];skySel=null;skyCalc();setView('mine');newBoard();buildOrders();updArmed();applyBiome();recalc();render();buildShop();closeModal();
 sfx('nova');burst(innerWidth/2,innerHeight/3,[80,100,62],60);burst(innerWidth/2,innerHeight/3,[biome()[1],90,70],60);toast(`<b>Welcome to ${biome()[0]}</b> · +${fmt(g)} stardust`);save();upd()}
$('#menuBtn').addEventListener('click',()=>openMenu());
function toggleSnd(){S.mute=!S.mute;$('#sndWave').style.display=S.mute?'none':'';save()}
$('#sndBtn').addEventListener('click',()=>{unlock();toggleSnd()});
function away(sec){sec=Math.min(sec,8*3600);const L=lvl('crew'),pct=crewPct(L)/100,g=R*sec*pct;earn(g);let n=0;
 if(pct>0){const k=Math.min(empties().length,Math.floor(sec/spawnInt(lvl('speed'))));for(;n<k;n++)spawn()}
 if(sec<60)return;shown=S.gold;
 modal(()=>({html:pct?`<h2>Welcome back</h2><p>You were gone ${fmtT(sec)}. Your night shift mined <b style="color:#fff">${fmt(g)} ${CUR}</b>${n?` and dug up ${n} ore`:''}.</p><button class="btn" data-x>Collect</button>`:`<h2>Welcome back</h2><p>Your mine sat quiet for ${fmtT(sec)}. Hire the <b style="color:#fff">Night Shift</b> in the shop to keep earning while you're away.</p><button class="btn" data-x>Got it</button>`}))}
function checkAch(){ACH.forEach((a,i)=>{if(!S.ach[i]&&a[2](S)){S.ach[i]=1;S.keys+=a[3];toast(`<b>Achievement: ${a[0]}</b> · +${a[3]} crate key${a[3]>1?'s':''}`);sfx('ach');if(tab==='goals')buildGoals()}})}
function toast(h){const d=document.createElement('div');d.className='toast gl';d.innerHTML=h;const tb=$('#toasts');tb.appendChild(d);while(tb.children.length>3)tb.firstElementChild.remove();setTimeout(()=>d.remove(),3300)}

/* ---------- events ---------- */
function startEvent(){const e=EVENTS[Math.random()*EVENTS.length|0],dur=e[3]*(1+.2*rv('glass')+SB.evt);ev={id:e[0],t:dur,d:dur};S.events++;
 $('#evN').textContent=e[1];$('#evD').textContent=e[2];$('#ev').hidden=false;sfx('event');if(e[0]==='swarm')for(let k=0;k<3;k++)setTimeout(geode,k*400);recalc()}
function endEvent(){ev=null;$('#ev').hidden=true;recalc()}
