/* Screens, input and the main loop. Rules live in engine.js */
{
const $=q=>document.querySelector(q),U=['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc','Ud','Dd','Td','Qad','Qid'];
const f=x=>{if(!isFinite(x))return'loads';if(x<1000)return x<10&&x%1?(Math.floor(x*10)/10).toString():Math.floor(x).toString();const e=Math.min(U.length-1,Math.floor(Math.log10(x)/3+1e-9)),v=x/1000**e;return(v<10?v.toFixed(2):v<100?v.toFixed(1):v.toFixed(0))+U[e]};
const eur=x=>'€'+f(x),pct=x=>Math.round(x*100)+'%',calm=matchMedia('(prefers-reduced-motion:reduce)');
const EFF={s0:v=>`Digs ${pct(v)} faster`,s1:v=>`Peels ${pct(v)} faster`,s2:v=>`Fries ${pct(v)} faster`,s3:v=>`Sells ${pct(v)} faster`,tap:v=>`Taps do ${pct(v)} more`,cost:v=>`Upgrades ${pct(v)} cheaper`,price:v=>`Prices up ${pct(v)}`,off:v=>`Away pay up ${pct(v)}`,crave:v=>`Cravings pay +${+v.toFixed(2)}x`,all:v=>`Whole line ${pct(v)} faster`};
const place=n=>LOC[n%LOC.length].n+(n>=LOC.length?' '+(Math.floor(n/LOC.length)+1):'');
/* particles */
const cv=$('#fx'),cx=cv.getContext('2d');let bits=[],fxOn=false;
const size=()=>{const d=Math.min(2,devicePixelRatio||1);cv.width=innerWidth*d;cv.height=innerHeight*d;cx.setTransform(d,0,0,d,0,0)};addEventListener('resize',size);size();
const mid=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r]};
function burst(x,y,n,cols,p=5,up=4){if(calm.matches)return;for(let i=0;i<n&&bits.length<220;i++){const a=Math.random()*6.28,s=Math.random()*p+1;bits.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-up,r:3+Math.random()*4,c:cols[i%cols.length],l:1,d:.018+Math.random()*.015,a})}}
function coins(n){if(calm.matches||!els[3]||$('#floor').hidden)return;const[x,y]=mid(els[3].art),t=$('#cash').getBoundingClientRect();for(let i=0;i<n&&bits.length<220;i++)bits.push({coin:1,x0:x-30+Math.random()*60,y0:y,x1:t.left+34,y1:t.top+20,k:-i*.09,s:(Math.random()-.5)*160})}
const party=(big)=>{const c=['#ffc83a','#fff','#2f8f3a','#8a4fd6','#5cb8ea'];burst(innerWidth*.25,innerHeight*.42,big?60:24,c,9,8);burst(innerWidth*.75,innerHeight*.42,big?60:24,c,9,8)};
function fx(dt){if(!bits.length){if(fxOn){cx.clearRect(0,0,innerWidth,innerHeight);fxOn=false}return}fxOn=true;cx.clearRect(0,0,innerWidth,innerHeight);const m=Math.min(3,dt*60);let hit=0;
 bits=bits.filter(b=>{if(b.coin){b.k+=dt*1.9;if(b.k<0)return true;if(b.k>=1){hit=1;return false}const q=b.k*b.k*(3-2*b.k),x=b.x0+(b.x1-b.x0)*q+Math.sin(b.k*3.14)*b.s,y=b.y0+(b.y1-b.y0)*q;cx.fillStyle='#b87700';cx.beginPath();cx.arc(x,y+2,9,0,7);cx.fill();cx.fillStyle='#ffd23a';cx.beginPath();cx.arc(x,y,9,0,7);cx.fill();cx.fillStyle='#fff1b0';cx.fillRect(x-1.5,y-4,3,8);return true}
  b.vy+=.32*m;b.x+=b.vx*m;b.y+=b.vy*m;b.l-=b.d*m;b.a+=.2*m;if(b.l<=0)return false;cx.save();cx.translate(b.x,b.y);cx.rotate(b.a);cx.globalAlpha=Math.min(1,b.l*2);cx.fillStyle=b.c;cx.fillRect(-b.r,-b.r*.6,b.r*2,b.r*1.2);cx.restore();return true});
 if(hit){const e=$('#cash');e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump')}}
function toast(t,hot){const d=document.createElement('div');d.textContent=t;if(hot)d.className='hot';const T=$('#toast');if(T.children.length>1)T.firstChild.remove();T.append(d);setTimeout(()=>d.remove(),2600)}
function floaty(i,t){const a=els[i].art,o=a.querySelectorAll('.fl');if(o.length>5)o[0].remove();const s=document.createElement('span');s.className='fl';s.textContent=t;s.style.marginLeft=(Math.random()*70-60)+'px';a.append(s);setTimeout(()=>s.remove(),800)}
/* the line */
let tab='floor',mode=1,sig='',lastSell=0,sellAcc=0,shown=0,open=false,els=[],seen=null,wasVan=true,wasRipe=99,wasCrave=null,wasOk={};
const wide=()=>innerWidth>=860,DUST=[['#8a4b2a','#5da43a','#b87a3e'],['#b87a3e','#ffe08a','#fff'],['#ffd45e','#fff1b0','#e29a00'],['#ffd23a','#fff','#d9341f']];
const TABS=[['floor','Shop','<path d="M3 3h18l1.5 6a3 3 0 0 1-5.3 1.5 3 3 0 0 1-5.2 0 3 3 0 0 1-5.2 0A3 3 0 0 1 1.5 9zM4 13h16v8h-6v-5h-4v5H4z"/>'],['kitchen','Kitchen','<path d="M3 10h18v2h-1q0 9-6 9h-4q-6 0-6-9H3zM8 2q3 2 1 6H7q2-3 1-6zm6 0q3 2 1 6h-2q2-3 1-6z"/>'],['garden','Garden','<path d="M11 21v-8Q3 13 3 5q9 0 9 7 0-9 9-9 0 9-8 10v8z"/>'],['crew','Crew','<circle cx="12" cy="7" r="5"/><path d="M3 22q0-9 9-9t9 9z"/>'],['empire','Empire','<path d="M3 20V6l5 5 4-8 4 8 5-5v14z"/>']];
const perksOn=()=>S.fr>0||S.gold>0||S.run>=need()*.02,menuOn=()=>S.items>1||S.fr>0||S.run>=ITEMS[1].c*.3;
const SEG={kitchen:[['menu','Menu',menuOn],['sauces','Sauces',has.sauces]],crew:[['staff','Staff',()=>true],['van','Van runs',has.van]],empire:[['orders','Jobs',()=>true],['goals','Goals',()=>S.life>500||S.fr>0],['perks','Franchise',perksOn]]};
const sub={kitchen:'menu',crew:'staff',empire:'orders'};
const got={floor:()=>true,kitchen:()=>menuOn()||has.sauces(),garden:has.garden,crew:()=>S.cvs>0||!!Object.keys(S.crew).length,empire:()=>S.life>=60};
const segs=t=>(SEG[t]||[]).filter(x=>x[2]());
const cur=()=>{const t=wide()&&tab==='floor'?'kitchen':tab,g=segs(t);if(!g.length)return t;if(!g.some(x=>x[0]===sub[t]))sub[t]=g[0][0];return sub[t]};
const time=x=>{x=Math.ceil(x);return x>=3600?Math.floor(x/3600)+'h '+Math.floor(x%3600/60)+'m':x>=60?Math.floor(x/60)+'m'+(x%60&&x<600?' '+x%60+'s':''):x+'s'};
const bag=o=>Object.entries(o).map(([k,n])=>`<span class="lt">${ing(k,26)}${n}</span>`).join('');
let pot3=[],team=[],drag=null;
$('#nav').innerHTML=TABS.map(([t,n,p])=>`<button role="tab" data-t="${t}" id="tab-${t}" hidden><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${p}</svg>${n}<b></b></button>`).join('');
function doTap(i){const m=S.cash,a=tap(i),x=els[i];snd.tap(i);buzz('tap');x.e.classList.remove('hit');void x.e.offsetWidth;x.e.classList.add('hit');clearTimeout(x.t);x.t=setTimeout(()=>x.e.classList.remove('hit'),170);
 if(a){floaty(i,i===3?'+'+eur(S.cash-m):'+'+f(a));const[,,r]=mid(x.art);burst(r.left+r.width*(i===3?.4:.55),r.top+r.height*.6,4,DUST[i],4,3);if(i===3)coins(2)}else floaty(i,i&&S.buf[i-1]<=0?'Empty':'Full')}
function doUp(i){const o=Math.floor(S.lvl[i]/25),l=S.lvl[i];if(!upgrade(i,buyN(i,mode))){snd.no();return false}
 const[x,y]=mid(els[i].up);if(Math.floor(S.lvl[i]/25)>o){snd.big();buzz('big');toast(`${ST[i].name} level ${Math.floor(S.lvl[i]/25)*25}! Speed doubled`,1);burst(x-100,y,40,['#ffc83a','#fff','#d9341f'],8,6)}else{snd.buy();buzz('buy');burst(x,y,5,['#7ed957','#fff'],4,3);if(EXLV[i].some(v=>l<v&&S.lvl[i]>=v))toast(i===3?'More customers!':'New helper at the '+ST[i].name.toLowerCase())}
 draw();return true}
function build(){
 $('#line').innerHTML=ST.map((s,i)=>`<div class="st" data-i="${i}"><button class="art" id="art${i}" aria-label="Work the ${s.name.toLowerCase()}">${scene(i)}<span class="tag"></span>${i<3?'<span class="cnt"></span>':''}</button><div class="ctl"><button class="b up" id="up${i}"></button><div class="ms"><i></i></div><em></em><button class="b r hi" id="hi${i}"></button><button class="b sp" id="sp${i}">Pick an upgrade</button></div></div>`).join('');
 els=[...document.querySelectorAll('.st')].map(e=>({e,art:e.querySelector('.art'),tag:e.querySelector('.tag'),cnt:e.querySelector('.cnt'),up:e.querySelector('.up'),ms:e.querySelector('.ms i'),em:e.querySelector('em'),hi:e.querySelector('.hi'),sp:e.querySelector('.sp'),p:[...e.querySelectorAll('.p')],ex:[...e.querySelectorAll('.ex')]}));
 els.forEach((x,i)=>{
  x.art.addEventListener('pointerdown',()=>doTap(i));x.art.addEventListener('click',e=>{if(e.detail===0)doTap(i)});
  let h=0,held=false;const stop=()=>{clearTimeout(h);h=0};
  x.up.addEventListener('pointerdown',()=>{held=false;stop();const go=()=>{held=true;if(doUp(i))h=setTimeout(go,95)};h=setTimeout(go,380)});
  for(const v of['pointerup','pointercancel','pointerleave'])x.up.addEventListener(v,stop);
  x.up.addEventListener('click',()=>{stop();if(!held)doUp(i);held=false});
  x.hi.onclick=()=>{if(hire(i)){snd.big();buzz('big');toast(`The ${ST[i].name.toLowerCase()} runs itself now`,1);party();if(auto())setTimeout(()=>toast('It all runs without you. Even when you close the game'),1400)}draw()};
  x.sp.onclick=()=>show(`<h2>Upgrade the ${ST[i].name.toLowerCase()}</h2><p>Pick one. It sticks until you open the next franchise.</p><div class="g2x">${SPEC[i].map((s,k)=>`<button class="opt" data-a="spec" data-v="${i}${k+1}"><h3>${s.n}</h3><p>${s.d}</p></button>`).join('')}</div>`)});
 sig=''}
const txt=(e,t)=>{if(e.textContent!==t)e.textContent=t},htm=(e,t)=>{if(e._h!==t){e._h=t;e.innerHTML=t}},vis=(e,v)=>{const d=v?'':'none';if(e.style.display!==d)e.style.display=d};
/* tutorial: one pointing hand, driven by what has actually happened */
function tutor(){
 const H=$('#hand');let t=null,h='';
 if(S.tut<9){
  if(S.tut===0){if(S.buf[0]>=3)S.tut=1;else{t=els[0].art;h='Tap the field to dig up some spuds'}}
  if(S.tut===1){if(S.buf[1]>=3)S.tut=2;else{t=els[S.buf[0]>=1?1:0].art;h='Nice. Now peel them'}}
  if(S.tut===2){if(S.buf[2]>=3)S.tut=3;else{t=els[S.buf[1]>=1?2:S.buf[0]>=1?1:0].art;h='Into the fryer'}}
  if(S.tut===3){if(S.cash>=cost(0))S.tut=4;else{const k=[3,2,1,0].find(i=>i===0||S.buf[i-1]>=1);t=els[k].art;h=k===3?'Chips up! Sell them at the hatch':'Keep them coming'}}
  if(S.tut===4){if(S.lvl.some(l=>l>1)){S.tut=9;toast('You’re in business',1);party()}else{t=els[0].up;h='Spend it on a better field'}}}
 if(t&&open&&!D.open&&!$('#floor').hidden){const[x,y]=mid(t);H.style.transform=`translate(${x+(t.classList.contains('art')?16:-8)}px,${y+8}px)`;H.hidden=false}else H.hidden=true;
 return h}
function hint(){
 if(S.rush>0)return`Rush! Everything is 3x faster for ${Math.ceil(S.rush)}s`;
 if(S.crave)return`People want ${ITEMS[S.crave.i].n.toLowerCase()}! ${+craveX().toFixed(2)}x price, ${Math.ceil(S.crave.t)}s`+(S.crave.i!==S.menu?'. Switch the menu':'');
 if(S.hot>0)return`Hot sauce! Double speed for ${Math.ceil(S.hot)}s`;
 const m=S.mgr.indexOf(0);if(m>=0)return S.cash>=ST[m].mgr?`Hire someone for the ${ST[m].name.toLowerCase()}`:`Save ${eur(ST[m].mgr)} to automate the ${ST[m].name.toLowerCase()}`;
 if(S.lvl.some((l,i)=>l>=SPECLV&&!S.spec[i]))return'A station has an upgrade to pick';
 if(goldGain())return'You can open a franchise. See Empire';
 return`The ${ST[slowest()].name.toLowerCase()} is holding you up`}
function draw(){
 const e=S.cash-shown;shown=Math.abs(e)<1||e<0?S.cash:shown+e*.45;txt($('#cash'),eur(shown));
 txt($('#per'),auto()?eur(flow()*price())+' a second':eur(price())+' a portion');vis($('#gold'),S.goldAll>0);txt($('#gold'),f(S.gold)+' golden');txt($('#loc'),place(S.fr));
 const th=tutor();txt($('#hint'),th||hint());const mm=!th&&S.tut>=9&&msgOf(S.msg);vis($('#msg'),!!mm);vis($('#hint'),!mm);if(mm)htm($('#msg'),`<svg viewBox="-6 -10 112 112">${spud(mm.h,0,0,1,mm.c)}</svg><span><b>${mm.w}</b>wants a word</span>`);
 fxs();txt($('#mode'),{1:'Buy 1',10:'Buy 10',next:'To next x2',max:'Buy max'}[mode]);vis($('#mode'),S.life>300||S.fr>0);
 const sb=$('#sauce');vis(sb,S.life>800||S.fr>0);txt(sb.querySelector('b'),String(S.sauce));sb.disabled=S.sauce<1&&S.hot<=0;sb.classList.toggle('hot',S.hot>0);
 document.body.classList.toggle('rush',S.rush>0||S.hot>0);
 const sl=slowest(),next=S.mgr.indexOf(0);
 els.forEach((x,i)=>{const n=buyN(i,mode),c=cost(i,n),sp=S.lvl[i]>=SPECLV&&!S.spec[i],full=i<3&&S.buf[i]>=cap(i)*.99;
  x.e.classList.toggle('on',!!S.mgr[i]);x.e.classList.toggle('slow',auto()&&i===sl);x.e.classList.toggle('gold',S.lvl[i]>=100);x.e.classList.toggle('full',full);
  txt(x.tag,`${ST[i].name} ${f(rate(i))}/s`);if(x.cnt)txt(x.cnt,f(S.buf[i])+(full?' full':''));
  const k=i<3?Math.ceil(Math.min(1,S.buf[i]/Math.max(9,cap(i)))*9):0;x.p.forEach((p,j)=>vis(p,j<k));x.ex.forEach(g=>vis(g,S.lvl[i]>=+g.dataset.l));
  htm(x.up,`${eur(c)}<small>Level ${S.lvl[i]}${n>1?' +'+n:''}</small>`);x.up.disabled=S.cash<c;x.ms.style.width=S.lvl[i]%25*4+'%';
  vis(x.hi,next===i&&S.tut>=9);htm(x.hi,`${eur(ST[i].mgr)}<small>Hire manager</small>`);x.hi.disabled=S.cash<ST[i].mgr;
  vis(x.sp,sp&&next!==i);vis(x.em,!!S.spec[i]);if(S.spec[i])txt(x.em,SPEC[i][S.spec[i]-1].n)});
 const vb=S.van&&S.van.t<=0,bs={menu:(ITEMS[S.items]&&S.cash>=ITEMS[S.items].c)||(S.crave&&S.crave.i!==S.menu)?'!':'',sauces:has.sauces()&&!S.pot&&SAUCES.some((x,i)=>S.book[i]&&canMix(x.r.split(' ')))?'!':'',staff:S.cvs||'',van:has.van()&&(vb||(!S.van&&S.stop<20&&free().length))?'!':'',orders:S.orders.filter(o=>o.p>=o.n).length||'',goals:GOALS.filter(goalOk).length||'',perks:goldGain()||PERK.some(p=>pk(p.id)<p.m&&S.gold>=pcost(p))?'!':''};
 const rp=S.plots.filter((_,i)=>ripe(i)).length,bd={floor:mm&&tab!=='floor'?1:'',garden:rp||(has.garden()&&S.plots.every(p=>!p)?'!':'')};
 for(const k in SEG){const v=segs(k).map(x=>bs[x[0]]).filter(Boolean);bd[k]=v.length?v.some(x=>x==='!')?'!':v.reduce((a,b)=>a+b,0):''}
 document.querySelectorAll('.seg button').forEach(b=>txt(b.querySelector('b'),String(bs[b.dataset.v]||'')));
 const now={};document.querySelectorAll('nav button').forEach(b=>{const t=b.dataset.t,g=got[t]();now[t]=g;b.hidden=!g;if(seen&&g&&!seen[t]){b.classList.add('new');toast({kitchen:'You can change the menu now',crew:'Someone wants a job. See Crew',garden:'You’ve got a garden now',empire:'Jobs are coming in. See Empire'}[t]||'')}txt(b.querySelector('b'),String(bd[t]||''));b.setAttribute('aria-selected',t===(wide()&&tab==='floor'?'kitchen':tab))});seen=now;
 if(open){const c=S.crave&&S.crave.i;if(S.crave&&wasCrave===null){toast(`Craving: ${ITEMS[c].n.toLowerCase()}!`);snd.coin()}wasCrave=S.crave?c:null;
  GOALS.forEach(g=>{const o=goalOk(g);if(o&&!wasOk[g.id]){toast('Goal done: '+g.n);snd.coin()}wasOk[g.id]=o});if(vb&&!wasVan){toast('The van is back',1);snd.big();buzz('big')}wasVan=vb;if(rp>wasRipe&&tab!=='garden'){toast('Something’s ready in the garden');snd.coin()}wasRipe=rp}
 panel()}
/* panels */
const lab=o=>o.k==='sell'?`Sell ${f(o.n)} ${ITEMS[o.i].n.toLowerCase()}`:o.k==='tap'?`Tap ${o.n} times`:o.k==='lvl'?`Buy ${o.n} levels`:`Earn ${eur(o.n)}`;
function panel(){
 const t=cur(),T=wide()&&tab==='floor'?'kitchen':tab,P=$('#panel');$('#floor').hidden=tab!=='floor';P.hidden=!wide()&&tab==='floor';if(P.hidden)return;
 let h='',s='';const G=segs(T),bar=G.length>1?`<div class="seg" role="tablist">${G.map(x=>`<button role="tab" aria-selected="${x[0]===t}" data-a="seg" data-v="${x[0]}">${x[1]}<b></b></button>`).join('')}</div>`:'';
 if(t==='menu'){s=[t,S.items,S.menu,S.crave&&S.crave.i,ITEMS.map((_,i)=>stars(i)),f(basePrice(0)),craveX()].join();
  if(s!==sig)h=`<h2>The menu</h2><p>Sell enough of something and it earns stars. Each star adds 10% to every price, for good.</p>`+ITEMS.map((_,j)=>ITEMS.length-1-j).filter(i=>i<=S.items).map(i=>{const it=ITEMS[i],u=i<S.items,st=stars(i),cr=S.crave&&S.crave.i===i;return`<div class="c ${i===S.menu?'sel':''}">${pic(i)}<div><h3>${it.n}</h3><p>${u?eur(basePrice(i)*(cr?craveX():1))+' each'+(cr?', craving on now':''):it.d}</p>${u?`<p id="ms${i}"></p><div class="ms"><i id="mb${i}"></i></div>`:''}</div>${u?`<button class="b" data-a="menu" data-v="${i}" ${i===S.menu?'disabled':''}>${i===S.menu?'Selling':'Sell this'}</button>`:`<button class="b gd" data-a="unlock" id="unl">${eur(it.c)}</button>`}</div>`}).join('')}
 if(t==='staff'){s=[t,S.cvs,JSON.stringify(S.crew),S.eq,slots(),S.van&&S.van.team].join();
  if(s!==sig)h=`<h2>Crew</h2><p>${S.eq.length} of ${slots()} working. Tap someone to put them on or off shift. They come with you when you franchise.</p><div class="big"><h3>${S.cvs?`${S.cvs} interview${S.cvs>1?'s':''} waiting`:'No interviews waiting'}</h3><p>Three spuds apply, you hire one. Hiring the same spud again levels them up. Jobs bring in applicants.</p><button class="b" data-a="cv" ${S.cvs?'':'disabled'}>Meet the applicants</button></div><div class="g2">`+CREW.filter(c=>!c.x||S.crew[c.id]).map(c=>{const l=clv(c.id);return l?`<button class="cr ${S.eq.includes(c.id)?'sel':''}" ${S.van&&S.van.team.includes(c.id)?'disabled':''} data-a="eq" data-v="${c.id}" aria-pressed="${S.eq.includes(c.id)}">${face(c)}<h3>${c.n}</h3><p>${EFF[c.k](c.v*l)}<br>${S.van&&S.van.team.includes(c.id)?'Out in the van':RAR[c.r]+', '+TYPES[c.t].toLowerCase()}<br>Level ${l}${l<6?` (${S.crew[c.id]}/${2**l})`:' max'}</p></button>`:`<div class="cr no">${face({...c,hat:''})}<h3>Not met yet</h3><p>${RAR[c.r]}</p></div>`}).join('')+'</div>'}
 if(t==='garden')[s,h]=garden(t);
 if(t==='sauces')[s,h]=sauces(t);
 if(t==='van')[s,h]=van(t);
 if(t==='orders'){s=[t,S.orders.map(o=>o.k+o.n+(o.p>=o.n)),S.swap>0].join();
  if(s!==sig)h=`<h2>Jobs</h2><p>Finish one for an interview or a lump of cash.</p>`+S.orders.map((o,j)=>{const d=o.p>=o.n;return`<div class="c one ${d?'done':''}"><div><h3>${lab(o)}</h3><p>${o.cv||!S.done?'Pays 1 interview':'Pays 45 seconds of sales'}. <span id="op${j}"></span></p><div class="ms"><i id="ob${j}"></i></div></div>${d?`<button class="b gd" data-a="claim" data-v="${j}">Collect</button>`:`<button class="b r" data-a="swap" data-v="${j}" ${S.swap>0?'disabled':''}>Swap</button>`}</div>`}).join('')}
 if(t==='goals'){s=[t,JSON.stringify(S.goal),GOALS.map(goalOk)].join();
  if(s!==sig)h=`<h2>Goals</h2><p>Long haul stuff. These pay golden spuds.</p>`+GOALS.map(g=>{const k=tierOf(g),ok=goalOk(g);return`<div class="c one ${ok?'done':''}"><div><h3>${g.n}</h3><p>${k>3?'All done':g.d(f(g.t[k]))+`. <span id="gp-${g.id}"></span>`}</p>${k>3?'':`<div class="ms"><i id="gb-${g.id}"></i></div>`}</div>${k>3?'':`<button class="b gd" data-a="goal" data-v="${g.id}" ${ok?'':'disabled'}>${GR[k]} gold</button>`}</div>`}).join('')}
 if(t==='perks'){const g=goldGain(),nx=LOC[(S.fr+1)%LOC.length];s=[t,g,S.gold,JSON.stringify(S.perk),S.fr,S.rep].join();
  if(s!==sig)h=`<h2>${place(S.fr)}</h2><p>${twist().tw}.</p><div class="big"><h3>Next stop: ${place(S.fr+1).toLowerCase()}</h3><p>${nx.tw}. ${g?`Sell up now for ${g} golden spuds.`:`Earn ${eur(need())} here to move.`}</p><div class="ms"><i id="frb"></i></div><p id="frt"></p><button class="b gd" data-a="fr" ${g?'':'disabled'}>Open the franchise</button></div>${meter()}<h2 class="s">Perks</h2><p>You have ${f(S.gold)} golden spuds to spend. Every one you’ve ever earned also adds 5% to prices.</p>`+PERK.map(p=>{const l=pk(p.id),m=l>=p.m;return`<div class="c one"><div><h3>${p.n}</h3><p>${p.d}. Level ${l} of ${p.m}</p></div><button class="b gd" data-a="perk" data-v="${p.id}" ${m||S.gold<pcost(p)?'disabled':''}>${m?'Max':f(pcost(p))+' gold'}</button></div>`}).join('')}
 if(h){const y=P.scrollTop,same=P.dataset.t===t;P.innerHTML=bar+h;if(!same){P.classList.remove('in');void P.offsetWidth;P.classList.add('in')}P.dataset.t=t;P.scrollTop=same?y:0}sig=s;live(t);
 if(t==='menu'){for(let i=0;i<S.items;i++){const n=stars(i),b=$('#mb'+i);txt($('#ms'+i),n<5?`${n} of 5 stars, ${f(S.sold[i])}/${f(STARS[n])}`:'5 of 5 stars');b.style.width=(n<5?S.sold[i]/STARS[n]*100:100)+'%'}const u=$('#unl');if(u)u.disabled=S.cash<ITEMS[S.items].c}
 if(t==='orders'){S.orders.forEach((o,j)=>{const b=$('#ob'+j);if(b){b.style.width=o.p/o.n*100+'%';txt($('#op'+j),`${f(o.p)} of ${f(o.n)}`)}})}
 if(t==='goals'){GOALS.forEach(g=>{const b=$('#gb-'+g.id);if(b){const v=g.v(),m=g.t[tierOf(g)];b.style.width=Math.min(100,v/m*100)+'%';txt($('#gp-'+g.id),f(Math.min(v,m))+' so far')}})}
 if(t==='perks'){$('#frb').style.width=Math.min(100,S.run/need()*100)+'%';txt($('#frt'),`${eur(S.run)} earned here`)}}
/* garden, sauce shed and van screens */
const meter=()=>`<div class="c rep"><div><h3>${REPN()}</h3><p>${S.rep>0?`Prices up ${S.rep*5}%`:S.rep<0?`Whole line ${-S.rep*5}% faster`:'Your answers to messages move this. Street food speeds up the line, fine dining raises prices'}</p><div class="mtr"><i style="left:${50+S.rep*5}%"></i></div><p class="ends"><span>Street food</span><span>Fine dining</span></p></div></div>`;
const stage=i=>{const p=S.plots[i];return!p?-1:ripe(i)?2:p.t>=crop(p.c).s*.4?1:0};
function garden(t){const s=[t,S.fr,S.plots.map((p,i)=>(p?p.c:'')+stage(i)+(happy(i)||p&&p.h)),S.plotN,S.seed,S.gold>=(PLOTC[S.plotN]||1e9),JSON.stringify(S.bag),CROPS.filter(cropOk).length].join();if(s===sig)return[s,''];
 const c=crop(S.seed),nx=PLOTO[S.plotN],rp=S.plots.some((_,i)=>ripe(i));
 return[s,`<h2>Garden</h2><p>Pick a seed, tap a plot. Everything here goes in the sauce pot.</p><div class="gard">${gardenBg()}<div class="plots">${S.plots.map((p,i)=>{const o=plotOpen(i);return`<button class="plot ${o?'':'shut'} ${ripe(i)?'on':''}" data-a="${o?'plot':i===nx?'buyplot':''}" data-v="${i}" ${o||(i===nx&&S.gold>=PLOTC[S.plotN])?'':'disabled'} aria-label="${!o?'Locked plot':p?crop(p.c).n:'Empty plot'}">${o?plotArt(p,stage(i),p&&(happy(i)||p.h)):`<svg viewBox="0 0 80 80" aria-hidden="true"><ellipse cx="40" cy="57" rx="32" ry="13" fill="#000" opacity=".14"/></svg>`}<span class="pt" id="pt${i}">${o?'':i===nx?PLOTC[S.plotN]+' gold':''}</span></button>`}).join('')}</div></div><button class="b wideb" data-a="reap" ${rp?'':'disabled'}>Harvest and replant</button><div class="seeds">${CROPS.map(x=>cropOk(x)?`<button class="seed ${x.id===S.seed?'sel':''}" data-a="seed" data-v="${x.id}" aria-pressed="${x.id===S.seed}">${ing(x.id,38)}<strong>${x.n}</strong><span>${time(x.s)}</span><em>${S.bag[x.id]||0}</em></button>`:`<div class="seed no">${ing('?',38)}<strong>Locked</strong><span>Harvest ${x.at}</span></div>`).join('')}</div><div class="c one"><div><h3>${c.n}</h3><p>Grows in ${time(c.s)}, even while you’re away. Plant it right beside ${crop(c.f).n.toLowerCase()} and you get double.</p></div>${ing(c.f,40)}</div>`]}
const rcp=r=>r.map(x=>ing(x,30)).join('');
function sauces(t){const s=[t,S.pot&&S.pot.i,pot3,JSON.stringify(S.bag),JSON.stringify(S.book),JSON.stringify(S.clue),CROPS.filter(cropOk).length].join();if(s===sig)return[s,''];
 const known=SAUCES.map((x,i)=>i).filter(i=>S.book[i]),open=SAUCES.map((x,i)=>i).filter(i=>!S.book[i]&&SAUCES[i].r.split(' ').every(x=>cropOk(crop(x)))),far=SAUCES.length-known.length-open.length,key=sortMix(pot3),dud=pot3.length===3&&S.tried[key],hit=pot3.length===3&&known.find(i=>SAUCES[i].r===key);
 const e=S.pot&&SAUCES[S.pot.i];
 return[s,`<h2>Sauce shed</h2><p>Three ingredients in, one sauce out. Working out the recipes is the fun bit. Each new one adds 5% to prices for good.</p><div class="shed ${S.pot?'on':''}">${potArt()}<div class="now">${e?`<b>${e.n}</b> ${EFF[e.e[0]](e.e[1])} <span id="pott"></span>`:'The pot is empty'}</div></div><div class="slots">${[0,1,2].map(k=>`<button data-a="unmix" data-v="${k}" ${pot3[k]?'':'disabled'} aria-label="Slot ${k+1}">${pot3[k]?ing(pot3[k],44):''}</button>`).join('')}<button class="b" data-a="cook" ${pot3.length===3?'':'disabled'}>${dud?'Cook it anyway':'Cook'}</button></div><p class="say">${dud?'You’ve tried this. It was horrible.':hit!=null&&hit!==false&&hit>=0?`That makes ${SAUCES[hit].n.toLowerCase()}.`:S.pot&&pot3.length?'A new sauce replaces the one in the pot.':'Tap ingredients to add them.'}</p><div class="tray">${CROPS.filter(cropOk).map(x=>{const n=(S.bag[x.id]||0)-pot3.filter(q=>q===x.id).length;return`<button data-a="ing" data-v="${x.id}" ${n>0&&pot3.length<3?'':'disabled'} aria-label="${x.n}">${ing(x.id,36)}<em>${n}</em></button>`}).join('')}</div>${known.length?`<h2 class="s">Recipe book</h2><p>${known.length} of ${SAUCES.length} found.</p>`+known.map(i=>{const x=SAUCES[i],r=x.r.split(' ');return`<div class="c one ${S.pot&&S.pot.i===i?'sel':''}"><div><h3>${x.n}</h3><p>${EFF[x.e[0]](x.e[1])}</p><div class="rc">${rcp(r)}</div></div><button class="b" data-a="brew" data-v="${i}" ${canMix(r)?'':'disabled'}>Brew</button></div>`}).join(''):''}${open.length?`<h2 class="s">Still a mystery</h2><p>A failed mix can show you two parts of a real recipe, and the sludge feeds your garden.</p><div class="g2">${open.map(i=>`<div class="cr"><h3>${SAUCES[i].n}</h3><div class="rc">${rcp([...(S.clue[i]||[]),'?','?','?'].slice(0,3))}</div></div>`).join('')}</div>`:''}${far?`<p class="say">${far} more need things you haven’t grown yet.</p>`:''}`]}
function van(t){const v=S.van,k=Math.min(S.stop,19),all=S.stop>=20,ar=Math.floor((v&&v.k>=0?v.k:k)/4);team=team.filter(id=>free().includes(id));
 const s=[t,v&&v.k,v&&v.t<=0,S.stop,team,S.eq,JSON.stringify(S.crew),S.grit].join();if(s===sig)return[s,''];
 let h=`<h2>${AREAS[ar]}</h2><p>${all?'The whole city is yours. Every chipper in it.':`${S.stop} of 20 taken back from Baron Bap. Each one raises prices 8%, and bosses speed up the whole line 20%.`}</p><div class="map">${mapArt(ar,all?-1:v&&v.k>=0?v.k:k)}</div>`;
 if(v){h+=`<div class="big"><h3>${v.t<=0?'The van is back':v.k<0?'Out shopping for ingredients':'On the way to '+STOPS[v.k][0].replace(/^The /,'the ')}</h3><p>${v.team.map(id=>CREW.find(c=>c.id===id).n).join(', ')}. <span id="vt"></span></p><div class="ms"><i id="vb"></i></div><button class="b gd" data-a="unload" ${v.t<=0?'':'disabled'} style="margin-top:12px">Open the doors</button></div>`;return[s,h]}
 const fr=free().sort((a,b)=>power(b,all?null:k)-power(a,all?null:k)),ch=team.length?chance(team,k):0;
 h+=all?'':`<div class="big"><h3>${boss(k)?'Boss: ':'Next: '}${STOPS[k][0]}</h3><p>Needs ${stopNeed(k)} power. ${TYPES[STOPS[k][1]]} counts double here. Takes ${time(stopTime(k))}.${S.grit?` You know the place now, so +${S.grit*10}%.`:''}</p><div class="ms"><i style="width:${ch*100}%"></i></div><p>${team.length?`${Math.round(team.reduce((a,id)=>a+power(id,k),0))} power, ${Math.round(ch*100)}% chance`:'Pick up to three from below'}</p><button class="b gd" data-a="send" data-v="${k}" ${team.length?'':'disabled'}>Send them</button></div>`;
 h+=`<h2 class="s">Off shift</h2><p>${fr.length?'Only crew who aren’t working the line can go.':'Everyone’s working the line. Take someone off shift under Staff.'}</p><div class="g2 g3m">${fr.map(id=>{const c=CREW.find(c=>c.id===id),m=!all&&STOPS[k][1]===c.t;return`<button class="cr ${team.includes(id)?'sel':''}" data-a="team" data-v="${id}" aria-pressed="${team.includes(id)}">${face(c)}<h3>${c.n}</h3><p>${TYPES[c.t]}<br><b class="${m?'mt':''}">${Math.round(power(id,all?null:k))} power</b></p></button>`}).join('')}</div><button class="b wideb" data-a="supply" ${team.length?'':'disabled'}>Send shopping instead (4m, no risk)</button>`;return[s,h]}
function live(t){
 if(t==='garden')S.plots.forEach((p,i)=>{if(p){const e=$('#pt'+i);if(e)txt(e,ripe(i)?'Ready':time(crop(p.c).s-p.t))}});
 if(t==='sauces'&&S.pot)txt($('#pott'),time(S.pot.t)+' left');
 if(t==='van'&&S.van){const v=S.van,q=1-v.t/v.d;txt($('#vt'),v.t>0?time(v.t)+' to go':'Let’s see how it went.');$('#vb').style.width=q*100+'%';const e=$('#vanp');if(e){const x=v.k<0?-60+Math.abs(((Date.now()/40)%520)-0):(-40+q*([44,132,220,306][v.k%4]-20));e.setAttribute('transform',`translate(${x} ${112+Math.sin(x/45)*5}) scale(.8)`)}}}
function fxs(){const l=S.buffs.map(b=>[b.n,b.t,b.v<0]);if(S.pot)l.unshift([SAUCES[S.pot.i].n,S.pot.t]);htm($('#fxs'),l.map(([n,t,bad])=>`<span class="${bad?'bad':''}">${n} ${time(t)}</span>`).join(''))}
function message(){const m=msgOf(S.msg);if(!m)return;snd.roll();show(`<div class="who"><svg viewBox="-20 -14 140 118">${spud(m.h,0,0,1,m.c)}</svg></div><h2>${m.w}</h2><p class="bubble">${m.t}</p><div class="opts">${m.a.map((x,j)=>`<button class="b ${j?'r':''}" data-a="ans" data-v="${j}">${x[0]}</button>`).join('')}</div>`)}
/* dialogs */
const D=$('#dlg'),show=h=>{D.innerHTML='<button class="xx" data-a="x" aria-label="Close">×</button>'+h;D.scrollTop=0;if(!D.open)D.showModal()};
D.addEventListener('click',e=>{if(e.target!==D)return;const r=D.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)D.close()});
function interview(){const a=applicants();save();const best=Math.max(...a.map(id=>CREW.find(c=>c.id===id).r));snd.roll();setTimeout(()=>{if(best>1){best>2?snd.huge():snd.big();buzz('big');party(best>2)}},520);
 show(`<h2>${best>2?'No way. Look who it is':'Pick one'}</h2><p>Who gets the job?</p><div class="g3">${a.map(id=>{const c=CREW.find(c=>c.id===id),l=clv(id);return`<button class="cr r${c.r}" data-a="pick" data-v="${id}">${face(c)}<h3>${c.n}</h3><p>${RAR[c.r]}, ${TYPES[c.t].toLowerCase()}<br>${EFF[c.k](c.v)}<br>${l?`You have level ${l}`:'New'}</p></button>`}).join('')}</div>`)}
const tog=(k,n,on)=>`<button class="tog" role="switch" aria-checked="${on}" data-a="tog" data-v="${k}">${n}<i></i></button>`;
const settings=()=>show(`<h2>Settings</h2>${tog('mute','Sound effects',!S.mute)}${tog('music','Music',!!S.music)}${window.Native||navigator.vibrate?tog('buzz','Vibration',!!S.buzz):''}<div class="row" style="flex-wrap:wrap;margin-top:18px"><button class="b" data-a="save">Save code</button><button class="b r" data-a="wipe">Start over</button><button class="b" data-a="x">Done</button></div>`);
const food=()=>{const e=$('#food');if(e)e.innerHTML=chips(100,66,.6,S.menu)};
function stew(m){const o=mix([...m]);if(!o)return snd.no();pot3=[];if(o.bad){snd.no();buzz('buy');burst(innerWidth/2,innerHeight*.35,26,['#6d8f94','#4a5a3a','#8a7a4a'],6,4);show(`<h2>Sludge</h2><p>${o.clue?`It’s awful. But two of those belong in <b>${SAUCES[o.clue.j].n.toLowerCase()}</b>.`:'It’s awful, and it taught you nothing.'}</p>${o.clue?`<div class="rc">${rcp([...o.clue.o,'?'])}</div>`:''}<p>You tip it on the garden. Everything grows a bit.</p><button class="b" data-a="x">Try again</button>`);return}
 const x=SAUCES[o.i];o.isNew?snd.huge():snd.big();buzz('big');burst(innerWidth/2,innerHeight*.35,40,[PCOL[o.i],'#fff'],8,6);if(o.isNew){party(true);show(`<h2>${x.n}!</h2><p>A new sauce. ${EFF[x.e[0]](x.e[1])} for 25 minutes.</p><div class="rc">${rcp(x.r.split(' '))}</div><p>Prices up 5% for good, and Nana sends a golden spud.</p><button class="b" data-a="x">Get it on the chips</button>`)}else toast(x.n+' is on',1)}
const ACT={
 seg:v=>{const t=wide()&&tab==='floor'?'kitchen':tab;sub[t]=v;beep(500,620,.05,.07);buzz('tap');draw();$('#panel').scrollTop=0},
 seed:v=>{S.seed=v;beep(500,620,.05,.07)},
 plot:(v,b)=>{const i=+v,[x,y]=mid(b);if(ripe(i)){const c=S.plots[i].c,n=harvest(i);snd.coin();buzz('buy');burst(x,y,14,['#7ed957','#8a4b2a','#ffc83a'],6,5);toast(`+${n} ${crop(c).n.toLowerCase()}`)}else if(!S.plots[i]){if(plant(i,S.seed)){snd.tap(0);buzz('tap');burst(x,y+10,8,['#8a4b2a','#6b3820'],4,3);if(happy(i))toast(`${crop(S.seed).n} is happy there. Double harvest`,1)}}else toast(`${crop(S.plots[i].c).n}: ${time(crop(S.plots[i].c).s-S.plots[i].t)} to go`)},
 reap:()=>{const got={};S.plots.map((p,i)=>ripe(i)?[i,p.c]:0).filter(Boolean).map(([i,c])=>{got[c]=(got[c]||0)+harvest(i);return[i,c]}).forEach(([i,c])=>plant(i,c));const l=Object.entries(got);if(l.length){snd.big();buzz('big');party();toast(l.map(([c,n])=>`+${n} ${crop(c).n.toLowerCase()}`).join(', '),1)}},
 buyplot:()=>{if(buyPlot()){snd.big();buzz('big');toast('New plot dug',1)}else snd.no()},
 ing:v=>{if(pot3.length<3){pot3.push(v);snd.tap(pot3.length);buzz('tap')}},
 unmix:v=>{pot3.splice(+v,1);snd.tap(0)},
 cook:()=>stew(pot3),brew:v=>stew(SAUCES[v].r.split(' ')),
 team:v=>{if(team.includes(v))team=team.filter(x=>x!==v);else if(team.length<3)team.push(v);else{team.shift();team.push(v)}snd.buy();buzz('buy')},
 send:v=>{if(send(team,+v)){team=[];snd.huge();buzz('big');toast('And they’re off',1)}},
 supply:()=>{if(send(team,null)){team=[];snd.big();buzz('buy');toast('Gone shopping')}},
 unload:()=>{const o=unload();if(!o)return;const w=o.win,k=o.k;if(w){snd.huge();party(boss(k));buzz('big')}else if(k<0)snd.big();else snd.no();
  show(`<div class="who">${w?`<svg viewBox="-20 -14 140 118" class="on">${spud('crown')}</svg>`:k<0?`<svg viewBox="-6 -8 96 58">${vanArt}</svg>`:`<svg viewBox="-20 -14 140 118" class="on">${spud('bun',0,0,1,'#e8b768')}</svg>`}</div><h2>${k<0?'Back from the shops':w?STOPS[k][0]+' is yours':'They got battered'}</h2><p>${k<0?'They only stopped for one ice cream.':w?boss(k)?'A Bap boss is down. The whole line runs 20% faster for good.':'Prices are up 8% for good.':'Not the good kind. You learned the layout though, so the next try gets +10%.'}</p><p>${o.gold?`<span class="lt"><b>+${o.gold} golden spuds</b></span>`:''}${bag(o.loot)}</p><button class="b" data-a="x">${w?'Get in':'Right'}</button>`)},
 msg:()=>message(),
 ans:v=>{const b=S.rep,o=answer(+v);if(o==null)return D.close();snd.big();buzz('buy');show(`<h2>${v==='0'?'Done':'Fair enough'}</h2><p>${o}</p>${S.rep!==b?meter():''}<button class="b" data-a="x">Back to work</button>`)},
 menu:v=>{S.menu=+v;food();snd.buy();buzz('buy')},
 unlock:()=>{if(unlock()){food();snd.big();buzz('big');party();toast('Now serving '+ITEMS[S.menu].n.toLowerCase(),1)}},
 cv:()=>{if(S.cvs)interview()},
 pick:v=>{if(!S.offer||!S.offer.includes(v))return;const l=clv(v);pick(v);snd.big();buzz('big');const n=CREW.find(c=>c.id===v).n;toast(!l?n+' joins the crew':clv(v)>l?`${n} is now level ${clv(v)}`:n+' got some extra training',1);if(S.cvs)interview();else D.close()},
 eq:v=>{if(S.eq.includes(v))S.eq=S.eq.filter(x=>x!==v);else if(S.eq.length<slots())S.eq.push(v);else{S.eq.shift();S.eq.push(v)}snd.buy();buzz('buy')},
 claim:v=>{const r=claim(+v);if(r){snd.big();buzz('big');party();toast(r==='cv'?'An applicant turned up':'Paid '+eur(r),1)}},
 swap:v=>{if(S.swap<=0){S.orders.splice(+v,1);S.swap=60;snd.buy()}},
 goal:v=>{const g=goalClaim(v);if(g){snd.big();buzz('big');party();toast(`+${g} golden`,1)}},
 perk:v=>{if(perk(v)){snd.big();buzz('buy')}else snd.no()},
 spec:v=>{if(choose(+v[0],+v[1])){snd.big();buzz('big');toast(SPEC[v[0]][v[1]-1].n+' installed',1);party()}D.close()},
 fr:()=>show(`<h2>Sell up and move?</h2><p>You get <b>${goldGain()} golden spuds</b>, and prices go up 2.2x at the new place.</p><p>You keep crew, stars, goals and perks. Cash, levels, managers and menu items stay behind.</p><div class="row"><button class="b r" data-a="x">Not yet</button><button class="b" data-a="fr2">Move</button></div>`),
 fr2:()=>{const g=franchise();if(!g)return D.close();shown=0;tick(0);build();snd.huge();buzz('big');party(true);tab='floor';show(`<h2>${place(S.fr)}</h2><svg viewBox="-20 -8 140 112" height="130" class="on">${spud(['crown','bow','topper','headset','bandana','space'][S.fr%6])}</svg><p>${twist().tw}.</p><p>You earned <b>${g} golden spuds</b>. Spend them on perks under Empire.</p><button class="b" data-a="x">Open up</button>`);save()},
 tog:v=>{S[v]=S[v]?0:1;if(v==='buzz')buzz('big');snd.buy();settings()},
 save:()=>show(`<h2>Save code</h2><p>Copy this to move your game to another device, or paste one in and load it.</p><textarea id="code" aria-label="Save code">${btoa(JSON.stringify(S))}</textarea><p id="cm"></p><div class="row"><button class="b" data-a="copy">Copy</button><button class="b" data-a="load">Load</button><button class="b r" data-a="x">Close</button></div>`),
 copy:()=>{const c=$('#code');c.select();const bad=()=>txt($('#cm'),'Select the text and copy it by hand');try{navigator.clipboard.writeText(c.value).then(()=>txt($('#cm'),'Copied'),bad)}catch(e){bad()}},
 load:()=>{try{const o=clean(JSON.parse(atob($('#code').value.trim())));if(!o)throw 0;S=o;reset();save();D.close()}catch(e){txt($('#cm'),'That code doesn’t work')}},
 wipe:()=>show(`<h2>Start over?</h2><p>This wipes everything, crew and golden spuds included.</p><div class="row"><button class="b" data-a="x">Keep playing</button><button class="b r" data-a="wipe2">Wipe it</button></div>`),
 wipe2:()=>{const k=S;S=Object.assign(fresh(),{mute:k.mute,music:k.music,buzz:k.buzz});reset();tab='floor';save();D.close()},
 x:()=>D.close()};
function reset(){shown=S.cash;seen=null;wasOk={};wasCrave=null;wasVan=true;wasRipe=99;pot3=[];team=[];tick(0);GOALS.forEach(g=>wasOk[g.id]=goalOk(g));build()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled){const fn=ACT[b.dataset.a];if(fn){fn(b.dataset.v,b);draw()}}});
$('#nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b){tab=b.dataset.t;b.classList.remove('new');beep(500,620,.05,.07);buzz('tap');draw()}});
$('#mode').onclick=()=>{mode={1:10,10:'next',next:'max',max:1}[mode];beep(500,620,.05,.07);draw()};
$('#sauce').onclick=()=>{if(sauce()){snd.big();buzz('big');toast('Hot sauce! Double speed for a minute',1);burst(...mid($('#sauce')).slice(0,2),30,['#ff7a2f','#d9341f','#ffc83a'],7,3)}else snd.no();draw()};
$('#gear').onclick=()=>{settings();snd.buy()};
/* VIP */
let vipIn=50,vt;const V=$('#vip');
V.innerHTML=`<svg viewBox="-6 -8 112 112">${spud('topper',0,0,1,'#ffc21f')}</svg>`;
V.addEventListener('pointerdown',vip);V.addEventListener('click',e=>{if(e.detail===0)vip()});
function vip(){if(V.hidden)return;const[x,y]=mid(V);V.hidden=true;clearTimeout(vt);S.st.vip++;snd.big();buzz('big');burst(x,y,40,['#ffc21f','#fff'],8,5);if(Math.random()<.5&&auto()){S.rush=15;toast('VIP rush! 3x speed',1)}else{const r=reward()*.6;earn(r);coins(8);toast('VIP tip '+eur(r),1)}draw()}
/* saving and the loop */
const KEY='spud-empire-v1';
function save(){if(!S)return;S.t=Date.now();const j=JSON.stringify(S);try{localStorage.setItem(KEY,j)}catch(e){}try{window.Native&&Native.save(j)}catch(e){}}
let gone=0;
function back(sec){const x=away(sec);if(x>0&&sec>60){const h=Math.floor(sec/3600),m=Math.round(sec%3600/60);return`<h2>The crew kept frying</h2><svg viewBox="-20 -8 140 112" height="120" class="on">${spud('nightcap')}</svg><p>You were gone ${h?h+'h ':''}${m}m${sec>awayCap()?`, and they worked the first ${awayCap()/3600} hours`:''}. They made <b>${eur(x)}</b>.</p><button class="b" data-a="x">Nice one</button>`}return''}
let last=Date.now(),dr=0,sv=0;
function loop(){const now=Date.now();let dt=Math.max(0,(now-last)/1000);last=now;
 if(dt>30){const h=back(dt);if(h&&!D.open){show(h);coins(12)}}else{const m=S.cash;let r=dt;while(r>0){tick(Math.min(r,.5));r-=.5}sellAcc+=Math.max(0,S.cash-m);
  if(S.mgr[3]&&now-lastSell>1100&&sellAcc>0){if(!$('#floor').hidden&&open&&!D.open){floaty(3,'+'+eur(sellAcc));coins(S.rush>0||S.hot>0?5:2)}sellAcc=0;lastSell=now}
  if(open&&S.life>200&&S.tut>=9&&!D.open&&(vipIn-=dt)<=0){vipIn=60+Math.random()*50;V.hidden=true;void V.offsetWidth;V.hidden=false;clearTimeout(vt);vt=setTimeout(()=>V.hidden=true,11000)}}
 fx(Math.min(dt,.1));music();if(now-dr>110){dr=now;draw()}if(now-sv>5000){sv=now;save()}requestAnimationFrame(loop)}
/* title */
$('#rays').innerHTML=Array.from({length:12},(_,k)=>{const a=k*Math.PI/6,b=a+Math.PI/12;return`<path d="M50 58L${50+150*Math.cos(a)} ${58+150*Math.sin(a)}L${50+150*Math.cos(b)} ${58+150*Math.sin(b)}z" fill="#e8492f"/>`}).join('');
function hero(){$('#hero').innerHTML=`<svg viewBox="0 0 240 170" aria-hidden="true"><ellipse cx="120" cy="156" rx="104" ry="13" fill="#8f1d0f"/>${spud('bow',8,56,.95,'#eab66d')}${spud('chef',140,56,.95,'#c98a4a')}${spud('crown',52,14,1.38)}${chips(48,140,1.15,1)}${chips(196,140,1.15,2)}</svg>`}
function enter(){if(open)return;open=true;wake();snd.huge();buzz('big');$('#app').inert=false;const T=$('#title');T.classList.add('off');setTimeout(()=>T.hidden=true,480);
 const n=new Date(),day=[n.getFullYear(),n.getMonth()+1,n.getDate()].join('-');
 if(gone){show(gone);gone=0;setTimeout(()=>coins(12),400)}
 const gift=()=>{if(daily(day)){show(`<h2>Today’s delivery</h2><svg viewBox="-20 -8 140 112" height="120" class="on">${spud('cap')}</svg><p>One interview and a bottle of hot sauce, on the house.</p><button class="b" data-a="x">Sound</button>`);snd.big();draw()}};
 if(D.open)D.addEventListener('close',()=>setTimeout(gift,250),{once:true});else setTimeout(gift,600);last=Date.now();draw()}
$('#title').addEventListener('click',enter);
function start(d){let raw=null;try{raw=localStorage.getItem(KEY)}catch(e){}
 const go=nat=>{const all=[d&&d.v?d:null,raw,nat].map(x=>{try{return clean(typeof x==='string'?JSON.parse(x):x)}catch(e){return null}}).filter(Boolean).sort((a,b)=>b.t-a.t);
  const o=all[0];S=o||fresh();const g=(Date.now()-S.t)/1000;hero();reset();if(o&&g>30)gone=back(g);shown=S.cash;last=Date.now();draw();loop();if(d&&d.v&&d.open)enter();try{window.Native&&Native.ready()}catch(e){}};
 if(window.Native)Native.load().then(go,()=>go(null));else go(null);
 addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden){save();if(ac)ac.suspend()}else if(ac&&open)ac.resume()})}
/* used by the Android back button */
window.Game={back(){if(D.open){D.close();return true}if(tab!=='floor'){tab='floor';draw();return true}return false},save};
const hot=window.claude?.hot;hot?.snapshot?.(()=>{S.t=Date.now();return{...S,open}});
hot?.ready?hot.ready(start):start(hot?.data);
}
