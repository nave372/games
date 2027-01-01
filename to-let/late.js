/* Late game rules: what's worth buying next, copying flats, leaving town and building it all back. No page code */
const BM=[1,5,'mile','max'];
const freshLate=()=>({bm:0,arr:1,tc:0,tk:1,hist:[],rb:null});
/* rent without the double rent boost, so nothing looks better than it is */
const plainInc=()=>(rentInc()+shopInc())*(S.loan>0?.7:1);
const sumVal=(p,u)=>{let q=0;for(let j=0;j<6;j++)q+=val(u.f[j])*loveW(p,u,j);return q};
/* how much more an upgrade brings in, a second */
function upGain(p,u,i,n){if(!u.ten)return 0;const l=u.f[i],q=sumVal(p,u);return q?rentOf(p,u)/tmpM()*(val(l+n)-val(l))*loveW(p,u,i)/q:0}
const upPay=(p,u,i,n)=>{const g=upGain(p,u,i,n);return g>0?itemCost(p,u.f[i],i,n,u)/g:Infinity};
/* the best thing to buy in one flat, for a given buy amount */
function flatBuy(p,k,mode=1){const u=p.units[k],i=bestItem(p,u),l=u.f[i],m=nextMile(l),n=mode===5?5:mode==='mile'?m-l:mode==='max'?buyMax(p,u,i):m-l<=5?m-l:1;return{p:p.i,k,i,n,c:itemCost(p,l,i,n,u),pb:upPay(p,u,i,n)}}
/* every flat's best buy, quickest to pay for itself first */
function topBuys(mode=1){gCache=G();const o=[];eachUnit((u,p,k)=>{if(u.open&&u.ten)o.push(flatBuy(p,k,mode))});return o.sort((a,b)=>a.pb-b.pb)}
/* flats worth a visit: you can afford it, and it's close to the best value anywhere */
const canBuys=()=>topBuys().filter(q=>q.c<=S.cash&&isFinite(q.pb)),hotOf=l=>l.filter(q=>q.pb<=l[0].pb*1.6),hotFlats=()=>hotOf(canBuys());
/* bring a set of flats up towards some levels, best value first, without going over a budget */
const NOCAP=[1e9,1e9,1e9,1e9,1e9,1e9];
function raiseTo(ts,budget,lim=Infinity){gCache=G();let left=Math.min(budget,S.cash),n=0;const s0=S.cash,l=[];
 const w=ts.map(t=>{const q=sumVal(t.p,t.u);return t.u.ten?rentOf(t.p,t.u)/q:PROPS[t.p.i].base*TUNE.base/6*gCache*.6});
 const look=(j,i)=>{const t=ts[j],a=t.u.f[i],r=t.cap[i]-a;if(r<=0)return{c:Infinity};const m=nextMile(a),k=Math.min(r,m-a<=5?m-a:1);return{j,i,k,c:itemCost(t.p,a,i,k,t.u),v:(val(a+k)-val(a))*loveW(t.p,t.u,i)*w[j]}};
 ts.forEach((t,j)=>{for(let i=0;i<6;i++)l.push(look(j,i))});
 for(let z=0;z<5000&&l.length;z++){let b=-1,bv=-1;for(let x=0;x<l.length;x++){const q=l[x];if(q.c<=left&&q.v/q.c>bv&&q.c<=q.v*lim){bv=q.v/q.c;b=x}}if(b<0)break;const q=l[b],t=ts[q.j];if(!upgrade(t.p,t.u,q.i,q.k))break;left-=q.c;n+=q.k;l[b]=look(q.j,q.i)}
 return{n,x:s0-S.cash}}
const allFlats=()=>{const o=[];eachUnit((u,p)=>{if(u.open)o.push({p,u,cap:NOCAP})});return o};
/* furnishing other flats to match one */
function copyCost(u,p,t){let s=0;for(let i=0;i<6;i++)if(u.f[i]>t.f[i])s+=itemCost(p,t.f[i],i,u.f[i]-t.f[i],t);return s}
const behind=u=>{const o=[];eachUnit((t,p,k)=>{if(t!==u&&t.open&&u.f.some((l,i)=>l>t.f[i]))o.push({p,t,k,c:copyCost(u,p,t)})});return o};
const avgLv=u=>u.f.reduce((a,b)=>a+b,0)/6;
/* ---- is it time to go? ---- */
const keyB=()=>(10+6*S.city)*keyM(),runFor=k=>needRun()*(k/keyB())**(1/.28);
function sellInfo(){const can=canSell(),now=keyGain(),inc=plainInc(),need=Math.max(0,(can?runFor(now+1):needRun())-S.run),t=inc>0?need/inc:Infinity,hr=can||S.props[5]?Math.floor(keyB()*((S.run+inc*3600)/needRun())**.28):0,avg=S.tk&&now?S.tc/now:0;
 return{can,now,t,hr:S.run+inc*3600>=needRun()?Math.max(now,hr):now,avg,say:!can?'no':t<=600?'wait':avg?(t>avg?'go':'stay'):t>2700?'go':'eh'}}
/* what's still sitting there */
const waiting=()=>({jobs:S.quests.filter(q=>q.p>=q.n).length,goals:GOALS.filter(goalOk).length,pass:on('pass')?Math.max(0,passTier()-S.pass.f)+(S.pass.prem?Math.max(0,passTier()-S.pass.p):0):0,live:on('live')&&liveReady()?1:0,door:S.inbox.length,cs:S.cs?1:0,auc:on('auction')&&!S.auIn?1:0});
function claimRound(){const o=[];for(let z=0;z<30;z++){const j=S.quests.findIndex(q=>q.p>=q.n);if(j<0)break;const r=claimQuest(j);o.push(['cash',r.cash],['gems',r.gems])}
 for(let z=0;z<400;z++){const g=GOALS.find(goalOk),x=g&&claimGoal(g.id);if(!x)break;o.push(['gems',x])}
 if(on('pass'))for(const pr of[0,1])for(let z=0;z<40;z++){const r=claimPass(S.pass[pr?'p':'f'],pr);if(!r)break;o.push(r)}
 if(on('live'))for(let z=0;z<60&&liveReady();z++)o.push(claimLive());
 return o}
/* one prize can finish off another job, so go round again until there's nothing left */
function claimAll(){const o=[];for(let z=0;z<8;z++){const l=claimRound();if(!l.length)break;o.push(...l)}return o}
/* ---- building it back ---- */
/* what the last city looked like, kept so the next one can be put back the same way */
const snap=()=>({p:S.props.map(p=>p&&{u:p.units.map(u=>u.open?{f:[...u.f],wp:u.wp,th:u.th}:0),pt:p.pt,ground:p.fac.ground,roof:p.fac.roof,cellar:p.fac.cellar}),st:{...S.staff}});
/* your colours and wallpaper come back on their own */
function looks(p,k){const o=S.rb&&S.rb.p[p.i];if(!o)return;const u=p.units[k],w=o.u[k];if(w){u.wp=w.wp<S.wps?w.wp:-1;u.th=w.th&&S.th[w.th]?w.th:null}if(o.pt&&!p.pt)p.pt=[...o.pt]}
const rbTargets=()=>{const o=[];if(S.rb)eachUnit((u,p,k)=>{const w=S.rb.p[p.i]&&S.rb.p[p.i].u[k];if(u.open&&w&&u.f.some((l,i)=>l<w.f[i]))o.push({p,u,cap:w.f})});return o};
/* how far back you've got, and whether there's anything left to do in the buildings you own */
function rbState(){if(!S.rb)return null;let a=0,b=0,left=0;S.rb.p.forEach((o,i)=>{if(!o)return;const p=S.props[i];o.u.forEach((w,k)=>{if(!w)return;const u=p&&p.units[k];w.f.forEach((l,j)=>{b+=l;a+=u&&u.open?Math.min(l,u.f[j]):0});if(p&&!u.open)left++;else if(p&&w.f.some((l,j)=>u.f[j]<l))left++})});return{f:b?a/b:1,left}}
function rebuild(part=1){if(!S.rb)return null;const s0=S.cash,floor=S.cash*(1-part),o={fl:0,fac:0,st:0,up:0,x:0},can=x=>S.cash-x>=floor;
 for(let z=0;z<60;z++){let did=0;
  for(const p of owned()){const q=S.rb.p[p.i];if(!q)continue;
   for(let k=0;k<p.units.length;k++)if(q.u[k]&&!p.units[k].open&&can(openCost(p,k))&&openUnit(p,k)){o.fl++;did=1}
   if(on('fac'))for(const w of FKEY){const f=q[w],g=p.fac[w];if(f&&(w!=='cellar'||has('cellar'))&&(!g||g.id===f.id&&g.l<f.l)){const c=facCost(p,g?g.l:0);if(c<=(S.cash-floor)*.2&&buyFac(p,w,f.id)){o.fac++;did=1}}}}
  if(on('staff'))for(const s of STAFF)if(sl(s.id)<(S.rb.st[s.id]||0)&&staffCost(s)<=(S.cash-floor)*.2&&hire(s.id)){o.st++;did=1}
  if(!did)break}
 o.up=raiseTo(rbTargets(),S.cash-floor).n;o.x=s0-S.cash;return o}
/* ---- saves ---- */
function cleanLate(r){if(!r)return r;const fin=Number.isFinite;r.bm=clamp(r.bm|0,0,3);r.arr=r.arr?1:0;r.tc=Math.max(0,r.tc);r.hist=(Array.isArray(r.hist)?r.hist:[]).filter(h=>Array.isArray(h)&&h.length===3&&h.every(fin)).slice(-12);
 const b=r.rb;r.rb=null;if(b&&Array.isArray(b.p)&&b.p.length>=6){const fc=(f,k)=>f&&FAC[k].some(z=>z.id===f.id)?{id:f.id,l:clamp(f.l|0,1,10)}:null;
  r.rb={p:PROPS.map((P,i)=>{const o=b.p[i];if(!o||!Array.isArray(o.u))return null;return{u:Array.from({length:P.u},(_,k)=>{const w=o.u[k];return w&&Array.isArray(w.f)&&w.f.length===6&&w.f.every(l=>fin(l)&&l>=1)?{f:w.f.map(Math.floor),wp:fin(w.wp)?w.wp:-1,th:THEMES.some(z=>z.id===w.th)?w.th:null}:0}),pt:Array.isArray(o.pt)&&PAINT[o.pt[0]]&&TRIM[o.pt[1]]&&DOOR[o.pt[2]]?o.pt.slice(0,3):null,ground:fc(o.ground,'ground'),roof:fc(o.roof,'roof'),cellar:fc(o.cellar,'cellar')}}),st:Object.fromEntries(STAFF.map(s=>[s.id,clamp((b.st&&b.st[s.id])|0,0,s.m)]))}}
 return r}
