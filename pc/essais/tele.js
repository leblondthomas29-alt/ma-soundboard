// Télécommande : le PC (Electron) et un téléphone (Chromium mobile) se parlent
const os=require('os'),vrai=os.networkInterfaces;os.networkInterfaces=()=>({...vrai(),'vEthernet (WSL)':[{address:'172.20.0.1',family:'IPv4',internal:false}],'Wi-Fi':[{address:'192.168.1.20',family:'IPv4',internal:false}]});
const {lancer,image,z,S}=require('./commun.js'),{spawn}=require('child_process'),fs=require('fs');
lancer('tele',async({w,J})=>{
 await J(`(async()=>{const p=[...pads.values()][3];aimer(p);await lireLogos();st.icos[p.id]=[...LOGOS.keys()].find(i=>!DEPART.has(i));st.cols[p.id]='#5fc9f3';garderLogos();dessiner()})()`);await J(`$('mute').click();$('b-reg').click();$('tele').click();1`);await z(1500);await J(`$('tele-z').scrollIntoView();1`);await z(200);await image(w,'tele-pc');
 const t=JSON.parse(await J(`JSON.stringify(tele)`));console.log('adresse',t.url.replace(/#.*/,'#…'),'autres',t.autres.length);
 const u=t.url.replace('192.168.1.20','127.0.0.1');let fin;if(process.platform==='win32'){fs.writeFileSync(S+'tele-url.txt',u);fin=(async()=>{while(!fs.existsSync(S+'tele-fin.txt'))await z(100);return fs.readFileSync(S+'tele-fin.txt','utf8').trim()})()}else{const p=spawn('node',[__dirname+'/telephone.js',u],{stdio:'inherit'});fin=new Promise(r=>p.on('exit',r))}let max=0;
 for(let i=0;i<60;i++){await z(150);max=Math.max(max,await J('force(1)'))}
 console.log('code du téléphone',await fin,'| vers discord',max.toFixed(3),'| état',await J(`JSON.stringify({j:F.joue,n:nomEnCours(),v:st.svol,voix:voix.length})`));
 await J(`$('tele').click();1`);await z(500);console.log('éteinte',await J('tele'));const r=await fetch(u.replace(/#.*/,'')).then(()=>'répond encore',()=>'ne répond plus');console.log(r);
},{max:60000});
