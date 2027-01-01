/* The long ladder: Philomena's house, the list of things to do in each city, and everything behind the doors. No page code */
/* Twenty locked rooms, opened in order. k is how many golden keys you have to have earned in all. Spending them doesn't matter */
const HOUSE=[
 {id:'van',k:5,n:'The coat cupboard',t:'The removal van',d:'One flat’s tenants come with you whenever you sell up, hearts and all.',l:'There’s nothing in here but coats and the key to a van. I never lost a good tenant just because I’d moved, pet. Neither will you.'},
 {id:'light',k:14,n:'The front hall',t:'Lighthouse Point',d:'A seventh building, on the far side of town. Better applicants turn up everywhere while you own it.',l:'The deeds to the lighthouse were holding up the short leg of this table. So, you’ve a lighthouse now. Sorry about the table.'},
 {id:'board',k:28,n:'The pantry',t:'Five jobs at once',d:'Two more jobs on your jobs list, all the time.',l:'I wrote my jobs on the backs of tins. Never threw one out. Some of these jobs are older than you, and so are the tins.'},
 {id:'bake',k:45,n:'The kitchen',t:'The bakery comes too',d:'You start every new city already owning The Old Bakery, with all four flats open.',l:'The baker and I had an understanding. Say my name in any town and he’ll hand you the keys and a roll. Eat the roll first.'},
 {id:'fav',k:65,n:'The telephone nook',t:'Philomena’s favours',d:'The phone rings every so often. Pick one favour out of three, and it lasts ten minutes.',l:'It still works. Don’t ask who’s on the other end, just be polite and ask for what you need. I’m owed a great many favours.'},
 {id:'cellar',k:88,n:'The back stairs',t:'Cellars',d:'A third shared room in every building: a swimming pool, a wine cellar or a workshop.',l:'These go down as well as up. Every building I ever owned had a cellar I’d forgotten about. One had a man in it. He was grand.'},
 {id:'palace',k:114,n:'The music room',t:'The Palace Theatre',d:'An eighth building. Hearts fill twice as fast there, but it’s never quiet.',l:'I sang there for one night only, by popular demand. They’d have demanded less if they’d let me pick the songs. It’s yours.'},
 {id:'keep',k:143,n:'The staff sitting room',t:'Somebody stays on',d:'Pick one member of staff. They come with you when you sell up, at the same level.',l:'Good people are the only thing worth packing. Pick one and pay them properly. I learned that in the wrong order.'},
 {id:'fame',k:175,n:'The guest room',t:'Famous people',d:'Now and then somebody famous wants a flat. They always have five stars, and they pay double.',l:'They’d all stay here when they didn’t want to be found. Nobody looks for anybody at the end of a landing with a broken light.'},
 {id:'clock',k:210,n:'The clock room',t:'Longer nights',d:'You get paid for twelve more hours while you’re away.',l:'I stopped every clock in the house the day I left, so nothing would start without me. Wind them up again, would you?'},
 {id:'heart',k:248,n:'The rose room',t:'Fifteen hearts',d:'Tenants can get to fifteen hearts now, not ten. Each one still adds 5% to their rent.',l:'You can’t rush a rose, or a neighbour. I had one woman say nothing to me for nine years. Then she left me her sideboard.'},
 {id:'castle',k:290,n:'The library',t:'Wren Castle',d:'A ninth building. The walls are six feet thick, so nobody ever hears the neighbours.',l:'Third shelf, blue book, pull. It was meant to open a secret passage. It gave me a castle. I’ve never been so disappointed.'},
 {id:'fold',k:335,n:'The back bedroom',t:'They’ve heard of you',d:'If your team’s far stronger, Grabb’s people hand the district over without a fight.',l:'This was his. I kept it how he left it. He was nineteen and he’d a poster of a skyscraper. He isn’t a bad lad, he’s just cold.'},
 {id:'shop',k:384,n:'The sewing room',t:'Bigger shops',d:'Shop levels cost half as much, for good, and they go up to 200 now, not 120.',l:'I made every curtain on the high street. You’ll find the good scissors where I left them. If you can’t, then somebody’s moved them.'},
 {id:'deed',k:436,n:'The bathroom',t:'Two more come too',d:'You start every new city owning Canal House and Harbour Court as well.',l:'The bath’s where I did my best thinking and my worst filing. Dry those out on the line. I think they’re deeds.'},
 {id:'van2',k:492,n:'The box room',t:'A bigger van',d:'Four flats’ worth of tenants come with you when you sell up.',l:'Every box in here is one I packed for somebody who wasn’t sure about moving. Label them, feed them, and put the kettle in last.'},
 {id:'air',k:552,n:'The observatory',t:'The Airship',d:'A tenth building. Rent’s doubled up there, and so is what they expect.',l:'I watched it go over every night for a year before I thought of asking was it for sale. You’d be amazed what’s for sale.'},
 {id:'gold',k:616,n:'The trophy room',t:'Gold challenges',d:'Take on any challenge you’ve finished a second time. You need the full rent to leave, and the prize counts twice.',l:'They’re all second place. I like second place. It means you went, and it means there’s a reason to go back.'},
 {id:'fast',k:690,n:'The playroom',t:'Double speed',d:'A switch on the home screen that runs the whole town twice as fast.',l:'Wind the little train up and watch the street while it goes round. I used to do it on slow Sundays. Nobody ever noticed.'},
 {id:'home',k:780,n:'The top room',t:'Home',d:'All rent’s doubled, for good.',l:'You’ll have seen the light from the road. I never let this one. Every other room in my life, but not this. I kept it for whoever opened all the rest. It’s yours, pet. You’re home.'}];
const HIX=Object.fromEntries(HOUSE.map((h,i)=>[h.id,i]));
const has=id=>S.hs>HIX[id],nextDoor=()=>HOUSE[S.hs],doorOk=()=>!!nextDoor()&&S.ke>=nextDoor().k;
function openDoor(){if(!doorOk())return null;const h=nextDoor();S.hs++;cgen++;if(h.id==='fav')S.fv.in=3;addXp(60);return h}
/* past the last door, every sixty keys hangs another lantern in the garden */
const LAMP=60,lamps=()=>S.hs>=HOUSE.length?Math.floor(Math.max(0,S.ke-HOUSE[HOUSE.length-1].k)/LAMP):0;
const houseG=()=>(has('home')?2:1)*(1+.2*lamps());
const cityAt=i=>CITIES[i%CITIES.length],hoods=()=>DNAMES[S.city%DNAMES.length];
/* keys you've earned open doors. Ones bought with gems only buy perks */
function addKeys(n){S.keys+=n;S.keysAll+=n;S.ke+=n}
/* ---- what's behind them ---- */
const jobsN=()=>has('board')?5:3,hMax=()=>has('heart')?15:10,tMax=()=>has('shop')?200:120;
const propOpen=i=>!PROPS[i].dr||has(PROPS[i].dr),nextProp=()=>{const i=S.props.indexOf(null);return i>0&&propOpen(i)?i:-1},propN=()=>PROPS.filter((_,i)=>propOpen(i)).length;
const FKEY=['ground','roof','cellar'];
/* the van */
const vanN=()=>has('van2')?4:has('van')?1:0;
const vanAll=()=>{const o=[];eachUnit((u,p,k)=>{if(u.ten)o.push({u,p,k,t:u.ten,id:u.ten.id})});return o.sort((a,b)=>vanV(b.t)-vanV(a.t))},vanV=t=>t.st*3+t.ht*2+(t.mate?4:0)+(t.mate2?2:0)+(t.fam?9:0)+(t.sp?2:0);
/* whoever you picked, and the best of the rest for any space left */
function vanPicks(){const n=vanN(),l=vanAll();if(!n)return[];const o=S.van.map(id=>l.find(x=>x.id===id)).filter(Boolean).slice(0,n);for(const x of l)if(o.length<n&&!o.includes(x))o.push(x);return o}
function vanPick(id){const n=vanN();S.van=S.van.filter(x=>vanAll().some(q=>q.id===x));if(S.van.includes(id))S.van=S.van.filter(x=>x!==id);else{S.van.push(id);if(S.van.length>n)S.van.shift()}}
function vanLoad(){return vanPicks().map(x=>{const t=x.t,pet=petAt(x.p.i,x.k);x.u.ten=null;if(t.sp)Object.assign(S.sp[t.sp],{ht:t.ht,hx:t.hx});t.mods=[];t.low=0;t.h=Math.max(t.h,75);return{t,pet}})}
function vanUnload(l,bonds){const ids=new Set();let j=0;for(const p of owned())for(let k=0;k<p.units.length&&j<l.length;k++){const u=p.units[k],v=l[j++];u.open=true;u.ten=v.t;u.apps=null;addMod(v.t,'Glad they came',10,600);for(const q of folk(v.t))ids.add(q.id);if(v.pet)v.pet.at=[p.i,k]}
 for(const k in bonds){const[a,b]=k.split('_').map(Number);if(ids.has(a)&&ids.has(b))S.bonds[k]=bonds[k]}return ids}
/* favours, when the phone rings */
const FAVS=[{id:'rent',n:'Chase up the rent',d:'Double rent for ten minutes'},{id:'cost',n:'A fella with a lorry',d:'Furniture’s a quarter off for ten minutes'},{id:'heart',n:'Sunday lunch',d:'Hearts fill four times as fast for ten minutes'},{id:'shop',n:'A word with the shops',d:'Shops run three times as fast for ten minutes'},{id:'mood',n:'Cake for everybody',d:'Everyone’s 15 points happier for ten minutes'},{id:'app',n:'A good word',d:'Everybody who turns up has at least 4 stars, for ten minutes'},{id:'gems',n:'Look under the mat',d:'15 gems, right now'},{id:'tre',n:'The thing in the attic',d:'A random treasure, right now'}];
const FAVT=600,FAVW=900;
const fav=k=>S.fv.t>0&&S.fv.k===k;
function favOffer(r=rnd){const l=FAVS.filter(f=>f.id!=='shop'||shopsOpen()&&ownShops().length),o=[];while(o.length<3){const f=pickOf(l,r).id;if(!o.includes(f))o.push(f)}return o}
function favPick(id){if(!S.fv.o||!S.fv.o.includes(id))return null;S.fv.o=null;S.fv.in=FAVW;let g=null;if(id==='gems')g=['gems',addGems(15)];else if(id==='tre')g=give(['tre',1]);else if(id==='rent')S.boost+=FAVT;else{S.fv.k=id;S.fv.t=FAVT}cgen++;return{g}}
function houseTick(dt,r){if(!has('fav'))return;const f=S.fv;if(f.t>0){f.t=Math.max(0,f.t-dt);if(!f.t)cgen++}if(!f.o&&(f.in-=dt)<=0){f.o=favOffer(r);ev.push(['phone'])}}
/* famous people */
const FJOB=['Film star','Pop star','Chat show host','Celebrity chef','Astronaut','Best selling poet','Footballer','Magician off the telly','Weather presenter','Fashion designer'];
function starry(a,r=rnd){a.fam=1;a.st=5;a.job=pickOf(FJOB,r);return a}
/* whether a fight's worth having */
const foldOk=d=>has('fold')&&bestTeam().reduce((a,x)=>a+x.pw,0)>bossPow(d)*1.6;
/* ---- things to do in this city ---- */
const inC=k=>Math.max(0,(S.st[k]||0)-(S.cb[k]||0)),cntU=f=>{let n=0;eachUnit((u,p,k)=>{if(u.open&&f(u,p,k))n++});return n},letN=()=>cntU(u=>u.ten),stars4=n=>cntU(u=>u.ten&&u.ten.st>=n),allAt=(l,j)=>cntU(u=>u.ten&&(j==null?Math.min(...u.f):u.f[j])>=l),happy=()=>{let a=0,n=0;eachUnit(u=>{if(u.ten){a+=u.ten.h;n++}});return n?a/n:0},facL=()=>owned().reduce((a,p)=>a+FKEY.reduce((b,k)=>b+(p.fac[k]?p.fac[k].l:0),0),0),starB=n=>owned().filter(p=>starsOf(p)>=n).length;
const SPL=[
 [['Get two people to move in together',()=>cntU(u=>u.ten&&lover(u.ten)),1],['Get everything in one flat to level 50',()=>allAt(50),1]],
 [['Fix 12 problems yourself here',()=>inC('fix'),12],['Get three stars on two buildings',()=>starB(3),2]],
 [['Earn 50 hearts here',()=>inC('ht'),50],['Make 8 friendships here',()=>inC('pal'),8]],
 [['Have 10 tenants with 4 stars or more',()=>stars4(4),10],['Win 3 auctions here',()=>inC('au'),3]],
 [['Get heating to level 50 in 12 flats',()=>allAt(50,3),12],['Get four stars on one building',()=>starB(4),1]],
 [['Have 12 levels of shared rooms',facL,12],['Get everything in 6 flats to level 50',()=>allAt(50),6]],
 [['Sort out 10 visitors here',()=>inC('ev'),10],['Have 12 tenants with 5 stars',()=>stars4(5),12]],
 [['Fix 30 problems yourself here',()=>inC('fix'),30],['Get four stars on two buildings',()=>starB(4),2]],
 [['Win 4 auctions here',()=>inC('au'),4],['Have three couples living together',()=>cntU(u=>u.ten&&lover(u.ten)),3]],
 [['Make 20 friendships here',()=>inC('pal'),20],['Earn 150 hearts here',()=>inC('ht'),150]],
 [['Have 30 levels of shared rooms',facL,30],['Get everything in 12 flats to level 75',()=>allAt(75),12]],
 [['Have 30 flats let at once',letN,30],['Have 20 tenants with 5 stars',()=>stars4(5),20]]];
const LKEY=[1,1,1,1,2,2,2,3];
function cityList(){const[a,b]=SPL[S.city%SPL.length],n=Math.round;const c=S.city,nb=[3,4,5,6,6,6,7,7,8,8,9,10][Math.min(c,11)],nl=Math.min(30,12+3*c),nd=Math.min(5,2+(c>>1)),W=['','one','two','three','four','five'];return[[`Own ${['','','','three','four','five'][Math.min(5,nb)]} buildings`,()=>owned().length,Math.min(5,nb)],a,[`Have ${nl} flats let at once`,letN,nl],[`Take ${W[nd]} of Grabb’s districts`,()=>S.gr.d.slice(0,5).reduce((q,x)=>q+(x?1:0),0),nd],nb<7?['Own Skyline Tower',()=>S.props[5]?1:0,1]:[`Own ${PROPS[nb-1].n}`,()=>S.props[nb-1]?1:0,1],b,['Throw Grabb out of his tower',()=>S.gr.d[5]?1:0,1],['Earn three times what you need to leave',()=>Math.floor(S.run/needRun()*100)/100,3]].map(([t,v,g],i)=>({i,t,v:v(),g,k:n(LKEY[i]*(1+.25*S.city)),got:S.li.includes(i)}))}
const listOk=q=>!q.got&&q.v>=q.g,listReady=()=>on('house')?cityList().filter(listOk):[];
function claimList(i){const q=cityList()[i];if(!q||!listOk(q))return 0;S.li.push(i);addKeys(q.k);addXp(25);return q.k}
/* ---- saves ---- */
FEAT.house=9;
const freshHouse=()=>({hs:0,ke:0,li:[],cb:{},van:[],kst:null,fv:{in:60,o:null,k:'',t:0},fast:0});
/* older saves never kept apart the keys you earned and the keys you bought, so this is a generous guess */
const keGuess=s=>{let a=10;for(let c=0;c<s.city;c++)a+=22+8*c;return Math.min(s.keysAll,Math.round(a))};
function cleanHouse(r,o){if(!r)return r;const fin=Number.isFinite,ob=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};if(!('ke'in o))r.ke=keGuess(r);r.ke=clamp(Math.floor(r.ke),0,Math.max(0,r.keysAll));r.hs=clamp(r.hs|0,0,HOUSE.length);
 r.li=(Array.isArray(r.li)?r.li:[]).filter((x,i,a)=>Number.isInteger(x)&&x>=0&&x<LKEY.length&&a.indexOf(x)===i);r.cb='cb'in o?Object.fromEntries(Object.entries(ob(r.cb)).filter(([k,v])=>k in r.st&&fin(v))):{...r.st};
 r.van=(Array.isArray(r.van)?r.van:[]).filter(Number.isInteger).slice(0,4);r.kst=STAFF.some(s=>s.id===r.kst)?r.kst:null;r.fast=r.fast?1:0;
 const f=ob(r.fv);r.fv={in:fin(f.in)?f.in:60,o:Array.isArray(f.o)&&f.o.length===3&&f.o.every(k=>FAVS.some(q=>q.id===k))?f.o:null,k:FAVS.some(q=>q.id===f.k)?f.k:'',t:fin(f.t)?clamp(f.t,0,FAVT):0};
 PROPS.forEach((P,i)=>{if(P.dr&&r.hs<=HIX[P.dr])r.props[i]=null});r.cur=r.props[r.cur]?r.cur:0;return r}
