/* Payday, building ranks, money titles and lucky rent. No page code */
FEAT.payday=4;
const PDM=5,PDT=20,PDW={col:.006,up:.004,fix:.09,mv:.06,ht:.02,au:.12,ev:.07,srv:.015,rush:.12,duel:.2,catch:.09,cs:.2,pet:.01,shift:.15,shl:.004};
const freshPay=()=>({pd:0,pdt:0,pdn:0,pdb:0,pdh:0,rk:{},rich:0});
/* anything that's only for a little while, so prices and prizes aren't worked out from it */
const tmpM=()=>(S.boost>0?2:1)*(S.pdt>0?PDM:1);
function pdFill(x){if(!on('payday')||S.pdt>0||S.pd>=1)return;S.pd=Math.min(1,S.pd+x);if(S.pd>=1)ev.push(['payready'])}
function payday(){if(S.pd<1||S.pdt>0)return false;S.pd=0;S.pdt=PDT;S.pdn=0;S.pdb=0;return true}
/* every tap while it's on */
function pdTap(){if(!(S.pdt>0))return 0;S.pdn++;const x=rentInc()*(.5+Math.min(1,S.pdn*.01));earn(x);return x}
function payTick(dt){if(S.pdt>0){S.pdt=Math.max(0,S.pdt-dt);if(!S.pdt){S.pdh=Math.max(S.pdh,S.pdb);ev.push(['payend',S.pdb,S.pdn])}}}
/* how well the worst flat in a building's furnished decides its rank. You keep it until you leave the city */
const RANK=[{n:'Bronze',l:10,c:'#e08a4a'},{n:'Silver',l:25,c:'#cfe0f2'},{n:'Gold',l:50,c:'#ffc93d'},{n:'Ruby',l:75,c:'#ff4d6d'},{n:'Emerald',l:100,c:'#2fe08a'},{n:'Diamond',l:150,c:'#6fe6ff'},{n:'Neon',l:200,c:'#ff5fd2'},{n:'Cosmic',l:300,c:'#b18cff'}];
const rkLow=p=>p.units.every(u=>u.open)?Math.min(...p.units.map(avgLv)):0,rkNow=p=>RANK.filter(r=>rkLow(p)>=r.l).length,rkOf=p=>S.rk[p.i]||0,rkM=p=>1+.5*rkOf(p);
/* richer than you've ever been */
const RICH=['','Thousandaire','Millionaire','Billionaire','Trillionaire','Quadrillionaire','Quintillionaire','Sextillionaire','Septillionaire','Octillionaire','Nonillionaire','Decillionaire','Undecillionaire','Duodecillionaire','Tredecillionaire'];
const richN=x=>x<1e3?0:Math.min(RICH.length-1,Math.floor(Math.log10(x)/3+1e-9));
function glowTick(dt){if(on('payday'))pdFill(dt/600);for(const p of owned()){const r=rkNow(p);if(r>rkOf(p)){S.rk[p.i]=r;cgen++;addXp(15*r);pdFill(.25);ev.push(['rank',p.i,r])}}const r=richN(S.life);if(r>S.rich){S.rich=r;ev.push(['rich',r,addGems(4+2*r)])}}
/* now and then, rent you collect yourself comes in at ten times what it should be */
const LUCK=.03;
function lucky(x,p,u){if(!on('payday')||rnd()>=LUCK)return x;ev.push(['lucky',x*10,p.i,p.units.indexOf(u)]);pdFill(.1);return x*10}
function cleanPay(r,o){if(!r)return r;const fin=Number.isFinite,k0=r.rk&&typeof r.rk==='object'&&!Array.isArray(r.rk)?r.rk:{};r.pd=clamp(r.pd,0,1);r.pdt=clamp(r.pdt,0,PDT);r.pdn=Math.max(0,r.pdn|0);r.rk={};r.props.forEach(p=>{if(p){const n=clamp(k0[p.i]|0,0,RANK.length),z='rk'in o?n:rkNow(p);if(z)r.rk[p.i]=z}});r.rich='rich'in o?clamp(r.rich|0,0,RICH.length-1):richN(r.life);return r}
