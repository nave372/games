/* The flashy bits: Payday, glowing buildings, slam text, fireworks */
const CALM=matchMedia('(prefers-reduced-motion: reduce)');
/* ---- big words that hit the screen, one at a time ---- */
const slq=[];let slOn=false;
function slam(a,b='',k='gold'){if(S.tut<9)return;if(slq.length>3)slq.shift();slq.push([a,b,k]);slNext()}
function slNext(){if(slOn||!slq.length)return;slOn=true;const[a,b,k]=slq.shift(),e=document.createElement('div');e.className='slam '+k;e.setAttribute('role','status');e.innerHTML=`<i></i><b style="font-size:${a.length>15?34:a.length>10?44:60}px">${a}</b><span>${b}</span>`;H.app.append(e);/* over the top of any pop up that's open */if(H.D.open&&e.showPopover)try{e.popover='manual';e.showPopover()}catch(x){}setTimeout(()=>{if(!e.isConnected)return;e.remove();slOn=false;slNext()},CALM.matches?1500:1750)}
const shake=(n=7)=>{if(CALM.matches||!H.app.animate)return;const k=[];for(let i=0;i<7;i++){const q=n*(1-i/7);k.push({transform:`translate(${(i%2?-q:q).toFixed(1)}px,${((i%3-1)*q*.6).toFixed(1)}px)`})}k.push({transform:'none'});H.app.animate(k,{duration:320})};
function firework(n=3){for(let i=0;i<n;i++)setTimeout(()=>{const x=H.W()*(.18+Math.random()*.64),y=H.app.clientHeight*(.16+Math.random()*.3);H.ring(x,y,['#ffc93d','#ff5fd2','#6fe6ff','#2fe08a'][i%4]);H.burst(x,y,34,[['#ffc93d','#fff3b0'],['#ff5fd2','#ffd0f2'],['#6fe6ff','#fff'],['#2fe08a','#d0ffe8']][i%4],9,1)},i*190)}
/* ---- the glow a building gets as it ranks up ---- */
const hueAt=(t,k=0)=>`hsl(${Math.round((t*60+k)%360)},100%,68%)`;
const rkCol=(r,t,k=0)=>r>=8?hueAt(t,k):r===7?(Math.sin(t*2+k*.03)>0?'#ff5fd2':'#5fe8ff'):RANK[r-1].c;
function tube(p,f,w){c.lineCap='round';c.globalAlpha=.2;L(p,f,w*4.5);c.globalAlpha=.38;L(p,f,w*2.4);c.globalAlpha=1;L(p,f,w);if(w>1.5)L(p,'#ffffffcc',w*.38)}
function rankFx(p,t,n,vis){const r=S&&S.props[p.i]===p?rkOf(p):0;if(!r)return;const y0=SKYH+ROOF,y1=floorsY(p)+GROUND-14,w=r>=5?4:r>=3?3.3:2.5,pulse=r>=4?.78+.22*Math.sin(t*3):1;c.save();
 const A=Math.max(y0,H.scroll()-20),B=Math.min(y1,H.scroll()+H.app.clientHeight/H.K()+20);
 if(B>A)for(const x of[BX-5,BX+BW+5]){if(r>=7)for(let y=A-A%60;y<B;y+=60)tube([x,Math.max(y0,y),x,Math.min(y1,y+60)],rkCol(r,t,y*.6),w*pulse);else tube([x,A,x,B],rkCol(r,t),w*pulse)}
 p.units.forEach((u,k)=>{const y=unitY(p,k);if(vis(y-10,20))tube([BX-5,y-1,BX+BW+5,y-1],rkCol(r,t,k*55),w*pulse)});
 if(r>=3)p.units.forEach((u,k)=>{const y=unitY(p,k);if(!vis(y-10,20))return;for(let i=0;i<14;i++){const on_=(i+Math.floor(t*5)+k)%4===0;C(BX+12+i*25.700,y+4,on_?2.900:2,on_?'#fff':rkCol(r,t,i*24))}});
 if(r>=6&&!CALM.matches)for(let i=0;i<7;i++)spark(40+(i*53)%320,y0+((i*97+t*14)%(y1-y0)),t*2.200+i*1.700,1.500,'#fff');
 /* the badge over the door of the roof */
 if(vis(SKYH,ROOF))at(195,y0-72-(p.fac.roof?28:0)+Math.sin(t*1.800)*2,()=>{glow(0,0,34,r>=7?'#ff5fd2':RANK[r-1].c,.55);medal(r,t)},1);c.restore()}
const medal=(r,t)=>{const f=r>=7?rkCol(r,t):RANK[r-1].c;D('M0-15L4.400-6 14-4.600 7 2.200 8.700 12 0 7.400-8.700 12-7 2.200-14-4.600-4.400-6z','#22304f');D('M0-12.500L3.600-5 11.800-3.900 5.900 1.900 7.300 10 0 6.200-7.300 10-5.900 1.900-11.800-3.900-3.600-5z',f);C(-2.500,-4,2.200,'#ffffffaa')};
const medalPic=r=>pic('md'+r,40,40,()=>{c.translate(20,21);c.scale(1.250,1.250);medal(r,1)});
/* ---- Payday, over the whole scene ---- */
function paydayScene(vw,vh,t){const z=S.pdt,a=Math.min(1,z/1.500)*Math.min(1,(PDT-z)*2.500);c.save();c.globalCompositeOperation='screen';c.globalAlpha=.2*a;for(let i=0;i<12;i++){const q=i/12*TAU+t*.5;P([vw/2,vh*.34,vw/2+Math.cos(q)*900,vh*.34+Math.sin(q)*900,vw/2+Math.cos(q+.2)*900,vh*.34+Math.sin(q+.2)*900],i%2?'#ffc93d':'#ff8a3c')}c.globalAlpha=a;glow(vw/2,vh*.34,vw*.9,'#ffb01f',.34+.1*Math.sin(t*8));c.globalCompositeOperation='source-over';
 const n=34;for(let i=0;i<n;i++){const v=150+(i*37)%170,x=(i*71)%vw+Math.sin(t*2+i)*9,y=((t*v+i*83)%(vh+60))-30,s=.7+(i%4)*.22;c.globalAlpha=a;at(x,y,()=>{const k=Math.abs(Math.cos(t*6+i));c.scale(Math.max(.15,k),1);coinArt(9)},s)}
 c.globalAlpha=a*.9;for(let i=0;i<20;i++){const e=(i+Math.floor(t*9))%3===0;C(6+i*(vw-12)/19,5,3.200,e?'#fff':'#ffc93d');C(6+i*(vw-12)/19,vh-5,3.200,e?'#fff':'#ffc93d')}c.restore()}
/* the button that fills up. It's only rebuilt when it changes state */
let pdS='';
function payBar(home){const e=$('#pay'),sh=home&&on('payday')&&S.tut>=9;e.hidden=!sh;if(!sh)return;const m=S.pdt>0?'go':S.pd>=1?'rdy':'fill';if(pdS!==m){pdS=m;e.className=m;e.innerHTML=m==='go'?`<b>${PDM}× RENT</b><span></span>`:m==='rdy'?`<b>PAYDAY</b><span>Tap for ${PDM}× rent</span>`:'<i></i><b>PAYDAY</b><span></span>';e.disabled=m!=='rdy'}
 const s=e.querySelector('span');if(m==='fill'){e.querySelector('i').style.width=(S.pd*100).toFixed(1)+'%';txt2(s,Math.floor(S.pd*100)+'%')}else if(m==='go')txt2(s,`${Math.ceil(S.pdt)}s. Tap like mad`)}
const txt2=(e,s)=>{if(e.textContent!==s)e.textContent=s};
let tapN=0;
function payTap(px,py){const x=pdTap();if(!x)return;tapN++;snd.coin();if(tapN%3===0)buzz('tap');H.burst(px,py,6,['#ffc93d','#fff3b0','#ff8a3c'],6,5);if(tapN%2===0)H.floatT(px+(Math.random()-.5)*50,py-20,'+'+money(x),'#ffe48a',20+Math.min(14,S.pdn*.2));if(S.pdn%25===0&&!slOn){slam(`${S.pdn} taps`,'Keep going','fire');shake(5)}}
/* ---- events ---- */
function flashNews(e){if(e[0]==='payready'){toastH('Payday’s ready',1);snd.big()}
 if(e[0]==='payend'){const b=e[1]>=S.pdh;slam(money(e[1]),b?'Your best Payday yet':e[2]?`Payday’s over. ${e[2]} tap${e[2]===1?'':'s'}`:'Payday’s over','gold');snd.huge();buzz('big');firework(b?6:3);H.party(1)}
 if(e[0]==='rank'){const r=RANK[e[2]-1];slam(r.n,`${PROPS[e[1]].n}. Rent’s up ${Math.round((1+.5*e[2])/(1+.5*(e[2]-1))*100-100)}%`,'r'+e[2]);snd.huge();buzz('big');firework(Math.min(6,1+e[2]));if(e[1]===S.cur)shake()}
 if(e[0]==='rich'){slam(RICH[e[1]],`You’ve made ${money(1000**e[1])}. +${e[2]} gems`,'gold');snd.cash();firework(4);H.fly(H.W()/2,H.app.clientHeight*.4,10,'gem')}
 if(e[0]==='lucky'&&e[2]===S.cur){const[x,y]=H.roomXY(e[3]);H.floatT(x+70*H.K(),y-80*H.K(),'×10 LUCKY','#ff8a3c',28);H.burst(x+90*H.K(),y-50*H.K(),30,['#ffc93d','#ff8a3c','#fff'],9,6);H.ring(x+90*H.K(),y-50*H.K(),'#ffc93d');snd.cash();buzz('big')}}
const toastH=(a,b)=>H.toast(a,b);
/* ---- on a building's page ---- */
function rankCard(p){const r=rkOf(p),nx=RANK[r],lo=p.units.every(u=>u.open)?p.units.reduce((a,u)=>avgLv(u)<avgLv(a)?u:a):null,from=r?RANK[r-1].l:0;return`<div class="mood rkc" style="text-align:left;margin-top:12px"><h3>${r?`<img src="${medalPic(r)}" alt=""> ${RANK[r-1].n} building`:'Building rank'}</h3><p class="lead" style="margin:2px 0 8px">${r?`Rent here’s up ${50*r}%. `:''}${nx?lo?`Get every flat to an average of ${nx.l} for ${nx.n}. Flat ${p.units.indexOf(lo)+1}’s the furthest behind, on ${Math.floor(avgLv(lo))}.`:`Open every flat, then get them all to an average of ${nx.l} for ${nx.n}.`:'It doesn’t get any better than this.'}</p>${nx?bar(lo?clamp((avgLv(lo)-from)/(nx.l-from),0,1):0,'y'):''}<div class="rks">${RANK.map((q,i)=>`<span class="${i<r?'ok':''}"><img src="${medalPic(i+1)}" alt=""><small>${q.n}</small></span>`).join('')}</div></div>`}
function newsView7(){H.show(`<h2>It’s Payday</h2><p class="lead">The game’s had a glow up.</p>${[['coin','Payday','Everything you do fills the bar at the top of the home screen. Set it off for 20 seconds of 5× rent, and tap like mad for more.'],['star','Building ranks','Furnish every flat in a building to go from Bronze up to Cosmic. Each rank adds 50% to the rent there, and it shows.'],['bolt','Lucky rent','Now and then, rent you collect yourself comes in at ten times as much.'],['gem','Money titles','Millionaire, Billionaire, and a long way up from there. They all pay gems.']].map(([i,a,b])=>`<div class="c nw"><span class="qi">${I[i]}</span><div><h3>${a}</h3><p>${b}</p></div></div>`).join('')}${btn('x','','Let’s go','g full')}`,'win')}
const FLASH={pay:()=>{if(!payday())return snd.no();tapN=0;slq.length=0;if(slOn)H.app.querySelectorAll('.slam').forEach(e=>e.remove());slOn=false;slam('PAYDAY',`${PDM}× rent for ${PDT} seconds`,'fire');snd.huge();snd.cash();buzz('big');shake(10);firework(5);H.party(1)}};
