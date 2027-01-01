/* The control room: twelve machines, built in order and kept for good, that play more and more of the game for you. No page code */
FEAT.auto=12;
/* c is the city you need to have reached, f the price as a share of what the city you're in asks for */
const MACH=[
 {id:'chute',c:0,f:1e-6,n:'The rent chute',d:'Collects the rent in every building, all the time.'},
 {id:'post',c:0,f:1e-5,n:'The post sorter',d:'Hands in jobs, goals, pass prizes and your city list as soon as they’re done.'},
 {id:'fix',c:0,f:1e-4,n:'The fixing arm',d:'Mends whatever breaks within a few seconds.'},
 {id:'furn',c:1,f:1e-4,n:'The furniture belt',d:'Keeps buying the best value upgrade you own, anywhere.'},
 {id:'let',c:1,f:1e-3,n:'The letting machine',d:'Fills empty flats in seconds, going by your list of who you’re after.'},
 {id:'build',c:1,f:5e-3,n:'The builder',d:'Opens flats, adds shared rooms, hires staff and buys the next building.'},
 {id:'shop',c:2,f:1e-3,n:'The shop conveyor',d:'Opens shops, levels them up, fills the jobs and serves the queues.'},
 {id:'door',c:2,f:1e-2,n:'The doorbell',d:'Answers everybody who knocks. Your characters’ stories are left for you.'},
 {id:'bid',c:3,f:3e-3,n:'The bidding paddle',d:'Goes to every auction and only buys at a good price.'},
 {id:'guard',c:3,f:2e-2,n:'The bodyguard',d:'Takes districts off Grabb, and keeps them, whenever your team’s strong enough.'},
 {id:'pay',c:4,f:1e-2,n:'The big red button',d:'Sets off Payday the second it’s ready, and taps for you.'},
 {id:'pilot',c:5,f:3e-2,n:'The autopilot',d:'Spends your keys, opens doors, sells up when it’s worth it and starts again in the next city. For ever.'}];
const MIX=Object.fromEntries(MACH.map((m,i)=>[m.id,i])),freshAuto=()=>({au:{n:0,off:{},sp:1,nice:1,when:1,ct:{},ls:{},moves:0}});
const own_m=id=>S.au.n>MIX[id],mc=id=>S.au.n>MIX[id]&&!S.au.off[id]&&!S.au.off.all;
const nextM=()=>MACH[S.au.n],mCost=m=>needB()*m.f,mOk=()=>{const m=nextM();return!!m&&on('auto')&&S.city>=m.c&&S.cash>=mCost(m)};
function buyM(){if(!mOk())return null;const m=nextM();S.cash-=mCost(m);S.au.n++;cgen++;addXp(50+20*S.au.n);return m}
function did_m(id,t,n=1){S.au.ct[id]=(S.au.ct[id]||0)+n;S.au.ls[id]=t}
/* something's only worth buying on the way to the next building if it pays for itself before you'd get there */
const payLim=()=>{if(!mc('build'))return Infinity;const i=nextProp();if(i<0)return Infinity;const n=plainInc();return n>0?Math.max(20,(propCost(i)-S.cash)/n):Infinity},
/* the best thing to do on the high street next, and how long it takes to pay for itself */
shopBest=()=>{if(!mc('shop')||!shopsOpen())return null;let b=null;const ri=plainInc()-shopInc(),nx=TRADE.find(q=>!S.shops[q.id]);if(nx&&ri>0)b={pb:openShop(nx)/(ri*nx.rate*1.4),c:openShop(nx),nx};for(const q of ownShops()){const e=S.shops[q.id];if(e.l>=tMax())continue;const m=nextTM(e.l),n=m-e.l<=4?m-e.l:1,pb=shopPB(q,n);if(!b||pb<b.pb)b={pb,c:shopCost(q,n),q,n}}return b},
sofaLim=()=>{const b=shopBest();return Math.min(payLim(),b?Math.max(45,b.pb*1.1):Infinity)},saving=()=>{const i=mc('build')?nextProp():-1;return i>0&&S.cash>propCost(i)*.3};
/* set while something's open on screen, so nothing moves under your finger */
let hold=false,auT=0;
const every=(n,k)=>(auT+k)%n===0;
function autoTick(dt,r=rnd){if(!S.au.n||S.au.off.all)return;auT++;
 if(mc('post')&&every(3,0)){const l=claimAll();if(l.length)did_m('post',`Handed in ${l.length} thing${l.length>1?'s':''}`,l.length);for(const q of listReady()){const k=claimList(q.i);if(k){did_m('post',q.t);ev.push(['alist',q.t,k])}}}
 if(mc('let')&&every(3,1)){const a=S.st.mv;eachUnit(u=>{if(u.apps)u.apps.wt=(u.apps.wt||0)+3});deskTurn(r);if(S.st.mv>a)did_m('let','Let a flat',S.st.mv-a)}
 if(mc('build')&&every(3,2)){for(const p of owned()){for(let k=0;k<p.units.length;k++)if(!p.units[k].open&&openUnit(p,k))did_m('build',`Opened flat ${k+1} in ${PROPS[p.i].n}`);if(on('fac')&&!saving())for(const k of has('cellar')?FKEY:['ground','roof']){const f=p.fac[k];if((!f||f.l<10)&&facCost(p,f?f.l:0)<S.cash*.2&&buyFac(p,k,f?f.id:pickOf(FAC[k],r).id))did_m('build',`${FAC[k].find(x=>x.id===p.fac[k].id).n} in ${PROPS[p.i].n}`)}}
  if(on('staff')&&!saving())for(const s of STAFF)if(sl(s.id)<s.m&&staffCost(s)<S.cash*.25&&hire(s.id)){did_m('build',`${s.who}, level ${sl(s.id)}`);break}
  const i=nextProp();if(i>0&&(S.city||on('map'))&&S.cash>=propCost(i)){const c0=S.cur;if(buyProp(i)){S.cur=c0;did_m('build',`Bought ${PROPS[i].n}`);ev.push(['abuy',i])}}}
 if(mc('furn')&&every(4,3)){const q=raiseTo(allFlats(),S.cash*[.1,.3,.6,1][S.au.sp],sofaLim());if(q.n)did_m('furn',`Bought ${q.n} upgrade${q.n>1?'s':''}`,q.n)}
 if(mc('shop')&&shopsOpen()&&every(5,1)){const a=fillJobs(),lim=Math.min(7200,payLim());if(a)did_m('shop',`Filled ${a} job${a>1?'s':''}`,a);for(let z=0;z<12;z++){const b=shopBest();if(!b||b.pb>lim||b.c>S.cash)break;if(b.nx){if(!canOpen(b.nx)||!buyShop(b.nx.id))break;did_m('shop',`Opened ${b.nx.n}`)}else{if(!upShop(b.q.id,b.n))break;did_m('shop',`${b.q.n}, level ${S.shops[b.q.id].l}`,b.n)}}
  for(const x of ownShops())if(S.shops[x.id].r)takeTill(x.id);if(S.rush&&S.rush.t<225){const n=TRADE.find(x=>x.id===S.rush.id).n;rushEnd(.7,7);did_m('shop',`Served the queue at ${n}`)}}
 if(mc('door')&&every(5,2)){const m=S.inbox.find(q=>!q.s&&(!(q.m||q.g)||momOk(q)));if(m&&!hold){let j=0;if(!m.m&&!m.g){const v=q=>{const k=q[1][0];return S.au.nice?{soul:4,mood:3,rep:3,gems:2,cash:1,gamble:0}[k]||0:{cash:4,gems:5,gamble:2,rep:1,mood:1,soul:0}[k]||0},e=EVENTS[m.e];j=v(e[3])*(e[3][1][1]<0?-1:1)>v(e[2])*(e[2][1][1]<0?-1:1)?1:0}answer(m,j,r);did_m('door','Saw somebody at the door')}}
 if(mc('bid')&&on('auction')&&!S.auIn&&every(5,3)&&!hold){const a=newAuction(r);let z=0;while(a.quiet<3&&z++<200){if(a.lead!==9&&nextBid(a)<a.v*.85&&nextBid(a)<S.cash*.35)myBid(a);rivalStep(a,r)}const w=endAuction(a);if(w)did_m('bid',`Won the ${SETS[Math.floor(a.lot/4)][1][a.lot%4].toLowerCase()}`)}
 if(mc('guard')&&on('rival')&&!DU&&!(S.gr.cd>0)&&every(6,4)&&!hold){if(S.gr.pl<40&&plCost()<S.cash*.15)buyPl();const d=S.gr.ct?S.gr.ct.d:S.gr.d.findIndex((x,i)=>!x&&(i<5||S.gr.d.slice(0,5).every(Boolean)));if(d>=0&&owned().length){const tm=bestTeam();if(tm.length&&tm.reduce((a,x)=>a+x.pw,0)>bossPow(d)*.95){newDuel(d,tm,r);let z=0;while(!DU.over&&z++<80){playCard(DU,autoCard(DU),r);foeTurn(DU,r)}const e=endDuel();if(e&&e.win){did_m('guard',e.df?`Saw Grabb off at ${d===5?'the tower':hoods()[d]}`:`Took ${d===5?'Grabb’s tower':hoods()[d]}`)}}}}
 if(mc('pay')){if(S.pd>=1&&!hold&&payday())did_m('pay','Set off Payday');if(S.pdt>0)for(let i=0;i<4;i++)pdTap()}
 if(mc('pilot')&&every(5,4)&&!hold){const l=PERKS.filter(p=>pkL(p.id)<p.m).sort((a,b)=>perkCost(a)-perkCost(b))[0];if(l&&S.keys>=perkCost(l)&&buyPerk(l.id))did_m('pilot',`${l.n}, level ${pkL(l.id)}`);const h=openDoor();if(h){did_m('pilot',`Opened ${h.n.toLowerCase()}`);ev.push(['adoor',h.t])}if(S.rb&&!mc('build'))rebuild(.5);
  if(S.fv.o)favPick(['rent','heart','shop','cost','mood','app','gems','tre'].find(k=>S.fv.o.includes(k)));
  if(canSell()){const q=sellInfo();if(S.au.when===0||S.au.when===1&&(S.run>=needRun()*3||q.avg&&q.t>q.avg)||S.au.when===2&&q.now>=2*Math.floor(keyB())){const a=city().n,g=sellUp(chLeft1());if(g){S.au.moves++;did_m('pilot',`Left ${a} with ${g} keys`);ev.push(['asold',a,g])}}}}}
const chLeft1=()=>{const l=S.au.ch?CHAL.filter(q=>chCan(q.id)):[];return l.length?l[0].id:null};
function cleanAuto(r,o){if(!r)return r;const a=r.au&&typeof r.au==='object'&&!Array.isArray(r.au)?r.au:{},ob=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{},ids=[...MACH.map(m=>m.id),'all'],tx=x=>String(x).replace(/[<>&"]/g,'').slice(0,60);r.au={n:clamp(a.n|0,0,MACH.length),off:Object.fromEntries(Object.keys(ob(a.off)).filter(k=>ids.includes(k)&&a.off[k]).map(k=>[k,1])),sp:clamp(a.sp==null?1:a.sp|0,0,3),nice:a.nice===0?0:1,when:clamp(a.when==null?1:a.when|0,0,2),ch:a.ch?1:0,ct:Object.fromEntries(Object.entries(ob(a.ct)).filter(([k,v])=>ids.includes(k)&&Number.isFinite(v))),ls:Object.fromEntries(Object.entries(ob(a.ls)).filter(([k])=>ids.includes(k)).map(([k,v])=>[k,tx(v)])),moves:Math.max(0,a.moves|0)};return r}
