const {app,BrowserWindow}=require('electron'),fs=require('fs');
for(const f of['use-fake-device-for-media-stream'])app.commandLine.appendSwitch(f);
app.setPath('userData','/tmp/claude-0/s/030500048425/scratchpad/ue'+Date.now());
process.on('unhandledRejection',e=>{console.log('REJET',e);app.exit(1)});setTimeout(()=>{console.log('TROP LONG');app.exit(1)},30000);
require('./app/main.js');
app.whenReady().then(async()=>{const W=BrowserWindow.getAllWindows()[0],c=W.webContents,z=t=>new Promise(r=>setTimeout(r,t)),J=s=>c.executeJavaScript(s);
 c.on('console-message',e=>console.log('CONSOLE',e.message));
 c.debugger.attach();await c.debugger.sendCommand('Page.enable');await c.debugger.sendCommand('Page.addScriptToEvaluateOnNewDocument',{source:`
 const N={'Fake Audio Output 1':'CABLE Input (VB-Audio Virtual Cable)','Fake Audio Output 2':'Casque (Logitech G PRO X)','Fake Audio Input 1':'CABLE Output (VB-Audio Virtual Cable)','Fake Audio Input 2':'Micro (Logitech G PRO X)'};
 const E=navigator.mediaDevices.enumerateDevices.bind(navigator.mediaDevices);navigator.mediaDevices.enumerateDevices=async()=>(await E()).map(d=>({deviceId:d.deviceId,kind:d.kind,label:N[d.label]||d.label}));
 window.taps=[];const C=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...a){if(d===this.context.destination){const n=this.context.createAnalyser();n.fftSize=16384;C.call(this,n);taps.push([this.context,n])}return C.call(this,d,...a)};
 window.rms=()=>taps.map(([x,n])=>{const b=new Float32Array(n.fftSize);n.getFloatTimeDomainData(b);return (x.sinkId?.type||'sink '+String(x.sinkId).slice(0,5))+' '+Math.sqrt(b.reduce((s,v)=>s+v*v,0)/b.length).toFixed(4)});`});
 c.reload();await z(4500);
 console.log(await J(`[document.querySelector('#ds').textContent,...['dm','dh','dk'].map(i=>document.getElementById(i).value)]`));
 const max=async n=>{const r=[];for(let i=0;i<n;i++){r.push((await J('rms()')).join(' | '));await z(250)}return r};
 console.log('voix seule [casque | câble]',await max(5));
 await J(`document.querySelector('#mute').click()`);await z(500);console.log('micro coupé',await max(2));
 c.send('key','Control+F2');await z(350);console.log('son, micro coupé',await max(3));
 fs.writeFileSync('/tmp/claude-0/s/030500048425/scratchpad/p3.png',(await c.capturePage()).toPNG());app.exit()});
