/* Meddling. Patching people up, setting people up, and who can share a flat. No page code */
const folk=t=>t?[t,t.mate,t.mate2].filter(Boolean):[],lover=t=>t&&t.mate&&!t.mate.pal?t.mate:null;
const HEADS=3;
/* '' if these two could share, or the reason they can't */
function canShare(a,b){const n=folk(a).length+folk(b).length,guest=x=>!x.sp&&!x.mate;if(n>HEADS)return'Three’s the most that’ll fit in a flat';if(guest(a)||guest(b))return'';
 const s=a.sp?a:b.sp?b:null;return s&&a.sp&&b.sp?'They’re both too attached to their own front door':s?`${nick(s)} won’t give up the flat, and there’s no room for a couple in it`:'Three’s the most that’ll fit in a flat'}
const asMate=(b,pal)=>({n:b.n,look:b.look,job:b.job,tr:b.tr,hob:b.hob,st:b.st,lv:b.lv,id:b.id,age:0,wed:0,pal:pal?1:0});
/* two flats become one. Couples, or friends if pal is set. Gives back whoever's flat it is now */
function shareFlat(A,B,pal){if(!A||!B||A.u===B.u||canShare(A.t,B.t))return false;const guest=x=>!x.sp&&!x.mate,sum=x=>x.u.f.reduce((a,b)=>a+b,0);
 if(!guest(B.t)||guest(A.t)&&sum(B)>sum(A))[A,B]=[B,A];const h=A.t,b=B.t,m=asMate(b,pal);
 if(!h.mate)h.mate=m;else if(!pal&&h.mate.pal){h.mate2=h.mate;h.mate=m}else{m.pal=1;h.mate2=m}
 h.ht=Math.max(h.ht,b.ht);h.st=Math.max(h.st,b.st);for(const o of S.pets)if(o.at&&o.at[0]===B.p.i&&o.at[1]===B.k)o.at=petAt(A.p.i,A.k)?null:[A.p.i,A.k];moveOut(B.u);B.u.appIn=15;cgen++;return A}
/* and back again. w is 1 or 2 */
const freeFlat=p=>{for(const q of[p,...owned().filter(x=>x!==p)]){const k=q.units.findIndex(u=>u.open&&!u.ten);if(k>=0)return{p:q,k,u:q.units[k]}}return null};
const canPart=(t,w)=>{const m=w===2?t.mate2:t.mate;return!m?'Nobody there':!m.pal&&m.wed?'They’re married. That’s between them.':!m.pal&&t.kid?`Not with little ${t.kid.n} about.`:''};
function partFlat(p,k,w){const t=p.units[k].ten,m=t&&(w===2?t.mate2:t.mate),f=freeFlat(p);if(!m||canPart(t,w)||!f)return null;if(w===2)t.mate2=null;else{t.mate=t.mate2||null;t.mate2=null}
 const a=Math.floor(rnd()*6),lv=m.lv&&m.lv.length?m.lv:[ITEMS[a].id,ITEMS[(a+1+Math.floor(rnd()*5))%6].id];f.u.apps=null;f.u.due=0;f.u.iss=null;f.u.ten={n:m.n,look:m.look,job:m.job,tr:m.tr,hob:m.hob,st:m.st,lv,h:t.h,ht:Math.floor(t.ht/2),hx:0,rl:1,mods:[],sp:null,low:0,id:m.id,mate:null,mate2:null,kid:null};
 S.bonds[bkey(t.id,m.id)]=[m.pal?72:78,m.pal?16|64:17];cgen++;return f}
/* ---- why two people do or don't get on. The numbers add up to compat() ---- */
function compatWhy(a,b,near,tol=1){const o=[],A=(LIKE[a.tr]||'').split(' '),B=(LIKE[b.tr]||'').split(' '),x=(CLASH[a.tr]||'').split(' ').includes(b.tr)||(CLASH[b.tr]||'').split(' ').includes(a.tr),both=`${trait(a.tr).n} and ${trait(b.tr).n.toLowerCase()}`;
 if(a.hob===b.hob)o.push([`Both into ${a.hob}`,.5]);for(const l of a.lv)if(b.lv.includes(l))o.push([`Both love ${ITEMS[item(l)].love}`,.1]);
 if(A.includes(b.tr)||B.includes(a.tr))o.push([a.tr===b.tr?`Two of a kind`:`${both} suit each other`,.32]);if(x)o.push([`${both} don’t mix`,-.72]);
 if(near){const q=trait(a.tr).nz,w=trait(b.tr).nz;if(Math.max(q,w)>tol&&Math.min(q,w)<2)o.push(['Too much noise through the wall',-.18])}
 if(a.id&&b.id){const h=hash2(a.id,b.id)%1000/1000*.5-.25;if(Math.abs(h)>.07)o.push([h>0?'They just click':'They rub each other up the wrong way',h])}return o}
/* which way it's going by itself, points a second */
function heading(q,p){const near=q.j-q.i===1,b=1+(petFx(p.i,q.i).bond||0)+(petFx(p.i,q.j).bond||0)+tp('bond')+.12*sl('soc');let c0=compat(q.a,q.b,near,1+facFx(p).tol);if(q.f&1&&c0<.1)c0=.1;return c0*.2*(near?1:.45)*(c0>0?b:1)}
/* a pair by their ids, wherever they live. together is false if they're in different buildings */
function pairOf(x,y){let A=byId(x),B=byId(y);if(!A||!B||A.t===B.t)return null;if(A.p===B.p&&A.k>B.k)[A,B]=[B,A];const z=S.bonds[bkey(x,y)];return{A,B,a:A.t,b:B.t,i:A.k,j:B.k,p:A.p,same:A.p===B.p,v:z?z[0]:0,f:z?z[1]:0,wait:z&&z[2]>S.tc?z[2]-S.tc:0}}
/* ---- what you can do about it ---- */
const meetC=q=>compat(q.a,q.b,q.same&&q.j-q.i===1,1+facFx(q.p).tol);
const MEET={
 tea:{n:'Have them both for tea',d:'A small step the right way, every time.',cost:()=>Math.max(15,income()*8),cd:75,ok:q=>q.v<100},
 talk:{n:'Sit them down',d:'If it works, that’s most of it forgiven.',cost:()=>Math.max(25,income()*25),cd:200,ok:q=>q.v<=-12,ch:q=>clamp(.6+.3*meetC(q),.3,.9)},
 out:{n:'Send them on a day out',d:'A big step, guaranteed. Two tickets and a packed lunch.',gems:12,cd:75,ok:q=>q.v<100},
 date:{n:'Set them up on a date',d:'Neither of them knows it’s a date.',cost:()=>Math.max(25,income()*30),cd:260,ok:q=>!(q.f&1)&&q.v>=12,no:q=>taken(q.a)?`${nick(q.a)}’s already spoken for`:taken(q.b)?`${nick(q.b)}’s already spoken for`:q.v<40?`Get them to friends first. They’re at ${Math.round(q.v)} of 40`:'',ch:q=>clamp(.3+(q.v-40)/120+.3*meetC(q),.1,.9)},
 key:{n:'Give them one key',d:'They move in together. 70% more rent from one flat, and the other’s free to let.',ok:q=>!!(q.f&1),no:q=>canShare(q.a,q.b)||(q.v<80?`They need to be closer first. They’re at ${Math.round(q.v)} of 80`:'')},
 flat:{n:'Make them flatmates',d:q=>`${folk(q.a).length+folk(q.b).length>2?'Room for one more. 55':'Just friends, one bathroom. 60'}% more rent from one flat, and the other’s free to let.`,ok:q=>!(q.f&1)&&q.v>=40,no:q=>canShare(q.a,q.b)||(q.v<85?`Best friends only. They’re at ${Math.round(q.v)} of 85`:'')},
 brk:{n:'Suggest a break',d:'They stop being a couple, and stay on speaking terms.',cd:260,ok:q=>!!(q.f&1)}};
const meets=q=>Object.keys(MEET).filter(k=>MEET[k].ok(q)).map(k=>{const m=MEET[k];return{k,n:m.n,d:typeof m.d==='function'?m.d(q):m.d,no:m.no?m.no(q):'',cost:m.cost?m.cost():0,gems:m.gems||0,ch:m.ch?m.ch(q):null,wait:m.cd&&q.wait||0}});
function meet(x,y,k,r=rnd){const q=pairOf(x,y),m=MEET[k];if(!q||!q.same||!m||!m.ok(q)||m.no&&m.no(q)||m.cd&&q.wait>0)return null;const c0=m.cost?m.cost():0,g=m.gems||0;if(S.cash<c0||S.gems<g)return null;S.cash-=c0;S.gems-=g;
 const z=S.bonds[bkey(x,y)]=S.bonds[bkey(x,y)]||[0,0],c=meetC(q),was=z[0],win=m.ch?r()<m.ch(q):true,o={k,win,by:0,v0:was};let host=null;
 if(k==='tea')z[0]+=8+Math.round(6*Math.max(-.5,c));if(k==='out')z[0]+=38;
 if(k==='talk')z[0]=win?Math.max(4,z[0]+50):z[0]+6;
 if(k==='date'){if(win){z[1]|=1;z[0]=Math.max(z[0]+10,55);S.st.love++}else z[0]-=4}
 if(k==='brk'){z[1]&=~1;z[1]|=2;z[0]=20}
 z[0]=clamp(z[0],-100,100);o.by=Math.round(z[0]-was);if(z[0]>-12)z[1]&=~4;if(m.cd)z[2]=S.tc+m.cd;
 if(z[0]>=40&&!(z[1]&16)){z[1]|=16;S.st.pal++;addXp(6)}
 if(k==='key'||k==='flat'){host=shareFlat(q.A,q.B,k==='flat');if(!host)return null;o.host=host.t.id}
 if(k!=='brk'){quest('bond',1);addXp(win?8:3)}cgen++;return o}
/* ---- who's worth a nudge, best first ---- */
function nudges(){const o=[];for(const p of owned())for(const q of pairs(p)){const near=q.j-q.i===1,e=(w,t)=>o.push({w,t,a:q.a,b:q.b,p,v:q.v,f:q.f});
 if(q.f&1){if(!canShare(q.a,q.b))e(q.v>=80?100:60+q.v/10,q.v>=80?'Ready to move in together':'In love, but not sharing a kettle yet')}
 else if(q.v<=-40)e(near?80:50,near?'Fallen out, and they’re next door':'Fallen out');
 else if(q.v>=85&&!canShare(q.a,q.b))e(70,'Best friends. They could share a flat');
 else if(q.v>=40&&!taken(q.a)&&!taken(q.b))e(40+q.v/8,'Friends. Might be more, with a push')}
 return o.sort((a,b)=>b.w-a.w)}
/* people in other buildings they'd click with */
function matches(t){const me=byId(t.id),o=[];if(!me)return o;eachUnit((u,p,k)=>{if(u.ten&&u.ten!==t&&p!==me.p){const c=compat(t,u.ten,false);if(c>=.4)o.push({t:u.ten,p,k,c})}});return o.sort((a,b)=>b.c-a.c).slice(0,3)}
