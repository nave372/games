/* Sound, music and vibration, all synthesised */
let ac,mg,nextNote=0,step=0;
const wake=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume()}catch(e){}return ac};
function tone(a,b,d,v,type,t,out){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(a,t);if(b!==a)o.frequency.exponentialRampToValueAtTime(b,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.03)}
const beep=(a,b,d=.09,v=.12,type='sine',at=0)=>{if(S.mute||!wake())return;try{tone(a,b,d,v,type,ac.currentTime+at,ac.destination)}catch(e){}};
let cmb=0,cmbT=0;
const snd={
 tap:()=>beep(520,640,.05,.07),
 coin:()=>{const n=Date.now();cmb=n-cmbT<500?Math.min(cmb+1,12):0;cmbT=n;const k=2**(cmb/12);beep(988*k,988*k,.06,.06,'triangle');beep(1318*k,1318*k,.16,.06,'triangle',.06)},
 buy:()=>{const n=Date.now();cmb=n-cmbT<420?Math.min(cmb+1,16):0;cmbT=n;const k=2**(cmb/24);beep(392*k,523*k,.07,.1);beep(587*k,784*k,.09,.09,'sine',.05)},
 big:()=>[523,659,784,1047].forEach((n,k)=>beep(n,n*1.01,.22,.11,'triangle',k*.08)),
 huge:()=>[392,523,659,784,1047,1319,1568].forEach((n,k)=>beep(n,n*1.01,.36,.12,'triangle',k*.09)),
 heart:()=>{beep(659,660,.12,.08,'sine');beep(988,990,.25,.08,'sine',.1)},
 door:()=>{beep(784,780,.22,.1,'triangle');beep(622,620,.35,.1,'triangle',.2)},
 talk:p=>beep(200+p*30+Math.random()*60,190+p*30,.035,.045,'triangle'),
 gavel:()=>{beep(220,90,.09,.22,'square');beep(180,70,.12,.16,'square',.13)},
 hit:()=>beep(300,120,.08,.14,'square'),no:()=>beep(200,140,.12,.08),
 cash:()=>{[0,1,2,3,4].forEach(k=>beep(1200+k*140,1300+k*140,.05,.06,'triangle',k*.045));beep(2093,2093,.3,.07,'sine',.25)}};
const CH=[[0,4,7,11],[9,12,16,19],[2,5,9,12],[7,11,14,17],[4,7,11,14],[9,13,16,19],[2,5,9,12],[7,10,14,17]],MEL=[16,-1,-1,14,-1,12,-1,-1,11,-1,12,-1,-1,-1,7,-1,14,-1,-1,12,-1,9,-1,-1,11,-1,-1,7,-1,-1,-1,-1];
function music(){
 if(!S.music||!ac||ac.state!=='running'||document.hidden){nextNote=0;return}
 if(!mg){mg=ac.createGain();mg.gain.value=.42;mg.connect(ac.destination)}
 if(!nextNote||nextNote<ac.currentTime-.2)nextNote=ac.currentTime+.06;
 if(DU)return battle();const n=nightK(),len=S.pdt>0?.1:S.boost>0?.15:.19+n*.03,key=[0,-3,2,-5,4,-1][S.city%6],hz=q=>130.81*2**((q+key)/12);
 while(nextNote<ac.currentTime+.4){const b=Math.floor(step/8)%8,ch=CH[b],s=step%8,t=nextNote+(step%2?len*.3:0),sec=Math.floor(step/64)%4;
  if(s===0)tone(hz(ch[0]-12),hz(ch[0]-12),.5,.17,'triangle',t,mg);if(s===4)tone(hz(ch[2]-24),hz(ch[2]-24),.4,.15,'triangle',t,mg);if(s===7)tone(hz(ch[0]-13),hz(ch[0]-13),.14,.1,'triangle',t,mg);
  if(s===2||s===5)ch.slice(1).forEach((q,i)=>tone(hz(q+12),hz(q+12),s===2?.32:.18,.022,'sine',t+i*.012,mg));
  const m=MEL[(step+(sec%2?16:0))%32];if(m>=0&&sec!==3&&(n<.6||step%2===0))tone(hz(m+12),hz(m+12),.34,.042,'sine',t,mg);
  if(n<.7){if(s%2===0)tone(7000,5200,.025,.006,'square',t,mg);if(s===4)tone(1800,900,.05,.012,'triangle',t,mg)}
  step++;nextNote+=len}}
/* quicker and moodier, for showdowns */
function battle(){const len=.145,hz=q=>110*2**(q/12),B=[0,0,8,8,5,5,7,7],M=[12,-1,15,12,-1,19,17,15,12,-1,15,17,-1,15,11,-1];while(nextNote<ac.currentTime+.4){const s=step%8,b=B[Math.floor(step/8)%8],t=nextNote;tone(hz(b-(s%2?0:12)),hz(b-(s%2?0:12)),.13,.13,'triangle',t,mg);if(s===0||s===3||s===6)[0,3,7].forEach((q,i)=>tone(hz(b+q+12),hz(b+q+12),.12,.024,'square',t+i*.005,mg));const m=M[step%16];if(m>=0&&Math.floor(step/32)%2)tone(hz(m+(b>6?0:b%3)),hz(m+(b>6?0:b%3)),.2,.045,'sine',t,mg);if(s%4===0)tone(150,50,.1,.16,'sine',t,mg);if(s%4===2)tone(1900,700,.06,.02,'square',t,mg);tone(7000,5200,.02,.005,'square',t,mg);step++;nextNote+=len}}
const buzz=k=>{if(S.buzz)try{navigator.vibrate&&navigator.vibrate({tap:8,buy:12,big:[16,40,28]}[k])}catch(e){}};
