// Premier lancement : état Discord, un son, une scène, télécommande
const {lancer,image,z,S}=require('./commun.js'),http=require('http');
lancer('depart',async({w,J})=>{
 console.log('discord',await J(`$('ds').textContent+' | '+$('dc-e').textContent.slice(0,60)`));await image(w,'app-1');
 console.log('sons prêts',await J(`[...pads.values()].filter(p=>p.raw).length`),await J(`$('mt').textContent`));
 await J(`$('mute').click();document.querySelector('#pads .pad').click();1`);await z(500);console.log('son : casque',(await J('force(0)')).toFixed(3),'discord',(await J('force(1)')).toFixed(3));
 await J(`mode('fond');document.querySelectorAll('.tuile')[0].click();1`);await z(3500);console.log('scène : casque',(await J('force(0)')).toFixed(3),'discord',(await J('force(1)')).toFixed(3),await J(`$('e1').textContent+' / '+$('e2').textContent`));await image(w,'app-2');
 await J(`$('b-reg').click();1`);await z(200);await J(`$('tele').click();1`);await z(1200);await J(`$('tele-z').scrollIntoView();1`);await z(200);await image(w,'app-3');
 const u=await J(`tele&&tele.url`);console.log('télécommande',u&&u.replace(/#.*/,'#…'),await J(`$('mt').textContent`));
 await J(`$('d-reg').close();$('b-disc').click();1`);await z(400);await image(w,'app-4');await J(`$('d-disc').close();$('aj').click();1`);await z(300);await image(w,'app-5');
});
