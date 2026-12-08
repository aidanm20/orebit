/* ---------- welcome + how to play ----------
   Tut.welcome(): "Is this your first time playing?" -> Yes runs the walkthrough, No closes.
   Tut.run(): the walkthrough itself (also opened from the menu's "How to play").
   Every step has a live picture made with the game's own art, and the middle step previews where the game ends up,
   since it takes a few minutes before things get flashy. */
const Tut=(()=>{
 const root=$('#tut'),box=$('#tcard'),RC=['#9aa0aa','#4dd2ff','#c77dff','#ffc83d'];
 const cv=k=>`<canvas class="oc" data-k="${k}" aria-hidden="true"></canvas>`;
 const pickRelic=r=>{const p=RELICS.filter(q=>q[3]===r);return p[Math.random()*p.length|0]};
 const tile=q=>`<div class="tt" style="--rc:${RC[q[3]]}"><div>${relicHTML(q)}</div><small style="color:${RC[q[3]]}">${RAR[q[3]][0]}</small></div>`;
 const STYLES=STARS.map(s=>s[0]);

 const STEPS=[
  {t:'Mine and merge',p:'Ore drops onto the board. Drag one onto a matching ore (or tap one, then the other) to merge them into the next tier. Press <b>Dig</b> to make the next one drop sooner.',
   v:()=>`<div class="tv mg"><div class="a">${oreHTML(0)}</div><div class="b">${oreHTML(0)}</div><div class="r">${oreHTML(1)}</div><i></i></div>`},
  {t:'Every ore earns',p:`Each ore on the board pays ${CUR} every second, and every tier pays <b>3× more</b> than the one below. Spend ${CUR} in the <b>Shop</b> on faster digging, richer veins and more room.`,
   v:()=>`<div class="tv er">${[0,1,2,3,4,5].map(k=>`<div class="ec"><div class="ez">${oreHTML(k)}</div><b>+${3**k}</b></div>`).join('')}</div><p class="cap">${CUR} per second</p>`},
  {t:'Where this is going',p:'It starts small, and it gets spectacular. A little way in you will be merging glowing gems, growing stars of your own and collecting legendary relics.',
   v:()=>{const leg=RELICS.filter(q=>q[3]===3).sort(()=>Math.random()-.5).slice(0,5);
    return`<div class="tv sc"><div class="trow"><em>Stars</em>${STYLES.map((s,i)=>`<div class="zz">${cv(`s:${s}:6`)}</div>`).join('')}</div><div class="trow"><em>Ores</em>${[14,15,16,17,18,19].map(k=>`<div class="zz">${oreCanvas(k)}</div>`).join('')}</div><div class="trow"><em>Relics</em>${leg.map(q=>`<div class="zz">${relicHTML(q)}</div>`).join('')}</div></div>`}},
  {t:'Combos, geodes, catalysts',p:'Merge again within two seconds to chain a <b>combo</b>. Tap <b>geodes</b> before they fade for treasure. The lime symbols are <b>catalysts</b>: tools with special powers.',
   v:()=>`<div class="tv ex"><div class="tit"><div class="cmb"><b>×4</b></div><small>Combo</small></div><div class="tit"><div class="iz">${geoHTML}</div><small>Geode</small></div>${CATS.map(c=>`<div class="tit"><div class="iz">${catHTML(c[0])}</div><small>${c[1]}</small></div>`).join('')}</div>`},
  {t:'Relics',p:'Buy glass crates in the <b>Relics</b> tab and <b>hold the crate</b> to charge it. Every relic is a permanent boost, and duplicates level them up. Rarer ones are worth the wait.',
   v:()=>`<div class="tv trl"><div class="iz tbig">${crateHTML}</div><span>→</span>${[1,2,3].map(r=>tile(pickRelic(r))).join('')}</div>`},
  {t:'Light your sky',p:'Open the <b>Sky</b> tab to found stars, level them up and link them into constellations. Patterns and moons add big bonuses to everything.',
   v:()=>{const P=[[42,100,'poly',4],[102,40,'stel',5],[162,104,'solar',6],[222,44,'neb',5],[270,100,'gyro',5]],L=[[0,1],[1,2],[2,3],[3,4],[2,4]];
    return`<div class="tv sk"><svg viewBox="0 0 300 160" aria-hidden="true">${L.map(([a,b])=>`<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}"/>`).join('')}</svg>${P.map(([x,y,s,l])=>`<div class="sp" style="left:${x/3}%;top:${y/1.6}%">${cv(`s:${s}:${l}`)}</div>`).join('')}</div>`}},
  {t:'Go Supernova',p:'Make the target ore and light enough stars, then go <b>Supernova</b>. You start over in a brand new star system, but you keep your relics and earn <b>Stardust</b> that boosts your income for good.',
   v:()=>`<div class="tv nv"><i></i><i></i><i></i><div class="hrt">${oreHTML(19)}</div></div><div class="tchips">${BIOMES.slice(0,4).map(b=>`<span style="color:hsl(${b[1]} 75% 68%)">${b[0]}</span>`).join('<em>→</em>')}<em>→</em>…</div>`},
 ];
 const oreCanvas=k=>`<canvas class="oc" data-k="o${k}" aria-hidden="true"></canvas>`;
 let i=0;
 const open=()=>{root.classList.add('on');root.setAttribute('aria-hidden','false')};
 const close=()=>{root.classList.remove('on');root.setAttribute('aria-hidden','true');box.innerHTML='';removeEventListener('keydown',key)};
 const show=html=>{box.innerHTML=html;box.style.animation='none';void box.offsetWidth;box.style.animation=''};
 function welcome(){
  const s=STYLES[Math.random()*STYLES.length|0];
  show(`<div class="tv wl">${cv(`s:${s}:6`)}</div><small>Welcome</small><h2>Orebit</h2><p>Is this your first time playing?</p><div class="row col"><button class="btn" data-yes>Yes, show me</button><button class="btn q" data-no>No, let me in</button></div>`);
  open();addEventListener('keydown',key)}
 function render(){const s=STEPS[i],last=i===STEPS.length-1;
  show(`<button class="tskip" data-no aria-label="Skip the tutorial">Skip</button>${s.v()}<small>${i+1} of ${STEPS.length}</small><h2>${s.t}</h2><p>${s.p}</p><div class="tdots">${STEPS.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('')}</div><div class="row">${i?'<button class="btn q" data-back>Back</button>':''}<button class="btn" data-next>${last?'Start mining':'Next'}</button></div>`)}
 function run(){i=0;open();addEventListener('keydown',key);render()}
 function key(e){if(!root.classList.contains('on'))return;if(e.key==='Escape')close();else if(box.querySelector('[data-next]')){if(e.key==='ArrowRight'||e.key==='Enter')next();else if(e.key==='ArrowLeft'&&i){i--;render()}}}
 const next=()=>{if(i>=STEPS.length-1){close();try{sfx('buy')}catch(e){}}else{i++;render()}};
 box.addEventListener('click',e=>{
  if(e.target.closest('[data-yes]')){unlock();run();return}
  if(e.target.closest('[data-no]')){close();return}
  if(e.target.closest('[data-next]')){unlock();next();return}
  if(e.target.closest('[data-back]')){if(i){i--;render()}}});
 return{welcome,run,close}})();
