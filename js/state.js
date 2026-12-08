/* ---------- state ---------- */
const fresh=()=>({v:3,gold:0,runGold:0,total:0,board:[],up:{},best:0,bookBest:0,last:Date.now(),mute:false,merges:0,geodes:0,depth:1,shards:0,relics:{},keys:1,crates:0,bought:0,dustV:2,bestCombo:0,streak:0,dayClaimed:'',ach:{},events:0,descends:0,seal:{},orders:[],orderT:40,echo:0,cats:0,sealsOpened:0,ordersDone:0,stars:[],links:[],bestStyle:{},starsFounded:0,patternsSeen:0,patternsMax:0,pats:{},coresOpened:0,styleHue:{}});
let S=fresh();
const lvl=id=>S.up[id]||0,rv=id=>S.relics[id]||0;
const setDone=k=>RELICS.every(q=>q[2]!==k||rv(q[0])>0),setsDone=()=>[0,1,2,3].filter(setDone).length;
let ev=null;
/* Ore timer. Slow on purpose so the board has room to breathe and Dig stays worth pressing.
   Ore starts at 15s. Sharper Picks takes it to 5s at level 20 (x1/3 spread evenly over 20 levels).
   Steel Pick + Quicksilver can take off up to 40% more, so 3s is the floor; only Crystal Rain goes below it. */
const pickInt=l=>15*(1/3)**(Math.min(l,20)/20);
const spawnInt=l=>Math.max(3,pickInt(l)*Math.max(.6,1-.04*rv('pick')-.06*rv('quick')))/(ev&&ev.id==='rain'?3:1);
const autoInt=l=>8*.85**(l-1)*(1-.08*rv('bell')*.8)/(setDone(2)?2:1),crewPct=l=>Math.min(150,(l?10+15*l:0)+12*rv('map'));
const mult=()=>1.5**lvl('polish')*(1+.01*S.shards)*(1+.1*rv('lantern'))*(1+.08*rv('fossil'))*(1+.5*rv('star'))*(1+.4*rv('heart'))*(setDone(0)?2:1)*(ev&&ev.id==='rush'?3:1)*(1+SB.inc);
const tierMul=t=>t<=6?1+.3*rv('cruc'):t<=12?1+.25*rv('loupe'):1+.4*rv('notes');
const inc=t=>3**t*tierMul(t)*mult();
const comboWin=()=>2+.4*rv('prism')+(setDone(1)?1:0)+SB.combo;
/* Bought crates get 2.2x pricier each time (keys don't count), so relics are a long collection, not a quick buy. */
const crateCost=()=>300*2.2**S.bought/(ev&&ev.id==='rush'?3:1)*Math.max(.5,1-.04*rv('salt'))*(setDone(2)?.75:1);
const need=()=>Math.min(MAX,10+2*S.depth);
/* Stardust (+1% income each): your total is set by all-time gold, and a Supernova pays the difference from what you already have.
   So a quick repeat run gives little, and stardust can't snowball. Star levels and rings raise the total. */
const dustTotal=()=>8*(Math.max(0,S.total)/1e16)**.25*(1+.1*rv('rune'))*(setDone(3)?1.5:1)*(1+.02*S.stars.reduce((a,s)=>a+s.l+s.r,0));
const shardGain=()=>Math.max(1,Math.floor(dustTotal()-S.shards));
const biome=()=>BIOMES[(S.depth-1)%BIOMES.length];
const ICON={speed:'<path d="M4 9c5-5 11-5 16 0M12 6.5V21"/>',rich:'<path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"/>',size:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',polish:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.5"/><path d="M12 3.5v6M12 14.5v6M3.5 12h6M14.5 12h6"/>',auto:'<path d="M2.5 6H6l2 9h10.5l2-6.5H7"/><circle cx="9.5" cy="19" r="1.6"/><circle cx="17" cy="19" r="1.6"/>',crew:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',lucky:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5L12 20.5M4.6 7.7l14.8 8.6M4.6 16.3l14.8-8.6"/>',deep:'<path d="M12 3v11M7.5 9.5L12 14l4.5-4.5M4 20h16"/>'};
const UPS=[
 {id:'speed',n:'Sharper Picks',d:'Ore shows up faster',max:20,c:l=>40*3.6**l,v:l=>pickInt(l).toFixed(2)+'s'},
 {id:'rich',n:'Richer Veins',d:'Chance new ore arrives one tier higher',max:10,c:l=>40*4**l,v:l=>l*6+'%'},
 {id:'size',n:'Wider Tunnels',d:'A bigger board. New cells arrive sealed',max:5,c:l=>[100,3e3,1e5,1e7,1e9][l],v:l=>SIZES[l].join('×')},
 {id:'polish',n:'Polishing Wheel',d:'Every ore earns 50% more',max:60,c:l=>150*3.1**l,v:l=>'×'+fmt(1.5**l)},
 {id:'auto',n:'Mine Cart',d:'Merges a matching pair for you',max:15,c:l=>1000*3.6**l,v:l=>l?'every '+(8*.85**(l-1)).toFixed(1)+'s':'off'},
 {id:'crew',n:'Night Shift',d:'Keep earning while you are away',max:6,c:l=>500*3.5**l,v:l=>(l?10+15*l:0)+'%'},
 {id:'lucky',n:'Geologist',d:'Geodes show up more often and pay more',max:10,c:l=>2500*4**l,v:l=>'×'+(+(1+l*.25).toFixed(2))},
 {id:'deep',n:'Bedrock Drill',d:'New ore starts at a better tier',max:6,c:l=>[2e4,2e6,2e8,2e10,2e12,2e14][l],v:l=>NAMES[l]}];
const SUF=['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc','Ud','Dd','Td','Qad','Qid'];
function fmt(n){if(n<1000)return n<10&&n%1?(+n.toFixed(1)).toString():Math.floor(n).toString();let i=0;while(n>=1000&&i<SUF.length-1){n/=1000;i++}return(n<10?n.toFixed(2):n<100?n.toFixed(1):Math.floor(n))+SUF[i]}
const fmtT=s=>s<3600?Math.max(1,Math.round(s/60))+' min':Math.floor(s/3600)+'h '+Math.round(s%3600/60)+'m';
const dayStr=d=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`,today=()=>dayStr(new Date()),yday=()=>{const d=new Date();d.setDate(d.getDate()-1);return dayStr(d)};
let wiping=false,lastBak=0;   // wiping: set while resetting or importing, so the page-hide save can't write the old game back
/* Save safety: the previous save is kept under KEY-bak (refreshed at most every 2 minutes), and used if the main save is ever unreadable */
function save(){if(wiping)return;S.last=Date.now();try{const j=JSON.stringify(S),prev=localStorage.getItem(KEY);if(prev&&S.last-lastBak>120000){lastBak=S.last;localStorage.setItem(KEY+'-bak',prev)}localStorage.setItem(KEY,j)}catch(e){}}
function wipeAll(){wiping=true;try{[KEY,KEY+'-bak',...OLD_KEYS].forEach(k=>localStorage.removeItem(k))}catch(e){}}
/* Saves: v3 lives under its own key. A v2 save is copied and upgraded once; the v2 key is left alone as a fallback. */
function migrate(d){d=Object.assign(fresh(),d);d.v=3;return d}
function readSave(k){try{const d=JSON.parse(localStorage.getItem(k));return d&&Array.isArray(d.board)?d:null}catch(e){return null}}
function load(){try{let d=readSave(KEY);
 if(!d&&localStorage.getItem(KEY))d=readSave(KEY+'-bak');   // the main save is corrupt: fall back to the backup
 if(!d)for(const k of OLD_KEYS){const o=readSave(k);if(o){d=migrate(o);break}}
 if(d){if(!d.dustV){d.shards=(d.shards||0)*10;d.dustV=2}   // stardust was +10% each, now +1% each
  S=d.v===3?Object.assign(fresh(),d):migrate(d)}}catch(e){}}
