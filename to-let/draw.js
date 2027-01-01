/* Every picture in the game, drawn on canvas. x and y are in a 390 wide world */
let c;
const TAU=Math.PI*2;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),toHex=a=>'#'+a.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
const blend=(a,b,t)=>{const x=hex(a),y=hex(b);return toHex(x.map((v,i)=>v+(y[i]-v)*t))},lit=(h,t)=>blend(h,'#ffffff',t),dim=(h,t)=>blend(h,'#1a1430',t);
const R=(x,y,w,h,r,f)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill()},P=(p,f)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fillStyle=f;c.fill()};
const C=(x,y,r,f)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=f;c.fill()},E=(x,y,a,b,f,q=0)=>{c.beginPath();c.ellipse(x,y,a,b,q,0,TAU);c.fillStyle=f;c.fill()};
const L=(p,s,w=1,cap='round')=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.strokeStyle=s;c.lineWidth=w;c.lineCap=cap;c.lineJoin='round';c.stroke()};
const paths=new Map(),pathOf=d=>{let p=paths.get(d);if(!p){if(paths.size>2500)paths.clear();paths.set(d,p=new Path2D(d))}return p};
const D=(d,f,s,w)=>{const p=pathOf(d);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w||1;c.lineCap='round';c.lineJoin='round';c.stroke(p)}};
const vg=(y0,y1,...s)=>{const g=c.createLinearGradient(0,y0,0,y1);s.forEach((q,i)=>g.addColorStop(i/(s.length-1),q));return g},hg=(x0,x1,...s)=>{const g=c.createLinearGradient(x0,0,x1,0);s.forEach((q,i)=>g.addColorStop(i/(s.length-1),q));return g};
const glow=(x,y,r,col,a=.5)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col+Math.round(a*255).toString(16).padStart(2,'0'));g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
const at=(x,y,f,s=1,q=0)=>{c.save();c.translate(x,y);if(q)c.rotate(q);if(s!==1)c.scale(s,Math.abs(s));f();c.restore()};
const T=(s,x,y,size,f,al='center',w=700)=>{c.font=`${w} ${size}px Fredoka, "Arial Rounded MT Bold", sans-serif`;c.textAlign=al;c.textBaseline='middle';c.fillStyle=f;c.fillText(s,x,y)};
/* ---------- people ---------- */
const SKIN=['#fbd7ba','#f2c29b','#dfa273','#c58656','#99623e','#6d4229','#f6cda6','#e4e1ee'];
function head(l,o={}){ /* centred on 0,0. about 26 wide */
 const sk=SKIN[l.sk]||SKIN[0],sd=dim(sk,.16),hc=l.hc,hs=dim(hc,.28),hl=lit(hc,.22),d=(o.dir||0)*2.2,m=o.mood==null?1:o.mood;
 const B=()=>{switch(l.hr){case'long':D('M-13-3Q-15 14-12 17-6 19-4 12L4 12Q6 19 12 17 15 14 13-3z',hs);break;case'bob':D('M-14-3Q-16 9-12 11L12 11Q16 9 14-3z',hs);break;case'afro':C(0,-5,17.5,hs);C(-1,-6,16,hc);break;case'dread':for(const i of[-3,-2,2,3])L([i*4,-4,i*4.6,13-Math.abs(i)],i%2?hs:hc,4.2);break;case'pony':D('M8-10Q22-10 19 8 18 13 14 11 17 0 8-3z',hs);break;case'curly':[[-12,-2],[12,-2],[-13,4],[13,4],[-9,-9],[9,-9]].forEach(p=>C(p[0],p[1],6,hs));break;case'perm':[[-12,-3],[12,-3],[-12,4],[12,4]].forEach(p=>C(p[0],p[1],6.2,hs));break;case'wild':D('M-12 0L-20-4-14-7-20-14-11-13-12-22-3-16 2-24 5-16 14-21 11-12 20-12 14-6 20-1 12 0z',hs);break;case'bun':C(0,-15.5,6,hs);C(-.8,-16.2,4.6,hc);break}};
 B();
 E(-12.2+d*.4,2,2.7,3.4,sd);E(12.2+d*.4,2,2.7,3.4,sd);
 D('M-12-3Q-12-13 0-13T12-3V3Q12 12.5 0 12.5T-12 3z',sk);D('M5-12.4Q12-11 12-3V3Q12 12.5 0 12.5 9 8 8.6-1 8.4-8 5-12.4z',sd);
 E(-7+d,6,2.8,1.7,'#f0705f55');E(7+d,6,2.8,1.7,'#f0705f55');
 if(l.beard){D(`M-11.8 1Q-11 6-7 5.5-4 4 0 4.5T7 5.5Q11 6 11.8 1 12.5 15 0 15.5-12.5 15-11.8 1z`,l.beard);D('M4 14.8Q12 12.5 11.8 1 13 15 0 15.5z',dim(l.beard,.2))}
 const e=1.2;if(o.sleep||o.blink){L([-6.4+d,e+.6,-2.8+d,e+.6],'#2a1c24',1.4);L([2.8+d,e+.6,6.4+d,e+.6],'#2a1c24',1.4)}else{for(const x of[-4.6,4.6]){E(x+d,e,1.9,2.3,'#2a1c24');C(x+d+.7,e-.8,.75,'#fff')}}
 const br=dim(hc,.2),by=m<0?-1.5:m>1?-4.4:-3.6;L([-6.8+d,by-(m<0?1.5:0),-2.9+d,by+(m<0?1:-.3)],br,1.3);L([2.9+d,by+(m<0?1:-.3),6.8+d,by-(m<0?1.5:0)],br,1.3);
 D(`M${d-.4} 2.8q1.8 1.7-.3 2.2`,null,sd,1.2);
 if(o.talk)E(d,8,2.2,1.5+Math.abs(Math.sin(o.talk))*1.5,'#7a2530');else if(m>1)D(`M${d-3.6} 6.8Q${d} 7.6 ${d+3.6} 6.8 ${d+3} 10.8 ${d} 10.8T${d-3.6} 6.8z`,'#7a2530');else if(m===1)D(`M${d-3} 7.4q3 2.6 6 0`,null,'#7a3038',1.4);else if(m===0)L([d-2.4,8.2,d+2.4,8.2],'#7a3038',1.4);else D(`M${d-3} 9.2q3-2.6 6 0`,null,'#7a3038',1.4);
 switch(l.hr){
  case'short':D('M-12.6 0Q-14-14 0-15.5 14-15 12.6 0 11-6 8-7.5 0-5-8-8-11-6-12.6 0z',hc);D('M4-15.2Q14-14 12.6 0 11-6 8-7.5 9-12 4-15.2z',hs);D('M-8-11.5q4-2.5 8-2.2',null,hl,1.5);break;
  case'slick':D('M-12.6-1Q-13-15 2-15.5 14-14 12.6 0 11-8 5-9.5-5-10-12.6-1z',hc);D('M-9-10q6-4 13-3M-10-6.5q6-5 14-3.7',null,hl,1);break;
  case'bob':D('M-13.5 5Q-16-14 0-15.5 16-14 13.5 5 11.5 3 11-3 2-3-1.5-9.5-5-4-11-3-11.5 3-13.5 5z',hc);D('M5-14.8Q15-12 13.5 5 11.5 3 11-3 9-10 5-14.8z',hs);break;
  case'long':D('M-13.5 9Q-16-14 0-15.5 16-14 13.5 9 11 2 10-5 0-6-4-10-6-4-11-2-11.5 4-13.5 9z',hc);D('M-9-10q4-3 9-3',null,hl,1.4);break;
  case'bun':case'pony':D('M-12.6 0Q-14-14 0-14.5 14-14 12.6 0 10-8 0-9-10-8-12.6 0z',hc);D('M-7-11q3-2 7-2',null,hl,1.3);break;
  case'curly':[[-10,-7],[-6,-11],[0,-13],[6,-11],[10,-7],[-3,-9],[3,-9]].forEach((p,i)=>C(p[0],p[1],4.8,i%2?hc:hs));break;
  case'perm':[[-11,-6],[-8,-11],[-2.5,-13.5],[3.5,-13.5],[8.5,-11],[11,-6],[-5,-8.5],[0,-9.5],[5,-8.5]].forEach((p,i)=>C(p[0],p[1],4.6,i%2?hc:lit(hc,.12)));break;
  case'afro':D('M-13-1Q-15-13 0-14 15-13 13-1 9-8 0-8-9-8-13-1z',hc);break;
  case'dread':D('M-13 0Q-14-15 0-15.5 14-15 13 0 8-8 0-8-8-8-13 0z',hc);[-8,-3,2,7].forEach(x=>L([x,-13.5,x*1.2,-7.5],hs,1.2));L([-12,-5,-13.5,7],hc,3.6);L([12,-5,13.5,7],hs,3.6);break;
  case'wild':D('M-12.5 0L-15-8-10-10-10-16-4-13 0-18 4-13 10-16 10-10 15-8 12.5 0 9-7 0-8-9-7z',hc);break;
  case'bald':D('M-8-9.5q3-2.5 7-2.5',null,'#ffffff99',1.6);if(l.hc!=='#d9d4cc')break;D('M-12.6 3Q-14-4-11.5-6L-10.5-1zM12.6 3Q14-4 11.5-6L10.5-1z',hc)}
 if(l.spec==='round'){for(const x of[-4.9,4.9]){c.beginPath();c.arc(x+d,1.2,4.1,0,TAU);c.fillStyle='#ffffff38';c.fill();c.strokeStyle='#2b2438';c.lineWidth=1.2;c.stroke()}L([d-.8,1,d+.8,1],'#2b2438',1.2)}
 if(l.spec==='shades'){R(-9.3+d,-1.6,8.3,5.2,2,'#1b1726');R(1+d,-1.6,8.3,5.2,2,'#1b1726');L([-9+d,-.8,9+d,-.8],'#1b1726',1.4);L([-7.5+d,.2,-5.5+d,2],'#ffffff66',1)}
 if(l.hat==='top'){R(-15,-14,30,3.4,1.6,'#241f30');R(-9.5,-30,19,17,1.5,'#241f30');R(-9.5,-18,19,3.6,0,'#8a2f46');R(4,-30,5.5,17,1,'#15121d')}
 if(l.hat==='flat'){D('M-13.5-7Q-13-17 1-17.5 13-17 13.5-8L18-6.5Q14-4.5 4-6-6-7-13.5-7z','#7a6a52');D('M4-17Q13-16 13.5-8L18-6.5Q12-5 6-6z','#5f5240')}
 if(l.hat==='cap'){D('M-13-6Q-13-17 0-17.5 13-17 13-6z',l.top);D('M-2-6.5Q10-9.5 20-5.5 14-3.5 0-4.5z',dim(l.top,.25))}
 if(l.hat==='crown'){D('M-11-9L-13-22-6-15 0-25 6-15 13-22 11-9z','#ffc93d');R(-11.5,-11,23,4,1,'#e8a81c');C(0,-14,1.8,'#e2475f')}
 if(l.hat==='sun'){E(0,-8.5,21,5,'#e8c987');D('M-11-9Q-10-19 0-19.5 10-19 11-9 0-6-11-9z','#f2d9a0');D('M-11.2-9.5Q0-5.5 11.2-9.5V-12Q0-8-11.2-12z','#d9472b')}}
function person(l,x,y,s=1,o={}){ /* feet at x,y */
 const t=o.t||0,w=o.walk?Math.sin(t*9):0,sk=SKIN[l.sk]||SKIN[0],top=l.top,ts=dim(top,.2),bob=o.walk?Math.abs(Math.cos(t*9))*1.4:Math.sin(t*2)*.5,sit=o.sit;
 at(x,y,()=>{
  if(!o.noshadow)E(0,0,12,2.8,'#1a143033');
  const hip=sit?-9:-14;
  if(l.cape)D(`M-10 ${hip-17}Q-17 ${hip} -14 ${hip+9}L14 ${hip+9}Q17 ${hip} 10 ${hip-17}z`,'#7a1f33');
  if(sit){R(-8,hip-1,7,5,2,l.leg);R(1,hip-1,7,5,2,dim(l.leg,.15));R(-8,hip+2,6,8,2,l.leg);R(2,hip+2,6,8,2,dim(l.leg,.15));R(-9,-2.5,7.5,3.4,1.6,'#2a2030');R(1.5,-2.5,7.5,3.4,1.6,'#2a2030')}
  else{at(-3.7,hip-1,()=>{R(-3,0,6,13.5,2.5,l.leg);R(-3.4,11.5,8,3.6,1.7,'#2a2030')},1,-w*.5);at(3.7,hip-1,()=>{R(-3,0,6,13.5,2.5,dim(l.leg,.15));R(-3.4,11.5,8,3.6,1.7,'#221926')},1,w*.5)}
  c.translate(0,-bob);
  const arm=(sx,q,back)=>at(sx,hip-14,()=>{R(-2.7,-1,5.4,13,2.7,back?ts:top);C(0,12.5,2.7,sk)},1,q);
  arm(9,o.wave?-2.5+Math.sin(t*10)*.3:o.cook?-1.1+Math.sin(t*8)*.2:w*.7-.12,1);
  D(`M-9 ${hip-13}Q-9 ${hip-18} 0 ${hip-18}T9 ${hip-13}L9.5 ${hip+1}Q0 ${hip+3.5}-9.5 ${hip+1}z`,top);D(`M4 ${hip-17.5}Q9 ${hip-17} 9 ${hip-13}L9.5 ${hip+1}Q7 ${hip+2} 4 ${hip+2.3}z`,ts);
  if(l.apron){R(-6,hip-11,12,14,2,'#fff6e6');L([-5,hip-11,-6,hip-17],'#fff6e6',1.5);L([5,hip-11,6,hip-17],'#fff6e6',1.5)}
  if(l.tie){P([-1.8,hip-17.5,1.8,hip-17.5,1,hip-14,2.3,hip-5,0,hip-3,-2.3,hip-5,-1,hip-14],l.tie)}
  if(l.bow)P([-5,hip-18.5,0,hip-16.5,5,hip-18.5,5,hip-13.5,0,hip-15.5,-5,hip-13.5],'#1b1726');
  arm(-9,o.cook?1.1+Math.sin(t*8+1)*.2:o.dance?2.4+Math.sin(t*7)*.4:-w*.7+.12);
  R(-3,hip-21,6,5,2,dim(sk,.16));
  if(l.scarf){R(-7,hip-20,14,5,2.5,l.scarf);R(2,hip-17,4.5,11,2,dim(l.scarf,.12))}
  at(0,hip-30.5+(o.dance?Math.sin(t*14)*1:0),()=>head(l,o),1,o.dance?Math.sin(t*7)*.12:o.walk?w*.03:0);
 },(o.flip?-1:1)*s)}
const LV=['#9fb4c8','#7ac18a','#5fb0ea','#b98cf0','#ffc13d'];
/* one portrait, or two people squeezed into it if they share a flat */
const tenPic=t=>t.mate?pic('cp'+JSON.stringify(folk(t).map(q=>q.look))+t.st+face(t.h),70,80,()=>{const b=LV[t.st-1],m=face(t.h);c.fillStyle=vg(0,80,lit(b,.35),b);c.fillRect(0,0,70,80);c.save();c.globalAlpha=.25;for(let i=0;i<8;i++){const a=i/8*TAU+.2;P([35,48,35+90*Math.cos(a),48+90*Math.sin(a),35+90*Math.cos(a+.38),48+90*Math.sin(a+.38)],'#fff')}c.restore();if(t.mate2){person(t.mate2.look,36,97,1.2,{mood:m,noshadow:1,dir:1});person(t.mate.look,55,113,1.25,{mood:m,noshadow:1,dir:-1});person(t.look,17,116,1.3,{mood:m,noshadow:1,dir:1})}else{person(t.mate.look,51,110,1.35,{mood:m,noshadow:1,dir:-1});person(t.look,21,114,1.45,{mood:m,noshadow:1,dir:1})}}):facePic(t.look,t.st,face(t.h));
function portrait(cv,l,st=1,mood=1,talk){const W=cv.width,H=cv.height,k=c;c=cv.getContext('2d');c.setTransform(W/70,0,0,W/70,0,0);const h=70*H/W,b=LV[st-1];c.fillStyle=vg(0,h,lit(b,.35),b);c.fillRect(0,0,70,h);
 c.save();c.globalAlpha=.25;for(let i=0;i<8;i++){const a=i/8*TAU+.2;P([35,h*.6,35+90*Math.cos(a),h*.6+90*Math.sin(a),35+90*Math.cos(a+.38),h*.6+90*Math.sin(a+.38)],'#fff')}c.restore();
 person(l,35,h+(l.hat==='top'?46:38),1.78,{mood,talk,noshadow:1});c=k}
/* ---------- rooms ---------- */
const WALLS=[['#e9d8b8','plain'],['#a9c7b4','stripe'],['#e8b9a0','dots'],['#a8bfdc','panel'],['#d98d8d','floral'],['#8d9fd6','stars'],['#f0cf78','check'],['#6f9a8b','leaf'],['#c48fc0','diamond'],['#5d6b8f','stripe'],['#b5654a','brick'],['#3b3a5a','damask']];
function wallpaper(i,x,y,w,h){const[b,k]=WALLS[i];c.fillStyle=vg(y,y+h,lit(b,.1),b);c.fillRect(x,y,w,h);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();const a=lit(b,.24),d=dim(b,.1);
 if(k==='stripe')for(let q=x;q<x+w;q+=16){c.fillStyle=a;c.fillRect(q,y,7,h)}
 if(k==='dots')for(let r=0,q=y+7;q<y+h;q+=13,r++)for(let p=x+6+(r%2)*9;p<x+w;p+=18)C(p,q,2.2,a);
 if(k==='panel'){R(x,y+h-32,w,32,0,lit(b,.34));for(let p=x+5;p<x+w;p+=30)R(p,y+h-27,24,22,2,lit(b,.22));R(x,y+h-34,w,3,0,'#fff')}
 if(k==='floral')for(let r=0,q=y+10;q<y+h;q+=20,r++)for(let p=x+9+(r%2)*13;p<x+w;p+=26){for(let z=0;z<5;z++)C(p+3*Math.cos(z*1.257),q+3*Math.sin(z*1.257),2.1,a);C(p,q,1.5,'#ffe08a')}
 if(k==='stars')for(let r=0,q=y+9;q<y+h;q+=18,r++)for(let p=x+8+(r%2)*14;p<x+w;p+=28)at(p,q,()=>D('M0-4L1-1 4 0 1 1 0 4-1 1-4 0-1-1z','#ffe9a3'),r%3?.7:1.1);
 if(k==='check')for(let r=0,q=y;q<y+h;q+=11,r++)for(let p=x+(r%2)*11;p<x+w;p+=22){c.fillStyle=a;c.fillRect(p,q,11,11)}
 if(k==='leaf')for(let r=0,q=y+10;q<y+h+10;q+=19,r++)for(let p=x+8+(r%2)*12;p<x+w;p+=24)at(p,q,()=>{D('M0 8Q-7 1 0-8 7 1 0 8z',a);L([0,7,0,-5],d,.8)},1,r%2?.5:-.5);
 if(k==='diamond')for(let r=0,q=y;q<y+h+12;q+=12,r++)for(let p=x+(r%2)*10;p<x+w+10;p+=20)P([p,q-7,p+6,q,p,q+7,p-6,q],a);
 if(k==='brick')for(let r=0,q=y;q<y+h;q+=8,r++)for(let p=x-(r%2)*9;p<x+w;p+=18)R(p+.7,q+.7,16.5,6.6,1,(p*7+q)%5<2?a:d);
 if(k==='damask')for(let r=0,q=y+12;q<y+h+12;q+=24,r++)for(let p=x+10+(r%2)*14;p<x+w;p+=28)D(`M${p} ${q-10}q5 5 1 9 7-2 7 3t-8 1q3 4 0 7-3-3 0-7-8 3-8-1t7-3q-4-4 1-9z`,'#c9a24a');
 c.restore()}
const wood=(x,y,w,h,f='#a8683a')=>{R(x,y,w,h,1.5,f);R(x,y,w,Math.min(2,h),1,lit(f,.22))};
function plant(x,y,s=1,k=0){at(x,y,()=>{P([-6,-10,6,-10,4.5,0,-4.5,0],'#c8653f');R(-7,-12,14,3.5,1,'#e07f55');const g=['#3f9a5a','#2f7d4a','#57b56c'];if(k===0)[[-1.1,17],[-.5,21],[.1,23],[.7,20],[1.2,16]].forEach(([q,n],i)=>at(0,-11,()=>D(`M0 0Q${-n*.28} ${-n*.6} 0 ${-n} ${n*.28} ${-n*.6} 0 0z`,g[i%3]),1,q));else{L([0,-11,0,-26],'#7a5232',2.2);[[0,-32,9],[-7,-27,7],[7,-27,7],[0,-25,7]].forEach((p,i)=>C(p[0],p[1],p[2],g[i%3]))}},s)}
const lamp=(x,y,h,col)=>{L([x,y,x,y-h],'#6b4a32',2);E(x,y,6,2,'#6b4a32');P([x-5,y-h-9,x+5,y-h-9,x+9,y-h+3,x-9,y-h+3],col)};
/* furniture. y is the room's top. floor line is y+112, front edge y+156 */
function fBed(y,t){const f=y+146;
 if(t===0){E(94,f+3,47,4,'#1a143022');R(50,f-10,88,12,4,'#cfd3da');R(50,f-10,88,4,3,'#e8ebef');for(let x=58;x<134;x+=12)L([x,f-5,x+4,f-2],'#aab0ba',1);D(`M78 ${f-11}q20-7 58 0l2 8q-26 5-60 1z`,'#8aa0b8');R(53,f-16,22,8,4,'#f7f5ee');return}
 const fr=['','#a8683a','#7a4a34','#5a2f2a','#e8b73d'][t],du=['','#5f8fd0','#d96f5f','#8f2f4a','#c9b6f5'][t];
 E(94,f+4,49,4,'#1a143033');
 if(t<4){R(47,f-(t===1?34:42),6,t===1?38:46,2,fr);if(t>1){R(47,f-44,9,34,4,t===3?'#8f2f4a':'#e7c9a4');for(let q=0;q<3;q++)C(51.5,f-37+q*9,1.1,'#1a143044')}R(136,f-18,5,22,2,fr);R(50,f-8,88,8,2,fr);R(50,f-8,88,2,1,lit(fr,.25))}
 else{glow(94,f-6,56,'#ffe9a3',.6);R(48,f-46,9,46,4,'#f7cf57');C(52.5,f-48,6,'#ffe48a');[[56,0,9],[70,3,11],[88,4,12],[106,4,12],[122,3,11],[135,0,9]].forEach(p=>C(p[0],f-6+p[1],p[2],'#ffffff'));[[62,5,8],[80,8,9],[98,8,9],[115,7,8]].forEach(p=>C(p[0],f-2+p[1]*.6,p[2],'#e8eefb'))}
 R(52,f-17,85,11,4,'#f4f1ea');D(`M72 ${f-19}Q100 ${f-24-t} 137 ${f-18}L138 ${f-5}Q104 ${f-1} 74 ${f-5}z`,du);D(`M72 ${f-19}Q78 ${f-20} 84 ${f-20.5}L85 ${f-4.5}Q78 ${f-4.5} 74 ${f-5}z`,lit(du,.35));
 if(t===2)D(`M112 ${f-20.5}l25 2.5 1 13-24 3z`,'#f2c14e');if(t===3){for(let q=0;q<4;q++)C(94+q*12,f-12,1.6,'#f2c14e')}
 R(54,f-24,22,9,4,'#fff');R(56,f-23,18,3,1.5,'#eef2f8');if(t>1)R(60,f-28,20,9,4,lit(du,.55));
 if(t===3){for(const x of[49,139]){R(x-2,y+42,4.5,f-y-40,2,fr);C(x+.2,y+40,3.4,'#f2c14e')}R(45,y+44,98,9,3,'#8f2f4a');for(let x=47;x<141;x+=8)C(x+4,y+53,4,'#8f2f4a');D(`M47 ${y+50}q14 34 3 58h-4zM141 ${y+50}q-12 30-3 52h4z`,'#a8405e')}
 if(t===4)[[60,-58],[84,-66],[112,-60],[132,-50]].forEach(([x,q],i)=>at(x,f+q,()=>D('M0-4L1-1 4 0 1 1 0 4-1 1-4 0-1-1z','#ffe48a'),1+.3*(i%2)))}
function fHot(y,t){const f=y+120;
 if(t===0){R(156,f-16,20,16,2,'#b98a5a');R(158,f-14,16,12,1,'#9a6f45');D(`M160 ${f-18}q-3-13 6-14 9 1 6 14z`,'#d9472b');R(163.5,f-35,5,5,1.5,'#8f2f22');return}
 if(t===1){R(150,f-26,32,24,4,'#d7dbe0');R(153,f-23,26,17,2,'#3a3440');for(let q=0;q<3;q++)R(155,f-20.5+q*5,22,2.4,1,'#ff8a3c');glow(166,f-14,22,'#ff8a3c',.35);R(153,f-3,4,4,1,'#5f6772');R(175,f-3,4,4,1,'#5f6772');return}
 if(t===2){R(146,f-36,40,31,3,'#f4f5f7');for(let q=0;q<7;q++)R(149+q*5.2,f-33,3,25,1.5,'#d3d8df');C(188,f-30,2.6,'#c9ced6');L([150,f-5,150,f+1],'#c9ced6',2);L([182,f-5,182,f+1],'#c9ced6',2);return}
 if(t===3){R(162,y+14,8,f-y-52,0,'#2b2733');R(148,f-42,36,38,4,'#38323f');R(148,f-42,36,4,2,'#57505f');R(153,f-34,26,20,3,'#1c1820');glow(166,f-22,20,'#ff9a3c',.7);L([152,f-4,150,f+2],'#2b2733',3);L([180,f-4,182,f+2],'#2b2733',3);R(188,f-9,12,5,2,'#8a5a34');R(189,f-14,10,5,2,'#a8683a');return}
 R(142,f-50,50,52,2,'#f3efe9');R(138,f-56,58,8,2,'#fffdf9');R(138,f-50,58,2,0,'#cfc6bd');for(const x of[145,184]){R(x,f-48,5,50,1,'#e2dbd2');L([x+1.5,f-46,x+3.5,f-20],'#c4b8ab',.7)}D(`M154 ${f+2}V${f-26}Q167 ${f-40} 180 ${f-26}V${f+2}z`,'#241c22');glow(167,f-10,24,'#ffab3c',.85);R(156,f-3,22,4,1.5,'#5a3a26');C(144,f-59,3,'#f2c14e');R(186,f-68,7,12,2,'#5fb0a5')}
function fSofa(y,t){const f=y+150;E(222,f+2,38,4,'#1a143033');
 if(t===0){L([198,f,232,f-34],'#a8683a',3);L([236,f,204,f-20],'#8a5230',3);D(`M200 ${f-9}Q214 ${f-8} 232 ${f-34}l5 2Q220 ${f-4} 202 ${f-5}z`,'#f7f3e8');D(`M206 ${f-8.5}Q218 ${f-10} 233 ${f-33}l1.5 .8Q219 ${f-8} 208 ${f-6.5}z`,'#3f8fd6');return}
 const col=['','#a88a5f','#4f9a94','#7d3f8f','#b8243c'][t],w=t===1?46:t===2?64:70,x=222-w/2,h=t===4?56:t===3?36:31;
 if(t===4){D(`M${x+6} ${f-6}V${f-46}Q${x+8} ${f-62} 222 ${f-66}Q${x+w-8} ${f-62} ${x+w-6} ${f-46}V${f-6}z`,'#e8b73d');C(222,f-66,5,'#ffe48a');C(222,f-66,2.6,'#d9472b');D(`M${x+12} ${f-8}V${f-44}Q${x+14} ${f-55} 222 ${f-58}Q${x+w-14} ${f-55} ${x+w-12} ${f-44}V${f-8}z`,col)}
 else{R(x+3,f-h,w-6,h-6,t===3?12:7,dim(col,.1));R(x+3,f-h,w-6,7,5,lit(col,.12))}
 if(t===3)for(let q=0;q<5;q++)C(x+13+q*11,f-h+11,1.4,dim(col,.4));
 if(t===4)for(let r=0;r<3;r++)for(let q=0;q<3+r%2;q++)C(222-10+q*10-(r%2)*5,f-48+r*10,1.3,'#f7cf57');
 R(x+7,f-17,w-14,10,4,lit(col,.12));if(t===2||t===3)L([222,f-16,222,f-8],dim(col,.22),1.3);
 for(const q of[x-1,x+w-9]){R(q,f-23,10,19,5,t===4?'#f2c14e':col);R(q+1,f-23,8,4,3,t===4?'#ffe48a':lit(col,.2))}
 for(const q of[x+4,x+w-8])R(q,f-5,4,6,1,t===4?'#c98f1c':'#4a3226');
 if(t===1){R(x+22,f-14,9,6,1,'#c4a677');L([x+30,f-30,x+33,f-26],'#6f5a3c',1)}if(t===2){at(x+16,f-20,()=>R(-6,-6,12,12,3,'#f2c14e'),1,.3)}if(t===3){at(x+17,f-20,()=>R(-6,-6,12,12,3,'#f7cf57'),1,.3);at(x+w-17,f-20,()=>R(-6,-6,12,12,3,'#e8a7c8'),1,-.3)}}
function fTel(y,t){
 if(t<2){wood(244,y+88,40,4);L([249,y+92,249,y+98],'#7a4a2a',2);L([279,y+92,279,y+98],'#7a4a2a',2)}
 if(t===0){R(251,y+72,27,16,3,'#a4552f');C(259,y+80,5,'#6d3320');for(let q=0;q<3;q++)L([256,y+78+q*2,262,y+78+q*2],'#d99a6a',.8);R(267,y+76,8,3,1,'#f7e6b8');C(269,y+83,1.7,'#f7e6b8');C(274,y+83,1.7,'#f7e6b8');L([274,y+72,283,y+59],'#8a8f98',1.2)}
 if(t===1){R(247,y+60,34,28,4,'#6b5a4a');R(250,y+63,23,20,5,'#7fb6c9');R(252,y+65,9,6,3,'#ffffff55');C(277,y+68,1.8,'#d8c8a8');C(277,y+74,1.8,'#d8c8a8');L([258,y+60,252,y+48],'#8a8f98',1.2);L([268,y+60,275,y+49],'#8a8f98',1.2)}
 if(t===2){R(238,y+48,50,32,2.5,'#1e1a26');R(240,y+50,46,27,1,'#4aa3d9');P([240,y+77,240,y+66,254,y+60,268,y+68,286,y+58,286,y+77],'#3f9a5a');C(276,y+57,3.5,'#ffe48a');R(243,y+92,40,8,2,'#5a4038')}
 if(t===3){R(228,y+32,66,50,3,'#15121c');R(230,y+34,62,45,1,'#2a2350');C(261,y+56,14,'#f29a5a');R(230,y+60,62,19,0,'#4a2f6b');for(let q=0;q<4;q++)R(236+q*14,y+62-q%2*6,9,17+q%2*6,0,'#2a1c44');R(233,y+88,56,12,2,'#2b2733');for(const x of[224,296])R(x-3,y+58,7,42,2,'#2b2733'),C(x+.5,y+68,2.3,'#5f5870'),C(x+.5,y+82,2.9,'#5f5870')}
 if(t===4){R(246,y+92,32,8,4,'#3a3450');E(262,y+92,14,3,'#7ff0e6');c.save();c.globalAlpha=.55;P([250,y+91,274,y+91,292,y+34,232,y+34],'#7ff0e644');c.restore();at(262,y+62,()=>{c.globalAlpha=.85;D('M-18 14Q-10-6 4-8T20-20Q16-2 6 2T-18 14z','#5fe3da');D('M-4-2L-14-16 2-10z','#a5f7f0');C(12,-11,1.6,'#fff');c.globalAlpha=1})}}
function fKit(y,t){const f=y+142,x=300;E(326,f+2,30,4,'#1a143033');
 if(t===0){R(x+8,f-20,34,20,2,'#b98a5a');for(let q=0;q<3;q++)L([x+10,f-15+q*6,x+40,f-15+q*6],'#8f6238',1.2);R(x+16,f-25,18,5,1.5,'#3f7fbf');C(x+25,f-27,4,'#4a4454');R(x+13,f-36,24,9,2,'#8a8f98');L([x+37,f-33,x+47,f-35],'#5f6772',2.5);return}
 if(t===1){R(x+4,f-38,42,38,3,'#ece7da');R(x+4,f-46,42,9,2,'#ddd6c6');for(let q=0;q<4;q++)C(x+11+q*9.3,f-42,2.2,'#5a5048');R(x+9,f-32,32,22,2,'#d2cab8');R(x+13,f-28,24,14,2,'#4a4038');R(x+12,f-34.5,26,2,1,'#8a8276');R(x+14,f-56,16,10,2,'#d9472b');R(x+12,f-57,20,2.5,1,'#a8321c');D(`M${x+6} ${f-8}l6 6M${x+38} ${f-14}l5 8`,null,'#b0a690',1);return}
 const cb=['','','#7fa8a0','#2f4f6b','#2b2733'][t],tp=['','','#f2efe8','#d8b48a','#f7f7fa'][t];
 if(t<4){R(x-4,f-40,56,40,2,cb);R(x-6,f-44,60,5,1.5,tp);for(let q=0;q<3;q++){R(x-1+q*17.5,f-35,15,30,1.5,lit(cb,.12));R(x+9+q*17.5,f-22,2,7,1,'#f2dca6')}
  if(t===2){R(x-4,y+30,56,26,2,cb);for(let q=0;q<3;q++)R(x-1+q*17.5,y+33,15,20,1.5,lit(cb,.12));R(x+6,f-47,18,4,1,'#c3c9d1');D(`M${x+15} ${f-47}v-9q0-4 5-4t5 4v2`,null,'#aab2bc',2);R(x+34,f-54,10,10,2,'#e2a21b')}
  else{P([x+4,y+20,x+44,y+20,x+50,y+42,x-2,y+42],'#c98f4a');R(x-3,y+42,54,4,1,'#a86f34');R(x+15,y+10,18,12,0,'#a86f34');R(x+6,f-37,36,33,2,'#8f2f2a');R(x+10,f-30,28,16,2,'#3a1c1c');for(let q=0;q<4;q++)C(x+12+q*8,f-34,1.9,'#f2dca6');for(let q=0;q<3;q++){L([x+4+q*20,y+46,x+4+q*20,y+53],'#6b4a32',1);C(x+4+q*20,y+57,4.5,['#c8743c','#8a8f98','#d98f4a'][q])}R(x+12,f-52,15,8,2,'#d8dde3');R(x+31,f-50,10,6,2,'#f2b632')}}
 else{R(x-6,f-42,60,42,3,cb);R(x-10,f-47,68,6,2,tp);R(x-10,f-43,68,1.5,0,'#cfd3dc');for(let q=0;q<3;q++){R(x-2+q*18.5,f-36,16,30,2,'#3b3548');L([x+1+q*18.5,f-32,x+11+q*18.5,f-32],'#f2c14e',1.6)}R(x+4,y+18,46,30,3,'#e8eaf0');R(x+8,y+22,38,22,2,'#30415c');C(x+27,y+33,7,'#5f86b0');L([x+27,y+4,x+27,y+18],'#c98f1c',1.5);for(const q of[8,27,46]){L([x+q,y+48,x+q,y+58],'#c98f1c',1);P([x+q-4,y+63,x+q+4,y+63,x+q+2,y+57,x+q-2,y+57],'#f7cf57')}R(x+6,f-59,14,12,3,'#c8743c');E(x+13,f-59,7,2,'#e89a5a');R(x+28,f-51,20,4,2,'#d8dde3');[[33,'#d9472b'],[38,'#f2b632'],[43,'#57b56c']].forEach(([q,k])=>C(x+q,f-53,3,k))}}
function rug(y,t){if(t>1){const col=['','','#c8654a','#3f6f8f','#5a2f5f'][t];P([150,y+138,284,y+138,300,y+157,132,y+157],col);P([156,y+140.5,278,y+140.5,291,y+154.5,142,y+154.5],lit(col,.22));P([162,y+142.5,272,y+142.5,282,y+152.5,152,y+152.5],col);if(t===4)for(let q=0;q<6;q++)P([170+q*18,y+144,176+q*18,y+147.5,170+q*18,y+151,164+q*18,y+147.5],'#f2c14e')}}
function fDec(y,t){rug(y,t);
 if(t===0){L([200,y+10,200,y+30],'#4a4038',1.3);R(197.5,y+29,5,4,1,'#4a4038');C(200,y+36,4,'#ffeaa0')}
 if(t===1){at(210,y+56,()=>{R(-13,-17,26,34,1,'#fdf6e4');R(-11,-15,22,22,0,'#e2475f');C(0,-4,7,'#ffd65a');R(-9,10,18,3,1,'#4a4038')},1,-.04)}
 if(t===2){plant(148,y+124,.9);at(212,y+54,()=>{R(-15,-12,30,24,1,'#a8683a');R(-12,-9,24,18,0,'#bfe0ea');P([-12,9,-12,2,-3,-4,4,2,12,-2,12,9],'#57a06a')})}
 if(t>=3){const g=t===4?'#e8b73d':'#4a3226';[[200,38,22,28,'#f2b632','#d9472b'],[221,34,14,18,'#7fb6c9','#fff'],[221,54,14,14,'#e27aa0','#5a2f5f'],[202,68,18,14,'#57a06a','#f7f3e8']].forEach(([x,q,w,h,a,b],i)=>{if(t===4&&i>1)return;if(t===3)x-=8;R(x-w/2-2,y+q-h/2-2,w+4,h+4,1,g);R(x-w/2,y+q-h/2,w,h,0,a);if(i%2)P([x-w/2,y+q+h/2,x,y+q-h/4,x+w/2,y+q+h/2],b);else C(x,y+q,Math.min(w,h)*.28,b)});plant(t===4?290:148,y+(t===4?132:124),t===4?1.05:1,1)}
 if(t>0){if(t===4){L([200,y+10,200,y+20],'#c98f1c',2);D(`M176 ${y+24}Q200 ${y+38} 224 ${y+24}`,null,'#e8b73d',2.5);[176,188,200,212,224].forEach((x,i)=>{const q=y+[24,28.5,30.5,28.5,24][i];R(x-1.5,q-7,3,7,1,'#fff8e8');E(x,q-9.5,1.8,3,'#ffd65a');C(x,q+5,1.8,'#cfeaf5')})}
  else{const x=t===3?140:200;L([x,y+10,x,y+20],'#4a4038',1.3);P([x-5,y+20,x+5,y+20,x+12,y+31,x-12,y+31],['','#e2a21b','#f7e6b8','#d9472b'][t]);C(x,y+32,3,'#fff3c4')}}}
const FF=[fBed,fKit,fSofa,fHot,fTel,fDec];
function windowAt(y,sky,dec,cold){R(72,y+30,54,50,2,'#fffdf6');c.save();c.beginPath();c.rect(76,y+34,46,42);c.clip();c.fillStyle=vg(y+34,y+76,sky[0],sky[1]);c.fillRect(76,y+34,46,42);if(sky[2])[[84,40],[96,46],[108,38],[116,52],[90,56]].forEach(p=>C(p[0],y+p[1],.9,'#fff'));P([76,y+76,76,y+66,86,y+66,86,y+60,95,y+60,95,y+68,104,y+68,104,y+57,113,y+57,113,y+65,122,y+65,122,y+76],sky[3]);c.restore();R(98,y+34,2.5,42,0,'#fffdf6');R(76,y+53,46,2.5,0,'#fffdf6');R(69,y+79,60,4,1,'#f0e8d8');
 if(dec>0){const k=['','#e2b04a','#e8c6b0','#8fa8c8','#8f2f4a'][dec];D(`M70 ${y+28}q8 26 1 52h-5V${y+28}zM128 ${y+28}q-8 26-1 52h5V${y+28}z`,k);L([63,y+28,135,y+28],dec===4?'#e8b73d':'#6b4a32',2.5)}}
function roomArt(p,u,k,sky){ /* draws one flat at 0,0, 334 x 164 */
 const y=0,wp=u.wp>=0?u.wp:defWp(p.i,k),t=u.f.map(tierOf),dt=t[5];
 const th=u.th&&THA[u.th];if(th)themeWall(u.th);else wallpaper(wp,50,y+10,290,104);const b=th?th.wall:WALLS[wp][0];
 P([28,y,50,y+10,50,y+114,28,y+160],dim(b,.24));P([362,y,340,y+10,340,y+114,362,y+160],dim(b,.32));P([28,y,362,y,340,y+10,50,y+10],lit(b,.55));
 const fl=th?th.floor:['#b08a66','#b98f62','#b57b48','#8f5636','#5f3a2e'][dt];P([50,y+114,340,y+114,362,y+160,28,y+160],vg(y+114,y+160,dim(fl,.1),fl));for(let q=0;q<=12;q++)L([50+q*24.2,y+114,28+q*27.8,y+160],dim(fl,.16),1);for(const[q,a]of[[122,.5],[132,.7],[145,.9]])L([50-(q-114)*.48,y+q,340+(q-114)*.48,y+q],dim(fl,.1),a);
 if(th&&th.floorA)th.floorA();R(50,y+110,290,5,0,lit(b,.6));
 windowAt(y,sky,dt);if(dt<2&&!th){D(`M250 ${y+10}l6 9-3 6 5 8M330 ${y+14}l-5 10 3 5`,null,dim(b,.3),1);if(dt<1)P([296,y+100,312,y+97,318,y+110,298,y+110],dim(b,.18))}
 if(dt===0){P([176,y+146,232,y+146,238,y+157,168,y+157],'#c98a5a');P([181,y+148,227,y+148,231,y+155,175,y+155],'#dca878');for(const[q,w]of[[70,20],[190,26],[262,18]])L([q,y+124+q%9,q+w,y+124+q%9],dim(fl,.2),1.4)}
 const furn=()=>{if(u.ten&&!th)hobbyWall(u.ten.hob,y,t[3]);fTel(y,t[4]);if(!th)fDec(y,dt);else rug(y,dt);fHot(y,t[3]);fKit(y,t[1]);fBed(y,t[0])};if(th)layer(390,164,furn,th.tint,th.a);else furn();
 const tr=u.ten&&u.ten.tr;if(tr==='green'){plant(292,y+130,.8,1);plant(70,y+34,.45);plant(184,y+122,.7)}
 if(th){layer(390,164,()=>fSofa(y,t[2]),th.tint,th.a);th.front()}else fSofa(y,t[2]);if(u.ten)hobbyFloor(u.ten.hob,y);if(!th&&u.f.filter(l=>l<10).length>3)boxes(y);
 if(tr==='drum')at(164,y+152,()=>{E(0,0,18,3,'#1a143033');C(0,-11,11,'#c8402f');C(0,-11,8.5,'#f7f3e8');R(-19,-20,11,10,2,'#c8402f');R(8,-20,11,10,2,'#c8402f');E(-13.5,-20,5.5,1.7,'#f7f3e8');E(13.5,-20,5.5,1.7,'#f7f3e8');L([-19,0,-19,-28],'#8a8f98',1);E(-19,-28,8,1.5,'#f2c14e');L([19,0,19,-31],'#8a8f98',1);E(19,-31,8,1.5,'#f2c14e')},.9);
 if(tr==='party')at(232,y+12,()=>{L([0,0,0,8],'#8a8f98',1);C(0,14,7,'#c3cdf0');for(let q=0;q<9;q++)R(-5+(q%3)*3.7,9+Math.floor(q/3)*3.7,2.8,2.8,.5,['#fff','#e27aa0','#7ff0e6','#8d9fd6'][q%4])})
 /* light and shade, so it reads as a real space */
 c.fillStyle=hg(28,362,'#1a14304a','#1a143000','#1a143000','#1a143052');c.fillRect(28,y,334,160);c.fillStyle=vg(y,y+46,'#1a143040','#1a143000');c.fillRect(28,y,334,46);c.fillStyle=vg(y+104,y+122,'#1a143000','#1a143038');c.fillRect(50,y+104,290,10);c.fillStyle=vg(y+114,y+126,'#1a143030','#1a143000');P([50,y+114,340,y+114,346,y+126,44,y+126],vg(y+114,y+126,'#1a14302e','#1a143000'));R(50,y+10,290,3,0,'#ffffff66')}
/* things that show what somebody's into */
function hobbyWall(h,y,ht){const x=ht===4?100:134,yy=y+(ht===4?24:52);if(ht===4){return}at(x,yy,()=>{wood(0,0,48,4);L([5,4,5,9],'#7a4a2a',2);L([43,4,43,9],'#7a4a2a',2);
 if(h==='books'){[['#d9472b',15],['#2f78c4',18],['#f2b632',14],['#3fa06a',17],['#8a5fbf',16],['#e27aa0',13],['#22304f',18]].forEach(([f,q],i)=>{R(3+i*5.4,-q,4.8,q,.8,f);R(3+i*5.4,-q+3,4.8,1.5,0,'#ffffff88')});at(44,-1,()=>R(-3,-14,5,14,1,'#c98f1c'),1,.25)}
 if(h==='music'){[8,21].forEach((q,i)=>{R(q-6,-14,13,14,1,['#e2475f','#2fa8c0'][i]);C(q+.5,-7,5,'#1b1726');C(q+.5,-7,1.7,'#ffd65a')});R(31,-11,14,11,2,'#5a4038');C(38,-5.5,3.8,'#22202c');C(38,-5.5,1.4,'#8a8f98')}
 if(h==='cooking'){[['#d9472b',4],['#f2b632',14],['#3fa06a',24]].forEach(([f,q])=>{R(q,-11,8,11,2,'#dfeef5');R(q,-7,8,7,2,f);R(q+.5,-13,7,3,1,'#8a5a34')});plant(40,0,.55,1)}
 if(h==='gaming'){for(const[a,b]of[[1,0],[2,1],[3,1],[4,1],[5,0],[0,2],[1,2],[3,2],[5,2],[6,2],[0,3],[1,3],[2,3],[3,3],[4,3],[5,3],[6,3],[1,4],[5,4],[0,5],[2,5],[4,5],[6,5]])R(4+a*2.8,-20+b*2.8,2.6,2.6,.3,'#7ff0a6');glow(14,-12,22,'#7ff0a6',.35);R(28,-9,17,9,3,'#e2475f');C(33,-4.5,1.6,'#fff');C(40,-5.5,1.2,'#ffd65a');C(42,-3,1.2,'#7ff0e6')}
 if(h==='plants'){plant(8,0,.6);plant(24,0,.5,1);plant(40,0,.62);D('M3 4q-3 12 2 18M44 4q4 9 0 15',null,'#3f9a5a',2);[[3,12],[5,20],[45,10],[44,18]].forEach(p=>E(p[0],p[1],3,2,'#57b56c'))}
 if(h==='sport'){for(const[q,z]of[[10,1],[25,1.25],[40,.9]])at(q,0,()=>{R(-4,-3,8,3,.5,'#5a3426');R(-1.2,-7,2.4,5,0,'#d99a0a');D('M-6-17H6Q6-7 0-6-6-7-6-17z','#ffc93d');E(0,-17,6,1.6,'#ffe9a3')},z)}
 if(h==='films'){R(3,-13,17,13,1.5,'#22202c');at(3,-13,()=>{R(0,-4,17,4,.5,'#22202c');for(let i=0;i<3;i++)P([1+i*6,-4,4+i*6,-4,2+i*6,0,-1+i*6,0],'#fff')},1,-.18);C(33,-9,9,'#8a8f98');C(33,-9,2,'#22202c');for(let i=0;i<5;i++)C(33+5.4*Math.cos(i*1.257),-9+5.4*Math.sin(i*1.257),2,'#22202c')}
 if(h==='crafts'){[['#e2475f',7],['#3fa7a0',19],['#f2b632',31]].forEach(([f,q])=>{C(q,-6,6,f);D(`M${q-4}-9q5 2 8 6M${q-5}-5q5 1 8 4`,null,lit(f,.4),1)});R(39,-9,7,9,1,'#c98a4a');L([41,-9,40,-17],'#8a5230',1.5);L([44,-9,46,-18],'#2f78c4',1.5)}})}
function hobbyFloor(h,y){at(279,y+154,()=>{E(0,0,13,2.4,'#1a143033');
 if(h==='books'){[['#2f78c4',20],['#e2475f',17],['#f2b632',19],['#3fa06a',15]].forEach(([f,w],i)=>{R(-w/2+(i%2),-4-i*4,w,4,1,f);R(-w/2+(i%2)+1,-2.8-i*4,w-2,1.2,0,'#fff')})}
 if(h==='music'){at(0,-14,()=>{E(0,5,8.5,8,'#c8653f');E(0,-4,6.5,6,'#c8653f');C(0,1,3,'#3a2018');R(-1.4,-31,2.8,28,.5,'#5a3426');R(-3,-37,6,8,1.5,'#3a2018');L([0,-30,0,8],'#f7e6b8',.7)},1,.1);L([-9,0,0,-13,9,0],'#5a5468',1.6)}
 if(h==='cooking'){D('M-12-10H12L9 0H-9z','#c98a4a');for(let i=0;i<4;i++)L([-9+i*6,-10,-7+i*5,0],'#a8683a',1);C(-6,-13,4,'#e2475f');C(2,-14,4.5,'#f2912e');C(8,-12,3.5,'#57b56c');at(-1,-14,()=>L([0,0,4,-10],'#f2dca6',3),1,.3)}
 if(h==='gaming'){D('M-15 0Q-17-15-3-18 11-20 14-6 15 0 12 0z','#8a4fd6');D('M-9-10Q-3-17 7-13',null,'#b98cf0',2.4);R(-5,-9,12,6,2.5,'#22202c');C(-1,-6,1,'#7ff0e6');C(4,-6,1,'#e2475f')}
 if(h==='plants'){R(-8,-12,16,12,2,'#c8653f');R(-9,-14,18,4,1.5,'#e07f55');R(-4,-38,8,26,4,'#3f9a5a');R(-12,-28,5,11,2.5,'#3f9a5a');R(-10,-21,8,4,2,'#3f9a5a');R(7,-32,5,10,2.5,'#57b56c');R(3,-26,7,4,2,'#57b56c');C(0,-39,3,'#f0568c')}
 if(h==='sport'){C(-3,-8,8,'#fff');P([-3,-12,.8,-9,-.6,-5,-5.4,-5,-6.8,-9],'#22304f');[[-10,-11],[4,-11],[-8,-2],[2,-2]].forEach(p=>C(p[0],p[1],1.6,'#22304f'));at(9,-3,()=>{R(-2.5,-28,5,28,2.5,'#e2475f');C(-3.5,-23,1.8,'#22304f');C(-3.5,-5,1.8,'#22304f')},1,.22)}
 if(h==='films'){P([-8,-18,8,-18,6,0,-6,0],'#fff');P([-8,-18,-4.5,-18,-3.5,0,-6,0],'#e2475f');P([-1.5,-18,2,-18,1.5,0,-1,0],'#e2475f');P([5,-18,8,-18,6,0,4,0],'#e2475f');[[-6,-20],[0,-22],[6,-20],[-3,-23],[3,-24]].forEach(p=>C(p[0],p[1],3.4,'#fff3c4'))}
 if(h==='crafts'){L([-10,0,-2,-36],'#a8683a',2);L([10,0,2,-36],'#a8683a',2);L([0,-4,0,-38],'#8a5230',2);R(-12,-33,24,22,1,'#fff');C(3,-26,4,'#ffc93d');P([-12,-11,-12,-17,-4,-23,4,-16,12,-20,12,-11],'#3fa7a0');R(-13,-11,26,3,1,'#a8683a')}})}
function boxes(y){at(156,y+151,()=>{E(0,0,18,2.8,'#1a143033');R(-15,-15,28,15,1,'#c99a62');R(-15,-15,28,4,1,'#ddb27c');R(-3,-15,5,15,0,'#e8cfa0');T('BITS',-9,-5,5.5,'#7a5230');at(1,-15,()=>{R(-9,-10,17,10,1,'#b98a55');R(-9,-10,17,3,1,'#cfa36b')},1,.06)})}

/* ---------- treasures, 64 x 64 ---------- */
const TRE=[
()=>{P([14,24,32,8,50,24],'#7a4a2a');R(18,22,28,30,3,'#a8683a');C(32,36,9,'#fff8e6');L([32,36,32,30],'#22304f',2);L([32,36,36,38],'#22304f',2);R(27,16,10,7,1,'#3a2418');at(32,18,()=>{E(0,0,4,3,'#f2c14e');P([3,-1,8,0,3,1.5],'#e2475f')});L([25,52,25,60],'#8a8f98',1.5);L([39,52,39,57],'#8a8f98',1.5);C(25,60,2.5,'#c98f1c')},
()=>{L([32,34,32,56],'#c98f1c',3);E(32,57,11,3,'#a8761a');P([22,12,42,12,50,34,14,34],'#d9566f');P([22,12,30,12,26,34,14,34],'#ec8297');for(let x=15;x<50;x+=4)L([x,34,x,40],'#f2c14e',1.8);glow(32,38,22,'#ffe9a3',.4)},
()=>{E(32,40,15,18,'#8a6242');E(32,44,9,12,'#c9a27a');P([19,26,18,12,28,20],'#8a6242');P([45,26,46,12,36,20],'#8a6242');for(const x of[26,38]){C(x,26,6.5,'#fff3d6');C(x,26,3.4,'#22304f');C(x+1,25,1.1,'#fff')}P([30,30,34,30,32,35],'#f2b632');L([22,60,42,60],'#6b4a32',4);for(const x of[27,37])L([x,56,x,60],'#f2b632',2.5)},
()=>{R(14,40,34,16,3,'#8a4a2a');R(14,40,34,4,2,'#a8653a');E(31,40,14,4,'#22202c');D('M34 38Q40 30 38 22L58 6Q62 22 48 28 42 32 36 39z','#e8b73d');D('M38 22L58 6Q54 16 44 25z','#ffe08a')},
()=>{D('M6 32Q6 20 18 20H44Q50 20 52 27H60V37H52Q50 44 44 44H18Q6 44 6 32z','#bfe4f088');E(28,39,18,4,'#5f9fd0');P([16,37,40,37,36,42,20,42],'#8a4a2a');L([28,37,28,23],'#6b4a32',1.6);P([29,24,29,35,39,35],'#fff');P([27,26,27,35,19,35],'#f7ead2');R(58,28,4,8,1,'#c98a4a');D('M12 25Q20 22 34 22.5',null,'#ffffffcc',2);R(14,46,5,8,1,'#a8683a');R(40,46,5,8,1,'#a8683a')},
()=>{L([14,56,46,14],'#a8683a',4);L([50,56,22,26],'#8a5230',4);D('M18 46Q34 46 46 14l4 3Q42 50 20 51z','#fff');for(let q=0;q<3;q++)D(`M${22+q*8} ${47.5-q*4}l3 3`,null,'#e2475f',4);C(48,14,3,'#f2c14e')},
()=>{R(14,8,36,48,4,'#8f2f4a');R(18,12,28,22,2,'#22304f');at(32,34,()=>{C(0,-8,6,'#f2c29b');D('M-8-9Q-6-19 0-19T8-9Q0-13-8-9z','#5a3a78');C(0,-14,1.5,'#ffd65a');D('M-9 0Q0-6 9 0z','#5a3a78')});C(32,33,5,'#a8f0ff');C(30.5,31.5,1.6,'#fff');R(20,38,24,7,1.5,'#f2c14e');R(24,41,16,1.6,.5,'#8a5a14');R(18,48,28,4,1,'#6d2238');T('?',32,52,0,'#fff')},
()=>{D('M24 20Q24 8 32 8T40 20L38 44H26z','#fff3c4');D('M27 20Q27 12 31 11L30 42H28z','#fff');glow(32,24,26,'#ffe48a',.6);R(24,44,16,12,2,'#c98f1c');for(let q=0;q<3;q++)L([24,47+q*3.4,40,46+q*3.4],'#8a5a14',1.5);C(32,58,3,'#5a5468')},
()=>{D('M10 54Q32 64 54 54',null,'#8a4a2a',4);L([22,40,18,55],'#a8653a',4);L([42,40,46,55],'#a8653a',4);D('M14 26Q16 14 24 14L28 26H46Q50 26 50 34 50 42 40 42H24Q18 42 20 30L12 32z','#f7f3ea');D('M24 12Q32 16 30 26',null,'#e2475f',4);C(20,21,1.6,'#22304f');R(28,23,12,9,2,'#e2475f');D('M50 28q8 0 6 12',null,'#e2b04a',4)},
()=>{R(14,10,36,46,3,'#7d3f8f');R(14,10,7,46,3,'#5a2a6a');R(25,16,20,14,1,'#f2dca6');for(let q=0;q<3;q++)L([28,20+q*3.5,42,20+q*3.5],'#a8763a',1);R(40,32,14,13,3,'#f2c14e');D('M43 32v-4q0-4 4-4t4 4v4',null,'#c98f1c',2.5);C(47,38,2,'#5a3a14')},
()=>{D('M12 46L8 20 20 30 32 12 44 30 56 20 52 46z','#c9a24a');D('M32 12L44 30 56 20 52 46H36z','#a8822f');R(12,44,40,8,2,'#8a6a24');for(const[x,y]of[[8,19],[32,11],[56,19]])C(x,y,3,'#e2475f');[[24,40],[41,36],[18,33]].forEach(p=>C(p[0],p[1],2.4,'#5a4414'))},
()=>{R(10,34,44,20,3,'#3f8f8a');R(10,34,44,5,2,'#63b5ae');P([12,34,16,14,52,14,54,34],'#2c6a68');R(18,17,32,14,1,'#f7d9e2');at(33,30,()=>{C(0,-14,3.5,'#f2c29b');D('M-7 0Q0-14 7 0z','#fff');L([-3,-8,-9,-13],'#f2c29b',1.8);L([3,-8,9,-13],'#f2c29b',1.8)});L([54,44,60,44,60,38],'#c98f1c',2.5)},
()=>{R(8,6,48,52,3,'#c98f1c');R(12,10,40,44,1,'#4a6a5f');D('M34 54Q20 52 22 42 26 36 32 36 30 24 32 18 38 12 42 20 42 30 40 36 48 42 44 54z','#fff');P([42,18,51,21,42,24],'#f2a02e');C(38,19,1.6,'#22304f');P([30,38,38,38,34,41.5],'#e2475f')},
()=>{D('M12 50Q10 40 24 38 30 34 30 16L44 14Q46 32 44 42 42 52 34 52z','#f2f0ec');D('M36 15L44 14Q46 32 44 42 42 52 34 52 38 40 36 15z','#d3cfd6');for(let q=0;q<4;q++)C(13+q*4.4,45-q*1.4,3.1-q*.2,'#f7f5f1');R(8,52,44,6,2,'#a8a2b0');E(37,15,7,2.5,'#e2dee4')},
()=>{D('M6 24H46Q56 24 56 34V44Q56 56 50 56T44 46V38Q44 36 40 36H6z','#f2b632');D('M44 38V46Q44 56 50 56T56 44V38z','#d9951c');for(let q=0;q<8;q++)L([10+q*4.6,24,10+q*4.6,q%2?28:31],'#7a5210',1.4);E(50,58,7,2,'#f2b632')},
()=>{R(18,14,28,34,2,'#8a5a1c');R(18,14,28,34,2,'#c98f1c');R(23,19,18,24,1,'#2a1f1a');at(32,40,()=>{C(0,-9,4.6,'#e2b48a');E(0,-14,7.5,2.6,'#4a3226');D('M-8 3Q-6-5 0-5T8 3z','#5a3a28');D('M-4-5Q0-2 4-5V-3Q0 0-4-3z','#f2ead8')});L([22,54,42,54],'#22304f',1);T('actual size',32,59,7,'#22304f')},
()=>{E(28,40,19,16,'#c8693a');E(28,34,19,6,'#e8935f');E(28,34,14,4,'#8a3f1f');L([46,33,62,22],'#5a3a26',5);D('M14 42q2 8 9 10',null,'#f2b18a',3)},
()=>{L([24,10,40,42],'#c3cbd6',5);L([40,10,24,42],'#aab4c2',5);C(32,26,2.5,'#5a5468');for(const x of[21,43]){c.beginPath();c.ellipse(x,49,7,9,x<32?.3:-.3,0,TAU);c.strokeStyle='#e2475f';c.lineWidth=5;c.stroke()}},
()=>{D('M48 28q12-2 11 9t-14 8',null,'#5fa8c8',4);D('M14 34L4 24l3-3 11 8z','#5fa8c8');E(32,40,19,17,'#7fc4e0');E(32,25,11,3.5,'#5fa8c8');C(32,20,3.5,'#f2c14e');C(26,38,2.4,'#22304f');C(38,38,2.4,'#22304f');D('M27 45q5 5 10 0',null,'#22304f',2);E(22,43,3,2,'#f29ab0');E(42,43,3,2,'#f29ab0')},
()=>{L([38,8,30,40],'#4a3f5a',5);E(26,46,14,10,'#4a3f5a');E(26,43,11,6,'#8fe05f');C(22,42,2,'#d8ffb0');C(30,44,1.4,'#d8ffb0');glow(26,40,24,'#8fe05f',.5);C(38,9,3,'#e2475f')},
()=>{for(const x of[16,40]){D(`M${x-10} 40Q${x-12} 26 ${x} 26 ${x+14} 26 ${x+14} 40z`,'#5f7fe0');E(x-1,31,6,4,'#f7f3ea');R(x-10,40,24,4,2,'#22304f');E(x+2,50,11,3,'#7ff0e688');glow(x+2,49,14,'#7ff0e6',.5)}},
()=>{R(27,8,10,8,2,'#a8683a');D('M28 15H36V24Q48 28 48 42T32 58 16 42 28 24z','#bfe4f0aa');D('M18 38Q32 32 46 38 48 57 32 57T18 38z','#b98cf0');T('TUE',32,47,10,'#fff');D('M22 32q2-3 6-5',null,'#fff',2)},
()=>{R(8,24,16,18,4,'#c3cbd6');C(26,33,6,'#8a93a3');R(26,28.5,20,9,3,'#e8ecf2');C(48,33,5,'#8a93a3');for(const q of[-6,0,6])L([51,33+q*.5,59,33+q],'#c3cbd6',3);R(12,28,8,3,1,'#5fe0a0');R(12,34,8,3,1,'#e2475f');E(50,16,13,3,'#d8dde6');D('M44 15Q50 6 56 15z','#f2c14e')},
()=>{D('M12 40Q8 24 22 18 38 8 50 22 60 36 48 48 34 60 20 52 14 48 12 40z','#c9c4d6');D('M50 22Q60 36 48 48 34 60 20 52 40 50 44 38 48 28 50 22z','#a39db5');[[26,30,5],[38,26,3.4],[34,42,4.4],[22,42,3]].forEach(p=>{C(p[0],p[1],p[2],'#8f88a5');C(p[0]+.8,p[1]+.8,p[2]*.75,'#aaa3bd')})}];
/* little pictures for lists, as data URLs so each is drawn once */
const pics=new Map();
function pic(key,w,h,f,k=3){if(!pics.has(key)){const cv=document.createElement('canvas');cv.width=w*k;cv.height=h*k;const o=c;c=cv.getContext('2d');c.scale(k,k);f();c=o;pics.set(key,cv.toDataURL())}return pics.get(key)}
const trePic=i=>pic('t'+i,64,64,()=>TRE[i]());
const CROP=[[44,78,102],[296,66,88],[182,82,80],[134,62,64],[222,26,80],[160,8,82]];
const itemPic=(i,t)=>pic('i'+i+t,60,60,()=>{const[x,y,w]=CROP[i];c.fillStyle=vg(0,60,['#fff3d8','#e3f0fb','#e6f6ea','#f1e8fb','#ffefc2'][t],['#fbe2b4','#c8e0f6','#c6e8cf','#dccaf4','#ffd977'][t]);c.fillRect(0,0,60,60);c.scale(60/w,60/w);c.translate(-x,-y);FF[i](0,t)});
const facePic=(l,st,m=1,w=70,h=80)=>{const key='f'+JSON.stringify(l)+st+m+w+h;if(!pics.has(key)){const cv=document.createElement('canvas');cv.width=w*3;cv.height=h*3;portrait(cv,l,st,m);pics.set(key,cv.toDataURL());if(pics.size>260)pics.delete(pics.keys().next().value)}return pics.get(key)};
const facPic=(id,k)=>pic('fac'+id+k,112,76,()=>{if(k==='cellar')cellarArt(id,112,76,1);else if(k==='ground'){const p=newProp(0);p.fac.ground={id,l:1};c.scale(.7,.7);c.translate(-222,-17);groundArt(p);groundLive(p,0,1)}else{c.fillStyle=vg(0,76,'#8fcdf0','#dff1fb');c.fillRect(0,0,112,76);const p=newProp(0);p.fac.roof={id,l:1};c.scale(.5,.5);c.translate(-86,140);roofLive(p,0,1,0)}});
const wallPic=i=>pic('w'+i,60,60,()=>wallpaper(i,0,0,60,60));
const propPic=i=>pic('pp'+i,100,104,()=>{const P0=PROPS[i],h=Math.min(76,38+i*8);P([8,84,50,63,92,84,50,105],'#cfe0b8');iso(50,84,27,h,P0.wall,{roof:P0.trim});iso(50,84-h,9,9,P0.trim,{win:0});tree(84,88,.8);tree(17,90,.7)});
const silPic=l=>pic('sp'+l.hr+l.hat+l.beard,70,80,()=>{c.fillStyle=vg(0,80,'#c9c0de','#a79cc4');c.fillRect(0,0,70,80);const k=c,o=document.createElement('canvas');o.width=210;o.height=240;c=o.getContext('2d');c.scale(3,3);person(l,35,80+(l.hat==='top'?46:38),1.78,{noshadow:1});c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#4a3f6b';c.fillRect(0,0,210,240);c=k;c.drawImage(o,0,0,70,80);T('?',35,50,26,'#c9c0de')});
const treSil=i=>pic('ts'+i,64,64,()=>{const k=c,o=document.createElement('canvas');o.width=o.height=192;c=o.getContext('2d');c.scale(3,3);TRE[i]();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#8a6a4a';c.fillRect(0,0,192,192);c=k;c.globalAlpha=.55;c.drawImage(o,0,0,64,64);c.globalAlpha=1});
