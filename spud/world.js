/* Everything beyond the production line: garden, sauce shed, van runs, messages. Rules only */
const CROPS=[
 {id:'chi',n:'Chilli',s:60,at:0,f:'oni'},{id:'gar',n:'Garlic',s:120,at:0,f:'tom'},{id:'oni',n:'Onion',s:180,at:0,f:'chi'},
 {id:'tom',n:'Tomato',s:300,at:8,f:'gar'},{id:'che',n:'Cheese plant',s:600,at:24,f:'mus'},{id:'mus',n:'Mustard',s:900,at:55,f:'che'},
 {id:'lem',n:'Lemon',s:1800,at:110,f:'tom'},{id:'tru',n:'Truffle',s:3600,at:200,f:'oni'},{id:'moo',n:'Moon beet',s:7200,at:320,f:'tru'}];
const crop=id=>CROPS.find(c=>c.id===id),PLOTC=[0,0,0,0,2,5,10,18,30],PLOTO=[0,1,3,4,2,5,6,7,8];
const SAUCES=[
 {n:'Garlic dip',r:'gar gar oni',e:['price',.5]},{n:'Red alert',r:'chi chi oni',e:['all',.4]},{n:'Pure regret',r:'chi chi chi',e:['tap',1.5]},
 {n:'Nana’s gravy',r:'gar oni oni',e:['off',.6]},{n:'Breath of doom',r:'gar gar gar',e:['crave',1.5]},{n:'Taco cart',r:'chi oni tom',e:['s3',1]},
 {n:'Proper red sauce',r:'gar tom tom',e:['all',.6]},{n:'Nacho business',r:'che chi tom',e:['price',1]},{n:'Cheese and onion',r:'che che oni',e:['all',.8]},
 {n:'Fondon’t',r:'che che gar',e:['crave',2.5]},{n:'Ballpark',r:'mus oni tom',e:['price',1.2]},{n:'Hot yellow',r:'chi mus mus',e:['tap',3]},
 {n:'Posh mustard',r:'gar mus mus',e:['cost',.15]},{n:'Zinger',r:'chi gar lem',e:['all',1.1]},{n:'Seaside special',r:'lem lem oni',e:['off',1.2]},
 {n:'Sunshine',r:'lem mus tom',e:['price',1.6]},{n:'Truffle shuffle',r:'che tru tru',e:['price',2.2]},{n:'Black tie',r:'gar lem tru',e:['all',1.6]},
 {n:'Old money',r:'che mus tru',e:['cost',.25]},{n:'Total eclipse',r:'moo moo tru',e:['all',2.5]},{n:'Zero gravy',r:'moo oni oni',e:['price',3]},
 {n:'Moon cheese',r:'che che moo',e:['crave',6]}];
const POT=1500,MINS=60;
const AREAS=['Market Street','The docks','The university','The stadium','Bap Tower'],TYPES=['Muscle','Brains','Charm'];
const STOPS=[['Bus stop corner',2],['Butcher’s row',0],['Pub quiz night',1],['The Bap kiosk',0],['Fish auction',2],['Container stacks',0],['Harbour office',1],['The Bap Barge',2],['Freshers’ fair',2],['Library steps',1],['Rugby club',0],['Professor Brioche',1],['Car park',0],['The VIP box',2],['Commentary booth',1],['Half time show',2],['Front desk',2],['Server room',1],['Loading bay',0],['Baron Bap himself',1]];
const boss=k=>k%4===3,stopNeed=k=>Math.round(4*1.235**k*(boss(k)?1.25:1)),stopTime=k=>Math.min(3600,Math.round(75*1.24**k/15)*15),BGOLD=[3,6,12,20,40];
/* bonuses from all of it, added on top of crew bonuses by engine.js */
function wb(k){let v=0;
 if(S.pot){const e=SAUCES[S.pot.i].e;if(e[0]===k)v+=e[1]}
 for(const b of S.buffs)if(b.k===k)v+=b.v;
 if(k==='price')v+=.05*Object.keys(S.book).length+.08*(S.stop-Math.floor(S.stop/4))+(S.rep>0?.05*S.rep:0);
 if(k==='all')v+=.2*Math.floor(S.stop/4)+(S.rep<0?-.05*S.rep:0);
 return v}
const has={garden:()=>S.fr>0||S.mgr[1]||!!S.grown,sauces:()=>S.grown>=3,van:()=>S.stop>0||Object.keys(S.crew).length>=3};
/* garden */
const beside=(a,b)=>Math.abs(a%3-b%3)+Math.abs(Math.floor(a/3)-Math.floor(b/3))===1;
const plotOpen=i=>PLOTO.indexOf(i)<S.plotN;
const happy=i=>{const p=S.plots[i];return!!p&&S.plots.some((q,j)=>q&&beside(i,j)&&q.c===crop(p.c).f)};
const ripe=i=>{const p=S.plots[i];return!!p&&p.t>=crop(p.c).s};
const cropOk=c=>S.grown>=c.at;
function plant(i,id){const c=crop(id);if(!c||!cropOk(c)||!plotOpen(i)||S.plots[i])return false;S.plots[i]={c:id,t:0};return true}
function harvest(i){if(!ripe(i))return 0;const p=S.plots[i],n=(happy(i)||p.h?4:2);S.bag[p.c]=(S.bag[p.c]||0)+n;S.grown+=n;S.plots[i]=null;return n}
function buyPlot(){const c=PLOTC[S.plotN];if(!c||S.gold<c)return false;S.gold-=c;S.plotN++;return true}
/* sauce shed */
const sortMix=m=>[...m].sort().join(' '),canMix=m=>CROPS.every(c=>m.filter(x=>x===c.id).length<=(S.bag[c.id]||0));
const overlap=(a,b)=>{const r=b.split(' '),o=[];for(const x of a){const i=r.indexOf(x);if(i>=0){r.splice(i,1);o.push(x)}}return o};
function mix(m){if(m.length!==3||!canMix(m))return null;m.forEach(x=>S.bag[x]--);
 const key=sortMix(m),i=SAUCES.findIndex(s=>s.r===key);
 if(i>=0){const isNew=!S.book[i];if(isNew){S.gold++;S.goldAll++}S.book[i]=1;delete S.clue[i];S.pot={i,t:POT};return{i,isNew}}
 S.tried[key]=1;S.plots.forEach(p=>{if(p)p.t+=150});
 let best=null;SAUCES.forEach((s,j)=>{if(S.book[j])return;const o=overlap(m,s.r);if(o.length===2&&!best&&(S.clue[j]||[]).length<2&&s.r.split(' ').every(x=>cropOk(crop(x))))best={j,o}});
 if(best)S.clue[best.j]=best.o;return{bad:1,clue:best}}
/* van runs */
const PW=[2,4,8,14];
const power=(id,k)=>{const c=CREW.find(c=>c.id===id);return PW[c.r]*(1+.6*(clv(id)-1))*(k!=null&&STOPS[k]&&STOPS[k][1]===c.t?2:1)};
const chance=(team,k)=>Math.max(.05,Math.min(1,(team.reduce((a,id)=>a+power(id,k),0)/stopNeed(k))**1.4+(S.grit||0)*.1));
const free=()=>Object.keys(S.crew).filter(id=>!S.eq.includes(id));
function send(team,k,rnd=Math.random){if(S.van||!team.length||team.length>3||!team.every(id=>free().includes(id)))return false;
 S.van=k==null?{k:-1,team,t:240,d:240}:{k,team,t:stopTime(k),d:stopTime(k),win:rnd()<chance(team,k)};return true}
function loot(n,rnd=Math.random){const ok=CROPS.filter(cropOk),o={};while(n-->0){const c=ok[Math.floor(rnd()**1.2*ok.length)].id;o[c]=(o[c]||0)+1;S.bag[c]=(S.bag[c]||0)+1}return o}
function unload(rnd=Math.random){const v=S.van;if(!v||v.t>0)return null;S.van=null;
 if(v.k<0)return{k:-1,loot:loot(2+Math.min(6,Math.floor(v.team.reduce((a,id)=>a+power(id),0)/5)),rnd)};
 if(!v.win){S.grit=(S.grit||0)+1;return{k:v.k,win:false,loot:loot(2,rnd)}}
 S.grit=0;S.stop=Math.max(S.stop,v.k+1);const g=boss(v.k)?BGOLD[Math.floor(v.k/4)]:0;S.gold+=g;S.goldAll+=g;return{k:v.k,win:true,gold:g,loot:loot(3+Math.floor(v.k/3),rnd)}}
/* messages: a problem, two ways out, and a reputation that drifts between street food and fine dining */
const buff=(n,k,v,min)=>{S.buffs=S.buffs.filter(b=>b.n!==n);S.buffs.push({n,k,v,t:min*MINS})};
const rep=d=>{S.rep=Math.max(-10,Math.min(10,S.rep+d))};
const pay=x=>{const r=reward()*x;earn(r);return'€'},lose=x=>{S.cash*=1-x};
const REPN=()=>S.rep>=8?'Fine dining':S.rep>=4?'Fancy':S.rep>=1?'A bit posh':S.rep<=-8?'Street legend':S.rep<=-4?'Cheap and mighty':S.rep<=-1?'Down to earth':'No reputation yet';
const MSGS=[
 {w:'Inspector Colander',h:'cap',c:'#c9b08a',t:'Surprise inspection. Why is there a potato in the sink, and why is it looking at me?',a:[['Scrub everything',()=>{rep(1);buff('Spotless kitchen','price',.4,8);return'He runs a finger along the fryer and nods. Prices up 40% for 8 minutes.'}],['Hand him a free portion',r=>{if(r()<.55){pay(1.5);return'He eats in silence, then tips you. Handsomely.'}lose(.08);return'“Bribery.” You’re fined 8% of your cash. He keeps the chips.'}]]},
 {w:'Crumbelina',h:'shades',c:'#f0a8c0',t:'I review food for 2 million followers. Surprise me.',a:[['Tiny chips, huge plate',()=>{rep(2);buff('Rave review','price',.5,8);return'“Eleven chips. Genius.” Prices up 50% for 8 minutes.'}],['A bucket of chips',()=>{rep(-2);buff('Rave review','all',.5,8);return'“I can’t feel my arms.” The line runs 50% faster for 8 minutes.'}]]},
 {w:'A hen party',h:'tiara',c:'#f7c0d8',t:'There’s forty of us, we’re starving, and Sharon has a whistle.',a:[['Let them in',()=>{rep(-1);buff('Hen party','s3',1.2,5);return'Carnage. The hatch is over twice as fast for 5 minutes.'}],['Seat them one at a time',()=>{rep(1);pay(1);return'It takes ages, but they tip like it’s their last night on earth.'}]]},
 {w:'Dodgy Derek',h:'tache',c:'#a9b08a',t:'Fell off a lorry, this oil. Very slippery. Want it?',a:[['Go on then',r=>{if(r()<.6){buff('Lorry oil','s2',1.2,8);return'It’s incredible. The fryer is over twice as fast for 8 minutes.'}buff('Lorry oil','s2',-.4,3);return'It’s shampoo. The fryer is 40% slower for 3 minutes.'}],['No thanks, Derek',()=>{rep(1);return'He winks and reverses into a hedge. People notice you turned him down.'}]]},
 {w:'A goose',h:'',c:'#ffffff',t:'Honk.',a:[['Honk back',()=>{buff('The goose','tap',1.5,8);return'You have earned its respect. Taps do 150% more for 8 minutes.'}],['Ask it to leave',r=>{if(r()<.5){loot(3);return'It leaves, and drops three ingredients on the way out.'}lose(.03);return'It leaves with 3% of your cash.'}]]},
 {w:'A nervous groom',h:'topper',c:'#e2c49a',t:'The caterer quit. The wedding is in ten minutes. Please.',a:[['We’ll do it',()=>{rep(2);buff('Wedding rush','all',-.3,2);pay(4);return'You drop everything. The line is 30% slower for 2 minutes, but he pays a fortune.'}],['Sell him a bucket',()=>{rep(-1);pay(1.2);return'The bride loves it. The mother in law does not.'}]]},
 {w:'Student union',h:'beanie',c:'#d99a52',t:'Student discount? We have very little money but there are thousands of us.',a:[['Half price for students',()=>{rep(-2);buff('Student rush','s3',.8,10);return'They queue round the block. The hatch is 80% faster for 10 minutes.'}],['Full price, full portion',()=>{rep(1);buff('Student loans','price',.25,10);return'They grumble and pay. Prices up 25% for 10 minutes.'}]]},
 {w:'A TV crew',h:'headset',c:'#c9a27a',t:'We’re live in five. Do something amazing.',a:[['Juggle hot chips',r=>{if(r()<.5){buff('TV famous','crave',3,10);return'You land it. Cravings pay 3x more on top for 10 minutes.'}buff('TV famous','price',.2,5);return'You drop all of them. It goes viral anyway. Prices up 20% for 5 minutes.'}],['Explain the peeler',()=>{buff('Educational','s1',.8,10);return'Eleven minutes of peeling on national telly. The peeler is so proud it runs 80% faster for 10 minutes.'}]]},
 {w:'Sir Loin',h:'topper',c:'#e0b090',t:'I am extremely rich. Sell me your most expensive chip.',a:[['Paint one gold',()=>{rep(3);pay(3);return'He cries. He pays. He frames it.'}],['Same price as everyone',()=>{rep(-3);buff('Man of the people','all',.6,8);return'The whole queue cheers. The line runs 60% faster for 8 minutes.'}]]},
 {w:'The power company',h:'cap',c:'#b9c98a',t:'We’ve lost your electricity. We had it a minute ago.',a:[['Light some candles',()=>{rep(2);buff('Candlelight','price',.6,5);return'Very romantic. Prices up 60% for 5 minutes.'}],['Crank it by hand',()=>{rep(-1);buff('Hand crank','tap',2.5,5);return'Your arms are going to be massive. Taps do 250% more for 5 minutes.'}]]},
 {w:'The night crew',h:'nightcap',c:'#d9a066',t:'Can we pick the music tonight?',a:[['Techno',()=>{rep(-1);buff('Techno night','all',.35,12);return'Everyone is moving at 140 beats a minute. The line is 35% faster for 12 minutes.'}],['Smooth jazz',()=>{rep(1);buff('Jazz night','price',.35,12);return'A man orders wine. You don’t sell wine. Prices up 35% for 12 minutes.'}]]},
 {w:'Baron Bap',h:'bun',c:'#e8b768',t:'My baps are HALF PRICE today. Enjoy your empty little hatch.',a:[['Go cheaper',()=>{rep(-2);buff('Price war','all',.5,6);return'You sell so many chips he runs out of napkins. The line is 50% faster for 6 minutes.'}],['Put prices up',()=>{rep(2);buff('Price war','price',.45,6);return'Nobody knows why it works, but it works. Prices up 45% for 6 minutes.'}]]},
 {w:'A philosopher',h:'tache',c:'#d8c0a0',t:'If a potato sells a potato, who is the chip?',a:[['Think about it',()=>{buff('Deep thoughts','crave',2,10);return'You stare at the fryer for a while. Cravings pay 2x more on top for 10 minutes.'}],['Next customer please',()=>{pay(1);return'He respects the hustle and leaves a tip.'}]]},
 {w:'Muddy Pat',h:'cap',c:'#e2a458',t:'I dug up a box. It’s ticking a bit.',a:[['Open it',r=>{if(r()<.7){loot(5);return'It’s an egg timer and five ingredients.'}buff('Mystery box','s0',-.3,3);return'It was bees. The field is 30% slower for 3 minutes.'}],['Bury it again',()=>{buff('Well dug','s0',.7,8);return'He digs twice as deep to be safe. The field is 70% faster for 8 minutes.'}]]},
 {w:'A job centre',h:'headset',c:'#c8b090',t:'We have a very keen spud here. There’s a small fee.',a:[['Pay 10% of my cash',()=>{lose(.1);S.cvs++;return'They’re in the staff room with two friends. You’ve an interview waiting.'}],['Not today',()=>'“They’ll be very upset.” You can hear crying down the phone.']]}];
const seenB=k=>S.beats[k];
const BEATS=[
 {id:'nana',on:()=>S.mgr[0],w:'Nana',h:'bow',c:'#d9b48a',t:'I left you that field because you’re the only one who writes. Don’t let Baron Bap get his crumbs on it. He owns every bun shop from here to Bap Tower.',a:[['Who?',()=>'“You’ll see. Big fella. Sesame seeds.”']]},
 {id:'garden',on:()=>has.garden(),w:'Muddy Pat',h:'cap',c:'#e2a458',t:'There’s an old vegetable patch behind the shed. Want me to clear it? Some things grow better beside a friend.',a:[['Clear it',()=>{return'The Garden is open. Plant something and come back for it.'}]]},
 {id:'shed',on:()=>has.sauces(),w:'Nana',h:'bow',c:'#d9b48a',t:'You’re growing things! Then you’ll want my sauce book. The mice ate the recipes, but the names are all there. Throw three things in a pot and see what happens.',a:[['What could go wrong',()=>'The sauce shed is open, under Kitchen. Every new sauce you find raises prices for good.']]},
 {id:'van',on:()=>has.van(),w:'Nana',h:'bow',c:'#d9b48a',t:'Three staff and nobody driving the van? The Baron has Market Street sewn up. Send whoever’s off shift and take it back.',a:[['Start the engine',()=>'Van runs are open, under Crew. Match the right spud to the right street.']]},
 {id:'b0',on:()=>S.stop>=4,w:'Baron Bap',h:'bun',c:'#e8b768',t:'You took my kiosk. My FIRST kiosk. I learned to toast in that kiosk.',a:[['It smells of onions',()=>'“It ALWAYS smelled of onions.” He hangs up. Then rings back to hang up again.']]},
 {id:'fr',on:()=>S.fr>=1,w:'Nana',h:'bow',c:'#d9b48a',t:'A second shop! Your grandad would be so proud. He’s not dead, he’s just in the garden.',a:[['Tell him I said hi',()=>{S.gold+=2;S.goldAll+=2;return'He sends two golden spuds. They’re still warm.'}]]},
 {id:'b1',on:()=>S.stop>=8,w:'Baron Bap',h:'bun',c:'#e8b768',t:'You SANK my barge. Do you know how many buns float? All of them. It’s a disaster.',a:[['Sorry about the ducks',()=>'“They’re enormous now. They answer to no one.”']]},
 {id:'b2',on:()=>S.stop>=12,w:'Professor Brioche',h:'topper',c:'#f0c98a',t:'I’ve left the Baron. I ran his numbers for years. There’s something under that bun he doesn’t want you to see.',a:[['Under the bun?',()=>{S.cvs++;return'“I’ve said too much.” She leaves you a CV. You’ve an interview waiting.'}]]},
 {id:'b3',on:()=>S.stop>=16,w:'Baron Bap',h:'bun',c:'#e8b768',t:'Only the tower is left. Come up, then. Bring vinegar. I’m so tired.',a:[['On my way',()=>'The line goes quiet. Was he crying?']]},
 {id:'end',on:()=>S.stop>=20,w:'Baron Bap',h:'halfbun',c:'#e2a458',t:'The bun comes off. Underneath, he’s a spud. “I’m your cousin Barry. Nana left you the field. She left me a toaster.”',a:[['Come and work with us, Barry',()=>{S.crew.bap=1;return'Cousin Barry joins the crew. He’s legendary, and he brought the toaster.'}],['You can keep the toaster',()=>{S.gold+=60;S.goldAll+=60;return'He laughs, for the first time in years. He sends 60 golden spuds, and a very good toaster.'}]]}];
const msgOf=m=>m&&(m.b?BEATS.find(b=>b.id===m.b):MSGS[m.i]);
function answer(j,rnd=Math.random){const c=msgOf(S.msg);if(!c||!c.a[j])return null;if(S.msg.b)S.beats[S.msg.b]=1;S.msg=null;S.msgIn=150+rnd()*110;return c.a[j][1](rnd)}
function worldTick(dt,rnd=Math.random){
 S.plots.forEach((p,i)=>{if(!p)return;const s=crop(p.c).s;if(happy(i))p.h=1;p.t+=dt;if(pk('gard')&&dt>30&&p.t>=s){let n=Math.min(12,Math.floor(p.t/s));const y=p.h?4:2;S.bag[p.c]=(S.bag[p.c]||0)+n*y;S.grown+=n*y;p.t=0}});
 if(S.pot&&(S.pot.t-=dt)<=0)S.pot=null;
 if(S.buffs.length){S.buffs.forEach(b=>b.t-=dt);S.buffs=S.buffs.filter(b=>b.t>0)}
 if(S.van)S.van.t=Math.max(0,S.van.t-dt);
 if(!S.msg){const b=BEATS.find(b=>!S.beats[b.id]&&b.on());if(b)S.msg={b:b.id};
  else if(S.life>2000&&(S.msgIn-=Math.min(dt,5))<=0){let i;do i=Math.floor(rnd()*MSGS.length);while(i===S.lastMsg);S.lastMsg=i;S.msg={i}}}}
const worldFresh=()=>({plots:Array(9).fill(null),plotN:4,bag:{},grown:0,seed:'chi',book:{},clue:{},tried:{},pot:null,stop:0,van:null,grit:0,buffs:[],rep:0,msg:null,msgIn:60,lastMsg:-1,beats:{}});
const WKEEP=Object.keys(worldFresh());
function worldClean(r,o){const d=worldFresh(),fin=Number.isFinite,ob=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{},cid=x=>!!crop(x);
 if(!Array.isArray(r.plots)||r.plots.length!==9)r.plots=d.plots;r.plots=r.plots.map(p=>p&&cid(p.c)&&fin(p.t)?p:null);r.plotN=Math.max(4,Math.min(9,r.plotN|0));
 r.bag=Object.fromEntries(Object.entries(ob(r.bag)).filter(([k,v])=>cid(k)&&fin(v)&&v>=0));if(!cid(r.seed))r.seed='chi';
 r.book=Object.fromEntries(Object.keys(ob(r.book)).filter(k=>SAUCES[k]).map(k=>[k,1]));r.clue=Object.fromEntries(Object.entries(ob(r.clue)).filter(([k,v])=>SAUCES[k]&&Array.isArray(v)&&v.every(cid)));r.tried=ob(r.tried);
 if(!r.pot||!SAUCES[r.pot.i]||!fin(r.pot.t))r.pot=null;r.stop=Math.max(0,Math.min(20,r.stop|0));r.rep=Math.max(-10,Math.min(10,+r.rep||0));
 if(!r.van||!Array.isArray(r.van.team)||!r.van.team.every(id=>CREW.some(c=>c.id===id))||!fin(r.van.t)||r.van.k>19)r.van=null;
 r.buffs=(Array.isArray(r.buffs)?r.buffs:[]).filter(b=>b&&fin(b.v)&&fin(b.t)).map(b=>({n:String(b.n),k:String(b.k),v:b.v,t:b.t}));r.beats=ob(r.beats);
 if(r.msg&&!(r.msg.b?BEATS.some(b=>b.id===r.msg.b):MSGS[r.msg.i]))r.msg=null;if(!o.plots)r.era=2;return r}
