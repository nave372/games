/* The live view of one building, bottom to top, and the city map */
const SKYH=230,ROOF=112,FLOOR=170,GROUND=146,STREET=92,BX=16,BW=358;
const floorsY=p=>SKYH+ROOF+p.units.length*FLOOR,sceneH=p=>floorsY(p)+GROUND+STREET,unitY=(p,k)=>SKYH+ROOF+(p.units.length-1-k)*FLOOR;
const hour=()=>S.time/60,PH=[[0,.95],[5,.95],[6.5,.45],[8,0],[17.5,0],[19.5,.4],[21,.85],[24,.95]];
const nightK=()=>{const h=hour();for(let i=1;i<PH.length;i++)if(h<=PH[i][0]){const a=PH[i-1],b=PH[i];return a[1]+(b[1]-a[1])*(h-a[0])/(b[0]-a[0])}return .95};
const duskK=()=>{const h=hour();return Math.max(0,1-Math.abs(h-19)/2,1-Math.abs(h-6.7)/1.6)};
function skyCols(){const s=city().sky,n=nightK(),d=duskK();let a=blend(s[0],'#141337',n),b=blend(s[1],'#3a2f6b',n);a=blend(a,'#6b4a9a',d*.55);b=blend(b,'#ff9f6b',d*.75);return[a,b,n>.6?1:0,blend(city().far,'#2b2558',n*.8)]}
/* cached art so rooms are only redrawn when something in them changes */
const cache=new Map();let cacheK=1;
function cached(key,w,h,f){let e=cache.get(key);if(!e){const cv=document.createElement('canvas');cv.width=Math.ceil(w*cacheK);cv.height=Math.ceil(h*cacheK);const k=c;c=cv.getContext('2d');c.scale(cacheK,cacheK);f();c=k;e={cv,w,h};cache.set(key,e);if(cache.size>90)cache.delete(cache.keys().next().value)}return e}
const put=(e,x,y)=>c.drawImage(e.cv,x,y,e.w,e.h);
/* ---- people going about their day. Not saved, purely for show ---- */
const actors=new WeakMap(),SPOT={bed:94,sof:222,kit:290,win:98,tel:262,mid:180};
function actor(u){let a=actors.get(u.ten);if(!a){a={x:60+Math.random()*220,tx:180,act:'walk',till:0,dir:1,next:'mid',say:null,sayT:0};actors.set(u.ten,a)}return a}
function wander(a,u,dt,t){const h=hour(),owl=u.ten.tr==='owl'||u.ten.sp==='vlad'||u.ten.sp==='petra',night=owl?(h>8&&h<16):(h>22.5||h<6.5);
 if(a.act==='walk'){const d=a.tx-a.x;a.dir=Math.sign(d)||a.dir;a.x+=Math.sign(d)*Math.min(Math.abs(d),dt*36);if(Math.abs(a.tx-a.x)<1){a.act=a.next;a.till=t+(a.next==='bed'?(night?14:5):6+Math.random()*8);a.dir=1}}
 else if(t>a.till||(night&&a.act!=='bed'&&Math.random()<dt*.5)){const o=night?['bed']:['sof','kit','win','mid','sof','kit',u.ten.tr==='drum'?'drum':'mid',u.ten.hob==='music'||u.ten.tr==='party'?'dance':'mid'].filter(x=>x!==a.act);if(night&&a.act==='bed'){a.till=t+14;return}a.next=pickOf(o);a.tx={bed:112,sof:222,kit:286,win:120,mid:70+Math.random()*200,drum:164,dance:180+Math.random()*40}[a.next];a.act='walk'}}
function drawActor(u,y,t,fr){const a=actor(u),T=u.ten,m=face(T.h),o={t,mood:m,dir:a.dir,blink:(t*.37+T.n.length)%1<.03,flip:0};wander(a,u,fr,t);
 if(a.act==='bed'){at(66,y+126,()=>head(T.look,{sleep:1,mood:m}),.92,-.35);const z=t%2.4;c.globalAlpha=Math.max(0,1-z/2.4);T_('z',84+z*6,y+110-z*10,9+z*3,'#fff');c.globalAlpha=1;return}
 if(a.act==='sof'){person(T.look,222,y+(tierOf(u.f[2])?144:146),.98,{...o,sit:1,noshadow:1});return}
 if(a.act==='kit'){person(T.look,286,y+153,1,{...o,cook:1,dir:1});const z=t%1.6;c.globalAlpha=.5*(1-z/1.6);C(322+Math.sin(z*4)*3,y+86-z*16,4+z*3,'#fff');c.globalAlpha=1;return}
 if(a.act==='drum'){person(T.look,164,y+140,1,{...o,cook:1,noshadow:1});at(164,y+152,()=>{C(0,-11,11,'#c8402f');C(0,-11,8.5,'#f7f3e8')},.9);notes(164,y+96,t);return}
 if(a.act==='dance'){person(T.look,a.x,y+154,1,{...o,dance:1});notes(a.x,y+90,t);return}
 person(T.look,a.x,y+154,1,{...o,walk:a.act==='walk'})}
const T_=(s,x,y,z,f)=>T(s,x,y,z,f);
function notes(x,y,t){for(let i=0;i<2;i++){const z=(t*.7+i*.5)%1;c.globalAlpha=1-z;at(x+(i?12:-12)+Math.sin(z*6)*4,y-z*18,()=>{E(0,0,2.6,2,'#fff',-.4);L([2.3,-.5,2.3,-9],'#fff',1.3);L([2.3,-9,6,-7],'#fff',1.6)});c.globalAlpha=1}}
function cat(y,t){const x=195+Math.sin(t*.16)*110,d=Math.cos(t*.16)>0?1:-1;at(x,y+157,()=>{E(0,0,9,1.8,'#1a143033');E(0,-6,8,4.6,'#4a4454');C(8,-10,4.2,'#4a4454');P([5,-12,5.6,-17,8,-13.5],'#4a4454');P([8.5,-13.5,11,-17,11.6,-12],'#4a4454');D(`M-7-8Q-14-10-12-${17+Math.sin(t*3)*2}`,null,'#4a4454',2.4);for(const q of[-5,-1,4])R(q,-4+Math.sin(t*8+q)*.6,2,4,1,'#3a3444');C(9.5,-10.5,.8,'#ffe48a')},d)}
function issueFx(k,y,t){const id=ISS[k].id;
 if(id==='leak'){E(200,y+150,24+Math.sin(t)*2,4.5,'#7fc4eecc');E(198,y+15,16,4,'#6f8fa088');for(let i=0;i<4;i++){const z=(t*1.1+i*.25)%1;E(190+i*7,y+16+z*z*132,1.8,3.4,'#8fd4f5')}}
 if(id==='mice')for(let i=0;i<3;i++){const x=195+Math.sin(t*(.9+i*.3)+i*2)*130,d=Math.cos(t*(.9+i*.3)+i*2)>0?1:-1;at(x,y+156+i%2*2,()=>{E(0,-3,6,3.4,'#8a8494');C(5,-4,2.6,'#8a8494');C(4,-6.5,1.9,'#e8b0b8');C(7.5,-3.8,.8,'#e2475f');L([-6,-3,-12,-5+Math.sin(t*9)],'#e8b0b8',1.2);C(5.8,-4.6,.6,'#1b1726')},d)}
 if(id==='boiler'){c.fillStyle='#6fb4f03d';c.fillRect(28,y,334,160);for(let i=0;i<9;i++){const z=(t*.25+i*.13)%1;C(40+i*38+Math.sin(z*7+i)*8,y+8+z*140,1.8,'#ffffffcc')}}
 if(id==='fuse'){c.fillStyle='#0f0c24a8';c.fillRect(28,y,334,160);if(t*3%1<.3){D(`M338 ${y+70}l-9 6 6 2-8 8`,null,'#ffe48a',2);C(336,y+72,3.5,'#fff')}R(334,y+62,9,13,1.5,'#d8dde3')}
 if(id==='damp'){c.globalAlpha=.62;[[156,46,22],[176,38,16],[140,60,13],[170,62,15]].forEach(p=>E(p[0],y+p[1],p[2],p[2]*.8,'#5a6f4a'));c.globalAlpha=.8;[[150,40],[166,52],[178,44],[146,60],[170,34]].forEach(p=>C(p[0],y+p[1],2.4,'#3a4a34'));c.globalAlpha=1}
 if(id==='sink'){for(let i=0;i<9;i++){const z=(t*.6+i*.11)%1;C(306+i*4.5+Math.sin(z*8+i)*3,y+92-z*24+(i%3)*4,3+i%3,'#cfeeff');C(305+i*4.5,y+91-z*24+(i%3)*4,1,'#fff')}E(322,y+150,30,5,'#a8dcf0cc')}}
/* ---- bubbles over rooms ---- */
function bubble(x,y,r,f,t,draw,ph=0){const s=1+Math.sin(t*3.2+ph)*.045;at(x,y+Math.sin(t*2.4+ph)*2,()=>{P([-5,r-3,5,r-3,0,r+7],'#fff');C(0,0,r,'#fff');C(0,0,r-2.6,f);draw()},s)}
const coinArt=(r=9)=>{C(0,1.2,r,'#b87808');C(0,0,r,'#ffc93d');C(0,0,r*.72,'#ffdf7a');T('€',0,.7,r*1.25,'#a86a06')};
const wrench=()=>{at(0,0,()=>{R(-2,-3,4,13,2,'#fff');C(0,-5,5.2,'#fff');P([-1.8,-12,1.8,-12,1.8,-5,-1.8,-5],'#e2475f')},1,.7)};
const heartP=(s,f)=>at(0,0,()=>D('M0 7C-9 0-8-7-3.5-7-1-7 0-4.5 0-4.5S1-7 3.5-7C8-7 9 0 0 7z',f),s);
/* ---- shells ---- */
function bricks(x,y,w,h,col,s=1){c.fillStyle=col;c.fillRect(x,y,w,h);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();const a=dim(col,.13),b=lit(col,.1);for(let r=0,q=y;q<y+h;q+=7*s,r++)for(let p=x-(r%2)*8*s;p<x+w;p+=16*s){const k=(p*13+q*7|0)%7;if(k<2)R(p+.6,q+.6,14.6*s,5.6*s,.8,k?a:b)}c.restore()}
function shell(p){const P0=PROPS[p.i],n=p.units.length,H=ROOF+n*FLOOR+GROUND,w=P0.wall,tr=P0.trim,st=P0.style;
 /* roof line sits at y=ROOF */
 const y0=ROOF;
 if(st===0){for(const x of[40,296]){bricks(x,y0-62,44,56,dim(w,.12));R(x-3,y0-66,50,6,1,tr);for(let q=0;q<3;q++)R(x+4+q*13,y0-78,9,13,2,'#c98a5a')}}
 if(st===1){bricks(306,y0-70,34,64,dim(w,.2));R(303,y0-74,40,6,1,tr);L([62,y0-6,62,y0-58],'#5a4632',2.5);D(`M34 ${y0-62}Q36 ${y0-78} 62 ${y0-78}T90 ${y0-62}Q90 ${y0-56} 62 ${y0-56}T34 ${y0-62}z`,'#c98a4a');for(let q=0;q<3;q++)L([48+q*11,y0-74,52+q*11,y0-66],'#f2d9a0',2.5)}
 if(st===2){P([30,y0-6,30,y0-40,62,y0-72,94,y0-40,94,y0-6],w);D(`M28 ${y0-38}L62 ${y0-74} 96 ${y0-38}`,null,tr,5);R(54,y0-46,16,20,8,'#2b3b52');R(56,y0-44,12,16,6,'#ffe9a8');L([62,y0-60,62,y0-54],'#5a4632',2);bricks(312,y0-52,30,46,dim(w,.2));R(309,y0-56,36,5,1,tr)}
 if(st===3){P([300,y0-6,306,y0-58,334,y0-58,340,y0-6],'#f7f3ea');R(304,y0-34,32,11,0,'#c8402f');R(306,y0-74,28,17,2,'#ffe9a8');R(303,y0-60,34,5,1,'#37658f');P([302,y0-74,338,y0-74,320,y0-90],'#c8402f');L([54,y0-6,54,y0-70],'#8a8f98',3);P([54,y0-70,92,y0-60,54,y0-50],'#37658f')}
 if(st===4){P([34,y0-6,70,y0-62,106,y0-6],'#a8d8e8');P([70,y0-62,106,y0-6,70,y0-6],'#7fb8d0');L([34,y0-6,70,y0-62,106,y0-6],'#f0dfe6',3);L([52,y0-34,88,y0-34],'#f0dfe6',2);L([70,y0-62,70,y0-6],'#f0dfe6',2);bricks(304,y0-96,24,90,'#a8553c');R(301,y0-99,30,6,1,'#7a3a2a');R(304,y0-66,24,5,0,'#f2efe8')}
 if(st===5){R(52,y0-54,56,48,3,lit(w,.12));R(56,y0-50,48,30,2,'#a8d4f2');L([320,y0-6,320,y0-104],'#c3cbd6',3);L([306,y0-34,320,y0-74,334,y0-34],'#c3cbd6',1.5);C(320,y0-104,3.5,'#e2475f');R(288,y0-16,50,10,2,lit(w,.15))}
 /* deck and walls */
 R(BX-8,y0-10,BW+16,12,2,tr);R(BX-8,y0-1,BW+16,3,0,dim(tr,.2));
 const body=(x,w2)=>st===3||st===5?(()=>{c.fillStyle=w;c.fillRect(x,y0+2,w2,H-y0-2);if(st===5)for(let q=y0+8;q<H;q+=14){c.fillStyle=lit(w,.14);c.fillRect(x+2,q,w2-4,9)}else for(let q=y0+10;q<H;q+=12)L([x,q,x+w2,q],dim(w,.07),1)})():bricks(x,y0+2,w2,H-y0-2,w);
 body(BX,14);body(BX+BW-14,14);c.fillStyle=dim(w,.28);c.fillRect(BX+12,y0+2,2,H-y0-2);c.fillStyle=dim(w,.1);c.fillRect(BX+BW-3,y0+2,3,H-y0-2);
 for(let k=0;k<n;k++){const y=y0+k*FLOOR;if(k)R(BX-3,y-5,BW+6,9,1.5,tr),R(BX-3,y+3,BW+6,2,0,dim(tr,.22));for(const x of[BX-4,BX+BW-10]){R(x,y+50,14,3,1,tr);R(x,y+34,14,16,1,'#ffffff2e')}}
 L([BX+BW+3,y0,BX+BW+3,H-4],dim(w,.4),3)}
function groundArt(p){const P0=PROPS[p.i],w=P0.wall,tr=P0.trim,d=P0.door,g=p.fac.ground;
 bricks(BX,0,BW,GROUND,dim(w,.05));R(BX-6,-4,BW+12,11,2,tr);R(BX-6,6,BW+12,2.5,0,dim(tr,.22));
 R(BX,GROUND-14,BW,14,0,dim(w,.35));
 /* front door with a fanlight */
 R(160,22,70,GROUND-22,0,tr);D('M166 62Q166 28 195 28T224 62z','#ffe9b0');for(const a of[-1.1,-.55,0,.55,1.1])L([195,62,195+Math.sin(a)*32,62-Math.cos(a)*32],tr,2);R(166,62,58,3,0,tr);R(174,66,42,GROUND-70,2,d);R(174,66,42,3,1,lit(d,.25));for(const[x,y,h]of[[179,73,24],[198,73,24],[179,103,28],[198,103,28]]){R(x,y,13,h,1.5,dim(d,.18));R(x+1.5,y+1.5,10,h-3,1,lit(d,.1))}C(211,100,2.4,'#f2c14e');R(188,96,13,4,1,'#f2c14e');R(162,66,9,GROUND-70,0,dim(tr,.08));R(219,66,9,GROUND-70,0,dim(tr,.08));R(152,GROUND-6,86,6,1,'#d8d2c8');plant(152,GROUND-4,1,1);plant(240,GROUND-4,1,1);R(233,78,8,12,1.5,'#3a3450');C(237,82,1,'#ffe48a');C(237,86,1,'#7ff0a6');
 /* left: post boxes and a notice board */
 R(34,34,112,GROUND-48,2,tr);wallpaper(3,39,39,102,GROUND-58);for(let r=0;r<2;r++)for(let q=0;q<4;q++){R(44+q*13,54+r*13,11,11,1,'#5f86b0');R(46.5+q*13,57+r*13,6,1.5,.5,'#24364f')}R(102,50,34,28,1.5,'#a8683a');R(104.5,52.5,29,23,0,'#e0b98a');R(107,55,9,11,.5,'#fff');R(119,56,11,8,.5,'#ffe48a');R(110,68,14,6,.5,'#a8dcc0');plant(128,GROUND-20,.9,1);P([39,GROUND-19,141,GROUND-19,141,GROUND-26,39,GROUND-26],'#a8785a');
 /* right: the shared room */
 R(246,34,112,GROUND-48,2,tr);
 if(!g){for(let y=39;y<GROUND-20;y+=7){R(251,y,102,6,1,'#8a92a0');R(251,y,102,1.5,0,'#a8b0bc')}R(276,62,52,26,2,'#fff');T('FOR',302,70,8,'#d9472b');T('IDEAS',302,80,9,'#22304f');return}
 const x=251,W=102,B=GROUND-19;c.save();c.beginPath();c.rect(x,39,W,B-39);c.clip();
 if(g.id==='laundry'){wallpaper(1,x,39,W,B-39);c.fillStyle='#cfd8dc';c.fillRect(x,B-10,W,10);for(let q=0;q<3;q++){R(x+5+q*32,B-42,28,36,3,'#f7f9fb');R(x+5+q*32,B-42,28,7,3,'#c3ccd6');C(x+9+q*32,B-38.5,1.6,'#e2475f');C(x+19+q*32,B-20,10,'#aeb8c4');C(x+19+q*32,B-20,7.5,'#5f86b0')}L([x,48,x+W,52],'#fff',1);[['#d9472b',12],['#f2b632',34],['#3f8fd6',58],['#57b56c',80]].forEach(([f,q])=>P([x+q,49+q*.04,x+q+13,49.5+q*.04,x+q+11,64,x+q+2,64],f))}
 if(g.id==='cafe'){wallpaper(10,x,39,W,B-39);c.fillStyle='#8a5a34';c.fillRect(x,B-8,W,8);R(x+48,B-34,52,28,2,'#5a3a26');R(x+45,B-38,57,5,1,'#e8c99a');R(x+80,B-54,16,16,2,'#c3ccd6');R(x+83,B-46,10,5,1,'#4a4454');R(x+53,58,42,3,1,'#5a3a26');[0,1,2,3].forEach(q=>R(x+56+q*10,51,6,7,1,['#fff','#f2b632','#e27aa0','#7fc4ee'][q]));R(x+4,46,30,30,1,'#2b3b34');T('soup',x+19,55,8,'#fff');T('yes',x+19,66,8,'#ffe48a');E(x+22,B-24,13,2.5,'#e8c99a');L([x+22,B-24,x+22,B-6],'#5a3a26',2);R(x+17,B-30,5,5,1,'#fff')}
 if(g.id==='gym'){wallpaper(9,x,39,W,B-39);c.fillStyle='#3a3450';c.fillRect(x,B-8,W,8);R(x+4,44,40,42,1,'#cfe6f5');P([x+8,86,x+24,44,x+32,44,x+16,86],'#ffffff66');R(x+54,B-13,42,6,2,'#2b2733');L([x+92,B-13,x+96,B-42,x+86,B-42],'#8a8f98',3);L([x+8,B-22,x+44,B-22],'#c3ccd6',2);for(const q of[12,40]){R(x+q-3,B-31,6,18,1.5,'#d9472b');R(x+q-5.5,B-28,3,12,1,'#a8321c')}}
 c.restore();if(g.id==='cafe')for(let q=0;q<8;q++)D(`M${246+q*14} 30h14v12q-7 7-14 0z`,q%2?'#fff':'#2e8b57');
 R(268,18,68,13,3,'#22304f');T(FAC.ground.find(f=>f.id===g.id).n,302,25,8.5,'#ffe9b0')}
function groundLive(p,y,t){const g=p.fac.ground;if(!g)return;const x=251,B=y+GROUND-19;if(g.id==='laundry')for(let q=0;q<3;q++)at(x+19+q*32,B-20,()=>{E(2,2,4,2.6,['#e27aa0','#f2b632','#7ac18a'][q]);E(-3,-1,3,2,'#fff')},1,t*(3+q));
 if(g.id==='cafe'){person({sk:4,hr:'bun',hc:'#1d1512',top:'#f7f3e8',leg:'#22304f',apron:1},x+72,B-2,.82,{t,mood:2,noshadow:1,wave:t%9<1.4});const e=cached('cafe',120,40,()=>{R(5,30,57,5,1,'#e8c99a');R(8,34,52,6,0,'#5a3a26')});c.drawImage(e.cv,x+40,B-68+0,120,40)}
 if(g.id==='gym')person({sk:2,hr:'pony',hc:'#6b4226',top:'#e27aa0',leg:'#22304f'},x+74,B-13,.8,{t:t*1.3,walk:1,mood:1,dir:1,noshadow:1})}
function roofLive(p,y,t,n){const f=p.fac.roof; /* y = deck level */
 if(!f){const s=PROPS[p.i].n.toUpperCase(),z=Math.min(23,250/s.length*1.55);for(const x of[120,195,270])L([x,y-10,x,y-26],'#5a5468',2.5);L([112,y-10,130,y-26],'#5a5468',1.5);L([278,y-10,260,y-26],'#5a5468',1.5);if(n>.45)glow(195,y-38,110,'#ffd36b',.3*n);T(s,195,y-36,z,'#1a143055');T(s,194,y-38,z,n>.45?'#ffe9a8':'#fff');return}
 if(f.id==='garden'){for(const x of[112,166,226,280])at(x,y-9,()=>{R(-20,-10,40,11,2,'#a8683a');R(-20,-10,40,3,1,'#c98a5a');for(let q=0;q<5;q++){const k=Math.sin(t*1.4+q+x)*.06;at(-15+q*7.5,-10,()=>{D('M0 0Q-5-8 0-16 5-8 0 0z',q%2?'#3f9a5a':'#57b56c');if(q%2)C(0,-16,2.8,['#e2475f','#ffd65a','#fff'][q%3])},1,k)}});plant(140,y-9,1.35,1);plant(253,y-9,1.35,1);D(`M96 ${y-56}Q195 ${y-30} 296 ${y-56}`,null,'#5a5468',1);for(let q=0;q<9;q++){const k=q/8,x=96+200*k,h=y-56+4*13*k*(1-k)+2;C(x,h,2.4,n>.4?'#ffe48a':'#fff3c4');if(n>.4)glow(x,h,10,'#ffd36b',.5)}}
 if(f.id==='cinema'){R(140,y-74,112,58,3,'#2b2540');R(144,y-70,104,50,1,'#e8eefb');const k=Math.floor(t*.7)%4;R(144,y-70,104,50,1,['#f2a15a','#5f86d0','#8d5fbf','#4aa38a'][k]);at(196,y-45,()=>{if(k===0){C(14,-8,8,'#fff3c4');P([-52,25,-20,-6,10,25],'#a8553c')}if(k===1){heartP(2.2,'#ff8fa8')}if(k===2){E(0,0,22,7,'#d8e6f7');C(0,-5,9,'#a8f0e0')}if(k===3)P([-14,10,0,-14,14,10],'#ffe48a')});for(let q=0;q<5;q++)R(108+q*36,y-19,22,11,4,'#b8243c');if(n>.3)glow(196,y-44,90,'#cfe0ff',.25*n)}
 if(f.id==='solar'){for(let q=0;q<4;q++)at(118+q*46,y-10,()=>{P([-18,0,18,0,24,-26,-10,-26],'#2f4f8f');for(let r=1;r<3;r++)L([-18+r*2.7,-r*8.7,18+r*2,-r*8.7],'#7fa8e0',1);L([0,0,8,-26],'#7fa8e0',1);L([-10,-26,24,-26],'#cfd8e8',1.5)});L([300,y-10,300,y-60],'#e8eef5',3);for(let q=0;q<3;q++)at(300,y-60,()=>P([-2,0,2,0,.6,-24,-.6,-24],'#fff'),1,t*2+q*TAU/3)}}
/* ---- weather ---- */
let rain=0,rainT=70;
const CL=Array.from({length:6},(_,i)=>({x:i*83,y:26+(i*47)%120,s:.6+(i%3)*.28,v:3+i%3*2})),DR=Array.from({length:70},()=>[Math.random()*390,Math.random(),.7+Math.random()*.6]);
const cars=[],walkers=[];
function street(y,t,fr,n){const C0=city();c.fillStyle=blend('#b9b4c0','#4a4468',n*.6);c.fillRect(0,y,390,30);for(let x=0;x<390;x+=39)L([x,y+2,x-8,y+28],blend('#a39eac','#3f3a5a',n*.6),1);c.fillStyle=blend('#d8d2dc','#6a6488',n*.6);c.fillRect(0,y+28,390,5);c.fillStyle=blend('#5a5668','#2a2644',n*.7);c.fillRect(0,y+33,390,900);for(let x=-20;x<390;x+=44)R(x,y+61,24,3,1,blend('#f2e6b8','#8a8498',n*.5));
 for(const x of[30,364]){L([x,y+16,x,y-62],'#3a3450',4);L([x,y-62,x+(x<100?14:-14),y-68],'#3a3450',3);R(x-4,y+12,8,6,1,'#3a3450');const lx=x+(x<100?17:-17);R(lx-6,y-70,12,6,2,n>.4?'#fff3c4':'#8a86a0');if(n>.4){glow(lx,y-62,46,'#ffd98a',.55*n);c.globalAlpha=.13*n;P([lx-5,y-64,lx+5,y-64,lx+32,y+20,lx-32,y+20],'#ffe9a8');c.globalAlpha=1}}
 R(64,y-6,15,20,2,'#4c7a5a');R(62,y-9,19,4,1.5,'#5f946e');
 if(walkers.length<4&&Math.random()<fr*.25)walkers.push({l:randLook(Math.random),x:Math.random()<.5?-20:410,v:16+Math.random()*16,d:0});walkers.forEach(w=>{if(!w.d)w.d=w.x<0?1:-1;w.x+=w.d*w.v*fr;person(w.l,w.x,y+24,.92,{t:t+w.v,walk:1,dir:w.d,mood:1});if(rain>.4){L([w.x+9,y-12,w.x+9,y-36],'#3a3450',1.4);D(`M${w.x-8} ${y-34}Q${w.x+9} ${y-56} ${w.x+26} ${y-34}z`,w.l.top)}});for(let i=walkers.length;i--;)if(walkers[i].x<-40||walkers[i].x>430)walkers.splice(i,1);
 if(cars.length<2&&Math.random()<fr*.16){const d=Math.random()<.5?1:-1;if(!cars.some(q=>q.d===d))cars.push({d,x:d>0?-70:460,f:pickOf(['#d9472b','#2f78c4','#f2b632','#f0f0ea','#3fa06a','#8a5fbf']),v:55+Math.random()*30,k:Math.floor(Math.random()*3)})}
 cars.sort((a,b)=>a.d-b.d).forEach(q=>{q.x+=q.d*q.v*fr;at(q.x,y+(q.d<0?56:84),()=>{E(0,1,34,4,'#1a143044');if(q.k===2){R(-34,-31,66,27,4,q.f);R(-34,-31,66,6,3,lit(q.f,.25));R(14,-26,15,11,2,'#bfe4f5');c.save();c.translate(-8,-15);c.scale(q.d,1);T('MOVERS',0,0,9,'#ffffffcc');c.restore()}else{D(`M-32-5V-13Q-31-17-22-18L-13-29Q-11-31-6-31H8Q13-31 17-27L24-18Q32-17 32-12V-5z`,q.f);D('M-18-18L-10-27.5H-1V-18zM2-18V-27.5H8Q11-27.5 13-25L19-18z','#cfe9f7');R(-32,-9,64,4,2,dim(q.f,.2))}for(const x of[-19,19]){C(x,-4,6.5,'#231e2e');C(x,-4,2.8,'#c3cbd6')}R(29,-14,4,4,1.5,'#fff3c4');if(n>.4)glow(40,-11,26,'#ffe9a8',.5)},q.d)});for(let i=cars.length;i--;)if(cars[i].x<-90||cars[i].x>490)cars.splice(i,1)}
function backdrop(vw,vh,sc,t,n,H){ /* fixed behind the building, moves a little as you scroll */
 const s=skyCols();c.fillStyle=vg(0,vh,s[0],s[1]);c.fillRect(0,0,vw,vh);const orb=city().n==='The Orbital',f=sc/Math.max(1,H-vh);
 if(n>.35||orb){c.globalAlpha=orb?1:(n-.35)*1.5;for(let i=0;i<46;i++){const x=(i*97)%vw,y=(i*61)%(vh*.7);C(x,y,.6+(i%3)*.4+(Math.sin(t*2+i)>.8?.5:0),'#fff')}c.globalAlpha=1}
 const h=hour(),day=(h-6)/13;if(day>0&&day<1&&!orb){const x=vw*day,y=150-Math.sin(day*Math.PI)*105-f*30;glow(x,y,66,'#fff0b8',.6);C(x,y,19,'#ffe48a');C(x,y,15,'#fff3c4')}else{const x=vw*(orb?.75:((h+5)%24)/11),y=70-f*30;glow(x,y,46,'#dfe6ff',.4);C(x,y,orb?30:16,orb?'#5fa8e0':'#f3f1ff');if(orb){D(`M${x-24} ${y-6}q14-14 26-4t20 2`,null,'#7fd8a0',7)}else{C(x-5,y-3,3,'#d8d6f0');C(x+5,y+4,2.2,'#d8d6f0')}}
 if(!orb)CL.forEach(q=>{const x=((q.x+t*q.v)%(vw+140))-70;c.globalAlpha=.85-n*.55;const k=rain>.3?'#aab4c8':blend('#ffffff','#5a5088',n*.8);at(x,q.y-f*20,()=>{E(0,0,30,10,k);C(-10,-6,11,k);C(6,-9,14,k);C(18,-3,8,k)},q.s);c.globalAlpha=1});
 const col=s[3],far=blend(col,s[1],.45),win=n>.35;for(const[k,base,o]of[[far,vh*.66-f*50,.55],[col,vh*.8-f*90,1]]){c.fillStyle=k;for(let i=0;i<Math.ceil(vw/34)+1;i++){const q=(i*37+(o===1?13:0))%11,w=26+q,hh=(60+((i*53+(o===1?31:0))%90))*(o===1?1:1.5),x=i*34-8;c.fillRect(x,base-hh,w,vh+hh);if(i%4===1)c.fillRect(x+w/2-1.5,base-hh-18,3,18);if(win&&o===1)for(let r=0;r<hh-14;r+=13)for(let z=5;z<w-6;z+=9)if((i*7+r*3+z)%5<2){c.fillStyle='#ffd98a';c.globalAlpha=.7*n;c.fillRect(x+z,base-hh+8+r,4,6);c.globalAlpha=1;c.fillStyle=k}}}}
/* ---- small signs of life around the building ---- */
const flock=Array.from({length:7},(_,i)=>[i*13+(i%2)*6,Math.abs(i-3)*8]);
function sky2(vh,t,f,n){const C0=city().n;if(C0==='The Orbital')return;const k=(t*14)%900;if(n<.4&&k<520)flock.forEach(([x,y],i)=>{const q=Math.sin(t*9+i)*3.5,X=k-90+x,Y=128+y*.8-f*20;D(`M${X.toFixed(1)} ${Y.toFixed(1)}`,null);L([X-5,Y-q,X,Y,X+5,Y-q],'#4a5a7a',1.6)});
 const b=(t*5+200)%640-90;if(n<.5)at(b,182+Math.sin(t*.5)*6-f*34,()=>{D('M0-26C-22-26-24-2-8 12H8C24-2 22-26 0-26z','#e2475f');D('M0-26C-9-26-10-2-3.5 12H3.5C10-2 9-26 0-26z','#ffc93d');L([-6,13,-4,20],'#5a3426',1);L([6,13,4,20],'#5a3426',1);R(-5,20,10,8,2,'#a8683a')});
 const pl=(t*30)%1500;if(pl<760&&n<.6)at(460-pl,152-f*20,()=>{D('M-14 0Q-12-6 4-6L16-13V-1Q12 4-8 4z','#fff');P([-2,0,8,0,14,9,8,9],'#cfd8e6');L([18,-1,30,0],'#5a5468',1);R(30,-9,PLT.length*6.2+12,18,2,'#fff');T(PLT,36+PLT.length*3.1,1,10.5,'#e2475f')});
 if(C0==='Frostholm'&&n>.3){c.globalAlpha=.32*n;for(let i=0;i<3;i++)D(`M-10 ${70+i*26}Q100 ${20+i*30+Math.round(Math.sin(t*.4+i)*4)*4} 200 ${80+i*20}T400 ${50+i*28}V${90+i*28}Q300 ${120+i*18} 200 ${110+i*20}T-10 ${110+i*26}z`,['#7ff0c0','#7fd0f0','#c09af0'][i]);c.globalAlpha=1}}
const PLT='FLATS TO LET';
function roofLife(p,t,n){const y=SKYH+ROOF-10,s=PROPS[p.i].style;const ch=s===0?[[62,-68],[318,-68]]:s===1?[[323,-64]]:s===4?[[316,-90]]:s===2?[[327,-46]]:[];ch.forEach(([x,d],i)=>{for(let q=0;q<4;q++){const z=(t*.28+q*.25+i*.4)%1;c.globalAlpha=.42*(1-z);C(x+Math.sin(z*5+i)*7+z*14,y+d-z*46,4+z*9,n>.4?'#8a86b0':'#ffffff')}c.globalAlpha=1});
 if(n<.55){pigeon(100+Math.sin(t*.3)*14,y+1,t,.9,Math.cos(t*.3)>0?1:-1);pigeon(286,y+1,t*1.2+2,.8,-1)}else at(286,y+1,()=>{E(0,-6,8,6,'#2b2540');C(6,-13,5,'#2b2540');P([2,-15,3,-21,6,-17],'#2b2540');P([7,-17,10,-21,10.5,-14],'#2b2540');D(`M-7-4q-9 0-8-${10+Math.round(Math.sin(t*2)*3)}`,null,'#2b2540',2.6);C(5,-13.5,.9,'#ffe48a');C(8.5,-13.5,.9,'#ffe48a')});
 const av=S.rep;if(av>45){const cl=['#e2475f','#ffc93d','#2f7bf0','#57b56c','#fff'];D(`M14 ${SKYH+ROOF+3}Q195 ${SKYH+ROOF+17} 376 ${SKYH+ROOF+3}`,null,'#fff',1.4);for(let q=0;q<18;q++){const k=(q+.5)/18,x=14+362*k,Y=SKYH+ROOF+3+4*7*k*(1-k)*1;P([x-6,Y,x+6,Y,x+Math.sin(t*2+q)*1.4,Y+11],cl[q%5])}}}
function ivy(p,y0,y1){const m=owned().length?p.units.filter(u=>u.ten&&u.ten.h>60).length/p.units.length:0,top=y1-(y1-y0)*Math.min(1,.18+m*.8);const g=['#3f8a4a','#57a85a','#2f7040'];for(let y=y1,i=0;y>top;y-=9,i++){const x=17+(i*7)%12;E(x,y,6.5,5,g[i%3],i);if(i%3===0)E(x+7,y-3,5,4,g[(i+1)%3],i*2);if(i%7===3)C(x+2,y-1,2.4,'#fff');if(i%7===5)C(x+5,y-2,2.4,'#f29ab8')}}
function props2(y,t,n){/* on the pavement */R(286,y-7,46,4,1.5,'#8a5a34');R(286,y-14,46,4,1.5,'#a8683a');for(const x of[290,326]){R(x,y-14,3,22,1,'#3a3450')}R(100,y-20,15,28,4,'#e2475f');R(97,y-24,21,6,3,'#c8304a');R(102,y-13,11,2.5,1,'#5a1424');R(103,y-8,9,7,1,'#fff');for(let i=0;i<3;i++)D(`M${140+i*11} ${y+13}h9l-3 7h-9z`,i%2?'#ffffff66':'#ffd65a88');
 if(rain>.35){c.globalAlpha=Math.min(.6,rain);for(const[x,w]of[[130,26],[240,34],[338,20]]){E(x,y+22,w,4,'#8fb4dc');E(x-6,y+21,w*.4,1.5,'#dff0ff');const z=(t*1.3+x)%1;c.strokeStyle='#ffffffaa';c.lineWidth=1;c.beginPath();c.ellipse(x+4,y+22,3+z*12,1+z*2.2,0,0,TAU);c.stroke()}c.globalAlpha=1}
 else for(let i=0;i<2;i++){const h=Math.abs(Math.sin(t*3+i*2)),g=(t*.2+i*.5)%1;pigeon(210+i*26+Math.sin(t*.25+i)*16,y+20-(h>.93?3:0),t*2+i,.72,Math.cos(t*.25+i)>0?1:-1)}
 /* you, out admiring your own building */const X=52+Math.sin(t*.11)*24,w=Math.abs(Math.cos(t*.11))>.45;person(S.me,X,y+19,1,{t,walk:w,dir:Math.cos(t*.11)>0?1:-1,mood:2,wave:!w&&t%7<1.4})}
/* what they're thinking, now and then */
function emote(u,x,y,t,k){const T0=u.ten,z=(t+k*4.3+T0.n.length)%13;if(z>2.8)return;const s=z<.2?z*5:z>2.6?(2.8-z)*5:1,p=cu2;let art;const w=T0.lv.map(item).sort((a,b)=>u.f[a]-u.f[b])[0];
 if(u.iss)art=()=>T('!',0,1,19,'#e2475f');else if(T0.h<34)art=()=>{D('M-8 2q-3-8 4-9 2-5 8-2 7 0 5 7 0 4-5 4H-5q-4 0-3-0z','#7a7f96');D('M-1 4l-3 6h3l-2 5 6-7H0l2-4z','#ffb41f')};else if(T0.h<58)art=()=>{const e=cached('want'+w,44,44,()=>{const[a,b,q]=CROP[w];c.scale(44/q,44/q);c.translate(-a,-b);FF[w](0,Math.min(4,tierOf(u.f[w])+1))});c.drawImage(e.cv,-12,-12,24,24)};
 else art=[()=>heartP(1.25,'#f0506e'),()=>{E(-3,5,3.6,2.8,'#2f7bf0',-.4);L([.2,4,.2,-8],'#2f7bf0',1.8);L([.2,-8,6,-5],'#2f7bf0',2.4)},()=>{C(0,0,8,'#ffc93d');C(-3,-2,1.2,'#22304f');C(3,-2,1.2,'#22304f');D('M-4 2q4 5 8 0',null,'#22304f',1.6)}][Math.floor((t+k*4.3)/13+k)%3];
 at(x+20,y,()=>{E(-13,16,2.4,2.4,'#fff');E(-9,12,4,3.6,'#fff');C(0,0,15.5,'#22304f22');C(0,-1,15,'#fff');art()},Math.max(.01,s))}
let cu2=null;
/* ---- the whole scene ---- */
const lights=(u,a)=>u.ten?(a&&a.act==='bed'?.35:1):0;
function drawScene(cv,p,scroll,t,fr,sel,hint){const W=cv.width,Hh=cv.height,K=W/390;c=cv.getContext('2d');c.setTransform(K,0,0,K,0,0);if(cacheK!==Math.min(3,K)){cacheK=Math.min(3,K);cache.clear()}const vh=Hh/K,n=nightK(),H=sceneH(p),sky=skyCols();
 rainT-=fr;if(rainT<0){rainT=rain>.5||city().n==='The Orbital'?90+Math.random()*160:35;if(city().n!=='The Orbital')rain=rain>.5?.499:.5001}rain+=((rainT<35.01&&rain>=.5?1:rain>.5?1:0)-rain)*Math.min(1,fr*.6);
 backdrop(390,vh,scroll,t,n,H);cu2=p;sky2(vh,t,scroll/Math.max(1,H-vh),n);c.save();c.translate(0,-scroll);
 const id=p.i+(p.units.length+'')+PROPS[p.i].wall,gy=floorsY(p),vis=(y,h)=>y+h>scroll&&y<scroll+vh;
 for(let part=0;part*400<H-SKYH-STREET;part++){const y=SKYH+part*400;if(vis(y,400))put(cached('sh'+id+part,390,400,()=>{c.beginPath();c.rect(0,0,390,400);c.clip();c.translate(0,-part*400);shell(p)}),0,y)}
 if(vis(SKYH-80,ROOF+90)){roofLive(p,SKYH+ROOF,t,n);roofLife(p,t,n)}
 const phase=Math.round(n*4)+'_'+Math.round(duskK()*2);
 p.units.forEach((u,k)=>{const y=unitY(p,k)+4;if(!vis(y,FLOOR))return;
  if(!u.open){put(cached('shut'+p.i,390,164,()=>shutArt(p)),0,y);{const z=(t+k*5)%9;if(z<5){c.save();c.beginPath();c.ellipse(266,y+54,26,24,0,0,TAU);c.clip();pigeon(262,y+76+Math.max(0,1-z*2.5)*30+Math.max(0,z-4.6)*70,t+k,1.35);c.restore()}}const c0=openCost(p,k),ok=(!k||p.units[k-1].open);if(ok){const can=S.cash>=c0,w=can?1+Math.sin(t*4)*.03:1;at(195,y+92,()=>{R(-72,-19,144,42,14,'#1a143044');R(-72,-23,144,42,14,can?'#25a35a':'#6a6488');R(-72,-23,144,18,14,'#ffffff22');T('Renovate',0,-10,12.5,'#fff');T(money(c0),0,7,17,'#fff')},w)}return}
  const key=['rm',p.i,k,u.f.map(tierOf).join(''),u.wp,u.ten?u.ten.tr+u.ten.hob:'',phase,S.city].join();put(cached(key,390,164,()=>roomArt(p,u,k,sky)),0,y);
  let a=null;if(u.ten){a=actor(u);if(u.ten.tr==='cat')cat(y,t+k*9);drawActor(u,y,t+k*3.7,fr);if(u.iss)issueFx(u.iss.k,y,t);if(a.act!=='bed')emote(u,a.act==='sof'?222:a.act==='kit'?286:a.x,y+80,t,k)}
  const dk=n*(u.ten?(a.act==='bed'?.62:.12):.72);if(dk>.02){c.fillStyle=`rgba(20,16,56,${dk})`;c.fillRect(28,y,334,160)}
  if(u.ten&&n>.35&&a.act!=='bed'&&!(u.iss&&ISS[u.iss.k].id==='fuse'))glow(200,y+40,150,'#ffd98a',.34*n);
  if(n<.3&&!rain){c.globalAlpha=.13;P([76,y+34,122,y+34,200,y+158,130,y+158],'#fff6c8');c.globalAlpha=1}
  if(sel===k){c.strokeStyle='#ffc93d';c.lineWidth=4;c.beginPath();c.roundRect(27,y-1,336,163,4);c.stroke()}
  tags(p,u,k,y,t)});
 if(vis(gy,GROUND)){put(cached('gr'+id+(p.fac.ground?p.fac.ground.id:''),390,GROUND+6,()=>{c.translate(0,5);groundArt(p)}),0,gy-5);groundLive(p,gy,t);if(sl('care')){const x=88+Math.sin(t*.4)*22;person({sk:3,hr:'pony',hc:'#8a3a22',top:'#3f6f8f',leg:'#3f6f8f',hat:'cap'},x,gy+GROUND-20,.86,{t,walk:Math.abs(Math.cos(t*.4))>.25,dir:Math.cos(t*.4)>0?1:-1,mood:1})}if(n>.3){glow(195,gy+48,60,'#ffd98a',.5*n)}}
 {const e=cached('ivy'+p.i+p.units.filter(u=>u.ten&&u.ten.h>60).length,40,p.units.length*FLOOR+GROUND,()=>{c.translate(0,-SKYH-ROOF);ivy(p,SKYH+ROOF+8,gy+GROUND-6)});c.drawImage(e.cv,0,SKYH+ROOF,40,p.units.length*FLOOR+GROUND)}
 if(vis(gy+GROUND,STREET)){street(gy+GROUND,t,fr,n);props2(gy+GROUND,t,n)}
 if(rain>.02&&city().n!=='The Orbital'){c.globalAlpha=.5*Math.min(1,rain);const snow=city().n==='Frostholm';for(const d of DR){const y=scroll+((d[1]+t*d[2]*(snow?.12:1.3))%1)*vh,x=d[0];if(y>SKYH+ROOF-12&&y<gy+GROUND-4&&x>BX-8&&x<BX+BW+8)continue;snow?C(x+Math.sin(t+x)*6,y,1.8,'#fff'):L([x,y,x-2,y+9],'#cfe4ff',1.2)}c.globalAlpha=1}
 c.restore()}
function shutArt(p){const y=0;wallpaper([4,1,8,2][p.i%4],50,y+10,290,104);P([28,y,50,y+10,50,y+114,28,y+160],'#6f8fa8');P([362,y,340,y+10,340,y+114,362,y+160],'#5f7f98');P([28,y,362,y,340,y+10,50,y+10],'#d8e2ea');P([50,y+114,340,y+114,362,y+160,28,y+160],'#a8805a');for(let q=0;q<=12;q++)L([50+q*24.2,y+114,28+q*27.8,y+160],'#8a6644',1);
 /* peeling paper, bare brick and a hole with somebody in it */
 c.save();c.beginPath();c.rect(50,y+10,290,104);c.clip();const pt=new Path2D('M236 34Q262 22 288 36 306 52 292 72 268 88 246 74 226 58 236 34z');c.save();c.clip(pt);bricks(220,20,90,76,'#b5654a',1);c.restore();c.strokeStyle='#fff8';c.lineWidth=3;c.stroke(pt);D('M150 10L158 58Q170 62 176 52L172 10z','#e8dcc4');D('M158 58Q170 62 176 52L170 44z','#c9b896');c.restore();
 windowAt(y,['#7fc4ee','#d9f0fa',0,'#a9c3cf'],0);L([74,y+32,124,y+80],'#a87a52',9,'butt');L([124,y+34,74,y+78],'#8f6540',9,'butt');for(const q of[[80,38],[118,74],[118,40],[80,72]])C(q[0],q[1],1.5,'#5a4030');
 /* dust sheets, ladder, paint */
 D('M176 154Q170 118 186 108 210 98 234 108 252 116 248 154 240 148 232 155 222 149 212 155 202 149 192 155 184 149 176 154z','#f7f4ec');D('M196 110Q190 130 194 150M224 108Q230 128 226 150M210 104v20',null,'#d8d2c4',2);D('M56 156Q54 134 66 130H112Q124 134 122 156 112 150 102 156 92 150 82 156 70 150 56 156z','#eef2f6');D('M70 132v18M96 131v20',null,'#cfd8e0',2);
 L([274,y+156,292,y+44],'#e8b73d',4);L([318,y+156,300,y+44],'#d9a02a',4);for(let q=0;q<6;q++)L([277+q*2.6,y+140-q*17,315-q*2.6,y+140-q*17],'#f2c95a',3);R(286,y+40,20,5,1,'#c98f1c');
 for(const[x,f]of[[140,'#e2475f'],[156,'#2f7bf0']]){R(x-7,y+139,14,16,2,'#d8dde3');R(x-7,y+139,14,5,1,f);D(`M${x-4} ${y+143}q0 7 2 6t2-6`,f);E(x,y+139,7,2,lit(f,.2))}L([338,y+154,330,y+112],'#a8683a',3);R(324,y+104,14,9,2,'#c98a5a');
 c.fillStyle='#17204288';c.fillRect(28,y,334,160);c.fillStyle=vg(y,y+60,'#17204266','#17204200');c.fillRect(28,y,334,60);c.globalAlpha=.13;P([76,y+34,122,y+34,220,y+160,120,y+160],'#d8ecff');c.globalAlpha=1;
 for(let q=0;q<2;q++)at(150+q*60,y+13,()=>{L([0,0,(q?-1:1)*18,16],'#ffffff30',.8);for(let z=1;z<4;z++)D(`M${(q?-1:1)*z*5} ${z*4.5}q${(q?1:-1)*3} 4 ${(q?1:-1)*z*5} ${z*2}`,null,'#ffffff30',.8)})}
/* a pigeon in the wall of every flat you haven't opened yet */
function pigeon(x,y,t,s=1,d=1){at(x,y,()=>{const b=Math.sin(t*5)>.7?2:0;E(0,-7,9,6.5,'#8f9bb0');P([-7,-8,-17,-5,-7,-3],'#7a869c');D('M-6-8Q0-13 5-7 0-2-6-3z','#aab4c6');C(7+b,-14+b*.5,4.5,'#6f7f9c');E(5,-10,4,2.5,'#5fb09a',.6);P([11+b,-14+b*.5,15+b,-13+b*.5,11+b,-12+b*.5],'#f2a02e');C(8.5+b,-15+b*.5,1,'#fff');C(8.7+b,-15+b*.5,.5,'#22304f');L([-1,-1,-1,1],'#f2a02e',1.3);L([3,-1,3,1],'#f2a02e',1.3)},s*(d||1))}
function tags(p,u,k,y,t){
 if(!u.ten){if(u.apps){at(195,y+74,()=>{R(-80,-34,160,70,16,'#1a143055');R(-80,-38,160,70,16,'#fff');for(let i=0;i<3;i++)at(-46+i*46,30,()=>{c.save();c.beginPath();c.rect(-20,-58,40,56);c.clip();person(u.apps[i].look,0,14,1.05,{t:t+i,mood:2,noshadow:1});c.restore()});R(-58,20,116,22,11,'#2f7bf0');T('Meet applicants',0,31.5,12,'#fff')},1+Math.sin(t*3.5)*.02)}
  else{at(195,y+80,()=>{R(-38,-26,76,46,4,'#fff');R(-38,-26,76,13,4,'#d9472b');T('TO LET',0,4,17,'#22304f');L([0,20,0,34],'#6b4a32',4)},1,Math.sin(t*1.8)*.03)}return}
 const T0=u.ten,nm=short(T0.n),q=rentOf(p,u);c.font='700 11px Fredoka, sans-serif';const s=nm+'  '+money(q)+'/s',w=c.measureText(s).width+30;R(34,y+5,w,19,9.5,'#1a1430b8');at(45,y+14.5,()=>{const m=face(T0.h);C(0,0,6.5,['#ff7a6b','#ffb84a','#b8dc5a','#5fd08a'][m+1]);C(-2.2,-1,1,'#22304f');C(2.2,-1,1,'#22304f');m>0?D('M-2.8 1.5q2.8 2.6 5.6 0',null,'#22304f',1.1):m===0?L([-2.4,2.4,2.4,2.4],'#22304f',1.1):D('M-2.6 3.2q2.6-2.4 5.2 0',null,'#22304f',1.1)});T(s,56,y+15,11,'#fff','left');
 if(T0.sp)at(34+w+9,y+14.5,()=>D('M0-7L2-2.2 7-2 3 1.2 4.4 6.2 0 3.2-4.4 6.2-3 1.2-7-2-2-2.2z','#ffc93d'));
 if(u.iss)bubble(300,y+32,19,'#e2475f',t,()=>at(0,1,wrench,.95),k);
 else if(!auto(p.i)&&u.due>0){const f=Math.min(1,u.due/(q*DUECAP||1));if(u.due>q*6)bubble(300,y+32,16+f*5,f>=.99?'#ff8a3c':'#25a35a',t,()=>coinArt(9.5+f*2.5),k)}}
/* ---- isometric city map ---- */
const LOTS=[[118,560],[262,470],[104,392],[270,300],[128,212],[258,112]];
function iso(x,y,w,h,col,o={}){const q=w*.5,l=lit(col,.16),r=dim(col,.2);P([x-w,y,x,y+q,x,y+q-h,x-w,y-h],col);P([x+w,y,x,y+q,x,y+q-h,x+w,y-h],r);P([x-w,y-h,x,y-q-h,x+w,y-h,x,y+q-h],o.roof||l);
 const n=nightK()>.4;if(o.win!==0){const cols=o.cols||Math.max(1,Math.floor(w/11)),rows=Math.max(1,Math.floor(h/15));for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const a=(i+.28)/cols,b=(i+.75)/cols,yy=y-h+7+j*15,on_=n?((i*3+j*5+x|0)%3?'#ffd98a':'#3a3a6a'):'#d6ecf7';P([x-w+a*w,yy+a*q,x-w+b*w,yy+b*q,x-w+b*w,yy+b*q+8,x-w+a*w,yy+a*q+8],on_);P([x+w-a*w,yy+a*q,x+w-b*w,yy+b*q,x+w-b*w,yy+b*q+8,x+w-a*w,yy+a*q+8],n?((i+j*2+x|0)%3?'#e8b86a':'#2f2f5a'):'#a9cfe2')}}}
const tree=(x,y,s=1,k='#4a9a5a')=>{E(x,y+1,7*s,3*s,'#1a143033');R(x-1.5*s,y-8*s,3*s,9*s,0,'#7a5232');C(x,y-13*s,7.5*s,k);C(x-2*s,y-15*s,4.5*s,lit(k,.18))};
function drawMap(cv,t,off=0){const K=cv.width/390;c=cv.getContext('2d');c.setTransform(K,0,0,K,0,0);const n=nightK(),C0=city(),gr=blend(C0.hill,'#2b2558',n*.55),s=skyCols();c.fillStyle=vg(0,120,s[0],s[1]);c.fillRect(0,0,390,900);c.fillStyle=lit(gr,.05);c.fillRect(0,600,390,400);c.translate(0,off);
 D('M0 66Q90 40 200 58T390 50V660H0z',gr);D('M0 96Q90 76 200 92T390 84V660H0z',lit(gr,.05));
 const wt=blend('#6fc0e6','#2a3a7a',n*.7);D('M-10 330Q90 300 150 330T290 392 400 372V420Q300 440 230 420T100 372-10 384z',lit(wt,.35));D('M-10 336Q90 306 150 336T290 398 400 378V414Q300 434 230 414T100 366-10 378z',wt);for(let i=0;i<8;i++){const x=(i*57+t*7)%410-10;L([x,360+Math.sin(x/50)*22+(i%3)*7,x+12,360+Math.sin((x+12)/50)*22+(i%3)*7],'#ffffff66',1.5)}
 const rd=blend('#d8cfc0','#5a5480',n*.6);for(const w of[[16,dim(rd,.12)],[12,rd]])for(const d of['M40 660L230 560 330 500 190 430 60 460-10 430','M190 430L200 372 150 330 330 250 390 270','M330 250L190 180 60 250-10 230M190 180L330 110 250 60'])D(d,null,w[1],w[0]);
 const it=[];const add=(y,f)=>it.push([y,f]);
 [[40,520,18,34,'#d9a08a'],[196,610,20,40,'#a8bfdc'],[350,570,18,50,'#e8cf9a'],[350,430,16,30,'#c48fc0'],[190,500,15,30,'#e0b9a0'],[32,330,15,26,'#a8c8b0'],[204,268,16,38,'#d9d0c0'],[352,205,17,44,'#9fb0d8'],[40,180,16,34,'#e6b8a8'],[196,122,15,30,'#c9b8d8'],[48,120,13,24,'#d8c8a0'],[340,60,13,30,'#a8b8c8'],[300,610,17,28,'#b8d0a8'],[90,630,16,30,'#d8b8c8']].forEach(([x,y,w,h,k],i)=>add(y,()=>iso(x,y,w,h,blend(k,'#3a3468',n*.6),{roof:i%3?0:blend('#c8654a','#3a2a58',n*.5)})));
 [[70,590],[22,560],[230,520],[300,540],[366,490],[150,470],[30,410],[330,350],[60,290],[170,290],[300,180],[90,160],[150,110],[230,170],[370,320],[250,640],[140,610],[16,270],[374,140],[20,100],[290,90]].forEach(([x,y],i)=>add(y,()=>tree(x,y,.8+(i%3)*.15,blend(['#4a9a5a','#5fae62','#3f8a5a'][i%3],'#23204a',n*.5))));
 LOTS.forEach(([x,y],i)=>add(y+6,()=>{const P0=PROPS[i],own=S.props[i],next=!own&&(!i||S.props[i-1]),w=26+i*1.5,h=34+i*13;P([x-w-14,y,x,y+w*.5+9,x+w+14,y,x,y-w*.5-9],own?blend('#cdb98a','#5a5080',n*.5):blend('#b0a690','#4a4470',n*.5));
  if(own){iso(x,y,w,h,blend(P0.wall,'#2b2558',n*.4),{roof:P0.trim});iso(x,y-h,w*.34,10,P0.trim,{win:0});const b=Math.sin(t*2+i)*2;at(x,y-h-34+b,()=>{R(-40,-12,80,24,12,'#fff');P([-5,10,5,10,0,17],'#fff');T(own.units.filter(u=>u.ten).length+'/'+own.units.length+' let',0,.5,12,'#22304f')});const v=own.units.some(u=>u.iss),ap=own.units.some(u=>u.open&&u.apps);if(v||ap)at(x+40,y-h-46+b,()=>{C(0,0,10,v?'#e2475f':'#2f7bf0');v?at(0,.6,wrench,.55):T(String(own.units.filter(u=>u.apps).length),0,.7,12,'#fff')})}
  else{L([x-w*.8,y,x,y+w*.4,x+w*.8,y,x,y-w*.4,x-w*.8,y],'#8a6242',3);if(next){L([x,y+4,x,y-22],'#6b4a32',4);const can=S.cash>=propCost(i);at(x,y-38,()=>{R(-50,-19,100,40,6,'#1a143033');R(-50,-22,100,40,6,'#fff');R(-50,-22,100,15,6,can?'#25a35a':'#d9472b');T('FOR SALE',0,-14,10,'#fff');T(money(propCost(i)),0,5,16,'#22304f')},can?1+Math.sin(t*4)*.03:1)}else{at(x,y-10,()=>{R(-10,-8,20,16,3,'#8a86a0');D('M-6-8V-13Q-6-19 0-19T6-13V-8',null,'#8a86a0',3.5);C(0,-1,2.5,'#fff')})}}}));
 it.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
 for(let i=0;i<3;i++){const x=((t*(5+i*2)+i*170)%520)-70;c.globalAlpha=.5;at(x,40+i*34,()=>{E(0,0,30,9,'#fff');C(-8,-5,10,'#fff');C(8,-7,12,'#fff')},.9);c.globalAlpha=1}}
