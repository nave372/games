/* Game rules. No page code, so the simulated player in test/bot.js can run it */
let S;
const rnd=Math.random,pickOf=(a,r=rnd)=>a[Math.floor(r()*a.length)],clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const short=n=>{n=n.replace(/[“”]/g,'');return/^(Mr |Theo)/.test(n)?n:n.replace(/^(Aunt|Dr) /,'').split(' ')[0]};
/* two people with the same first name get an initial, and couples who share a flat go by both names */
let nmG=0,nmS=null,nmM={};
const nick=t=>{if(nmG!==cgen||nmS!==S){nmG=cgen;nmS=S;nmM={};eachUnit(u=>{for(const q of folk(u.ten)){const s=short(q.n);nmM[s]=(nmM[s]||0)+1}})}const s=short(t.n);return nmM[s]>1&&!t.sp&&/ /.test(t.n)?s+' '+t.n.split(' ').pop()[0]:s};
const duo=t=>t.mate2?`${nick(t)}, ${nick(t.mate)} & ${nick(t.mate2)}`:t.mate?nick(t)+' & '+nick(t.mate):nick(t);
const freeNames=skip=>{const no=new Set(SPEC.map(s=>short(s.n)));if(S)eachUnit(u=>{for(const q of[...folk(u.ten),...(u.apps||[])])no.add(short(q.n))});for(const q of skip||[])no.add(short(q.n));const l=FN.filter(n=>!no.has(n));return l.length?l:FN};
const trait=id=>TRAITS.find(t=>t.id===id),item=id=>ITEMS.findIndex(i=>i.id===id),spec=id=>SPEC.find(s=>s.id===id);
/* eco 1 is the older, cheaper price list. Saves that began a city on it keep it until they move */
const PCK=()=>S.eco>1?TUNE.pc:1;
const TUNE={c0:2,cr:2,rw:.3,base:.8,pc:2.1,grow:1.17,cm:18,im:4,need:1e14,needg:45,mile:1.42,shK:400,shE:2.5,ea:7,eb:11,er:2.2};
/* prices climb steeply for the first three moves, then ease off, or the later cities would take for ever */
const easeM={},easeF=c=>{if(easeM[c])return easeM[c];let x=1,y=1;for(let i=4;i<=c;i++){const k=Math.max(TUNE.ea,TUNE.eb-.4*(i-4));x*=k;y*=TUNE.er*k}return easeM[c]=[x,y]};
const cmF=c=>TUNE.cm**Math.min(c,3)*easeF(c)[0],needF=c=>TUNE.need*TUNE.needg**Math.min(c,3)*easeF(c)[1];
const FEAT={jobs:2,map:3,staff:3,events:3,fac:4,pass:5,auction:6,bank:8};
const on=k=>S.lvl>=FEAT[k]||S.city>0;
const newUnit=open=>({open,f:[1,1,1,1,1,1],ten:null,due:0,iss:null,apps:null,appIn:6,wp:-1,th:null,re:0});
const newProp=i=>({i,units:PROPS[i].cost===0?[newUnit(true),newUnit(false),newUnit(false)]:Array.from({length:PROPS[i].u},(_,k)=>newUnit(k<1)),fac:{ground:null,roof:null,cellar:null},pt:null});
const fresh=()=>({v:1,cash:25,gems:15,keys:0,keysAll:0,xp:0,lvl:1,city:0,run:0,life:0,time:600,props:PROPS.map((_,i)=>i?null:newProp(0)),cur:0,staff:{},perk:{},soul:0,rep:15,sp:{},tre:{},loan:0,boost:0,inbox:[],evIn:60,issIn:50,careIn:60,auIn:0,quests:[],qSwap:0,goal:{},st:{col:0,up:0,fix:0,perf:0,mv:0,ht:0,au:0,ev:0,q:0,pal:0,love:0,wed:0,du:0,cs:0,ms:0,pet:0,catch:0,run:0,srv:0,rush:0,shl:0},pass:{xp:0,f:0,p:0,prem:0,n:1},daily:{n:0,day:''},own:{},fake:0,mine:0,nm:'',agIn:0,wps:4,lastEv:-1,me:{sk:0,hr:'short',hc:'#3a2418',top:'#2f7bf0',leg:'#22304f',scarf:'#ffc93d'},tut:0,mute:0,music:1,buzz:1,seen:{},t:Date.now(),...freshPlus(),...freshLate(),...freshTrade(),...freshHouse(),...freshPay(),...freshAuto()});
/* pkL is what you own, pk is what's working */
const pkL=id=>S.perk[id]||0,pk=id=>chOn('blank')?0:pkL(id),sl=id=>S.staff[id]||0,city=()=>CITIES[S.city%CITIES.length];
const CM=()=>(S.eco>1?cmF(S.city):8**S.city)*(1+(city().fx.cost||0)),IM=()=>TUNE.im**S.city;
const careT=l=>Math.max(5,Math.round(110*.8**(l-1)));
const giftV=k=>SPEC.reduce((a,s)=>a+(S.sp[s.id]&&S.sp[s.id].ch>=4&&s.gift[1]===k?s.gift[2]:0),0);
const setLv=i=>Math.min(...[0,1,2,3].map(j=>S.tre[i*4+j]||0));
const treV=()=>Object.values(S.tre).reduce((a,b)=>a+b*.03,0)+SETS.reduce((a,_,i)=>a+setLv(i)*.25,0);
const facFx=p=>{const o={mood:0,rent:0,heart:PROPS[p.i].fx.heart||0,tol:chOn('loud')?-2:0,noise:0,cost:0,brk:liveFx('brk')||1};{const q=clubFx(p);for(const k in q)o[k]=(o[k]||0)+q[k]}for(const k of FKEY){const f=p.fac[k];if(!f)continue;const e=FAC[k].find(x=>x.id===f.id).fx(f.l);for(const q in e)q==='brk'?o.brk*=e[q]:o[q]+=e[q]}return o};
const tierOf=l=>TIERS.filter(t=>l>=t).length-1;
const val=l=>l*(TUNE.mile+.04*pk('mile'))**MILES.filter(m=>l>=m).length;
const nextMile=l=>MILES.find(m=>m>l)||l+100;
const WEALTH=[1,1.6,2.5,4,6.5],RENTM=[.8,1,1.25,1.6],RENTN=['Friendly','Fair','Cheeky','Outrageous'],RENTH=[12,0,-13,-32];
const loveW=(p,u,i)=>{const id=ITEMS[i].id;let w=1;if(u.ten&&u.ten.lv.includes(id))w++;if(id==='dec'&&PROPS[p.i].fx.dec)w++;if(id==='hot'&&city().fx.hot)w+=2;return w};
const G=()=>(1+(city().fx.rent||0))*IM()*(1+.5*pk('rent'))*(1+.03*S.keysAll)*(1+treV())*(1+giftV('rent')+giftV('all'))*(1+Math.max(0,-S.soul)*.03)*(1+Math.max(0,sl('agent')-6)*.04)*(S.own.vip?2:1)*tmpM()*(chOn('fair')?.75:1)*1.4**chDone('fair')*houseG()*plusG();
const hapM=h=>.4+h/100;
let gCache=1;
function rentOf(p,u,h){const t=u.ten;if(!u.open||!t)return 0;const P=PROPS[p.i];let q=0;for(let i=0;i<6;i++)q+=val(u.f[i])*loveW(p,u,i);
 const tr=trait(t.tr);return P.base*TUNE.base*q/6*WEALTH[t.st-1]*RENTM[t.rl]*hapM(h==null?t.h:h)*(1+(tr.rent||0))*(1+.05*t.ht)*(1+(P.fx.rent||0)+facFx(p).rent)*rentX(p,u)*gCache}
const owned=()=>S.props.filter(Boolean),eachUnit=f=>owned().forEach(p=>p.units.forEach((u,k)=>f(u,p,k)));
const income=()=>{gCache=G();let s=0;eachUnit((u,p)=>s+=rentOf(p,u));return s};
const auto=pi=>S.own.auto||mc('chute')||sl('agent')>pi;
const DUECAP=900;
/* furniture */
const itemCost=(p,l,i,n=1,u)=>PROPS[p.i].c*TUNE.c0*TUNE.cr**p.i*ITEMS[i].k*CM()*TUNE.grow**(l-1)*(TUNE.grow**n-1)/(TUNE.grow-1)*(1-.03*sl('des'))*(1-.06*pk('cost'))*(1-Math.min(.6,facFx(p).cost))*(1-giftV('cost'))*(1-dist('cost'))*(1-tp('cost'))*.85**chDone('dear')*(fav('cost')?.75:1)*(1-(u?petFx(p.i,p.units.indexOf(u)).cost||0:0));
function buyMax(p,u,i){const c=itemCost(p,u.f[i],i,1,u);return Math.max(1,Math.floor(Math.log(S.cash*(TUNE.grow-1)/c+1)/Math.log(TUNE.grow)+1e-9))}
function upgrade(p,u,i,n=1){const c=itemCost(p,u.f[i],i,n,u);if(!(S.cash>=c))return false;S.cash-=c;const a=tierOf(u.f[i]);u.f[i]+=n;S.st.up+=n;quest('up',n);addXp(Math.min(n,10)*.35);return{tier:tierOf(u.f[i])>a?tierOf(u.f[i]):0,mile:MILES.some(m=>u.f[i]>=m&&u.f[i]-n<m)}}
function bestItem(p,u){let b=0,bv=-1;for(let i=0;i<6;i++){const l=u.f[i],m=nextMile(l),n=m-l<=5?m-l:1,v=(val(l+n)-val(l))*loveW(p,u,i)/itemCost(p,l,i,n);if(v>bv){bv=v;b=i}}return b}
const openCost=(p,k)=>PROPS[p.i].cost?propCost(p.i)*.16*(PROPS[p.i].nd?1.45:1.9)**k:[0,90,900][k]*CM();
function openUnit(p,k){const u=p.units[k],c=openCost(p,k);if(u.open||(k&&!p.units[k-1].open)||S.cash<c)return false;S.cash-=c;u.open=true;u.appIn=4;looks(p,k);addXp(20);return true}
/* the ones behind doors sit part of the way from Skyline Tower to what the city asks for, so they're always within reach */
const propCost=i=>PROPS[i].nd?propCost(5)**(1-PROPS[i].nd)*needB()**PROPS[i].nd:PROPS[i].cost*PCK()**i*CM();
function buyProp(i){if(S.props[i]||!propOpen(i)||(i&&!S.props[i-1])||S.cash<propCost(i))return false;S.cash-=propCost(i);S.props[i]=newProp(i);looks(S.props[i],0);S.cur=i;addXp(60+40*i);return true}
const facCost=(p,l)=>Math.max(400*CM(),propCost(p.i)*.12)*3.2**l;
function buyFac(p,k,id){const f=p.fac[k],l=f&&f.id===id?f.l:0;if(l>=10)return false;const c=facCost(p,f?Math.max(0,f.id===id?l:f.l-1):0);if(S.cash<c)return false;S.cash-=c;p.fac[k]={id,l:f&&f.id!==id?f.l:l+1};addXp(20);return true}
/* mood: every reason, so the player can see why */
function mood(p,k){const u=p.units[k],t=u.ten;if(!t)return[];const P=PROPS[p.i],C=city().fx,F=facFx(p),tr=trait(t.tr),out=[];
 const add=(n,v)=>{v=Math.round(v);if(v)out.push([n,v])};
 const exp=[4,9,16,28,45][t.st-1]*(tr.exp||1)*(P.fx.exp||1)*(C.exp||1)*(chOn('dear')?1.8:1)*(1+.35*S.city+.25*p.i);
 t.lv.forEach(id=>{const l=u.f[item(id)],r=l/exp;add(`${ITEMS[item(id)].n} ${r>=1?'they love':r>.5?'is all right':'isn’t good enough'}`,r>=1?Math.min(16,8+4*(r-1)*2):-14*(1-r))});
 add(RENTN[t.rl]+' rent',RENTH[t.rl]);
 const tol=1+(P.fx.tol||0)+(C.tol||0)+F.tol+(petFx(p.i,k).tol||0);
 for(const j of[k-1,k+1]){const q=p.units[j]&&p.units[j].ten;if(!q)continue;const Q=trait(q.tr),nm=duo(q),nz=Q.nz+F.noise,m2=!!q.mate;
  if(nz>tol&&t.tr!=='drum'&&t.tr!=='party')add(`${nm} ${m2?'are':'is'} ${nz-tol>1?'very ':''}noisy`,-6*(nz-tol));
  if(Q.nb)add(Q.nb>0?`${nm} ${m2?'are lovely neighbours':'is a lovely neighbour'}`:`${nm} talk${m2?'':'s'} about them`,Q.nb);
  }
 moodPlus(p,k,add);
 add('Building',(P.fx.mood||0)+F.mood+(C.mood||0));add('Clean halls',1.5*sl('clean'));add('Your perks',3*pk('mood')+giftV('mood')+6*chDone('loud'));
 if(tr.mood)add('Their cat',tr.mood);if(S.soul>0)add('You’re decent',S.soul*1.2);
 if(u.iss)add(ISS[u.iss.k].n,-6-Math.min(22,u.iss.t/9));
 for(const m of t.mods)add(m.n,m.v);
 return out}
const moodT=(p,k)=>clamp(52+mood(p,k).reduce((a,b)=>a+b[1],0),0,100);
const face=h=>h>=80?2:h>=55?1:h>=32?0:-1;
const addMod=(t,n,v,s)=>{t.mods=t.mods.filter(m=>m.n!==n);t.mods.push({n,v,t:s})};
/* tenants */
const HAIRS=['short','bob','bun','curly','afro','dread','slick','wild','long','bald','perm','pony'],HCOL=['#1d1512','#3a2418','#6b4226','#a8642a','#d8a24a','#c9572a','#c9c6d6','#e2475f','#3f8fd6'],TCOL=['#d9472b','#2f78c4','#3fa06a','#f2b632','#8a5fbf','#e27aa0','#22304f','#3fa7a0','#f0f0ea','#5f6772'],LCOL=['#22304f','#2b2b3a','#5a4632','#4a4460','#3a4048'];
const randLook=(r=rnd)=>{const o={sk:Math.floor(r()*7),hr:pickOf(HAIRS,r),hc:pickOf(HCOL,r),top:pickOf(TCOL,r),leg:pickOf(LCOL,r)};if(r()<.22)o.spec=r()<.75?'round':'shades';if(r()<.14)o.beard=o.hc;if(r()<.1)o.hat=pickOf(['flat','cap','sun'],r);if(r()<.1)o.scarf=pickOf(TCOL,r);return o};
const starW=pi=>{const q=clamp(S.rep/130+S.lvl*.006+pi*.05+.07*pk('app')+(city().fx.app||0)+(S.props[6]?.15:0),0,1.2);return[Math.max(2,62-75*q),32,8+34*q,30*q*q,14*q**3+(pk('app')?1:0)]};
function starRoll(pi,r=rnd){const w=starW(pi);let x=r()*w.reduce((a,b)=>a+b),i=0;while(x>w[i]&&i<4)x-=w[i++];return fav('app')?Math.max(4,i+1):i+1}
const housed=id=>{let f=false;eachUnit(u=>{if(u.ten&&u.ten.sp===id)f=true;if(u.apps&&u.apps.some(a=>a.sp===id))f=true});return f};
function specTen(s){const m=S.sp[s.id]||(S.sp[s.id]={ht:0,hx:0,ch:0});return{n:s.n,job:s.job,tr:s.tr,lv:[...s.lv],hob:s.hob,st:s.st,look:s.look,h:60,ht:m.ht,hx:m.hx,rl:1,mods:[],sp:s.id,low:0}}
function newPerson(pi,r=rnd,skip){let tr,x=r()*TRAITS.reduce((a,t)=>a+t.w,0);for(tr of TRAITS){x-=tr.w;if(x<=0)break}
 const a=Math.floor(r()*6),b=(a+1+Math.floor(r()*5))%6;return{n:pickOf(freeNames(skip),r)+' '+pickOf(LN,r),job:pickOf(JOBS,r),tr:tr.id,lv:[ITEMS[a].id,ITEMS[b].id],hob:pickOf(HOB,r),st:starRoll(pi,r),look:randLook(r),h:60,ht:0,hx:0,rl:1,mods:[],sp:null,low:0}}
/* plain leaves the story characters out */
function makeApps(p,u,r=rnd,plain){const out=[];while(out.length<3)out.push(newPerson(p.i,r,out));
 if(u.star){out[0].st=5;u.star=0}if(has('fame')&&r()<.1)starry(out[2],r);
 const sp=plain?[]:SPEC.filter(s=>s.req<=S.lvl&&!housed(s.id)),neu=sp.filter(s=>!S.sp[s.id]);
 if(sp.length&&(neu.length?r()<.6:r()<.45))out[1+Math.floor(r()*2)]=specTen(pickOf(neu.length?neu:sp,r));
 return u.apps=out}
function moveIn(p,u,j){const a=u.apps&&u.apps[j];if(!a)return null;u.apps=null;u.no=0;u.ten=a;a.ref=undefined;a.id=S.nid++;a.mate=null;a.mate2=null;a.kid=null;seenT(a);cgen++;u.due=0;S.st.mv++;quest('mv',1);addXp(8);passXp(10);addMod(a,'New home',10,240);return a}
function moveOut(u){const t=u.ten;if(!t)return;forget(t);if(t.sp)Object.assign(S.sp[t.sp],{ht:t.ht,hx:t.hx});u.ten=null;u.apps=null;u.no=0;u.appIn=10;u.iss=null}
/* the first ten get harder and harder. The last five are just slow */
const heartNeed=h=>Math.round(h<10?60*1.85**h:60*1.85**9*(1.3+.25*(h-10)));
const refCost=pi=>Math.max(8,income()*8);
/* income */
function earn(x){if(S.loan>0){const r=Math.min(S.loan,x*.3);S.loan-=r;x-=r;if(S.loan<.01)S.loan=0}S.cash+=x;S.run+=x;S.life+=x;if(S.pdt>0)S.pdb+=x;quest('earn',x)}
function collect(p,u){if(u.due<=0)return 0;const x=lucky(u.due,p,u);u.due=0;earn(x);S.st.col++;quest('col',1);if(u.ten&&trait(u.ten.tr).gem&&rnd()<.05)addGems(1);return x}
function collectAll(p){let s=0,n=0;for(const u of p.units)if(u.due>0){const x=u.due;u.due=0;s+=x;n++}if(s){earn(s);S.st.col+=n;quest('col',n)}return s}
const gemM=()=>1+.15*pk('gem')+giftV('gem')+tp('gem');
let gemPart=0;
function addGems(n,raw){const x=raw?n:n*gemM()+gemPart,k=Math.floor(x+1e-9);if(!raw)gemPart=x-k;S.gems+=k;return k}
const reward=m=>Math.max(8*(S.lvl+1),income()/tmpM()*60*TUNE.rw)*m*(1+.12*sl('fix'))*(1+dist('pay'));
/* levels */
const xpNeed=l=>Math.round(24*1.12**(l-1)+44*l-34);
let lvUps=[],lvGems=0;
function addXp(n){S.xp+=n*(1+giftV('xp')+tp('xp'));while(S.xp>=xpNeed(S.lvl)){S.xp-=xpNeed(S.lvl);S.lvl++;lvGems+=addGems(5);lvUps.push(S.lvl)}}
const PASSN=60,PASSL=30;
function passXp(n){if(on('pass'))S.pass.xp=Math.min(PASSN*PASSL,S.pass.xp+n)}
const passTier=()=>Math.floor(S.pass.xp/PASSN);
const passGift=(i,prem)=>{const k=i%10===9?'key':i%5===4?'tre':i%3===2?'boost':i%3===1?'gems':'cash';return prem?{key:['key',2],tre:['tre',2],boost:['boost',30],gems:['gems',30],cash:['cash',25]}[k]:{key:['key',1],tre:['tre',1],boost:['boost',10],gems:['gems',8],cash:['cash',6]}[k]};
function give(g){const[k,n]=g;if(k==='cash'){const x=reward(n);earn(x);return['cash',x]}if(k==='gems')return['gems',addGems(n)];if(k==='boost'){S.boost+=n*60;return['boost',n]}if(k==='key'){addKeys(n);return['key',n]}if(k==='tre'){const l=[];for(let i=0;i<n;i++)l.push(addTre(Math.floor(rnd()*24)));return['tre',l[0],l]}}
function claimPass(i,prem){const c=prem?'p':'f';if(i!==S.pass[c]||i>=passTier()||(prem&&!S.pass.prem))return null;S.pass[c]++;const r=give(passGift(i,prem));return r}
function passNext(){if(S.pass.f<PASSL||(S.pass.prem&&S.pass.p<PASSL))return false;S.pass={xp:0,f:0,p:0,prem:S.pass.prem,n:S.pass.n+1};return true}
const DAILY=[['gems',10],['cash',15],['boost',20],['gems',20],['tre',1],['cash',40],['key',1]];
function daily(day){if(S.daily.day===day)return null;S.daily.day=day;const i=S.daily.n%7;S.daily.n++;return give(DAILY[i])}
/* jobs and goals */
const QT={col:l=>12+2*Math.min(l,30),up:l=>15+4*Math.min(l,40),fix:l=>2+Math.floor(Math.min(l,20)/6),mv:l=>2,ht:l=>3+Math.floor(Math.min(l,30)/6),earn:()=>reward(16),au:()=>1,ev:()=>2};
const QN={col:n=>`Collect rent ${n} times`,up:n=>`Buy ${n} furniture levels`,fix:n=>`Fix ${n} problems yourself`,mv:n=>`Move in ${n} tenants`,ht:n=>`Earn ${n} hearts`,earn:0,au:()=>'Win an auction',ev:n=>`Sort out ${n} visitors`};
function newQuest(r=rnd){const have=S.quests.map(q=>q.k),ks=Object.keys(QT).filter(k=>!have.includes(k)&&(k!=='au'||on('auction'))&&(k!=='ev'||on('events'))&&(!QOK[k]||QOK[k]())),k=pickOf(ks,r);return{k,n:Math.ceil(QT[k](S.lvl)*(k==='earn'||k==='au'||k==='mv'||ONCE[k]?1:1+Math.min(1.5,(S.st.q||0)*.02))),p:0}}
function quest(k,x){if(PDW[k])pdFill(PDW[k]*Math.min(x,10));livePts(k,x);for(const q of S.quests)if(q.k===k)q.p=Math.min(q.n,q.p+x)}
function claimQuest(j){const q=S.quests[j];if(!q||q.p<q.n)return null;S.quests.splice(j,1);S.st.q=(S.st.q||0)+1;livePts('q',1);S.quests.push(newQuest());addXp(22);passXp(36);const c=reward(3);earn(c);return{cash:c,gems:addGems(3)}}
const GGEM=[5,15,40,100,250],goalT=g=>S.goal[g.id]||0,goalOk=g=>goalT(g)<5&&g.v()>=g.t[goalT(g)];
function claimGoal(id){const g=GOALS.find(g=>g.id===id);if(!goalOk(g))return 0;const n=addGems(GGEM[goalT(g)]);S.goal[id]=goalT(g)+1;addXp(30);return n}
/* repairs */
function fix(u,score){const i=u.iss;if(!i)return null;u.iss=null;S.st.fix++;quest('fix',1);addXp(8+4*score);passXp(8);const c=reward(.4+.6*score);earn(c);if(score>=.95)S.st.perf++;if(u.ten)addMod(u.ten,score>=.95?'Brilliant repair':'Fixed it',score>=.95?12:5,300);return c}
const proCost=()=>Math.max(15,income()*25);
function issue(r=rnd){const c=[];eachUnit((u,p)=>{if(u.ten&&!u.iss&&!u.apps){const t=trait(u.ten.tr),q=petFx(p.i,p.units.indexOf(u));c.push([u,(t.brk||1)*(PROPS[p.i].fx.brk||1)*facFx(p).brk*(q.brk||1),q.nomice?{...t,nomice:1}:t])}});if(!c.length)return null;let x=r()*c.reduce((a,b)=>a+b[1],0),i=0;while(x>c[i][1]&&i<c.length-1)x-=c[i++][1];
 const[u,,t]=c[i];if(t.diy)return null;let k=Math.floor(r()*ISS.length);if(ISS[k].id==='mice'&&t.nomice)k=0;u.iss={k,t:0};return u}
/* inbox */
function apply(e,r=rnd){const[k,a,b,c]=e;if(k==='gamble'){const w=r()<a;const o=apply(w?b:c,r);return{...o,win:w}}
 if(k==='cash'){if(a>0){const x=reward(a);earn(x);return{k,x}}const x=S.cash*a;S.cash+=x;return{k,x}}
 if(k==='gems')return{k,x:addGems(a)};if(k==='soul'){S.soul=clamp(S.soul+a,-10,10);return{k,x:a}}if(k==='rep'){S.rep=clamp(S.rep+a,0,100);return{k,x:a}}
 if(k==='mood'){eachUnit(u=>{if(u.ten)addMod(u.ten,a>0?'Good mood':'Bad mood',a,600)});return{k,x:a}}return{k}}
function answer(m,j,r=rnd){S.inbox=S.inbox.filter(x=>x!==m);if(m.m||m.g)return answerM(m,j,r);
 if(m.s){const s=spec(m.s),o=s.ch[m.c][1+j],d=S.sp[m.s];d.ch=Math.max(d.ch,m.c+1);addXp(40);passXp(50);livePts('sto',1);const res=[apply(o[1],r)];return{t:o[2],res,gift:d.ch>=4?s.gift:null}}
 const o=EVENTS[m.e][2+j];S.st.ev++;quest('ev',1);addXp(6);passXp(8);const a=apply(o[1],r),res=[a];if(o[4])res.push(apply(o[4],r));return{t:a.win===false?o[3]:o[2],res}}
/* auctions */
function addTre(i){S.tre[i]=(S.tre[i]||0)+1;return i}
const RIV=[['Maxwell Grabb',{sk:0,hr:'slick',hc:'#2a2320',top:'#2a2a38',leg:'#2a2a38',spec:'shades',tie:'#d9472b'}],['Lady Crumb',{sk:1,hr:'bun',hc:'#c9c6d6',top:'#8a5fbf',leg:'#4a4460',hat:'sun'}],['Big Tomasz',{sk:2,hr:'bald',hc:'#3a2418',top:'#3fa06a',leg:'#22304f',beard:'#3a2418'}],['The Professor',{sk:5,hr:'wild',hc:'#e8e8ee',top:'#5a4632',leg:'#5a4632',spec:'round'}],['Somebody’s nan',{sk:3,hr:'perm',hc:'#e8e2ee',top:'#e27aa0',leg:'#4a4460',spec:'round'}]];
function newAuction(r=rnd){const lot=Math.floor(r()*24),v=reward(14)/(1+.12*sl('fix')),riv=[...RIV].sort(()=>r()-.5).slice(0,3).map(([n,look])=>({n,look,max:v*(.45+r()*(n==='Maxwell Grabb'?1.25:.95))*(1-.08*pk('auc'))}));return{lot,v,riv,price:v*.25,lead:-1,quiet:0,log:[]}}
const nextBid=a=>a.lead===-1?a.price:a.price*1.12;
function rivalStep(a,r=rnd){const x=nextBid(a),c=a.riv.map((q,i)=>i).filter(i=>i!==a.lead&&a.riv[i].max>=x);if(c.length&&r()<.8){a.price=x;a.lead=pickOf(c,r);a.quiet=0;return a.lead}a.quiet++;return-1}
function myBid(a){const x=nextBid(a);if(a.lead===9||S.cash<x)return false;a.price=x;a.lead=9;a.quiet=0;return true}
function leaveAuction(){S.auIn=120}
function endAuction(a){S.auIn=420;if(a.lead!==9)return false;S.cash=Math.max(0,S.cash-a.price);S.st.au++;quest('au',1);addXp(15);passXp(25);addTre(a.lot);return true}
/* bank, staff, moving on */
const loanMax=()=>reward(40);
function borrow(){if(S.loan>0)return 0;const x=loanMax();S.cash+=x;S.loan=x*1.25;return x}
function repay(){if(!S.loan||S.cash<S.loan)return false;S.cash-=S.loan;S.loan=0;return true}
const staffCost=s=>s.c*CM()*s.g**sl(s.id)*.5**chDone('solo')*(1-(city().fx.staff||0));
function hire(id){const s=STAFF.find(s=>s.id===id),c=staffCost(s);if(sl(id)>=s.m||S.cash<c||chOn('solo')||!staffOk(s))return false;S.cash-=c;S.staff[id]=sl(id)+1;addXp(12);return true}
const needB=()=>S.eco>1?needF(S.city):4e12*28**S.city,needRun=()=>needB()*(S.ch.on&&!S.ch.done[S.ch.on]?.6:1);
const canSell=()=>!!S.props[5]&&S.run>=needRun();
const keyM=()=>1.25**chDone('blank'),keyGain=()=>canSell()?Math.floor((10+6*S.city)*keyM()*(S.run/needRun())**.28):0;
const perkCost=p=>Math.ceil(p.c*p.g**pkL(p.id));
function buyPerk(id){const p=PERKS.find(p=>p.id===id),c=perkCost(p);if(pkL(id)>=p.m||S.keys<c)return false;S.keys-=c;S.perk[id]=pkL(id)+1;return true}
function sellUp(ch=null){const g=keyGain();if(!g)return 0;for(const q of listReady())claimList(q.i);const rb=snap(),vn=vanLoad(),vb=S.bonds,hist=[...S.hist,[S.city,S.tk?Math.round(S.tc):0,g]].slice(-12);eachUnit(u=>moveOut(u));const k=S;S=Object.assign(fresh(),{cash:25*cmF(k.city+1)});
 for(const x of['gems','xp','lvl','life','perk','soul','sp','tre','goal','st','pass','daily','own','fake','wps','mute','music','buzz','seen','boost','me','nm','mine','nid','star','sh','pets','pr','prIn','th','bk','le','nv','ph','bm','arr','hs','ke','kst','fv','fast','pd','pdh','rich','au'])S[x]=k[x];S.cb={...S.st};S.rb=rb;S.hist=hist;S.ch={on:null,done:{...k.ch.done,...(k.ch.on?{[k.ch.on]:Math.min(2,(k.ch.done[k.ch.on]||0)+1)}:{})}};if(chCan(ch))S.ch.on=ch;S.fm.sh=k.fm.sh;S.dk=k.dk;S.wl=k.wl;S.gr.pl=k.gr.pl;for(const q of S.pets)q.at=null;cgen++;
 S.keys=k.keys;S.keysAll=k.keysAll;addKeys(g);S.city=k.city+1;S.rep=Math.max(15,k.rep*.6);S.tut=99;S.inbox=[];if(pk('agent')&&!chOn('solo'))S.staff.agent=pk('agent');if(pk('care')&&!chOn('solo'))S.staff.care=2*pk('care');
 if(pk('start')){const l=1+10*pk('start');S.props[0].units.forEach(u=>u.f=u.f.map(()=>l))}
 if(has('keep')&&k.kst&&!chOn('solo'))S.staff[k.kst]=Math.max(sl(k.kst),k.staff[k.kst]||0);
 for(const[id,l]of[['bake',[1]],['deed',[2,3]]])if(has(id))for(const i of l){S.props[i]=newProp(i);S.props[i].units.forEach(u=>u.open=true)}
 for(const p of owned())p.units.forEach((u,j)=>{if(u.open)looks(p,j)});
 const vi=vanUnload(vn,vb);S.shops=k.shops;for(const z in S.shops){const s=S.shops[z];Object.assign(s,{m:vi.has(s.m)?s.m:0,t:0,r:0})}
 while(S.quests.length<jobsN())S.quests.push(newQuest());return g}
/* gem shop: real uses for gems */
const GEMUSE=[{id:'boost',n:'Rent day',d:'Double rent for 30 minutes',g:20},{id:'skip1',n:'Skip an hour',d:'An hour of rent, right now',g:35},{id:'skip8',n:'Skip 8 hours',d:'A whole night’s rent, right now',g:180},{id:'lot',n:'Private sale',d:'A random treasure, no bidding',g:60},{id:'key',n:'Golden key',d:'One golden key',g:150}];
function useGems(id){const x=GEMUSE.find(g=>g.id===id);if(S.gems<x.g)return null;S.gems-=x.g;if(id==='boost'){S.boost+=1800;return['boost',30]}if(id==='skip1'||id==='skip8'){const c=income()/tmpM()*(id==='skip1'?3600:28800);earn(c);return['cash',c]}if(id==='lot')return['tre',addTre(Math.floor(rnd()*24))];S.keys++;S.keysAll++;return['key',1]}
/* pretend purchases. The price is only ever added to a joke counter */
function pretend(id){const s=SHOP.find(x=>x.id===id);if(s){S.fake+=s.p;S.gems+=s.g;return['gems',s.g]}
 if(id==='pass'){S.fake+=7.99;S.pass.prem=1;return['pass',1]}
 const d=DEALS.find(x=>x.id===id);if(!d||(d.once&&S.own[id]))return null;S.fake+=d.p;if(d.once)S.own[id]=1;
 if(id==='start'){S.gems+=300;earn(Math.max(500,income()*3600));let u=null;eachUnit(x=>{if(!u&&x.open&&!x.ten)u=x});if(u){u.star=1;u.apps=null;u.appIn=0}else S.star=1;return['gems',300]}
 if(id==='mood')eachUnit(u=>{if(u.ten){u.ten.h=100;addMod(u.ten,'Biscuits',30,1800)}});return[id,1]}
/* time */
let acc=0,ev=[];
function second(dt,r=rnd){ /* slower rules, once a second */
 gCache=G();S.tc+=dt;let hs=0,n=0;
 eachUnit((u,p,k)=>{
  if(!u.open)return;
  if(!u.ten){if(!u.apps&&(u.appIn-=dt)<=0){if(S.star){u.star=1;S.star=0}makeApps(p,u,r);ev.push(['apps',p.i,k])}return}
  const t=u.ten,T=moodT(p,k);t.h+=clamp(T-t.h,-dt*.9,dt*.9);t.mods=t.mods.filter(m=>(m.t-=dt)>0);hs+=t.h;n++;
  if(u.iss)u.iss.t+=dt;
  if(t.h>=55&&t.ht<hMax()){t.hx+=dt*(t.h/80)*heartM(p,k,t);if(t.hx>=heartNeed(t.ht)){t.hx=0;t.ht++;S.st.ht++;quest('ht',1);addXp(8);passXp(8);if(t.ht%5===0)addGems(3);ev.push(['heart',p.i,k,t.ht])}}
  if(t.sp){const d=S.sp[t.sp];d.ht=t.ht;d.hx=t.hx;const c=d.ch;if(c<4&&t.ht>=[1,3,6,9][c]&&!S.inbox.some(m=>m.s===t.sp)){S.inbox.unshift({s:t.sp,c});ev.push(['story',t.sp])}}
  if(t.h<14&&!(u.iss&&u.iss.me)){t.low+=dt;if(t.low>90){ev.push(['left',p.i,k,duo(t),!!t.mate]);S.rep=clamp(S.rep-3,0,100);moveOut(u)}}else t.low=0});
 if(n){const a=hs/n,boost=0;let rp=0;eachUnit(u=>{if(u.ten)rp+=trait(u.ten.tr).rep||0});S.rep=clamp(S.rep+(clamp(a+rp*2+S.lvl*.4,0,100)-S.rep)*dt/500,0,100)}
 if(S.tut>=9||S.tut===99){if((S.issIn-=dt)<=0){const u=issue(r);S.issIn=(70+r()*60)/(city().fx.brk||1)/(1+n*.045);if(u)ev.push(['issue'])}}
 if(on('events')&&(S.evIn-=dt)<=0){S.evIn=170+r()*110;if(S.inbox.filter(m=>m.e!=null).length<2){let e;do e=Math.floor(r()*EVENTS.length);while(e===S.lastEv);S.lastEv=e;S.inbox.push({e});ev.push(['event'])}}
 if((S.own.auto||mc('fix')||sl('care'))&&!S.mine){S.careIn=Math.min(S.careIn-dt,mc('fix')?3:1e9);if(S.careIn<=0){S.careIn=S.own.auto||mc('fix')?3:careT(sl('care'));let o=null;eachUnit(u=>{if(u.iss&&!u.iss.me&&u.iss.t>4&&(!o||u.iss.t>o.iss.t))o=u});if(o){o.iss=null;if(o.ten)addMod(o.ten,'Fixed it',4,240);if(mc('fix'))did_m('fix','Mended something');ev.push(['care'])}}}
 S.auIn=Math.max(0,S.auIn-dt);S.qSwap=Math.max(0,S.qSwap-dt);S.quests=S.quests.filter(q=>q.p>=q.n||!QOK[q.k]||QOK[q.k]());while(S.quests.length<jobsN())S.quests.push(newQuest(r));if((S.agIn=(S.agIn||0)+dt)>=30){S.agIn=0;eachUnit((u,p)=>{if(u.ten&&auto(p.i))S.st.col++})}if(S.tut>=9)lifeTick(dt,r);houseTick(dt,r);glowTick(dt);if(S.tut>=9)autoTick(dt,r)}
function tick(dt,r=rnd){payTick(dt);S.time=(S.time+dt*2.4)%1440;S.boost=Math.max(0,S.boost-dt);acc+=dt;while(acc>=1){acc--;second(1,r)}
 eachUnit((u,p)=>{if(!u.ten)return;const x=rentOf(p,u);if(auto(p.i))earn(x*dt);else u.due=Math.min(u.due+x*dt,Math.max(u.due,x*DUECAP))})}
const awayCap=()=>(4+sl('acc')+2*pk('off')+(has('clock')?12:0))*3600,awayEff=()=>.5+.05*sl('acc')+.1*pk('off')+tp('away');
function away(sec){S.pdt=0;S.boost=Math.max(0,S.boost-sec);S.fv.t=Math.max(0,S.fv.t-sec);if(!S.fv.o)S.fv.in=Math.max(5,S.fv.in-sec);gCache=G();const s=Math.min(sec,awayCap());S.tc+=s;let x=0;
 eachUnit((u,p)=>{if(!u.open)return;if(!u.ten){if(!u.apps)u.appIn=0;return}const q=rentOf(p,u);if(auto(p.i))x+=q*s*awayEff();else u.due=Math.max(u.due,Math.min(u.due+q*sec,q*DUECAP));u.ten.mods=u.ten.mods.filter(m=>(m.t-=sec)>0);if(u.ten.h>=55&&u.ten.ht<hMax())u.ten.hx=Math.min(heartNeed(u.ten.ht),u.ten.hx+s*.35)});
 x+=tradeAway(s,sec);lifeAway(sec);if(x>0)earn(x);S.auIn=Math.max(0,S.auIn-sec);S.time=(S.time+sec*2.4)%1440;return x}
/* turns any saved game into a valid one, or null */
function clean(o){if(!o||o.v!==1||typeof o!=='object')return null;const d=fresh(),r=Object.assign({},d,{eco:1,tk:0},o),fin=Number.isFinite,ob=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
 for(const k in d)if(typeof d[k]==='number'&&!fin(r[k]))return null;
 const nums=(x,ok)=>Object.fromEntries(Object.entries(ob(x)).filter(([k,v])=>ok(k)&&fin(v)&&v>0));
 r.staff=nums(r.staff,k=>STAFF.some(s=>s.id===k));r.perk=nums(r.perk,k=>PERKS.some(s=>s.id===k));r.tre=nums(r.tre,k=>+k>=0&&+k<24);r.goal=nums(r.goal,k=>GOALS.some(g=>g.id===k));r.own=nums(r.own,k=>DEALS.some(g=>g.id===k));r.st=Object.assign({},d.st,nums(r.st,k=>k in d.st));r.pass=Object.assign({},d.pass,ob(r.pass));r.daily=Object.assign({},d.daily,ob(r.daily));r.seen=ob(r.seen);
 r.sp=Object.fromEntries(Object.entries(ob(r.sp)).filter(([k,v])=>spec(k)&&v&&fin(v.ht)&&fin(v.ch)).map(([k,v])=>[k,{ht:v.ht,hx:+v.hx||0,ch:clamp(v.ch,0,4)}]));
 const lk=l=>{l=ob(l);const c=(x,q)=>/^#[0-9a-f]{6}$/i.test(x)?x:q,z={sk:clamp(l.sk|0,0,7),hr:HAIRS.includes(l.hr)?l.hr:'short',hc:c(l.hc,'#3a2418'),top:c(l.top,'#2f78c4'),leg:c(l.leg,'#22304f')};for(const k of['beard','scarf','tie'])if(l[k])z[k]=c(l[k],'#3a2418');for(const k of['spec','hat'])if(/^[a-z]+$/.test(l[k]||''))z[k]=l[k];for(const k of['apron','cape','bow'])if(l[k])z[k]=1;return z};
 const ten=t=>{if(!t||!trait(t.tr))return null;const s=t.sp&&spec(t.sp);if(t.sp&&!s)return null;const T=s?{n:s.n,job:s.job,look:s.look}:{n:String(t.n).replace(/[<>&"]/g,'').slice(0,40),job:t.job==='Student'?'PhD student':String(t.job).replace(/[<>&"]/g,'').slice(0,40),look:lk(t.look)};return{...T,tr:t.tr,lv:(Array.isArray(t.lv)?t.lv:[]).filter(x=>item(x)>=0).slice(0,2),hob:HOB.includes(t.hob)?t.hob:HOB[0],st:clamp(t.st|0,1,5),h:clamp(+t.h||0,0,100),ht:clamp(t.ht|0,0,15),hx:+t.hx||0,rl:clamp(t.rl|0,0,3),mods:(Array.isArray(t.mods)?t.mods:[]).filter(m=>m&&fin(m.v)&&fin(m.t)).map(m=>({n:String(m.n).replace(/[<>&"]/g,''),v:m.v,t:m.t})),sp:t.sp||null,low:0,...(t.fam&&!s?{fam:1}:{}),...tenPlus(t,lk)}};
 r.me=lk(r.me);r.nm=String(r.nm||'').replace(/[<>&"]/g,'').slice(0,14);
 r.props=PROPS.map((P,i)=>{const p=Array.isArray(r.props)&&r.props[i];if(!p||!Array.isArray(p.units))return null;const n=newProp(i);n.units=n.units.map((u,k)=>{const x=p.units[k];if(!x)return u;return{open:!!x.open,f:Array.isArray(x.f)&&x.f.length===6&&x.f.every(l=>fin(l)&&l>=1)?x.f:u.f,ten:ten(x.ten),due:Math.max(0,+x.due||0),iss:x.iss&&ISS[x.iss.k]?{k:x.iss.k,t:+x.iss.t||0}:null,apps:Array.isArray(x.apps)&&x.apps.length===3&&x.apps.every(ten)?x.apps.map((a,q)=>Object.assign(ten(a),{ref:x.apps[q].ref?1:0})):null,appIn:+x.appIn||0,wp:fin(x.wp)?x.wp:-1,th:THEMES.some(z=>z.id===x.th)?x.th:null,re:0}});if(Array.isArray(p.pt)&&PAINT[p.pt[0]]&&TRIM[p.pt[1]]&&DOOR[p.pt[2]])n.pt=p.pt.slice(0,3);for(const k of FKEY){const f=p.fac&&p.fac[k];if(f&&FAC[k].some(z=>z.id===f.id))n.fac[k]={id:f.id,l:clamp(f.l|0,1,10)}}return n});
 if(!r.props[0])return null;r.cur=r.props[r.cur]?r.cur:0;r.inbox=(Array.isArray(r.inbox)?r.inbox:[]).filter(m=>m&&(m.s?spec(m.s)&&m.c>=0&&m.c<4&&r.sp[m.s]:m.m||m.g||EVENTS[m.e]));
 r.quests=(Array.isArray(r.quests)?r.quests:[]).filter(q=>q&&QT[q.k]&&fin(q.n)&&fin(q.p)).slice(0,5);return cleanAuto(cleanPay(cleanHouse(cleanTrade(cleanLate(cleanPlus(r,d,lk)),o),o),o),o)}
