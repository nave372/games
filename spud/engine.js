/* Game rules only: no page code in here, so it can be simulated */
const ST=[
 {name:'Field',act:'dug',base:8,rate:1,mgr:360,hint:'Tap the field to dig up some spuds'},
 {name:'Peeler',act:'peeled',base:11,rate:.95,mgr:900,hint:'Now tap the peeler'},
 {name:'Fryer',act:'fried',base:16,rate:.85,mgr:2400,hint:'Get them in the fryer'},
 {name:'Hatch',act:'sold',base:13,rate:.9,mgr:5400,hint:'Tap the hatch to sell them'}];
const ITEMS=[
 {n:'Plain chips',v:1,c:0,d:'Salt, vinegar, no messing',col:'#ffd45e',top:''},
 {n:'Curry chips',v:2.5,c:12000,d:'Fixes most evenings',col:'#ffd45e',top:'#b8741a'},
 {n:'Loaded fries',v:6.5,c:600000,d:'Mostly cheese by weight',col:'#ffc23a',top:'#ff8a1f'},
 {n:'Gravy volcano',v:16,c:4.8e+07,d:'Comes with a waiver',col:'#f2b04a',top:'#6b3216'},
 {n:'Truffle wedges',v:40,c:6e+09,d:'Same spud, smaller plate',col:'#e6a13c',top:'#4a3b32'},
 {n:'Antimatter waffle',v:100,c:1.6e+12,d:'Do not drop it',col:'#ffdf80',top:'#8a4fd6'},
 {n:'Fondue fountain',v:250,c:8e+14,d:'Bring a towel',col:'#ffc23a',top:'#ffe9a8'},
 {n:'Ghost chilli inferno',v:620,c:4e+17,d:'You sign, then you eat',col:'#ff9a3c',top:'#e0261a'},
 {n:'Crisps of destiny',v:1550,c:3.2e+20,d:'They know your name',col:'#f7e08a',top:'#2fa58f'},
 {n:'The golden chip',v:4000,c:2e+23,d:'There is only one. You sell thousands',col:'#ffc400',top:'#fff3b0'}];
const SPEC=[
 [{n:'Tractor',d:'Field runs 60% faster'},{n:'Fancy soil',d:'All prices up 25%'}],
 [{n:'Twin blades',d:'Peeler runs 60% faster'},{n:'Waste nothing',d:'Field runs 40% faster'}],
 [{n:'Double vat',d:'Fryer runs 60% faster'},{n:'Beef dripping',d:'Cravings pay 1.5x more'}],
 [{n:'Second window',d:'Hatch runs 60% faster'},{n:'Tip jar',d:'Orders and VIPs pay double cash'}]];
const SPECLV=40;
const LOC=[
 {n:'The back field',tw:'Quiet and simple. A good place to learn',wall:'#4db6ac',kit:'#f0812b',eve:'#46357a',sky:'#8fd8f5',sun:'#ffe27a',h1:'#8ccb4c',h2:'#5da43a',soil:'#8a4b2a'},
 {n:'The seafront',tw:'Cravings last twice as long',cl:2,wall:'#5a9fd4',kit:'#f29a4a',eve:'#b9506a',sky:'#ffd7a3',sun:'#ff8b5c',h1:'#3fa7b5',h2:'#e8c77c',soil:'#b98044'},
 {n:'City centre',tw:'The hatch is 50% faster, the field is 25% slower',rt:[.75,1,1,1.5],wall:'#8a7cc2',kit:'#d9603a',eve:'#27254f',sky:'#c3b7e8',sun:'#fff1c2',h1:'#8577b8',h2:'#5b4f8c',soil:'#5a4038'},
 {n:'The airport',tw:'Prices are 40% higher, upgrades cost 10% more',p:1.4,c:1.1,wall:'#7fa6b3',kit:'#e8a13a',eve:'#2f6f8f',sky:'#bfe4ec',sun:'#ffffff',h1:'#9fb3ba',h2:'#6f868f',soil:'#6b4a3a'},
 {n:'A volcano',tw:'The fryer is twice as fast, the peeler is 30% slower',rt:[1,.7,2,1],wall:'#a8543a',kit:'#c9301c',eve:'#5a1a1a',sky:'#ff9a5c',sun:'#ffe27a',h1:'#a33a24',h2:'#6e2418',soil:'#43201a'},
 {n:'The moon',tw:'Everything is 30% slower but prices are doubled',p:2,rt:[.7,.7,.7,.7],wall:'#6a6394',kit:'#7d4a8f',eve:'#14112e',sky:'#2b2352',sun:'#7fc4f0',h1:'#c8c1dc',h2:'#a096bd',soil:'#7c7199'}];
const CREW=[
 {id:'pat',t:0,n:'Muddy Pat',r:0,k:'s0',v:.3,hat:'cap'},{id:'bev',t:2,n:'Slippy Bev',r:0,k:'s1',v:.3,hat:'bow'},
 {id:'hugo',t:0,n:'Hot Oil Hugo',r:0,k:'s2',v:.3,hat:'chef'},{id:'nuala',t:2,n:'Chatty Nuala',r:0,k:'s3',v:.3,hat:'headset'},
 {id:'tom',t:1,n:'Tiny Tom',r:0,k:'tap',v:.5,hat:'beanie'},
 {id:'colm',t:1,n:'Coupon Colm',r:1,k:'cost',v:.04,hat:'tache'},{id:'crisp',t:2,n:'Sir Crispin',r:1,k:'price',v:.25,hat:'topper'},
 {id:'nell',t:1,n:'Nightshift Nell',r:1,k:'off',v:.2,hat:'nightcap'},{id:'dj',t:2,n:'DJ Gravy',r:1,k:'crave',v:.75,hat:'shades'},
 {id:'twins',t:0,n:'Big Double',r:2,k:'all',v:.25,hat:'bandana'},{id:'wedge',t:2,n:'Countess Wedge',r:2,k:'price',v:.6,hat:'tiara'},
 {id:'orig',t:1,n:'The First Spud',r:3,k:'all',v:.5,hat:'crown'},{id:'cap',t:0,n:'Captain Chip',r:3,k:'price',v:1.5,hat:'space'},
 {id:'bap',t:1,n:'Cousin Barry',r:3,k:'all',v:.8,hat:'halfbun',x:1}];
const RAR=['Common','Rare','Epic','Legendary'],RCOL=['#9ccf6a','#5cb8ea','#b07be8','#ffb52e'];
const PERK=[
 {id:'recipe',n:"Nana's recipe",d:'Everything sells for 50% more',c:3,g:1.7,m:30},
 {id:'start',n:'Loyal staff',d:'Start each franchise with one more manager',c:6,g:1.8,m:4},
 {id:'slot',n:'Bigger staff room',d:'One more crew slot',c:4,g:4,m:3},
 {id:'cheap',n:'Second hand kit',d:'Upgrades cost 5% less',c:3,g:1.7,m:8},
 {id:'crave',n:'Loud adverts',d:'Cravings pay 1 more times the price',c:3,g:2,m:6},
 {id:'tap',n:'Greasy thumbs',d:'Taps do 60% more',c:2,g:1.8,m:8},
 {id:'night',n:'Night shift',d:'Away time lasts 2 hours longer and pays 10% more',c:2,g:1.8,m:5},
 {id:'gard',n:'Grandad',d:'He harvests and replants the garden while you’re away',c:12,g:1,m:1},
 {id:'luck',n:'Better adverts for staff',d:'Rarer applicants turn up',c:3,g:2,m:5}];
const GR=[1,3,8,20];
const GOALS=[
 {id:'tap',n:'Thumbs of steel',d:x=>`Tap ${x} times`,v:()=>S.st.tap,t:[300,3000,15e3,6e4]},
 {id:'up',n:'Always tinkering',d:x=>`Buy ${x} levels`,v:()=>S.st.up,t:[150,1200,5e3,15e3]},
 {id:'ord',n:'Yes chef',d:x=>`Finish ${x} orders`,v:()=>S.done,t:[10,60,250,1000]},
 {id:'vip',n:'Friends in high places',d:x=>`Serve ${x} VIPs`,v:()=>S.st.vip,t:[3,25,100,300]},
 {id:'cr',n:'Give them what they want',d:x=>`Sell into ${x} cravings`,v:()=>S.st.cr,t:[5,40,150,500]},
 {id:'crew',n:'One big family',d:x=>`Meet ${x} crew`,v:()=>Object.keys(S.crew).length,t:[4,8,11,13]},
 {id:'star',n:'Critically acclaimed',d:x=>`Earn ${x} menu stars`,v:()=>allStars(),t:[4,12,25,40]},
 {id:'gro',n:'Green fingers',d:x=>`Harvest ${x} ingredients`,v:()=>S.grown,t:[20,150,600,2500]},
 {id:'sau',n:'Mad scientist',d:x=>`Discover ${x} sauces`,v:()=>Object.keys(S.book).length,t:[3,8,15,22]},
 {id:'van',n:'Turf war',d:x=>`Win ${x} van runs`,v:()=>S.stop,t:[2,7,13,20]},
 {id:'fr',n:'On the move',d:x=>`Open ${x} franchise${x>1?'s':''}`,v:()=>S.fr,t:[1,3,6,12]}];
const STARS=[150,1500,15e3,15e4,15e5];
/* runs started before the big update keep their old costs until the next franchise */
const grow=()=>S.old?1.17:1.2;
let S;
const fresh=()=>({v:1,cash:0,run:0,life:0,buf:[0,0,0],lvl:[1,1,1,1],mgr:[0,0,0,0],items:1,menu:0,sold:Array(10).fill(0),spec:[0,0,0,0],st:{tap:0,up:0,vip:0,cr:0},goal:{},sauce:2,sauceT:0,hot:0,day:'',music:1,buzz:1,tut:0,old:0,era:3,...worldFresh(),crew:{},eq:[],cvs:0,offer:null,gold:0,goldAll:0,fr:0,perk:{},orders:[],crave:null,craveIn:40,rush:0,swap:0,done:0,mute:0,t:Date.now()});
const pk=id=>S.perk[id]||0;
const clv=id=>S.crew[id]?Math.min(6,1+Math.floor(Math.log2(S.crew[id]))):0;
const cb=k=>S.eq.reduce((a,id)=>{const c=CREW.find(c=>c.id===id);return a+(c&&c.k===k?c.v*clv(id):0)},wb(k));
const twist=()=>LOC[S.fr%LOC.length];
const boostX=()=>(S.rush>0?3:1)*(S.hot>0?2:1);
const slots=()=>2+pk('slot');
const stars=i=>STARS.filter(t=>S.sold[i]>=t).length;
const allStars=()=>ITEMS.reduce((a,_,i)=>a+stars(i),0);
const rate=i=>{const l=S.lvl[i];return ST[i].rate*l*2**Math.floor(l/25)*Math.max(.3,1+cb('s'+i)+cb('all'))*(twist().rt?twist().rt[i]:1)*(S.spec[i]===1?1.6:1)*(i===0&&S.spec[1]===2?1.4:1)*boostX()};
const flow=()=>Math.min(rate(0),rate(1),rate(2),rate(3));
const slowest=()=>[0,1,2,3].reduce((a,i)=>rate(i)<rate(a)?i:a,0);
const craveX=()=>3+pk('crave')+cb('crave')+(S.spec[2]===2?1.5:0);
const basePrice=i=>ITEMS[i].v*1.5*(1+.05*S.goldAll)*(1+.5*pk('recipe'))*2.2**S.fr*Math.max(.3,1+cb('price'))*(twist().p||1)*(S.spec[0]===2?1.25:1)*(1+.1*allStars());
const price=()=>basePrice(S.menu)*(S.crave&&S.crave.i===S.menu?craveX():1);
const disc=()=>(1-.05*pk('cheap'))*Math.max(.4,1-cb('cost'))*(twist().c||1);
const cost=(i,n=1)=>ST[i].base*disc()*grow()**(S.lvl[i]-1)*(grow()**n-1)/(grow()-1);
const cap=i=>20+rate(i+1)*30;
const auto=()=>S.mgr.every(Boolean);
function earn(x){S.cash+=x;S.run+=x;S.life+=x;prog('earn',x)}
function prog(k,x,i){for(const o of S.orders)if(o.k===k&&(o.i==null||o.i===i))o.p=Math.min(o.n,o.p+x)}
function work(i,amt){
 if(i>0)amt=Math.min(amt,S.buf[i-1]);
 if(i<3)amt=Math.min(amt,Math.max(0,cap(i)-S.buf[i]));
 if(amt<=0)return 0;
 if(i>0)S.buf[i-1]-=amt;
 if(i<3)S.buf[i]+=amt;else{S.sold[S.menu]+=amt;if(S.crave&&S.crave.i===S.menu&&!S.crave.hit){S.crave.hit=1;S.st.cr++}prog('sell',amt,S.menu);earn(amt*price())}
 return amt}
function tap(i){S.st.tap++;prog('tap',1);return work(i,Math.max(1,rate(i)*.4)*(1+.6*pk('tap')+cb('tap')))}
const SAUCE=480;
function sauceUp(dt){if(S.sauce>=3){S.sauceT=0;return}S.sauceT+=dt;while(S.sauceT>=SAUCE&&S.sauce<3){S.sauceT-=SAUCE;S.sauce++}}
function sauce(){if(S.sauce<1)return false;S.sauce--;S.hot+=60;return true}
function tick(dt,rnd=Math.random){
 S.rush=Math.max(0,S.rush-dt);S.swap=Math.max(0,S.swap-dt);S.hot=Math.max(0,S.hot-dt);sauceUp(dt);worldTick(dt,rnd);
 if(S.items>1){if(S.crave){S.crave.t-=dt;if(S.crave.t<=0){S.crave=null;S.craveIn=35+rnd()*25}}
  else if((S.craveIn-=dt)<=0)S.crave={i:S.items-1-(rnd()<.55?1:0),t:35*(twist().cl||1)}}
 let s=0;for(let i=3;i>=0;i--)if(S.mgr[i]){const a=work(i,rate(i)*dt);if(i===3)s=a}
 while(S.orders.length<3)S.orders.push(order(rnd));
 return s}
function order(rnd=Math.random){
 const f=flow()/boostX(),have=S.orders.map(o=>o.k),ks=['sell','tap','lvl','earn'].filter(k=>!have.includes(k)),k=ks[Math.floor(rnd()*ks.length)]||'sell',o={k,p:0,cv:rnd()<.6?1:0};
 const nice=x=>{const m=10**Math.max(0,Math.floor(Math.log10(x))-1);return Math.ceil(x/m)*m};
 if(k==='sell'){o.i=Math.max(0,S.items-1-(rnd()<.4?1:0));o.n=nice(Math.max(20,f*(80+rnd()*60)))}
 if(k==='tap')o.n=nice(50+rnd()*70);
 if(k==='lvl')o.n=8+Math.floor(rnd()*10);
 if(k==='earn')o.n=nice(Math.max(60,f*basePrice(S.items-1)*(90+rnd()*60)));
 return o}
const reward=()=>Math.max(25,flow()/boostX()*basePrice(S.menu)*45)*(S.spec[3]===2?2:1);
function claim(j){const o=S.orders[j];if(!o||o.p<o.n)return null;S.orders.splice(j,1);S.done++;if(o.cv||S.done===1){S.cvs++;return 'cv'}const r=reward();earn(r);return r}
function buyN(i,mode){
 if(mode===1||mode===10)return mode;
 if(mode==='next')return 25-S.lvl[i]%25;
 const c1=cost(i);return Math.max(1,Math.floor(Math.log(S.cash*(grow()-1)/c1+1)/Math.log(grow())+1e-9))}
function upgrade(i,n){const c=cost(i,n);if(S.cash<c)return false;S.cash-=c;S.lvl[i]+=n;S.st.up+=n;prog('lvl',n);return true}
function hire(i){if(S.mgr[i]||S.cash<ST[i].mgr)return false;S.cash-=ST[i].mgr;S.mgr[i]=1;return true}
function unlock(){const it=ITEMS[S.items];if(!it||S.cash<it.c)return false;S.cash-=it.c;S.menu=S.items++;return true}
const need=()=>S.old?2e6*55**S.fr:S.era<3?2e7*600**(S.fr**.7):3e7*1100**(S.fr**.68);
const goldGain=()=>S.run<need()?0:Math.floor(6*1.9**S.fr*(S.run/need())**.3);
function franchise(){const g=goldGain();if(!g)return 0;const k=S;S=Object.assign(fresh(),{life:k.life,sold:k.sold,crew:k.crew,eq:k.eq,cvs:k.cvs+1,offer:k.offer,gold:k.gold+g,goldAll:k.goldAll+g,fr:k.fr+1,perk:k.perk,done:k.done,mute:k.mute,st:k.st,goal:k.goal,sauce:k.sauce,sauceT:k.sauceT,day:k.day,music:k.music,buzz:k.buzz,tut:9,...Object.fromEntries(WKEEP.map(x=>[x,k[x]]))});for(let i=0;i<pk('start');i++)S.mgr[i]=1;return g}
const pcost=p=>Math.ceil(p.c*p.g**pk(p.id));
function perk(id){const p=PERK.find(p=>p.id===id),c=pcost(p);if(pk(id)>=p.m||S.gold<c)return false;S.gold-=c;S.perk[id]=pk(id)+1;if(id==='start'&&S.mgr.includes(0))S.mgr[S.mgr.indexOf(0)]=1;return true}
function applicants(rnd=Math.random){
 if(S.offer)return S.offer;const l=pk('luck'),w=[60-6*l,29,9+3*l,2+1.2*l],out=[];
 while(out.length<3){let x=rnd()*w.reduce((a,b)=>a+b),r=0;while(x>w[r])x-=w[r++];const ps=CREW.filter(c=>!c.x&&c.r===Math.min(r,3)&&!out.includes(c.id));if(ps.length)out.push(ps[Math.floor(rnd()*ps.length)].id)}
 return S.offer=out}
function pick(id){S.offer=null;S.cvs--;S.crew[id]=(S.crew[id]||0)+1;if(!S.eq.includes(id)&&S.eq.length<slots())S.eq.push(id)}
const awayCap=()=>(4+2*pk('night'))*3600,awayEff=()=>.5+.1*pk('night')+cb('off');
function away(sec){if(!auto()){sauceUp(sec);worldTick(sec);return 0}S.rush=0;S.hot=0;S.crave=null;sauceUp(sec);const n=flow()*Math.min(sec,awayCap())*awayEff(),x=n*price();S.sold[S.menu]+=n;earn(x);worldTick(sec);return x}
const tierOf=g=>S.goal[g.id]||0;
const goalOk=g=>tierOf(g)<4&&g.v()>=g.t[tierOf(g)];
function goalClaim(id){const g=GOALS.find(g=>g.id===id);if(!g||!goalOk(g))return 0;const x=GR[tierOf(g)];S.goal[id]=tierOf(g)+1;S.gold+=x;S.goldAll+=x;return x}
function choose(i,k){if(S.spec[i]||S.lvl[i]<SPECLV)return false;S.spec[i]=k;return true}
function daily(today){if(S.day===today||S.life<500)return false;S.day=today;S.cvs++;S.sauce=Math.min(3,S.sauce+1);return true}
/* turns any saved game, old or new, into a valid state, or null */
function clean(o){if(!o||o.v!==1)return null;const d=fresh(),r=Object.assign({},d,o),num=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(x=>Number.isFinite(x)&&x>=0);
 if(Array.isArray(r.sold))while(r.sold.length<ITEMS.length)r.sold.push(0);
 for(const k in d)if(typeof d[k]==='number'&&!Number.isFinite(r[k]))return null;
 if(!num(r.buf,3)||!num(r.lvl,4)||!num(r.mgr,4)||!num(r.spec,4)||!num(r.sold,ITEMS.length)||!ITEMS[r.menu]||r.items<1||r.items>ITEMS.length)return null;
 const ok=id=>CREW.some(c=>c.id===id),keep=(x,t)=>Object.fromEntries(Object.entries(x||{}).filter(([k,v])=>t(k)&&v>0&&Number.isFinite(v)));
 r.st=Object.assign({},d.st,keep(r.st,k=>k in d.st));r.crew=keep(r.crew,ok);r.perk=keep(r.perk,k=>PERK.some(p=>p.id===k));r.goal=keep(r.goal,k=>GOALS.some(g=>g.id===k));
 r.eq=(Array.isArray(r.eq)?r.eq:[]).filter(k=>r.crew[k]);r.day=String(r.day);if(r.life>50)r.tut=9;if(!o.spec)r.old=1;
 if(r.offer&&!(Array.isArray(r.offer)&&r.offer.every(ok)))r.offer=null;if(r.crave&&!(ITEMS[r.crave.i]&&Number.isFinite(r.crave.t)))r.crave=null;
 r.orders=(Array.isArray(r.orders)?r.orders:[]).filter(o=>o&&['sell','tap','lvl','earn'].includes(o.k)&&Number.isFinite(o.n)&&Number.isFinite(o.p)&&(o.k!=='sell'||ITEMS[o.i]));return worldClean(r,o)}
