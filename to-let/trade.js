/* The high street, more staff, and challenge cities. No page code */
/* rate is the share of your rent it takes at level 1. run is seconds. pk is what it does for everybody while somebody's running it */
const TRADE=[
 {id:'pie',n:'Pie Society',k:'pie shop',hob:'cooking',tr:'baker',run:60,rate:0.06,open:600,set:0.01,pk:'rent',mx:.35,d:v=>`All rent’s up ${v}%`},
 {id:'flor',n:'Bloom Service',k:'florist',hob:'plants',tr:'green',run:120,rate:0.06,open:1200,set:0.045,pk:'mood',mx:14,pt:1,d:v=>`Everyone’s ${v} points happier`},
 {id:'tool',n:'Nuts About Bolts',k:'hardware shop',hob:'crafts',tr:'diy',run:300,rate:0.065,open:2400,set:0.2,pk:'cost',mx:.22,d:v=>`Furniture’s ${v}% cheaper`},
 {id:'book',n:'Spine Tingle',k:'bookshop',hob:'books',tr:'quiet',run:720,rate:0.07,open:4200,set:1,pk:'xp',mx:.6,d:v=>`${v}% more experience`},
 {id:'disc',n:'Second Spin',k:'record shop',hob:'music',tr:'drum',run:1800,rate:0.075,open:7200,set:4.5,pk:'bond',mx:1.2,d:v=>`People get on ${v}% faster`},
 {id:'bike',n:'Spokes and Folks',k:'bike shop',hob:'sport',tr:'neat',run:3600,rate:0.08,open:10800,set:20,pk:'heart',mx:.9,d:v=>`Hearts fill ${v}% faster`},
 {id:'arc',n:'Button Bash',k:'arcade',hob:'gaming',tr:'owl',run:7200,rate:0.09,open:16200,set:100,pk:'gem',mx:.6,d:v=>`You find ${v}% more gems`},
 {id:'film',n:'The Flicks',k:'little cinema',hob:'films',tr:'home',run:14400,rate:0.1,open:25200,set:450,pk:'away',mx:.4,d:v=>`You earn ${v}% more of the rent while you’re out`}];
const TMILE=[10,25,50,75,100,150,200];
Object.assign(FEAT,{shops:11});
STAFF.push(
 {id:'desk',n:'Receptionist',who:'Blessing',d:l=>`Lets an empty flat every ${deskT(l)} seconds. ${S&&S.wl.o?'Has a list of who you’re after':'Leaves characters for you'}`,c:8e3,g:7,m:10,lv:7,look:{sk:5,hr:'braid',hc:'#1d1512',top:'#e27aa0',leg:'#22304f',spec:'round'}},
 {id:'soc',n:'Social secretary',who:'Marguerite',d:l=>`People get on ${l*12}% faster, and she patches up a feud every ${Math.round(socT(l)/6)/10} minutes`,c:9e4,g:9,m:10,lv:8,look:{sk:1,hr:'curly',hc:'#c9572a',top:'#8a5fbf',leg:'#4a4460',scarf:'#ffc93d'}},
 {id:'walk',n:'Dog walker',who:'Bo',d:l=>`Fusses a pet every ${walkT(l)} seconds`,c:2e5,g:8,m:10,lv:9,look:{sk:3,hr:'short',hc:'#3a2418',top:'#3fa06a',leg:'#5a4632',hat:'cap'}},
 {id:'area',n:'Area manager',who:'Dolores',d:l=>`Your shops run ${l*6}% faster`,c:2e6,g:10,m:12,lv:13,look:{sk:2,hr:'bun',hc:'#1d1512',top:'#e8a81c',leg:'#22304f',scarf:'#22304f'}},
 {id:'law',n:'Solicitor',who:'Mr Pym',d:l=>`Your team’s ${l*6}% stronger, and Grabb gets round to things ${l*10}% slower`,c:5e6,g:11,m:10,lv:14,look:{sk:0,hr:'bald',hc:'#8d93a8',top:'#2b2b3a',leg:'#2b2b3a',spec:'round',tie:'#e2475f'}},
 {id:'fore',n:'Foreman',who:'Big Sal',d:l=>`Does up ${l>5||l>=propN()?'every building':l+' building'+(l>1?'s':'')} for you, with a share of the rent. Set it on the Buildings page`,c:2e7,g:12,m:6,lv:18,look:{sk:4,hr:'afro',hc:'#1d1512',top:'#ff8a3c',leg:'#3a4048',beard:'#1d1512'}});
STAFF.forEach(s=>{if(s.look&&!HAIRS.includes(s.look.hr))s.look.hr='pony'});
const deskT=l=>Math.max(8,Math.round(60*.8**(l-1))),socT=l=>Math.max(60,Math.round(300*.84**(l-1))),walkT=l=>Math.max(5,Math.round(40*.82**(l-1)));
const staffOk=s=>!s.lv||S.lvl>=s.lv||S.city>0;
/* ---- challenge cities ---- */
const CHAL=[
 {id:'solo',n:'On your own',d:'No staff at all. Not even a cleaner.',r:'Staff cost half as much'},
 {id:'loud',n:'Paper walls',d:'Everybody hears everything. People stand two less levels of noise.',r:'Everyone’s 6 points happier'},
 {id:'fair',n:'Fair rents',d:'Nobody pays more than Fair, and there’s a quarter off all rent.',r:'All rent’s up 40%'},
 {id:'dear',n:'Expensive taste',d:'Everybody expects much better furniture.',r:'Furniture’s 15% cheaper'},
 {id:'blank',n:'Blank slate',d:'Your golden key perks are switched off.',r:'25% more golden keys'},
 {id:'shut',n:'Shutters down',d:'The high street’s closed.',r:'Shops take 50% more'}];
const chOn=id=>S.ch.on===id,chDone=id=>S.ch.done[id]||0,chCan=id=>CHAL.some(q=>q.id===id)&&id!==S.ch.on&&chDone(id)<(has('gold')?2:1);
/* who you're after. s fewest stars, q quiet, c no trouble, j suits a shop, h hold out for it, o the receptionist can have the story characters too */
const WISH0={s:0,q:0,c:0,j:0,h:0,o:0};
const freshTrade=()=>({shops:{},pki:0,rush:null,rushIn:300,ch:{on:null,done:{}},fm:{on:{},sh:1,c:{}},dk:0,dkIn:20,socIn:60,walkIn:20,wl:{...WISH0},set:1});
/* ---- who's who, by id, flatmates included ---- */
let whG=0,whS=null,whM={};
const whoIs=id=>{if(whG!==cgen||whS!==S){whG=cgen;whS=S;whM={};eachUnit((u,p,k)=>{for(const q of folk(u.ten))whM[q.id]={q,t:u.ten,u,p,k}})}return id&&whM[id]||null};
const tdef=id=>TRADE.find(x=>x.id===id),shopOf=id=>S.shops[id]||null,ownShops=()=>TRADE.filter(x=>S.shops[x.id]);
const jobOf=id=>{for(const k in S.shops)if(S.shops[k].m===id)return tdef(k);return null};
const shopsOpen=()=>on('shops')&&!chOn('shut');
/* ---- what a shop's worth ---- */
const rentInc=()=>income()/tmpM();
/* prices go by the best rent you've had in this city, so they can't be dodged by emptying the place */
/* Every city has its own set price list, like it does for buildings. shopU is about what a city's worth a second by the time you leave, and each move makes levels a little easier to get.
   Anybody part way through a city from before the list keeps their old price, which went up with their rent, until it reaches the set one */
const shopU=()=>needB()*1e-4/TUNE.shE**S.city*(has('shop')?.5:1),trInc=()=>Math.max(S.pki,rentInc(),.45*(S.lvl+1)),setOr=(a,old)=>S.set?a:Math.min(a,old());
const lvM=l=>(1+.15*(l-1))*1.5**TMILE.filter(m=>l>=m).length;
const suits=(x,q)=>(q.hob===x.hob?2:0)+(q.tr===x.tr?1:0);
const mgrM=(x,w)=>w?(1+.25*suits(x,w.q))*(.8+.1*w.q.st):1;
const trSpd=()=>(1+.06*sl('area'))*(fav('shop')?3:1);
const shopPay=x=>{const s=S.shops[x.id];return s?rentInc()*x.rate*x.run*lvM(s.l)*mgrM(x,whoIs(s.m))*1.5**chDone('shut')*(1+(city().fx.shop||0)):0};
const shopInc=()=>{if(!shopsOpen())return 0;let a=0;for(const x of ownShops())if(whoIs(S.shops[x.id].m))a+=shopPay(x)/x.run*trSpd();return a};
/* what it does for everybody. Only while somebody's behind the counter */
let tpG=0,tpS=null,tpM={};
const perkV=(x,l)=>x.mx*l/(l+18);
const tp=k=>{if(tpG!==cgen||tpS!==S){tpG=cgen;tpS=S;tpM={};if(S.shops&&shopsOpen())for(const x of ownShops())if(whoIs(S.shops[x.id].m))tpM[x.pk]=perkV(x,S.shops[x.id].l)}return tpM[k]||0};
const perkT=(x,l)=>x.d(x.pt?Math.round(perkV(x,l)*10)/10:Math.round(perkV(x,l)*1000)/10);
/* ---- opening and growing ---- */
const TGROW=1.15;
const openShop=x=>setOr(shopU()*x.set,()=>trInc()*x.open);
const canOpen=x=>{const i=TRADE.indexOf(x);return shopsOpen()&&!S.shops[x.id]&&(!i||!!S.shops[TRADE[i-1].id])};
function buyShop(id){const x=tdef(id),c0=openShop(x);if(!canOpen(x)||S.cash<c0)return false;S.cash-=c0;S.shops[id]={l:1,m:0,t:0,r:0};S.st.shl++;cgen++;addXp(40);return true}
const shopCost=(x,n=1)=>{const s=S.shops[x.id];return setOr(shopU()*x.rate*TUNE.shK,()=>trInc()*x.open*.45)*TGROW**(s.l-1)*(TGROW**n-1)/(TGROW-1)};
/* seconds for the next lot of levels to earn their money back. Only if somebody's running it */
const shopPB=(x,n)=>{const s=S.shops[x.id],w=s&&whoIs(s.m),g=w?shopPay(x)/x.run*trSpd()/(fav('shop')?3:1)*(lvM(s.l+n)/lvM(s.l)-1):0;return g>0?shopCost(x,n)/g:Infinity};
const nextTM=l=>TMILE.find(m=>m>l&&m<=tMax())||tMax();
const shopN=(x,mode)=>{const l=S.shops[x.id].l,left=tMax()-l;return Math.max(1,Math.min(left,mode==='max'?Math.floor(Math.log(S.cash*(TGROW-1)/shopCost(x)+1)/Math.log(TGROW)+1e-9):mode==='mile'?nextTM(l)-l:mode))};
function upShop(id,n=1){const x=tdef(id),s=S.shops[id];if(!s||s.l>=tMax()||!shopsOpen())return false;n=Math.min(n,tMax()-s.l);const c0=shopCost(x,n);if(S.cash<c0)return false;S.cash-=c0;const a=s.l;s.l+=n;S.st.shl+=n;quest('shl',n);addXp(2*n);cgen++;return{mile:TMILE.some(m=>a<m&&s.l>=m)}}
/* ---- runs ---- */
function startRun(id){const s=S.shops[id];if(!s||s.t>0||s.r||!shopsOpen())return false;s.t=tdef(id).run;return true}
function takeTill(id){const s=S.shops[id],x=tdef(id);if(!s||!s.r)return 0;s.r=0;const c0=shopPay(x);earn(c0);S.st.run++;addXp(3);return c0}
/* ---- who runs what ---- */
const people=()=>{const o=[];eachUnit((u,p,k)=>{for(const q of folk(u.ten))o.push({q,t:u.ten,u,p,k})});return o};
const fitOf=(x,w)=>mgrM(x,w)*100+(w.t.h||0)/50;
function setMgr(id,pid){const s=S.shops[id];if(!s||pid&&!whoIs(pid))return false;for(const k in S.shops)if(S.shops[k].m===pid)S.shops[k].m=0;s.m=pid||0;if(s.m){if(s.r)takeTill(id);if(s.t<=0)s.t=tdef(id).run;const w=whoIs(s.m);addMod(w.t,'New job',6,300)}cgen++;return true}
/* give the empty jobs to whoever suits them best */
function fillJobs(){let n=0;const l=people();for(let z=0;z<TRADE.length;z++){let b=null;for(const x of ownShops()){if(whoIs(S.shops[x.id].m))continue;for(const w of l){if(jobOf(w.q.id))continue;const f=fitOf(x,w)*x.rate;if(!b||f>b.f)b={f,x,w}}}if(!b)break;setMgr(b.x.id,b.w.q.id);n++}return n}
/* ---- a queue out the door ---- */
const rushPay=(id,k)=>{const x=tdef(id);return Math.max(reward(2),shopPay(x)/x.run*600)*(.5+1.5*k)};
function rushEnd(k,n){const q=S.rush;if(!q)return null;S.rush=null;S.rushIn=260+rnd()*260;S.st.srv+=n;S.st.rush++;quest('rush',1);quest('srv',n);const x=rushPay(q.id,k),r=[['cash',x]];earn(x);addXp(8+10*k);passXp(12);if(k>=.95)r.push(['gems',addGems(3)]);const w=whoIs(S.shops[q.id]&&S.shops[q.id].m);if(w)addMod(w.t,'You helped with the rush',6,400);return{r,id:q.id}}
/* ---- the receptionist ---- */
let vwU=null;
/* the fewest wishes missed, then whoever pays most or fits in best */
function deskPick(p,k,mode){const u=p.units[k],o=u.ten,ms=u.apps.map(misses);let b=-1,bs=-1e9,bm=9;u.apps.forEach((a,j)=>{u.ten=a;cgen++;const h=moodT(p,k);let s=rentOf(p,u,h);if(mode){s=h;for(const z of[k-1,k+1])if(p.units[z]&&p.units[z].ten)s+=moodT(p,z);for(const q of p.units)if(q.ten&&q!==u)s+=compat(a,q.ten,false)*12}if(ms[j]<bm||ms[j]===bm&&s>bs){bm=ms[j];bs=s;b=j}});u.ten=o;cgen++;return b}
const noisy=t=>t.nz>1,costly=t=>(t.brk||1)>1||(t.rent||0)<0;
/* shops with nobody in them who's into the right thing, and whether this person would do better */
const jobsGoing=()=>shopsOpen()?ownShops().filter(x=>{const w=whoIs(S.shops[x.id].m);return!w||suits(x,w.q)<2}):[];
const jobFor=a=>jobsGoing().find(x=>x.hob===a.hob&&mgrM(x,{q:a})>mgrM(x,whoIs(S.shops[x.id].m)));
function wants(){const w=S.wl,l=[];if(w.s)l.push(a=>a.st>=w.s);if(w.q)l.push(a=>!noisy(trait(a.tr)));if(w.c)l.push(a=>!costly(trait(a.tr)));if(w.j&&jobsGoing().length)l.push(a=>!!jobFor(a));return l}
const misses=a=>wants().filter(f=>!f(a)).length;
/* the chance that one person through the door would do, and that one of three would */
function wishOdds(pi){const w=S.wl,sw=starW(pi),all=l=>l.reduce((a,b)=>a+b,0),n=w.j?jobsGoing().length:0;return(w.s?all(sw.slice(w.s-1))/all(sw):1)*all(TRAITS.filter(t=>!(w.q&&noisy(t)||w.c&&costly(t))).map(t=>t.w))/all(TRAITS.map(t=>t.w))*(n?n/HOB.length:1)}
const tryOdds=pi=>1-(1-wishOdds(pi))**3;
/* moving in, and straight into the job if that's what you were after */
function settle(p,u,j){const a=u.apps&&u.apps[j],x=a&&S.wl.j?jobFor(a):null;if(!a||!moveIn(p,u,j))return null;if(x)setMgr(x.id,a.id);return{a,x}}
/* her turn: one flat let, and if she's holding out, anybody who won't do goes home and three more come */
function deskTurn(r){let done=0;eachUnit((u,p,k)=>{if(!u.open||u.ten||!u.apps||u===vwU||!S.wl.o&&u.apps.some(a=>a.sp)&&!(mc('let')&&u.apps.wt>120)||done&&!S.wl.h)return;const j=deskPick(p,k,S.dk);if(S.wl.h&&misses(u.apps[j])){u.no=(u.no||0)+1;makeApps(p,u,r,!S.wl.o);return}if(done)return;done=1;const o=settle(p,u,j);if(o)ev.push(['desk',p.i,k,o.a.n,o.x?o.x.id:0])})}
/* paying to keep looking. Stops at somebody who fits, or a character you've never met, unless you've just passed them over. Free if they're already stood there */
const SEEK=10,turned=new Set();
function seek(p,k,r=rnd){const u=p.units[k];if(!u||!u.apps||u.ten||!wants().length)return null;for(const a of u.apps)if(a.sp)turned.add(a.sp);let n=0;for(;;){const j=deskPick(p,k,S.dk);if(!misses(u.apps[j])){u.apps[j].ref=1;return{n,j}}
 if(n){const c=u.apps.findIndex(a=>a.sp&&!turned.has(a.sp)&&!S.sp[a.sp].ch&&!a.ht&&!S.sp[a.sp].hx);if(c>=0)return{n,j:c,neu:1}}
 if(n>=SEEK||S.gems<5)return{n,j:-1,dry:S.gems<5};S.gems-=5;n++;makeApps(p,u,r)}}
/* ---- once a second ---- */
function tradeTick(dt,r){const li=rentInc();if(li>S.pki)S.pki=li;
 if(shopsOpen()){const v=trSpd()*dt;for(const x of ownShops()){const s=S.shops[x.id];if(s.m&&!whoIs(s.m)){s.m=0;cgen++;ev.push(['quit',x.id])}
   if(s.m){if(s.r)takeTill(x.id);if(s.t<=0)s.t=x.run;s.t-=v;let z=0;while(s.t<=0&&z++<30){earn(shopPay(x));S.st.run++;addXp(1);s.t+=x.run;ev.push(['till',x.id])}}else if(s.t>0){s.t-=v;if(s.t<=0){s.t=0;s.r=1;ev.push(['ready',x.id])}}}
  if(S.rush){if((S.rush.t-=dt)<=0||!S.shops[S.rush.id]){S.rush=null;S.rushIn=200+r()*200}}else if((S.rushIn-=dt)<=0){const l=ownShops().filter(x=>whoIs(S.shops[x.id].m));if(l.length){S.rush={id:pickOf(l,r).id,t:240};ev.push(['rush',S.rush.id])}else S.rushIn=60}}
 if(sl('desk')&&(S.dkIn-=dt)<=0){S.dkIn=deskT(sl('desk'));deskTurn(r)}
 if(sl('soc')&&(S.socIn-=dt)<=0){S.socIn=socT(sl('soc'));let w=null;for(const p of owned())for(const q of pairs(p))if(q.v<=-40&&(!w||q.v<w.v))w=q;if(w){const z=S.bonds[bkey(w.a.id,w.b.id)];if(z){z[0]=Math.min(0,z[0]+45);if(z[0]>-12)z[1]&=~4;cgen++;ev.push(['soc',duo(w.a),duo(w.b)])}}}
 if(sl('walk')&&(S.walkIn-=dt)<=0){S.walkIn=walkT(sl('walk'));const q=S.pets.find(q=>!(q.t>0));if(q)fuss(q)}
 foreTick(dt)}
/* ---- the foreman spends a share of a building's rent on that building ---- */
const FSH=[.1,.25,.5];let foT=0;
const foreIn=i=>sl('fore')>0&&!!S.fm.on[i]&&owned().filter(p=>S.fm.on[p.i]).slice(0,sl('fore')>5?99:sl('fore')).some(p=>p.i===i);
function foreTick(dt){if(!sl('fore'))return;for(const p of owned())if(foreIn(p.i)){let x=0;for(const u of p.units)x+=rentOf(p,u);S.fm.c[p.i]=(S.fm.c[p.i]||0)+x*FSH[S.fm.sh]*dt}
 if((foT+=dt)<5)return;foT=0;for(const p of owned())if(foreIn(p.i)&&S.fm.c[p.i]>0){const r=raiseTo(p.units.filter(u=>u.open).map(u=>({p,u,cap:NOCAP})),S.fm.c[p.i]);S.fm.c[p.i]=Math.max(0,S.fm.c[p.i]-r.x)}}
/* ---- while you're out. s is paid seconds, sec is real ones ---- */
function tradeAway(s,sec){let x=0;if(shopsOpen())for(const q of ownShops()){const z=S.shops[q.id];if(whoIs(z.m))x+=shopPay(q)/q.run*trSpd()*s*awayEff();else if(z.t>0){z.t-=sec;if(z.t<=0){z.t=0;z.r=1}}}
 if(sl('fore'))for(const p of owned())if(foreIn(p.i)){let y=0;for(const u of p.units)y+=rentOf(p,u);S.fm.c[p.i]=(S.fm.c[p.i]||0)+y*FSH[S.fm.sh]*s*awayEff()}
 S.rush=null;S.rushIn=Math.min(S.rushIn,90);return x}
/* ---- jobs and goals ---- */
Object.assign(QT,{rush:()=>1,shl:()=>2,srv:()=>8});Object.assign(QN,{rush:()=>'Help out with a rush in a shop',shl:n=>`Buy ${n} shop levels`,srv:n=>`Serve ${n} customers`});ONCE.rush=1;
{const any=()=>shopsOpen()&&ownShops().some(x=>whoIs(S.shops[x.id].m));Object.assign(QOK,{rush:any,srv:any,shl:()=>shopsOpen()&&ownShops().some(x=>S.shops[x.id].l<tMax())})}
const shopLv=()=>ownShops().reduce((a,x)=>a+S.shops[x.id].l,0);
GOALS.push({id:'hs',n:'Nation of shopkeepers',d:x=>`Reach ${x} shop levels between them`,v:()=>shopLv(),t:[5,25,70,150,300]},{id:'sv',n:'Next, please',d:x=>`Serve ${x} customers`,v:()=>S.st.srv,t:[10,60,250,800,2500]},{id:'cy',n:'The hard way',d:x=>x>1?`Finish ${x} challenge cities`:'Finish a challenge city',v:()=>Object.keys(S.ch.done).length,t:[1,2,3,4,6]});
/* ---- saves ---- */
function cleanTrade(r,was=r){if(!r)return r;const fin=Number.isFinite,ob=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{},ids=new Set();r.props.forEach(p=>{if(p)p.units.forEach(u=>{for(const q of folk(u.ten))ids.add(q.id)})});
 const o={};for(const x of TRADE){const s=ob(r.shops)[x.id];if(!s||!fin(s.l)||s.l<1)break;o[x.id]={l:clamp(s.l|0,1,200),m:ids.has(s.m)?s.m:0,t:fin(s.t)?clamp(s.t,0,x.run):0,r:s.r?1:0}}
 const seen=new Set();for(const k in o){if(o[k].m&&seen.has(o[k].m))o[k].m=0;seen.add(o[k].m)}r.shops=o;
 r.rush=r.rush&&o[r.rush.id]&&fin(r.rush.t)?{id:r.rush.id,t:r.rush.t}:null;const c0=ob(r.ch);r.ch={on:CHAL.some(q=>q.id===c0.on)?c0.on:null,done:Object.fromEntries(CHAL.filter(q=>ob(c0.done)[q.id]).map(q=>[q.id,c0.done[q.id]>1?2:1]))};
 const f=ob(r.fm);r.fm={on:Object.fromEntries(PROPS.map((_,i)=>i).filter(i=>ob(f.on)[i]).map(i=>[i,1])),sh:clamp(f.sh==null?1:f.sh|0,0,2),c:Object.fromEntries(PROPS.map((_,i)=>[i,+ob(f.c)[i]]).filter(q=>fin(q[1])&&q[1]>0))};r.dk=r.dk?1:0;const w=ob(r.wl);r.set=was.set===undefined?0:r.set?1:0;r.wl={s:[3,4,5].includes(w.s)?w.s:0};for(const k of['q','c','j','h','o'])r.wl[k]=w[k]?1:0;return r}
