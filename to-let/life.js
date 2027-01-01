/* Rules for the living parts: friendships, clubs, Grabb, live events, mysteries, pets, themes and building stars. No page code */
let NOW=()=>Date.now(),cgen=1;
const freshPlus=()=>({nid:1,bonds:{},cl:{},gr:{pl:0,d:[0,0,0,0,0,0],ct:null,at:240,cd:0},le:{c:-1,p:0,k:0},cs:null,csIn:150,sh:{best:0,day:'',n:0},pets:[],pr:[],prIn:0,th:{},bk:{tr:{},job:{}},ms:{},mIn:90,nv:0,ph:0,eco:2});
/* ---- who gets on with who ---- */
const LIKE={quiet:'quiet green cat neat home',drum:'party owl drum',party:'drum party infl tip',baker:'home clum baker gossip tip',green:'baker quiet green diy',diy:'clum diy neat',late:'party mag clum',tip:'late baker party',cat:'quiet owl cat home',gossip:'gossip infl baker',owl:'drum cat owl',neat:'neat quiet diy',clum:'diy baker late',home:'baker quiet home cat',infl:'gossip party infl',mag:'late clum mag'};
const CLASH={quiet:'drum party gossip infl',drum:'quiet neat home',party:'quiet neat home',neat:'clum drum party late mag',clum:'neat',gossip:'quiet cat mag',late:'neat',owl:'home',home:'drum party owl infl',infl:'quiet home',mag:'gossip neat',cat:'gossip'};
const BF={love:1,crush:2,feud:4,best:8,pal:16,door:32,move:64};
const bkey=(a,b)=>a<b?a+'_'+b:b+'_'+a,bondOf=(a,b)=>S.bonds[bkey(a.id,b.id)]||null,bondV=(a,b)=>{const x=bondOf(a,b);return x?x[0]:0},bondF=(a,b,f)=>{const x=bondOf(a,b);return!!x&&(x[1]&BF[f])>0};
const hash2=(a,b)=>{const x=Math.min(a,b),y=Math.max(a,b);let h=(Math.imul(x,73856093)^Math.imul(y,19349663))>>>0;h=Math.imul(h^h>>>13,1274126177)>>>0;return(h^h>>>16)>>>0};
/* -1 to 1. The same two people always get the same answer */
function compat(a,b,near,tol=1){let s=.06;if(a.hob===b.hob)s+=.5;for(const l of a.lv)if(b.lv.includes(l))s+=.1;if((LIKE[a.tr]||'').split(' ').includes(b.tr)||(LIKE[b.tr]||'').split(' ').includes(a.tr))s+=.32;if((CLASH[a.tr]||'').split(' ').includes(b.tr)||(CLASH[b.tr]||'').split(' ').includes(a.tr))s-=.72;
 if(near){const x=trait(a.tr).nz,y=trait(b.tr).nz;if(Math.max(x,y)>tol&&Math.min(x,y)<2)s-=.18}
 if(a.id&&b.id)s+=hash2(a.id,b.id)%1000/1000*.5-.25;return clamp(s,-1,1)}
const bondW=(v,f)=>f&1?'In love':v>=85?'Best friends':v>=40?'Friends':v>=12?'Getting on':v>-12?'Strangers':v>-40?'Not keen':v>-85?'Fallen out':'Sworn enemies';
const cacheOf=f=>{const m=new WeakMap();return p=>{let e=m.get(p);if(!e||e[0]!==cgen)m.set(p,e=[cgen,f(p)]);return e[1]}};
const pairs=cacheOf(p=>{const o=[],n=p.units.length;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=p.units[i].ten,b=p.units[j].ten;if(a&&b){const x=bondOf(a,b);o.push({i,j,a,b,v:x?x[0]:0,f:x?x[1]:0})}}return o});
const couples=cacheOf(p=>{const o=pairs(p).filter(q=>q.f&1).map(q=>[q.i,q.j]);p.units.forEach((u,k)=>{if(lover(u.ten))o.push([k,k])});return o});
const palsIn=p=>pairs(p).filter(q=>q.v>=40&&!(q.f&1)).length;
const clubs=cacheOf(p=>{const n={};p.units.forEach(u=>{for(const q of folk(u.ten))n[q.hob]=(n[q.hob]||0)+1});return HOB.filter(h=>n[h]>=3).map(h=>({h,l:Math.min(4,n[h]-2),n:clubName(p.i,h)}))});
const clubName=(i,h)=>{const x=S.cl[i+h];return x==null?null:CLUB[h].n[x]};
const clubFx=cacheOf(p=>{const o={};for(const q of clubs(p))if(q.n){const e=CLUB[q.h].fx(q.l);for(const k in e)o[k]=(o[k]||0)+e[k]}return o});
const into=(t,h)=>folk(t).some(q=>q.hob===h);
const taken=t=>{if(lover(t))return true;let y=false;eachUnit(u=>{if(u.ten&&u.ten!==t&&bondF(t,u.ten,'love'))y=true});return y};
const byId=id=>{let r=null;eachUnit((u,p,k)=>{if(u.ten&&u.ten.id===id)r={u,p,k,t:u.ten}});return r};
/* ---- pets ---- */
const petDef=k=>PETS.find(p=>p.id===k),petLv=q=>Math.min(10,1+Math.floor(Math.sqrt(q.x/1.6)));
let pmG=0,pmS=null,pmM={};
function petAt(i,k){if(pmG!==cgen||pmS!==S){pmG=cgen;pmS=S;pmM={};for(const q of S.pets)if(q.at)pmM[q.at[0]+'_'+q.at[1]]=q}return pmM[i+'_'+k]||null}
const NOFX={},petFx=(i,k)=>{const q=k<0?null:petAt(i,k);return q?petDef(q.k).fx(petLv(q)):NOFX};
const mkPet=(k,r=rnd)=>({id:S.nid++,k,c:Math.floor(r()*4),n:pickOf(PETN,r),x:0,at:null,t:0});
function rollPets(r=rnd){const l=PETS.filter(p=>p.id!=='dragon'||S.lvl>25),pick=()=>{let x=r()*l.reduce((a,p)=>a+p.w,0);for(const p of l){x-=p.w;if(x<=0)return p.id}return'cat'};const no=S.pets.map(q=>q.n),nm=()=>{const f=PETN.filter(n=>!no.includes(n)),n=pickOf(f.length?f:PETN,r);no.push(n);return n};S.pr=[pick(),pick(),pick()].map(k=>({k,c:Math.floor(r()*4),n:nm()}));S.prIn=900}
const petCost=k=>reward(12)*petDef(k).p;
function adopt(j){j=S.pr.findIndex(q=>q.k+'_'+q.n===j);const q=S.pr[j];if(!q||S.pets.length>=30)return null;const c=petCost(q.k);if(S.cash<c)return null;S.cash-=c;const n=Object.assign(mkPet(q.k),{c:q.c,n:q.n});S.pets.push(n);S.pr.splice(j,1);addXp(20);cgen++;return n}
function fuss(q){if(q.t>0)return null;const m=liveFx('pet')||1,a=petLv(q);q.x+=m;q.t=40;S.st.pet++;quest('pet',1);let g=0;if(rnd()<(q.k==='hog'?.12+.05*petLv(q):.05))g=addGems(1);if(q.at){const u=S.props[q.at[0]].units[q.at[1]];if(u.ten)addMod(u.ten,`${q.n} is in a good mood`,5,300)}return{up:petLv(q)>a?petLv(q):0,g}}
function housePet(q,i,k){for(const o of S.pets)if(o!==q&&o.at&&o.at[0]===i&&o.at[1]===k)o.at=null;q.at=i==null?null:[i,k];cgen++}
/* ---- themes, album, stars ---- */
const themeOf=u=>u.th&&THEMES.find(t=>t.id===u.th);
function buyTheme(id){const t=THEMES.find(x=>x.id===id);if(S.th[id]||t.ev||S.gems<t.g)return false;S.gems-=t.g;S.th[id]=1;return true}
const bookN=()=>Object.keys(S.bk.tr).length+Object.keys(S.bk.job).length+new Set(S.pets.map(p=>p.k)).size+Object.keys(S.th).length+Object.keys(S.sp).length;
const bookMax=()=>TRAITS.length+JOBS.length+PETS.length+THEMES.length+SPEC.length;
const seenT=t=>{S.bk.tr[t.tr]=1;const j=JOBS.indexOf(t.job);if(j>=0)S.bk.job[j]=1};
const starsOf=p=>{let m=S.ms[p.i]||0,n=0;while(m){n+=m&1;m>>=1}return n};
/* ---- one place for each kind of bonus ---- */
const dist=k=>on('rival')?S.gr.d.reduce((a,x,i)=>a+(x&&DFX[i][0]===k?DFX[i][1]:0),0):0;
const plusG=()=>(1+dist('rent'))*(1+(liveFx('rent')||0))*(1+.005*bookN())*(1+tp('rent'));
const rentX=(p,u)=>{const t=u.ten,k=p.units.indexOf(u);let m=(1+.06*starsOf(p))*rkM(p);m*=1+(petFx(p.i,k).rent||0);if(t.fam)m*=2;if(t.mate)m*=(t.mate.pal?1.6:1.7+(t.mate.wed?.1:0)+(t.kid?.15:0))+(t.mate2?.55:0);if(u.th&&into(t,themeOf(u).hob))m*=1.05;if(k>=0&&pairs(p).some(q=>(q.f&32)&&(q.i===k||q.j===k)))m*=1.1;return m};
const heartM=(p,k,t)=>(fav('heart')?4:1)*heartB(p,k,t),heartB=(p,k,t)=>1+(trait(t.tr).heart||0)+(city().fx.heart||0)+.25*pk('heart')+giftV('heart')+facFx(p).heart+(petFx(p.i,k).heart||0)+dist('heart')+(liveFx('heart')||0)+tp('heart');
function moodPlus(p,k,add){const u=p.units[k],t=u.ten,up=[];if(fav('mood'))add('Cake',15);
 for(const q of pairs(p)){if(q.i!==k&&q.j!==k)continue;const o=q.i===k?q.b:q.a,n=duo(o),near=Math.abs(q.i-q.j)===1;
  if(q.f&1)up.push([`In love with ${n}`,16]);else if(q.v>=85)up.push([`Best friends with ${n}`,near?12:7]);else if(q.v>=40)up.push([`Friends with ${n}`,near?8:4]);else if(near&&into(o,t.hob))up.push([`${nick(folk(o).find(q=>q.hob===t.hob))} is into ${t.hob} too`,4]);
  if(q.v<=-85)add(`Can’t stand ${n}`,near?-14:-7);else if(q.v<=-40)add(`Has fallen out with ${n}`,near?-10:-4)}
 up.sort((a,b)=>b[1]-a[1]).slice(0,3).forEach(q=>add(...q));
 if(t.mate)add(t.mate.pal?'Sharing with a friend':t.mate.wed?'Happily married':'Living together',t.mate.pal?9:t.mate.wed?16:12);if(t.mate2)add('It’s a bit of a squeeze',-5);if(t.kid)add(`${t.kid.n} said a word`,5);
 const h=themeOf(u);if(h)add(into(t,h.hob)?`${h.n} room, exactly right`:`${h.n} room`,into(t,h.hob)?11:2);
 const f=petFx(p.i,k);if(petAt(p.i,k))add(`${petAt(p.i,k).n} the ${petDef(petAt(p.i,k).k).n.toLowerCase()}`,4+(f.mood||0));if(liveFx('mood'))add(liveNow().e.n,liveFx('mood'));if(tp('mood'))add('Flowers in the hall',tp('mood'));for(const q of folk(t)){const j=jobOf(q.id);if(j){const s=suits(j,q);add(s?`Loves running the ${j.k}`:`Runs the ${j.k}`,s?7:2)}}}
/* ---- moving people about ---- */
const swapCost=()=>Math.max(20,income()*12);
function swapFlats(p,k,q,j){const a=p.units[k],b=q.units[j];if(a===b||!a.ten||!b.open)return false;const x=a.ten,y=b.ten;a.ten=y;b.ten=x;if(!y){b.apps=null;b.due=0;a.apps=null;a.appIn=12;a.iss=null;a.due=0}const pa=petAt(p.i,k),pb=petAt(q.i,j);if(pa)pa.at=[q.i,j];if(pb)pb.at=[p.i,k];addMod(x,'Moved flat',-3,120);if(y)addMod(y,'Moved flat',-3,120);cgen++;return true}
const forget=t=>{for(const k in S.bonds){const[a,b]=k.split('_');if(+a===t.id||+b===t.id)delete S.bonds[k]}cgen++};
const kidLook=(a,b)=>({sk:a.sk===7?b.sk:a.sk,hr:pickOf(['short','bob','curly','bun']),hc:b.hc,top:pickOf(TCOL),leg:pickOf(LCOL)});
/* ---- the live event ---- */
const DAY=864e5;let lvC=null,lvT=0;
function liveNow(){const n=NOW();if(lvC&&n>=lvT&&n<lvT+900)return lvC;lvT=n;const d=new Date(n),m=d.getMonth(),g=d.getDate();
 if((m===11&&g>=10)||(m===0&&g<=6)){const y=d.getFullYear()+(m===11?1:0);return lvC={e:XMAS,c:9e5+y,end:new Date(y,0,7).getTime()}}
 const z=d.getTimezoneOffset()*6e4,c=Math.floor((n-z)/DAY/3);return lvC={e:LIVE[c%LIVE.length],c,end:(c+1)*3*DAY+z}}
const liveFx=k=>on('live')?liveNow().e.fx[k]||0:0;
const liveNeed=i=>i<8?LTIER[i]:600+150*(i-7),liveGift=i=>i<7?LGIFT[i]:i===7?liveNow().e.prize:['gems',10];
function giveX(g){if(g[0]==='theme'){if(S.th[g[1]])return['gems',addGems(60,1)];S.th[g[1]]=1;return['theme',g[1]]}if(g[0]==='pet'){const q=mkPet(g[1]);S.pets.push(q);cgen++;return['pet',q.k]}return give(g)}
const liveReady=()=>on('live')&&S.le.c===liveNow().c&&S.le.p>=liveNeed(S.le.k);
function claimLive(){if(!liveReady())return null;const g=liveGift(S.le.k);S.le.k++;return giveX(g)}
function liveSync(){const c=liveNow().c;if(S.le.c===c)return;const e=S.le;if(e.c>=0){/* post anything they didn't collect, the big prize included */let n=0;for(let i=e.k;i<8&&e.p>=LTIER[i];i++){giveX(i<7?LGIFT[i]:(e.c>=9e5?XMAS:LIVE[e.c%LIVE.length]).prize);n++}if(n)ev.push(['posted',n])}S.le={c,p:0,k:0}}
function livePts(k,n){if(!on('live')||n<=0)return;liveSync();const w=liveNow().e.src[k];if(w)S.le.p+=w*n}
/* ---- moments between tenants, and Grabb's tricks ---- */
const fillT=(s,m)=>{const A=m.a&&byId(m.a),B=m.b&&byId(m.b);return s.replace(/\{a\}/g,A?nick(A.t):'Somebody').replace(/\{A\}/g,A?duo(A.t):'Somebody').replace(/\{b\}/g,B?nick(B.t):A&&A.t.mate?nick(A.t.mate):'somebody else').replace(/\{p\}/g,PROPS[m.p||0].n).replace(/\{x\}/g,m.x||'').replace(/\{y\}/g,m.y||'').replace(/\{c\}/g,m.h?CLUB[m.h].ask:'')};
const momT=m=>m.m?MOM[m.m][m.v||0]:GMOVE[m.g];
const momOk=m=>(!m.a||!!byId(m.a))&&(!m.b||!!byId(m.b))&&!!S.props[m.p||0]&&(m.m!=='wed'||(lover(byId(m.a).t)&&!lover(byId(m.a).t).wed))&&(m.m!=='kid'||(lover(byId(m.a).t)&&!byId(m.a).t.kid))&&(m.m!=='share'||bondV(byId(m.a).t,byId(m.b).t)>=80&&!bondF(byId(m.a).t,byId(m.b).t,'love')&&!canShare(byId(m.a).t,byId(m.b).t))&&(m.m!=='move'||!canShare(byId(m.a).t,byId(m.b).t))&&(m.m!=='crush'||(!taken(byId(m.a).t)&&!taken(byId(m.b).t)))&&(!/^(move|row)$/.test(m.m||'')||bondF(byId(m.a).t,byId(m.b).t,'love'))&&(m.m!=='club'||clubs(S.props[m.p]).some(c=>c.h===m.h&&!c.n));
function findMoment(r){const o=[];owned().forEach(p=>{
 for(const q of pairs(p)){const add=(m,w)=>o.push([w,{m,a:q.a.id,b:q.b.id,p:p.i}]),sing=()=>!taken(q.a)&&!taken(q.b);
  if(q.v<=-92&&!(q.a.sp&&q.b.sp))o.push([6,{m:'them',a:q.a.sp?q.b.id:q.a.id,b:q.a.sp?q.a.id:q.b.id,p:p.i}]);else if(q.v<=-45&&!(q.f&4))add('feud',5);else if(q.v<=-45)add('prank',.7);
  if(q.v>=48&&!(q.f&2)&&hash2(q.a.id,q.b.id)%100<45&&sing())add('crush',5);
  if((q.f&1)&&q.v>=80&&!canShare(q.a,q.b))add('move',4);if(!(q.f&1)&&q.v>=94&&(q.f&8)&&!(q.f&64)&&!canShare(q.a,q.b))add('share',2);
  if(!(q.f&1)&&q.v>=92&&!(q.f&32)&&!(q.f&8))add('best',3);if((q.f&1)&&(q.a.h+q.b.h)/2<36)add('row',2);if(q.v>=40&&!(q.f&1))add('pals',.45)}
 p.units.forEach(u=>{const t=u.ten;if(!lover(t))return;if(!t.mate.wed&&t.mate.age>420)o.push([6,{m:'wed',a:t.id,p:p.i}]);else if(t.mate.wed&&!t.kid&&t.mate.age>1300&&hash2(t.id,t.mate.id)%10<7)o.push([4,{m:'kid',a:t.id,p:p.i}])});
 for(const c of clubs(p))if(!c.n)o.push([7,{m:'club',h:c.h,p:p.i,x:CLUB[c.h].n[0],y:CLUB[c.h].n[1]}])});
 {const l=o.filter(([,m])=>!S.inbox.some(z=>z.m===m.m&&z.a===m.a&&z.b===m.b&&z.p===m.p));o.length=0;o.push(...l)}
 if(!o.length)return null;let x=r()*o.reduce((a,b)=>a+b[0],0),i=0;while(x>o[i][0]&&i<o.length-1)x-=o[i++][0];const m=o[i][1];m.v=Math.floor(r()*MOM[m.m].length);
 if(m.m==='kid'){m.x=pickOf(KIDN,r);do m.y=pickOf(KIDN,r);while(m.y===m.x)}
 /* a flag so the big ones only ask once */
 const q=m.b&&S.bonds[bkey(m.a,m.b)];if(q){if(m.m==='crush')q[1]|=2;if(m.m==='feud')q[1]|=4;if(m.m==='best')q[1]|=8;if(m.m==='share')q[1]|=64}return m}
function grabbMove(r){const ks=Object.keys(GMOVE),g=pickOf(ks,r),l=[];eachUnit((u,p)=>{if(u.ten)l.push([u.ten,p])});if(!l.length)return null;const pois=g==='poach'?l.filter(x=>!x[0].sp):l,x=pickOf(pois.length?pois:l,r);if(g==='poach'&&!pois.length)return{g:'croc',p:x[1].i};return{g,a:/poach|spoon/.test(g)?x[0].id:0,p:x[1].i}}
function applyM(m,fx,r,out){const A=m.a&&byId(m.a),B=m.b&&byId(m.b),x=A&&B&&(S.bonds[bkey(m.a,m.b)]=S.bonds[bkey(m.a,m.b)]||[0,0]);
 for(const e of fx){const[k,v,p,q]=e;
  if(k==='bond'){if(x){x[0]=clamp(x[0]+v,-100,100);out.res.push({k:'bond',x:v})}}
  else if(k==='bondme'){if(A){A.t.h=Math.min(100,A.t.h+v);addMod(A.t,'You came through',v,600);out.res.push({k:'note',x:`${duo(A.t)} ${A.t.mate?'are':'is'} happier`})}}
  else if(k==='love'){if(x){x[1]|=1;x[0]=Math.max(x[0],52);S.st.love++;out.res.push({k:'note',x:'They’re together'})}}
  else if(k==='maybe'){const w=r()<v;out.win=w;applyM(m,w?p:q,r,out)}
  else if(k==='leave'){if(A){out.res.push({k:'note',x:`${duo(A.t)} ${A.t.mate?'have':'has'} moved out`});moveOut(A.u)}}
  else if(k==='door'){if(x){x[1]|=32;out.res.push({k:'note',x:'Rent from both flats up 10%'})}}
  else if(k==='join'){const pal=v==='pal',H=A&&B&&shareFlat(A,B,pal);if(H)out.res.push({k:'note',x:`${pal?H.t.mate2?55:60:70}% more rent from one flat`})}
  else if(k==='wed'){if(A&&A.t.mate){A.t.mate.wed=1;A.t.mate.age=0;S.st.wed++;addXp(60);passXp(40);out.party=1}}
  else if(k==='kid'){if(A&&A.t.mate){A.t.kid={n:m[v],look:kidLook(A.t.look,A.t.mate.look)};A.t.mate.age=0;out.party=1}}
  else if(k==='split'){if(x){x[1]&=~1;x[0]=5;out.res.push({k:'note',x:'They’ve split up'})}}
  else if(k==='club'){S.cl[m.p+m.h]=v==='x'?0:1;addXp(25);out.party=1;out.res.push({k:'note',x:CLUB[m.h].d(1)})}
  else if(k==='drop'){if(A&&A.t.rl>0)A.t.rl--}
  else if(k==='stay'){const w=A&&(A.t.h>55||A.t.ht>=5)?1:r()<.35;out.win=!!w;if(!w&&A){out.res.push({k:'note',x:`${duo(A.t)} ${A.t.mate?'have':'has'} moved out`});moveOut(A.u)}else if(A)addMod(A.t,'Chose to stay',10,900)}
  else out.res.push(apply(e,r))}cgen++}
function answerM(m,j,r){const T=momT(m),o=T[1+j],a=m.a&&byId(m.a),b=m.b&&byId(m.b),names={...m},out={res:[],win:null,party:0};const txt=s=>fillT(s,names),good=o[2]&&txt(o[2]),bad=o[3]&&txt(o[3]);S.st.ev++;quest('ev',1);addXp(m.m?10:12);passXp(10);if(m.m)quest('bond',1);applyM(m,o[1],r,out);return{t:out.win===false&&bad?bad:good,res:out.res,party:out.party}}
/* ---- showdowns ---- */
let DU=null;
const duelM=(p,k)=>1+(clubFx(p).duel||0)+(petFx(p.i,k).duel||0)+giftV('duel')+(liveFx('duel')||0)+.06*sl('law');
const power=(t,p,k)=>10*t.st*(1+.12*t.ht)*(.6+t.h/125)*(1+.1*S.gr.pl)*duelM(p,k)*(t.mate?1.15:1)*(t.mate2?1.1:1);
const bossPow=d=>[125,205,320,480,700,980][d]*1.4**Math.min(S.city,3)*1.06**Math.max(0,S.city-3)*(S.gr.ct&&S.gr.ct.d===d?.9:1);
const plCost=()=>reward(9)*1.3**S.gr.pl;
function buyPl(){const c=plCost();if(S.cash<c||S.gr.pl>=40)return false;S.cash-=c;S.gr.pl++;return true}
const roster=()=>{const o=[];eachUnit((u,p,k)=>{if(u.ten)o.push({t:u.ten,p,k,pw:power(u.ten,p,k)})});return o.sort((a,b)=>b.pw-a.pw)};
/* the four strongest, but swapping in somebody who gets on with the others if it's close */
function bestTeam(){const r=roster(),t=r.slice(0,1);while(t.length<4&&t.length<r.length){let b=null,bs=-1;for(const x of r){if(t.includes(x))continue;let s=x.pw;for(const y of t)if(y.p===x.p){const v=bondV(x.t,y.t);s*=bondF(x.t,y.t,'love')?1.25:v>=40?1.15:v<=-40?.85:1}const q=MOVE[x.t.tr];if(q.heal||q.sh)s*=t.some(y=>MOVE[y.t.tr].heal||MOVE[y.t.tr].sh)?.9:1.2;if(t.some(y=>y.t.tr===x.t.tr))s*=.9;if(s>bs){bs=s;b=x}}t.push(b)}return t}
const canDuel=d=>on('rival')&&(!S.gr.d[d]||(S.gr.ct&&S.gr.ct.d===d))&&(d<5||S.gr.d.slice(0,5).every(Boolean))&&!(S.gr.cd>0);
function newDuel(d,team,r=rnd){const b=BOSS[d],tp=team.reduce((a,x)=>a+x.pw,0),pw=bossPow(d);DU={d,b,me:{hp:tp*3,mx:tp*3,sh:0,hot:0,buff:0},en:{hp:pw*(d===5?3.5:3),mx:pw*(d===5?3.5:3),sh:0,dot:0,weak:0,stun:0,pw},avg:tp/team.length,team:team.map(x=>({id:x.t.id,n:nick(x.t),look:x.t.look,tr:x.t.tr,p:x.pw,cd:0,lk:0,up:0,t:x.t,pr:x.p.i})),turn:1,last:null,over:0,ph:0};DU.in=intent(DU,r);return DU}
function intent(D,r){const w=D.b.w,ks=Object.keys(w).filter(k=>k!==(D.in&&D.in.k!=='hit'?D.in.k:''));let x=r()*ks.reduce((a,k)=>a+w[k],0),k=ks[0];for(k of ks){x-=w[k];if(x<=0)break}const p=D.en.pw;return{k,v:{hit:.4,big:.85,multi:.17,sh:.75,heal:.55,lock:.18}[k]*p*(.9+r()*.2)}}
const pairM=(a,b)=>{if(!a||!b||a===b||a.pr!==b.pr)return[1,''];const v=bondV(a.t,b.t);return bondF(a.t,b.t,'love')?[1.8,'In love']:v>=85?[1.5,'Best friends']:v>=40?[1.3,'Friends']:v<=-40?[.75,'Bickering']:[1,'']};
function hurt(o,v,pierce){let s=0;if(!pierce&&o.sh>0){s=Math.min(o.sh,v);o.sh-=s;v-=s}o.hp=Math.max(0,o.hp-v);return[v,s]}
/* i is a card, or -1 for the shout anybody can do */
function playCard(D,i,r=rnd){if(D.over)return null;const o=[],q=i<0?null:D.team[i];if(q&&(q.cd>0||q.lk>0))return null;const m=q?MOVE[q.tr]:{hit:.75},p=q?q.p:D.avg,[c,cn]=pairM(D.last,q);let k=c;if(D.me.buff>0&&!m.buff){k*=1.6;D.me.buff--}if(cn)o.push({k:'combo',x:cn,g:c>1});
 const hit=v=>{const[a,b]=hurt(D.en,v,m.pierce);o.push({k:'hit',v:a+b,b:b>a})};
 if(m.steal&&D.en.sh>0){D.me.sh+=D.en.sh;o.push({k:'sh',v:D.en.sh});D.en.sh=0}
 if(m.hit){const n=m.x||1;for(let z=0;z<n;z++){let v=p*(m.hit+(m.grow||0)*(q?q.up:0))*k*(.92+r()*.16);if(m.crit&&r()<m.crit){v*=1.9;o.push({k:'crit'})}hit(v)}}
 if(m.wild)hit(p*(.1+r()**1.4*m.wild)*k);
 if(m.heal){const v=Math.min(D.me.mx-D.me.hp,p*m.heal*k);D.me.hp+=v;o.push({k:'heal',v})}if(m.sh){const v=p*m.sh*k;D.me.sh+=v;o.push({k:'sh',v})}
 if(m.hot){D.me.hot=Math.max(D.me.hot,p*m.hot*k);o.push({k:'say',x:'Kettle’s on'})}if(m.dot){D.en.dot+=p*m.dot*k;o.push({k:'say',x:'Something’s in his sleeve'})}
 if(m.weak){D.en.weak=m.weak;o.push({k:'say',x:'Rattled'})}if(m.stun||(m.stunp&&r()<m.stunp)){D.en.stun=1;o.push({k:'say',x:m.stun?'Lost in the post':'Nodded off'})}if(m.buff){D.me.buff=m.buff;o.push({k:'say',x:'Drinks are in'})}
 if(q){q.cd=(m.cd||0)+1;q.up++;D.last=q}if(D.en.hp<=0)D.over=1;return o}
function foeTurn(D,r=rnd){if(D.over)return[];const o=[],e=D.en,I=D.in;if(e.dot>0){hurt(e,e.dot,1);o.push({k:'dot',v:e.dot});e.dot*=.85;if(e.hp<=0){D.over=1;return o}}
 if(e.stun){e.stun=0;o.push({k:'miss'})}else{const w=e.weak>0?.6:1,h=v=>{const[a,b]=hurt(D.me,v*w);o.push({k:'ouch',v:a+b,b:b>=a})};if(I.k==='hit'||I.k==='big'||I.k==='lock')h(I.v);if(I.k==='multi')for(let z=0;z<3;z++)h(I.v);if(I.k==='sh'){e.sh+=I.v;o.push({k:'esh',v:I.v})}if(I.k==='heal'){const v=Math.min(e.mx-e.hp,I.v);e.hp+=v;o.push({k:'eheal',v})}
  if(I.k==='lock'){const f=D.team.filter(q=>q.cd<=1&&!q.lk);if(f.length>1){const q=pickOf(f,r);q.lk=2;o.push({k:'lock',n:q.n})}}}
 if(e.weak>0)e.weak--;if(D.me.hot>0&&D.me.hp>0){const v=Math.min(D.me.mx-D.me.hp,D.me.hot);D.me.hp+=v;if(v>0)o.push({k:'heal',v})}D.me.sh*=.6;e.sh*=.75;
 if(D.d===5&&!D.ph&&e.hp<e.mx/2){D.ph=1;e.pw*=1.25;o.push({k:'say2',x:'“There’s a second graph.”'})}
 for(const q of D.team){if(q.cd>0)q.cd--;if(q.lk>0)q.lk--}D.turn++;if(D.me.hp<=0){D.over=2;return o}D.in=intent(D,r);return o}
/* what a sensible player would do, for the auto button and the test player */
function autoCard(D){let b=-1,bs=-1;D.team.forEach((q,i)=>{if(q.cd>0||q.lk>0)return;const m=MOVE[q.tr],c=pairM(D.last,q)[0]*(D.me.buff>0&&!m.buff?1.6:1),lo=1-D.me.hp/D.me.mx,big=D.in.k==='big'||D.in.k==='multi';let s=((m.hit||0)*(m.x||1)*(m.crit?1.45:1)+(m.grow||0)*q.up+(m.wild?m.wild*.45:0))*c;s+=(m.heal||0)*(lo>.35?2:lo>.15?.8:0)*c+(m.sh||0)*(big?1.1:D.in.k==='hit'?.6:.1)*c+(m.hot?lo>.1&&!D.me.hot?2.2:.3:0)+(m.dot?2.2:0)+(m.stun?big?3:1:0)+(m.weak?big?1.6:.6:0)+(m.buff&&!D.me.buff?1.5:0);s*=q.p;if(s>bs){bs=s;b=i}});return b}
function endDuel(){const D=DU;DU=null;if(!D)return null;if(D.over!==1){S.gr.cd=45;return{win:0}}const d=D.d,df=!!S.gr.d[d];S.gr.d[d]=1;if(S.gr.ct&&S.gr.ct.d===d)S.gr.ct=null;S.gr.at=Math.max(S.gr.at,300);S.st.du++;quest('duel',1);addXp(df?30:50+15*d);passXp(df?25:45);const c=reward(df?5:8+3*d),r=[];earn(c);r.push(['cash',c],['gems',addGems(df?4:8+4*d)]);if(d===5&&!df)r.push(give(['key',3+S.city]));else if(!df&&d%2)r.push(give(['tre',1]));return{win:1,df,r}}
/* ---- mysteries ---- */
const LONGH=['long','bob','dread','pony','curly','afro','perm','wild'],darkH=h=>{const[r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return r+g+b<330};
function newCase(r=rnd){const c=owned().filter(p=>p.units.filter(u=>u.ten).length>=3);if(!c.length)return null;const p=pickOf(c,r),sus=[];p.units.forEach((u,k)=>{if(u.ten)sus.push({id:u.ten.id,n:u.ten.n,look:u.ten.look,tr:u.ten.tr,hob:u.ten.hob,fl:k+1})});sus.sort(()=>r()-.5);const rep=sus.length>4?sus.pop().n:'Mags the caretaker';sus.length=Math.min(6,sus.length);while(sus.length<5){const q=newPerson(p.i,r,sus);sus.push({id:0,n:q.n,look:q.look,tr:q.tr,hob:q.hob,fl:0})}
 const cul=Math.floor(r()*sus.length),C0=sus[cul],T=[],ad=(t,f)=>{const ok=sus.map(s=>!!f(s));if(ok[cul]&&ok.some(x=>!x))T.push({t,ok})};
 ad(`There’s ${{music:'a guitar pick',books:'a bookmark',cooking:'a smear of gravy',gaming:'a chewed controller',plants:'a trail of soil',sport:'a muddy bootlace',films:'a cinema ticket',crafts:'a knitting needle'}[C0.hob]} on the floor. Whoever it was is into ${C0.hob}.`,s=>s.hob===C0.hob);
 const gl=!!C0.look.spec;ad(gl?'A witness saw a pair of glasses glinting in the dark.':'A witness is sure of one thing. No glasses.',s=>!!s.look.spec===gl);const lh=LONGH.includes(C0.look.hr);ad(lh?'There’s a hair caught in the door, and there’s plenty of it. Not short hair.':'The shadow on the wall had short hair, or none at all.',s=>LONGH.includes(s.look.hr)===lh);
 const dk=darkH(C0.look.hc);ad(dk?'One dark hair on the carpet.':'One hair on the carpet. It isn’t a dark one.',s=>darkH(s.look.hc)===dk);const nz=trait(C0.tr).nz>1;ad(nz?'Everyone heard it happen. Somebody loud, then.':'Nobody heard a thing, so it wasn’t one of the loud ones.',s=>trait(s.tr).nz>1===nz);
 const ht=!!C0.look.hat;ad(ht?'There’s a dent in the lampshade, about hat height.':'The hat stand hasn’t been touched. No hat.',s=>!!s.look.hat===ht);if(C0.fl){const md=sus.map(s=>s.fl).filter(Boolean).sort((a,b)=>a-b);const m=md[Math.floor(md.length/2)];if(C0.fl>=m)ad(`Footsteps went up the stairs. Flat ${m} or higher.`,s=>s.fl>=m);else ad(`Footsteps went down the stairs. Below flat ${m}.`,s=>s.fl&&s.fl<m)}else ad('The front door was open. It was somebody from outside.',s=>!s.fl);
 /* three clues that only fit one person, each one worth finding */
 let best=null;for(let z=0;z<160&&!best;z++){const q=[...T].sort(()=>r()-.5).slice(0,3);if(q.length===3&&sus.every((_,i)=>i===cul||q.some(x=>!x.ok[i])))best=q}
 if(!best){const oth=sus.map((_,i)=>i).filter(i=>i!==cul).sort(()=>r()-.5),h=Math.ceil(oth.length/2);const nm=i=>short(sus[i].n);best=[{t:`Two people have an alibi. It wasn’t ${nm(oth[0])}, and it wasn’t ${nm(oth[1])}.`,ok:sus.map((_,i)=>i!==oth[0]&&i!==oth[1])},{t:oth.length>3?`${nm(oth[2])} and ${nm(oth[3])} were stuck in the lift that this building doesn’t have.`:`${nm(oth[2])} was out all night.`,ok:sus.map((_,i)=>i!==oth[2]&&i!==oth[3])},T[0]||{t:oth[4]!=null?`${nm(oth[4])} was asleep. Loudly.`:'Whoever it was has very clean hands.',ok:sus.map((_,i)=>i!==oth[4])}];if(!sus.every((_,i)=>i===cul||best.some(x=>!x.ok[i])))best[2]={t:`It wasn’t ${oth.slice(4).map(nm).join(' or ')}. They were with you.`,ok:sus.map((_,i)=>!oth.slice(4).includes(i))}}
 let k;do k=Math.floor(r()*CASES.length);while(S.lastCs===k);S.lastCs=k;return S.cs={k,p:p.i,sus,cul,cl:best,got:0,tr:2,rep}}
function accuse(i){const c=S.cs;if(!c)return null;if(i!==c.cul){c.tr--;c.sus[i].x=1;if(c.tr<=0){S.cs=null;S.csIn=300;return{win:0,end:1}}return{win:0}}const h=c.tr>1?1:.5,x=reward(9*h);earn(x);const r=[['cash',x],['gems',addGems(h>.9?8:4)]];if(rnd()<.25)r.push(give(['tre',1]));S.st.cs++;quest('cs',1);addXp(45);passXp(45);S.rep=clamp(S.rep+3,0,100);const w=c.sus[i].id&&byId(c.sus[i].id);if(w)addMod(w.t,'Got it off their chest',6,900);S.cs=null;S.csIn=360;return{win:1,r}}
/* ---- the long shift ---- */
const SHF=3;
function shiftEnd(n){const nb=n>S.sh.best;if(nb)S.sh.best=n;const r=[];if(n>0){const x=reward(.45*n);earn(x);r.push(['cash',x]);const g=Math.floor(n/3);if(g)r.push(['gems',addGems(g)]);if(n>=15&&nb)r.push(give(['tre',1]));quest('shift',n);quest('fix',n);S.st.fix+=n;addXp(4*n);passXp(3*n)}return{nb,r}}
const shiftLeft=day=>S.sh.day===day?Math.max(0,SHF-S.sh.n):SHF;
function shiftStart(day){if(S.sh.day!==day)S.sh=Object.assign(S.sh,{day,n:0});if(S.sh.n>=SHF){if(S.gems<8)return false;S.gems-=8}S.sh.n++;return true}
/* ---- jobs that only turn up once you can do them ---- */
Object.assign(QT,{duel:()=>1,cs:()=>1,pet:()=>clamp(S.pets.length*2,5,24),catch:()=>5,shift:()=>8});Object.assign(QN,{duel:()=>'Win a showdown with Grabb’s lot',cs:()=>'Solve a mystery',pet:n=>`Fuss your pets ${n} times`,catch:n=>`Catch ${n} things from the live event`,shift:n=>`Fix ${n} things on the long shift`});
const ONCE={duel:1,cs:1,pet:1,catch:1,shift:1};
const QOK={duel:()=>on('rival')&&!S.gr.d[5],cs:()=>on('cases'),pet:()=>S.pets.length>0,catch:()=>on('live'),shift:()=>on('shift'),
 col:()=>owned().some(p=>!auto(p.i)),ht:()=>{let y=false;eachUnit(u=>{if(!u.ten||u.ten.ht<hMax())y=true});return y},mv:()=>owned().length>1&&(S.props.includes(null)||owned().some(p=>p.units.some(u=>!u.ten))),fix:()=>S.mine||on('shift')||!(S.own.auto||sl('care')>7)};
/* spend up to a budget on whatever's best value across a whole building */
const doUp=(p,budget)=>raiseTo(p.units.filter(u=>u.open).map(u=>({p,u,cap:NOCAP})),budget);
/* every pet that's ready */
function fussAll(){let n=0,g=0,up=[];for(const q of S.pets){const r=fuss(q);if(r){n++;g+=r.g;if(r.up)up.push(q.n)}}return{n,g,up}}
/* ---- once a second ---- */
function lifeTick(dt,r){cgen++;
 if(on('bonds')){for(const p of owned())for(const q of pairs(p)){const key=bkey(q.a.id,q.b.id),near=q.j-q.i===1;let x=S.bonds[key];if(!x)x=S.bonds[key]=[q.a.hob===q.b.hob?14:0,0];const c0=compat(q.a,q.b,near,1+facFx(p).tol),b=1+(petFx(p.i,q.i).bond||0)+(petFx(p.i,q.j).bond||0)+tp('bond')+.12*sl('soc')+(city().fx.bond||0);let c=c0;if((x[1]&1)&&c<.1)c=.1;x[0]=clamp(x[0]+c*.2*dt*(near?1:.45)*(c>0?b:1),-100,100);
   if(x[0]>=40&&!(x[1]&16)){x[1]|=16;S.st.pal++;quest('bond',1);addXp(6);ev.push(['pal',p.i,q.i,q.j,duo(q.a),duo(q.b)])}}
  for(const p of owned()){const o=S.ms[p.i]||0;MAST.forEach((m,j)=>{if(!(S.ms[p.i]>>j&1)&&m.v(p)>=1){S.ms[p.i]=(S.ms[p.i]||0)|1<<j;S.st.ms++;addGems(6);addXp(25);passXp(20);ev.push(['star',p.i,j])}})}
  eachUnit(u=>{if(u.ten&&u.ten.mate)u.ten.mate.age+=dt});
  if((S.mIn-=dt)<=0){S.mIn=40;if(S.inbox.filter(m=>m.m).length<2){const m=findMoment(r);if(m){S.inbox.push(m);S.mIn=130+r()*110;ev.push(['event'])}}}}
 if(S.inbox.some(m=>(m.m||m.g)&&!momOk(m)))S.inbox=S.inbox.filter(m=>!(m.m||m.g)||momOk(m));
 for(const q of S.pets){if(q.t>0)q.t-=dt;if(q.at&&r()<dt/300)q.x+=1}
 if(on('pets')&&((S.prIn-=dt)<=0||!S.pr.length&&S.prIn<600))rollPets(r);
 if(on('live'))liveSync();
 const g=S.gr;if(g.cd>0)g.cd-=dt;if(on('rival')&&!g.d[5]){if(g.ct&&!DU&&(g.ct.t-=dt)<=0){g.d[g.ct.d]=0;ev.push(['lost',g.ct.d]);g.ct=null}
  if((g.at-=dt/(1+.1*sl('law')))<=0){const held=g.d.map((x,i)=>x&&i<5?i:-1).filter(i=>i>=0);g.at=330+r()*260;if(held.length&&!g.ct&&r()<.45){g.ct={d:pickOf(held,r),t:900};ev.push(['contest',g.ct.d])}else if(!S.inbox.some(m=>m.g)){const m=grabbMove(r);if(m){S.inbox.push(m);ev.push(['event'])}}}}
 if(on('cases')&&!S.cs&&(S.csIn-=dt)<=0){if(newCase(r))ev.push(['case']);else S.csIn=60}
 tradeTick(dt,r);
 if(liveFx('auc'))S.auIn=Math.max(0,S.auIn-dt*2)}
function lifeAway(sec){cgen++;const s=Math.min(sec,14400);for(const p of owned())for(const q of pairs(p)){const x=S.bonds[bkey(q.a.id,q.b.id)];if(x){const c=compat(q.a,q.b,q.j-q.i===1,1+facFx(p).tol);const d=(x[1]&1&&c<.1?.1:c)*.2*s*.12*(q.j-q.i===1?1:.45);x[0]=d>0?Math.max(x[0],Math.min(90,x[0]+d)):Math.min(x[0],Math.max(-80,x[0]+d))}}eachUnit(u=>{if(u.ten&&u.ten.mate)u.ten.mate.age+=s*.2});S.prIn-=sec;for(const q of S.pets){q.t=Math.max(0,q.t-sec);if(q.at)q.x+=Math.min(8,sec/2400)}S.csIn=Math.max(5,S.csIn-sec*.5);cgen++}
/* ---- saves: anything odd is dropped, and tenants from older saves get an id ---- */
function cleanPlus(r,d,lk){const fin=Number.isFinite,ob=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{},ar=x=>Array.isArray(x)?x:[],tx=x=>String(x).replace(/[<>&"]/g,'').slice(0,40);
 r.nid=Math.max(1,Math.floor(r.nid)||1);r.props.forEach(p=>{if(p)p.units.forEach(u=>{if(u.ten){if(u.ten.id)r.nid=Math.max(r.nid,u.ten.id+1);for(const q of[u.ten.mate,u.ten.mate2])if(q)r.nid=Math.max(r.nid,q.id+1)}})});r.props.forEach(p=>{if(p)p.units.forEach(u=>{if(u.ten&&!u.ten.id)u.ten.id=r.nid++})});
 r.bonds=Object.fromEntries(Object.entries(ob(r.bonds)).filter(([k,v])=>/^\d+_\d+$/.test(k)&&Array.isArray(v)&&fin(v[0])&&fin(v[1])).map(([k,v])=>[k,[clamp(v[0],-100,100),v[1]|0,...(fin(v[2])?[v[2]]:[])]]));
 r.cl=Object.fromEntries(Object.entries(ob(r.cl)).filter(([k,v])=>/^\d[a-z]+$/.test(k)&&CLUB[k.slice(1)]&&(v===0||v===1)));
 const g=ob(r.gr);r.gr={pl:clamp(g.pl|0,0,40),d:[0,1,2,3,4,5].map(i=>ar(g.d)[i]?1:0),ct:g.ct&&g.ct.d>=0&&g.ct.d<5&&fin(g.ct.t)?{d:g.ct.d|0,t:g.ct.t}:null,at:fin(g.at)?g.at:240,cd:0};
 const l=ob(r.le);r.le=fin(l.c)&&fin(l.p)&&fin(l.k)?{c:l.c,p:l.p,k:l.k|0}:d.le;const s=ob(r.sh);r.sh={best:s.best|0,day:tx(s.day||''),n:s.n|0};
 r.pets=ar(r.pets).filter(q=>q&&petDef(q.k)).slice(0,30).map(q=>({id:q.id|0,k:q.k,c:clamp(q.c|0,0,3),n:tx(q.n),x:Math.max(0,+q.x||0),at:Array.isArray(q.at)&&r.props[q.at[0]]&&r.props[q.at[0]].units[q.at[1]]?[q.at[0]|0,q.at[1]|0]:null,t:+q.t||0}));r.pr=ar(r.pr).filter(q=>q&&petDef(q.k)).slice(0,3).map(q=>({k:q.k,c:clamp(q.c|0,0,3),n:tx(q.n)}));
 r.th=Object.fromEntries(Object.keys(ob(r.th)).filter(k=>THEMES.some(t=>t.id===k)).map(k=>[k,1]));const b=ob(r.bk);r.bk={tr:Object.fromEntries(Object.keys(ob(b.tr)).filter(k=>trait(k)).map(k=>[k,1])),job:Object.fromEntries(Object.keys(ob(b.job)).filter(k=>JOBS[k]).map(k=>[k,1]))};
 r.ms=Object.fromEntries(Object.entries(ob(r.ms)).filter(([k,v])=>PROPS[k]&&fin(v)).map(([k,v])=>[k,v&31]));
 const c=r.cs;r.cs=null;if(c&&CASES[c.k]&&r.props[c.p]&&ar(c.sus).length>3&&c.sus[c.cul]&&ar(c.cl).length===3&&c.cl.every(x=>x&&Array.isArray(x.ok)))r.cs={k:c.k,p:c.p,cul:c.cul,got:clamp(c.got|0,0,3),tr:clamp(c.tr|0,1,2),rep:tx(c.rep||'Mags'),cl:c.cl.map(x=>({t:String(x.t).replace(/[<>&"]/g,''),ok:x.ok.map(Boolean)})),sus:c.sus.map(q=>({id:q.id|0,n:tx(q.n),look:lk(q.look),tr:trait(q.tr)?q.tr:'quiet',hob:HOB.includes(q.hob)?q.hob:'books',fl:q.fl|0,x:q.x?1:0}))};
 /* people who were already living here count towards the album */
 r.props.forEach(p=>{if(p)p.units.forEach(u=>{if(u.ten){r.bk.tr[u.ten.tr]=1;const j=JOBS.indexOf(u.ten.job);if(j>=0)r.bk.job[j]=1}})});
 const ids=new Set();r.props.forEach(p=>{if(p)p.units.forEach(u=>{if(u.ten)ids.add(u.ten.id)})});r.inbox=r.inbox.filter(m=>!(m.m||m.g)||((m.m?MOM[m.m]&&MOM[m.m][m.v||0]:GMOVE[m.g])&&(!m.a||ids.has(m.a))&&(!m.b||ids.has(m.b))&&r.props[m.p]&&(!m.h||CLUB[m.h]))).map(m=>m.m||m.g?Object.assign({},m,m.x?{x:tx(m.x),y:tx(m.y)}:{}):m);
 return r}
const tenPlus=(t,lk)=>{const tx=x=>String(x).replace(/[<>&"]/g,'').slice(0,40),k=t.kid,mt=(m,pal)=>m&&trait(m.tr)&&m.look?{n:tx(m.n),look:lk(m.look),job:m.job==='Student'?'PhD student':tx(m.job),tr:m.tr,hob:HOB.includes(m.hob)?m.hob:'books',st:clamp(m.st|0,1,5),lv:(Array.isArray(m.lv)?m.lv:[]).filter(x=>item(x)>=0).slice(0,2),id:m.id|0,age:+m.age||0,wed:m.wed&&!pal?1:0,pal:pal||m.pal?1:0}:null,a=mt(t.mate);return{id:t.id|0,mate:a,mate2:a?mt(t.mate2,1):null,kid:k&&k.look&&a&&!a.pal?{n:tx(k.n),look:lk(k.look)}:null}};
