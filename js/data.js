const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
/* ---------- data ---------- */
/* player preferences: their own key, so Reset progress and Import never touch them */
const PREF_KEY='orebit-prefs',PREFS=(()=>{const d={vol:.8,motion:'auto',fx:'full'};try{Object.assign(d,JSON.parse(localStorage.getItem(PREF_KEY))||{})}catch(e){}return d})();
const savePrefs=()=>{try{localStorage.setItem(PREF_KEY,JSON.stringify(PREFS))}catch(e){}};
/* the currency's display name (the save field is still S.gold, so old saves keep working) */
const CUR='nuggets',CURC='Nuggets';
const NAMES=['Stardust','Carbon','Rust','Meteoric Iron','Lunar Silver','Solar Gold','Cobalt','Nebulite','Sunstone','Redshift','Cryonite','Aurorite','Starglass','Ion Crystal','Plasmite','Flarestone','Neutronium','Magnetar Core','Dark Matter','Heart of the Nova'];
const COL=[[220,10,74],[250,14,40],[22,85,62],[210,30,66],[220,25,88],[45,95,62],[222,88,64],[275,80,70],[38,95,62],[350,88,64],[218,92,66],[150,80,56],[190,75,86],[170,75,70],[105,80,60],[18,95,62],[52,100,76],[0,90,56],[270,92,66],[320,92,74]];
const SPEC=[[0,1],[3,1],[4,1],[5,1],[6,1],[3,2],[4,2],[5,2,1],[6,2],[8,2],[3,3],[4,3,1],[6,3],[5,3,1],[8,3],[6,4,1],[8,4],[5,4,1],[12,4,1],[7,4,1]];
const MAX=NAMES.length-1,SIZES=[[4,4],[4,5],[5,5],[5,6],[6,6],[6,7]],KEY='motherlode-v3',OLD_KEYS=['motherlode-v2'];
/* star systems (each Supernova moves you to the next): name, tint hue, second hue */
const BIOMES=[['Kepler Belt',220,265],['Vela Drift',190,300],['Cygnus Reach',15,340],['Lyra Shoal',195,165],['Orion Deep',262,232],['Draco Verge',140,85],['Andromeda Core',42,8]];
/* star styles: id, name, hue, temperament, what each level gives, the 7 level names */
const STARS=[
 ['poly','Polyhedra',275,'Stable','+12% all income',['tetrahedron','octahedron','cube + octa','icosahedron','icosa + dodeca','geodesic shell','shell + hypercube']],
 ['stel','Stellate',40,'Aggressive','combos last +0.15s and pay +15%',['octahedron','star tetrahedra','spiked cube','small stellated','spiked dodeca + inner','double stellation','great stellation']],
 ['solar','Solar',22,'Radiant','geodes 5% more often, events 10% longer',['core + 6 rays','spinning core','20 rays','spiral arms','flares + 42 rays','counter-spirals','full corona']],
 ['neb','Nebula',300,'Gathering','order rewards +15%; its links count double',['loose cloud','threaded cloud','dense cloud','first arms','galaxy + core','three arms + halo','four-arm galaxy']],
 ['gyro','Gyroscope',205,'Refined','merge bonus +20%, +1% higher-tier ore',['one ring','two rings','gimbal','ticked rings','five rings','double rings','nine rings']]];
const PATTERNS=[['tri','Triangulum','3 stars all linked to each other','+25% all income'],['chain','Serpens','a chain of 5 linked stars','+1 order slot'],
 ['hub','Corona Hub','one star linked to 4 others','events last 50% longer'],['twin','Gemini','two linked stars of the same style','both stars ×2']];
const SLOTS=[[.5,.46],[.3,.3],[.7,.28],[.22,.64],[.46,.76],[.74,.66],[.12,.4],[.88,.46],[.58,.14],[.36,.56]];
const RAR=[['Common',60],['Rare',28],['Epic',10],['Legendary',2]];
const SETS=[["Miner's Kit",'All income ×2',32],['Gem Cutter','Combos last 1s longer and pay ×2',192],['Alchemist','Crates 25% cheaper, mine cart twice as fast',300],['Deep Lore','×1.5 stardust',140]];
const RELICS=[
 ['lantern','Lantern',0,0,l=>`+${10*l}% all income`],['pick','Steel Pick',0,0,l=>`Ore appears ${4*l}% faster`],['boots','Sturdy Boots',0,0,l=>`Dig is ${15*l}% stronger`],
 ['sack','Ore Sack',0,1,l=>`+${50*l}% merge bonus ${CUR}`],['canary','Canary',0,1,l=>`Geodes ${10*l}% more often`],['dyn','Uranium Rod',0,2,l=>`${3*l}% chance a merge jumps two tiers`],
 ['loupe','Loupe',1,0,l=>`Gems (tiers 8–13) earn +${25*l}%`],['chisel','Chisel',1,0,l=>`+${3*l}% chance new ore is a tier higher`],['pouch','Velvet Pouch',1,1,l=>`+${40*l}% geode ${CUR}`],
 ['prism','Prism',1,1,l=>`Combos last ${(.4*l).toFixed(1)}s longer`],['wheel','Facet Wheel',1,2,l=>`+${50*l}% combo bonus`],['star','Star Sapphire',1,3,l=>`All income ×${1+.5*l}`],
 ['cruc','Crucible',2,0,l=>`Ores (tiers 1–7) earn +${30*l}%`],['bell','Bellows',2,0,l=>`Mine cart ${8*l}% faster`],['salt','Sea Salt',2,0,l=>`Crates ${4*l}% cheaper`],
 ['quick','Quicksilver',2,1,l=>`Ore appears ${6*l}% faster`],['notes',"Philosopher's Notes",2,2,l=>`Legendary ores (14+) earn +${40*l}%`],['ratio','Golden Ratio',2,3,l=>`${5*l}% chance a merge leaves a bonus ore`],
 ['map','Old Map',3,0,l=>`+${12*l}% earnings while away`],['fossil','Fossil',3,0,l=>`+${8*l}% all income`],['rune','Rune Stone',3,1,l=>`+${10*l}% stardust`],
 ['glass','Hourglass',3,1,l=>`Events last ${20*l}% longer`],['echo','Radium Shard',3,2,l=>`${4*l}% chance new ore is two tiers higher`],['heart','Heartstone',3,3,l=>`All income ×${(1+.4*l).toFixed(1)}`]];
const RMAX=5;
/* catalysts: board code, name, how to use, spawn weight */
const CATS=[[-10,'Wildcard','Drop it on any ore below your top two tiers: it copies that ore and they merge',16],[-11,'Charge','Drop it anywhere: clears the 3×3 around it and pays out every ore',24],
 [-12,'Echo','Tap it: your next merge makes two',22],[-13,'Magnet','Drop it on an ore: pulls every matching ore next to it',20]];
const EVENTS=[['rush','Nugget Rush','All income ×3',40],['rain','Crystal Rain','Ore appears 3× faster',30],['lucky','Lucky Strike','Merges have a 25% chance to jump two tiers',30],['swarm','Geode Swarm','Geodes are bursting out of the walls',20]];
const DAILY=[['1 key',{k:1}],[`5 min ${CUR}`,{g:300}],['2 keys',{k:2}],[`15 min ${CUR}`,{g:900}],['3 keys',{k:3}],[`30 min ${CUR}`,{g:1800}],['Epic crate',{e:1}]];
/* moons: [id, name, perk, colour]. Each ring on a star can hold one moon. */
const MOONS=[['gold','Gilded','+4% all income','#ffd54a'],['tide','Tide','combos last +0.1s','#6fd3ff'],['spark','Spark','+0.4% catalyst chance','#c6ff3d']];
/* star colours you can pick for free (null = the style's own colour, -1 = white) */
const HUES=[null,0,28,52,140,180,210,265,320,-1];
const ACH=[
 ['First Fusion','Merge two ores',s=>s.merges>=1,1],['Busy Hands','Merge 100 times',s=>s.merges>=100,1],['Fusion Engine','Merge 1,000 times',s=>s.merges>=1000,2],
 ['Solar Flare','Make Solar Gold',s=>s.bookBest>=5,1],['Redshifted','Make Redshift',s=>s.bookBest>=9,1],['Glass Cannon','Make Starglass',s=>s.bookBest>=12,2],['Dense Matter','Make Neutronium',s=>s.bookBest>=16,2],['Heart of It All','Make the Heart of the Nova',s=>s.bookBest>=19,3],
 ['Combo','Hit a ×3 combo',s=>s.bestCombo>=3,1],['Chain Reaction','Hit a ×6 combo',s=>s.bestCombo>=6,1],['Unstoppable','Hit a ×10 combo',s=>s.bestCombo>=10,2],
 ['Rock Hound','Crack 5 geodes',s=>s.geodes>=5,1],['Geode Hoarder','Crack 50 geodes',s=>s.geodes>=50,2],
 ['Unboxing','Open a crate',s=>s.crates>=1,1],['Crate Expectations','Open 25 crates',s=>s.crates>=25,2],['Full Set','Complete a relic set',()=>setsDone()>=1,2],['Curator','Complete every relic set',()=>setsDone()>=4,3],
 ['Going Nova','Go Supernova for the first time',s=>s.descends>=1,1],['Star Hopper','Reach star system 6',s=>s.depth>=6,2],
 ['Millionaire',`Earn 1M ${CUR} in total`,s=>s.total>=1e6,1],['Tycoon',`Earn 1T ${CUR} in total`,s=>s.total>=1e12,2],
 ['Regular','Keep a 3-day streak',s=>s.streak>=3,1],['Devoted','Keep a 7-day streak',s=>s.streak>=7,2],['Opportunist','Catch 5 events',s=>s.events>=5,1],
 ['Reagent','Use a catalyst',s=>s.cats>=1,1],['Mad Scientist','Use 50 catalysts',s=>s.cats>=50,2],
 ['Breaking Ground','Open a sealed cell',s=>s.sealsOpened>=1,1],['Seal Breaker','Open 30 sealed cells',s=>s.sealsOpened>=30,2],
 ['First Customer','Fill a merchant order',s=>s.ordersDone>=1,1],['Trade Baron','Fill 25 merchant orders',s=>s.ordersDone>=25,2],
 ['First Light','Found a star',s=>s.starsFounded>=1,1],['Star Map','Form a constellation',s=>s.patternsSeen>=1,1],['Full Sky','Form all four constellations at once',s=>s.patternsMax>=4,3],['Perfected','Take a star to level 6',s=>Object.values(s.bestStyle).some(l=>l>=6),2],
 ['Gemini','Link two stars of the same style',s=>!!s.pats.twin,1],['The Serpent','Form Serpens, a chain of five',s=>!!s.pats.chain,1],['Hub World','Form Corona Hub, a star with four links',s=>!!s.pats.hub,1],
 ['Ringmaster','Give a star three rings',s=>s.stars.some(x=>x.r>=3),1],['Pentastar','Light all five star styles at once',s=>new Set(s.stars.map(x=>x.st)).size>=5,2],['Full House','Light all ten stars',s=>s.stars.length>=10,3],
 ['Second Sun','Go Supernova 5 times',s=>s.descends>=5,2],['Stardust Baron','Hold 500 stardust',s=>s.shards>=500,2],
 ['Echo Chamber','Arm three Echoes at once',s=>s.echo>=3,1],['Core Breach','Open a core seal',s=>s.coresOpened>=1,1],
 ['Moonrise','Give a star a moon',s=>s.stars.some(x=>x.m&&x.m.length),1],['Full Orbit','Give a star three moons',s=>s.stars.some(x=>x.m&&x.m.length>=3),2]];
