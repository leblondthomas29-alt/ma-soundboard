// Lance la vraie application avec un faux MyInstants et de faux appareils audio
const {app,protocol,session,BrowserWindow,globalShortcut}=require('electron');const fs=require('fs');
for(const f of['use-fake-device-for-media-stream'])app.commandLine.appendSwitch(f);
app.setPath('userData','/tmp/claude-0/s/030500048425/scratchpad/ud'+Date.now());
const w=Buffer.alloc(16044);w.write('RIFF');w.writeUInt32LE(16036,4);w.write('WAVEfmt ',8);w.writeUInt32LE(16,16);w.writeUInt16LE(1,20);w.writeUInt16LE(1,22);w.writeUInt32LE(8000,24);w.writeUInt32LE(8000,28);w.writeUInt16LE(1,32);w.writeUInt16LE(8,34);w.write('data',36);w.writeUInt32LE(16000,40);for(let i=0;i<16000;i++)w[44+i]=128+90*Math.sin(i/3);
app.whenReady().then(()=>session.defaultSession.protocol.handle('https',r=>{const u=new URL(r.url);
 if(u.pathname.includes('/media/'))return new Response(w);
 if(u.pathname.includes('/search')){if(u.searchParams.get('name')==='bloc')return new Response('',{status:403});return new Response(`<div class="instant"><button class="small-button" onclick="play('/media/sounds/vine-boom.mp3', 'l', 'vine-boom-1')"></button><a href="/en/instant/vine-boom-1/" class="instant-link link-secondary">Vine &amp; Boom &lt;b&gt;</a></div><div class="instant"><button onclick="play('/media/sounds/b_c.mp3','l','x')"></button></div>`)}
 return new Response(`<h1 id="t">Bruh</h1><script>var preloadAudioUrl = '/media/sounds/bruh.mp3'</script>`)}));
process.on('unhandledRejection',e=>{console.log('REJET',e);app.exit(1)});setTimeout(()=>{console.log('TROP LONG');app.exit(1)},35000);
require('./app/main.js');
app.whenReady().then(async()=>{const W=BrowserWindow.getAllWindows()[0],c=W.webContents,z=t=>new Promise(r=>setTimeout(r,t)),J=s=>c.executeJavaScript(s);
 c.on('console-message',e=>console.log('CONSOLE',e.message));await z(4000);
 const shot=async n=>fs.writeFileSync('/tmp/claude-0/s/030500048425/scratchpad/'+n+'.png',(await c.capturePage()).toPNG());
 console.log(await J(`({s:document.querySelector('#ds').textContent,mic:[...document.querySelector('#dm').options].map(o=>o.text),out:[...document.querySelector('#dh').options].map(o=>o.text),lv:document.querySelector('#lv i').style.transform})`));
 console.log('F1',globalShortcut.isRegistered('Control+F1'),'F12',globalShortcut.isRegistered('Control+F12'));
 c.send('key','Control+F2');await z(500);console.log('joue',await J(`document.querySelectorAll('.pad.on').length`),await J(`document.querySelector('#nm').textContent`));await shot('p1');
 c.send('key','Control+F2');await z(300);console.log('rappui → arrêt',await J(`document.querySelectorAll('.pad.on').length`));
 c.send('key','Control+F2');await z(200);c.send('key','Control+F12');await z(200);console.log('stop',await J(`document.querySelectorAll('.pad.on').length`));
 await J(`document.querySelector('#key').click()`);await z(200);console.log('pendant choix',globalShortcut.isRegistered('Control+F1'));
 await J(`dispatchEvent(new KeyboardEvent('keydown',{key:'a',keyCode:65,ctrlKey:true}))`);await z(300);
 console.log('Ctrl+A',globalShortcut.isRegistered('Control+A'),await J(`document.querySelector('#key').textContent+' | '+document.querySelector('#mt').textContent`));
 const S=async v=>{await J(`document.querySelector('#sq').value=${JSON.stringify(v)};document.querySelector('#sf').requestSubmit()`);await z(500);return J(`document.querySelector('#sm').textContent+' | '+document.querySelector('#res').innerText.replace(/\\n+/g,' / ')`)};
 await J(`document.querySelector('#mi').click()`);console.log(await S('bloc'));console.log(await S('https://evil.com/myinstants.com'));console.log(await S('www.myinstants.com/fr/instant/bruh-1/'));console.log(await S('boom'));await shot('p2');
 await J(`document.querySelector('.plus').click()`);await z(700);console.log('ajout',await J(`document.querySelector('#pads').innerText+' '+document.querySelector('#mt').textContent`));
 c.reload();await z(2500);console.log('après relance',await J(`document.querySelector('#pads').innerText`));app.exit()});
