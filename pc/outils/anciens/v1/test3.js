// Joue chaque son de l'application livrée, un par un. PART=a|b (sons intégrés) ou n1|n2 (vrais fichiers d'Internet)
const {app,BrowserWindow,session}=require('electron'),fs=require('fs'),P=process.env.PART,S='/tmp/claude-0/s/030500048425/scratchpad/';
app.commandLine.appendSwitch('use-fake-device-for-media-stream');app.setPath('userData',S+'u3'+P+Date.now());
process.on('unhandledRejection',e=>{console.log('REJET',e);app.exit(1)});setTimeout(()=>{console.log('TROP LONG');app.exit(1)},80000);
const WEB=require('./web.json');let F=[];if(P[0]==='n'){const I=S+'net/ion/package/sounds/',M=S+'net/mdn/';F=[...fs.readdirSync(I).filter(f=>f.endsWith('.mp3')).sort().map(f=>I+f),...['audio-basics/outfoxing.mp3','multi-track/drums.mp3','multi-track/horns.mp3','voice-change-o-matic/audio/concert-crowd.mp3','step-sequencer/dtmf.mp3','audio-param/viper.ogg','audio-buffer-source-node/loop/rnb-lofi-melody-loop.wav'].map(f=>M+f)];F=F.filter((_,i)=>i%2==(P==='n1'?0:1));if(P==='n1')F.push('ABIME/abime.mp3')}
const by=Object.fromEntries(F.map(f=>[f.split('/').pop(),f]));
app.whenReady().then(()=>session.defaultSession.protocol.handle('https',r=>{const n=new URL(r.url).pathname.split('/').pop();return n==='abime.mp3'?new Response('<html>pas un son</html>'):by[n]?new Response(fs.readFileSync(by[n])):WEB[r.url]?new Response(fs.readFileSync('/home/user/soundboard/'+WEB[r.url])):new Response('',{status:404})}));
require('/home/user/soundboard-pc/dist/Ma soundboard-win32-x64/resources/app.asar/main.js');
app.whenReady().then(async()=>{const c=BrowserWindow.getAllWindows()[0].webContents,z=t=>new Promise(r=>setTimeout(r,t)),J=s=>c.executeJavaScript(s);
 c.on('console-message',e=>console.log('CONSOLE',e.message));
 c.debugger.attach();await c.debugger.sendCommand('Page.enable');await c.debugger.sendCommand('Page.addScriptToEvaluateOnNewDocument',{source:`
 const N={'Fake Audio Output 1':'CABLE Input (VB-Audio Virtual Cable)','Fake Audio Output 2':'Casque (Logitech)','Fake Audio Input 1':'CABLE Output (VB-Audio Virtual Cable)','Fake Audio Input 2':'Micro (Logitech)'};
 const E=navigator.mediaDevices.enumerateDevices.bind(navigator.mediaDevices);navigator.mediaDevices.enumerateDevices=async()=>(await E()).map(d=>({deviceId:d.deviceId,kind:d.kind,label:N[d.label]||d.label}));
 window.taps=[];const C=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...a){if(d===this.context.destination&&this.context instanceof AudioContext){const n=this.context.createAnalyser();n.fftSize=4096;C.call(this,n);taps.push(n)}return C.call(this,d,...a)};
 window.rms=()=>taps.map(n=>{const b=new Float32Array(n.fftSize);n.getFloatTimeDomainData(b);return Math.sqrt(b.reduce((s,v)=>s+v*v,0)/b.length)});
 window.w=t=>new Promise(r=>setTimeout(r,t));
 window.test=async(b)=>{const m=[0,0],t=performance.now();b.click();let on=false,cut='';for(;;){await w(25);rms().forEach((v,i)=>m[i]=Math.max(m[i],v));const p=document.querySelector('.pad.on'),d=performance.now()-t;if(p)on=true;if(on&&!p)break;if(d>4500&&!cut){cut=' (coupé en rappuyant)';b.click()}if(d>6000){cut=' BLOQUÉ';break}}
  const s=((performance.now()-t)/1000).toFixed(1);await w(250);return (m[0]>.01&&m[1]>.01&&on&&!cut.includes('B')?'OK    ':'ÉCHEC ')+b.querySelector('b').textContent.padEnd(26)+' casque '+m[0].toFixed(3)+'  discord '+m[1].toFixed(3)+'  joué '+s+' s / '+document.querySelector('#du').textContent+cut};`});
 c.reload();await z(3500);await J(`document.querySelector('#mute').click()`);await z(300);console.log(await J(`document.querySelector('#ds').textContent+' / sorties '+taps.length`));
 if(P[0]==='n'){for(const n in by){await J(`(async()=>{document.querySelector('#sq').value='https://www.myinstants.com/media/sounds/${n}';document.querySelector('#sf').requestSubmit();for(let i=0;i<100&&!document.querySelector('.plus');i++)await w(30);const pb=document.querySelector('.plus');pb.click();for(let i=0;i<100&&pb.textContent==='…';i++)await w(30);document.querySelector('#res').replaceChildren()})()`);if(n==='abime.mp3')console.log('fichier abîmé → ',await J(`document.querySelector('#mt').textContent`))}
 }
 const T=await J(`document.querySelectorAll('.pad').length`);console.log('pads',T);
 for(let i=0;i<Math.min(T,P[0]==='n'?99:22);i++)if(P[0]==='n'||i%2==(P==='a'?0:1))console.log(await J(`test(document.querySelectorAll('.pad')[${i}])`));
 app.exit()});
