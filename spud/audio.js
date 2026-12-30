/* Sound, music and vibration. Everything is synthesised, so there are no files to license */
let ac,mg,nextNote=0,step=0;
const wake=()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume()}catch(e){}return ac};
function tone(a,b,d,v,type,t,out){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(a,t);if(b!==a)o.frequency.exponentialRampToValueAtTime(b,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.02)}
const beep=(a,b,d=.09,v=.12,type='sine',at=0)=>{if(S.mute||!wake())return;try{tone(a,b,d,v,type,ac.currentTime+at,ac.destination)}catch(e){}};
let combo=0,comboT=0;
const snd={
 tap:i=>{const n=Date.now();combo=n-comboT<420?Math.min(combo+1,12):0;comboT=n;const k=2**(combo/24);beep((250+i*60)*k,(500+i*80)*k,.08,.11)},
 buy:()=>{beep(420,640,.08);beep(640,960,.1,.12,'sine',.07)},
 coin:()=>{beep(980,990,.05,.05,'triangle');beep(1310,1320,.12,.05,'triangle',.05)},
 big:()=>[392,494,587,784].forEach((n,k)=>beep(n,n*1.02,.2,.13,'triangle',k*.09)),
 huge:()=>[262,330,392,523,659,784,1047].forEach((n,k)=>beep(n,n*1.02,.32,.13,'triangle',k*.1)),
 roll:()=>[0,1,2,3,4,5].forEach(k=>beep(180+k*40,240+k*50,.07,.09,'sine',k*.08)),
 no:()=>beep(200,140,.1,.08)};
/* a bouncy 16 bar loop, in a different key at each location */
const CH=[[0,4,7],[9,12,16],[5,9,12],[7,11,14],[0,4,7],[4,7,11],[5,9,12],[7,11,17]],LEAD=[7,-1,12,-1,9,7,-1,4,-1,7,9,-1,12,-1,14,-1,16,-1,14,12,-1,9,-1,7,-1,9,-1,12,7,-1,-1,-1];
function music(){
 if(!S.music||!ac||ac.state!=='running'||document.hidden){nextNote=0;return}
 if(!mg){mg=ac.createGain();mg.gain.value=.5;mg.connect(ac.destination)}
 if(!nextNote||nextNote<ac.currentTime-.2)nextNote=ac.currentTime+.06;
 const rush=S.rush>0||S.hot>0,len=rush?.115:.145,key=[0,3,-2,5,-4,2][S.fr%6],hz=n=>130.81*2**((n+key)/12);
 while(nextNote<ac.currentTime+.35){const b=Math.floor(step/8)%8,c=CH[b],s=step%8,t=nextNote+(step%2?len*.18:0);
  if(s===0||s===3||s===6)tone(hz(c[0]-12),hz(c[0]-12),.22,.16,'triangle',t,mg);
  if(s===2||s===6)c.forEach(n=>tone(hz(n+12),hz(n+12),.09,.028,'triangle',t,mg));
  const l=LEAD[(step+(Math.floor(step/64)%2?16:0))%32];if(l>=0&&Math.floor(step/64)%4!==3)tone(hz(l+12),hz(l+12)*1.01,.13,.05,'sine',t,mg);
  if(s%2===1)tone(5200,3000,.02,.008,'square',t,mg);
  step++;nextNote+=len}}
const buzz=k=>{if(!S.buzz)return;try{if(window.Native)Native.buzz(k);else navigator.vibrate&&navigator.vibrate({tap:8,buy:14,big:[18,40,30]}[k])}catch(e){}};
