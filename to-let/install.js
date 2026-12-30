/* Home screen version only: offline cache, and a how-to for people who open it in the browser */
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
{const app=navigator.standalone||matchMedia('(display-mode:standalone)').matches,ios=/iPhone|iPad|iPod/.test(navigator.userAgent);
if(!app&&ios){const d=document.createElement('div');d.id='a2hs';d.innerHTML='<b>Put it on your home screen</b><p style="margin:0">Tap Share <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1"/></svg> then <b>Add to Home Screen</b>, and open it from there. It runs full screen and works offline. That copy keeps its own save.</p>';document.getElementById('title').append(d);d.addEventListener('click',e=>e.stopPropagation())}
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}}
