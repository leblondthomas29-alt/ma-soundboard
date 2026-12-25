// 1re partie du test de migration : un vrai profil est créé avec la version 1.9 livrée
const {app,BrowserWindow,session}=require('electron'),fs=require('fs'),S='/tmp/claude-0/s/030500048425/scratchpad/',{URLS}=require('./commun.js'),z=t=>new Promise(r=>setTimeout(r,t)),P=process.env.PROFIL;
fs.rmSync(P,{recursive:true,force:true});app.commandLine.appendSwitch('use-fake-device-for-media-stream');app.setPath('userData',P);process.on('unhandledRejection',e=>{console.log('REJET',e);app.exit(1)});setTimeout(()=>{console.log('TROP LONG');app.exit(1)},55000);
app.whenReady().then(()=>session.defaultSession.protocol.handle('https',r=>{const l=URLS.get(new URL(r.url).href);return new Response(fs.readFileSync(l||'/home/user/soundboard/v2/'+fs.readdirSync('/home/user/soundboard/v2')[0]))}));
require(S+'v19/app/main.js');
app.whenReady().then(async()=>{const c=BrowserWindow.getAllWindows()[0].webContents,J=s=>c.executeJavaScript(s,true),D=(m,p)=>c.debugger.sendCommand(m,p);c.debugger.attach();c.on('console-message',e=>console.log('CONSOLE',e.message));await z(2500);await D('DOM.enable');
 const mettre=async(sel,f)=>{const {root}=await D('DOM.getDocument'),{nodeId}=await D('DOM.querySelector',{nodeId:root.nodeId,selector:sel});await D('DOM.setFileInputFiles',{nodeId,files:[S+'v/'+f]});await z(1500)};
 await J(`$('mute').click();1`);await mettre('#file','fort.flac');await mettre('#file','faible.mp3');await mettre('#mf','courte.mp3');
 console.log(await J(`(async()=>{const w=t=>new Promise(r=>setTimeout(r,t)),p=n=>pads.find(p=>p.name===n),u=pads.filter(p=>p.id[0]==='u');
  u[1].name='Mon chat';tx('readwrite',s=>s.put(row(u[1])));st.keys[u[0].id]='Control+K';st.trim[u[0].id]=[.5,1.5];st.pv[u[0].id]=80;
  const kaa=pads.filter(p=>p.cat==='Kaamelott'),lot=kaa.filter(p=>/graal|reine|tarte/i.test(p.name)).slice(0,6);
  st.fav=[u[0].id,p('Cuillère').id,p('On trinque')?.id||pads.find(x=>x.cat==='Banquet du roi'&&!x.amb).id,...lot.map(x=>x.id)];st.keys[p('Cuillère').id]='Control+B';st.keys[lot[0].id]='Control+G';st.rec=[u[1].id,lot[1].id];
  st.hid=[p('Bruh')?.id,kaa[40].id].filter(Boolean);st.vol=80;st.mvol=70;st.mpos[mus[0].id]=3.2;st.mcut[mus[0].id]=[1,8];st.mkey='Control+Alt+O';st.stop='Control+F11';save();await w(700);return JSON.stringify({pads:pads.length,u:u.map(x=>[x.id,x.name]),mus:mus.map(m=>m.name),fav:st.fav.length,lot:lot.map(x=>x.name),lotid:lot.map(x=>x.id),cuil:p('Cuillère').id,hid:st.hid})})()`));
 await z(400);await session.defaultSession.flushStorageData();app.exit()});
