// Ce que l'application consomme : processeur et mémoire, selon ce qu'elle fait (utile pendant un jeu)
const {lancer,z}=require('./commun.js'),{app}=require('electron');
lancer('conso',async({w,c,J})=>{
 await z(6000);const mes=async(nom,t=5000)=>{app.getAppMetrics();await z(t);const l=app.getAppMetrics(),o={};let cpu=0,mem=0;for(const p of l){const n=p.type==='Utility'?p.serviceName?.split('.').pop()||'Utility':p.type;o[n]=(o[n]||0)+p.cpu.percentCPUUsage;cpu+=p.cpu.percentCPUUsage;mem+=p.memory.workingSetSize}console.log(nom.padEnd(34),'processeur',cpu.toFixed(1)+' %','mémoire',Math.round(mem/1024)+' Mo',Object.entries(o).map(([k,v])=>k+' '+v.toFixed(1)).join(', '))};
 const im=()=>J(`new Promise(r=>{let n=0;const t=performance.now(),f=()=>{n++;performance.now()-t<1000?requestAnimationFrame(f):r(n+' images/s, animations '+document.getAnimations().filter(a=>a.playState==='running').length)};requestAnimationFrame(f)})`);
 console.log(await J(`$('ds').textContent`),await im());
 await mes('au repos, fenêtre visible');w.minimize();await z(500);await mes('au repos, fenêtre réduite');w.restore();await z(500);
 await J(`mode('fond');document.querySelectorAll('.tuile')[0].click();1`);await z(5000);console.log(await J(`$('e1').textContent`),await im());await mes('scène, fenêtre visible');w.minimize();await z(500);await mes('scène, fenêtre réduite');w.restore();
 await J(`mode('sons');1`);await z(1500);await mes('scène, page des sons');await J(`document.querySelector('#stop').click();1`);await z(1500);await mes('après Stop');
},{max:70000});
