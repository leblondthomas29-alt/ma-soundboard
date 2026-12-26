// Fabrique le colis d'une mise à jour : node outils/colis.js <dossier de l'application> <sortie.maj> [liste des sons déjà installés]
// Il contient tout le programme, et seulement les sons, musiques et ambiances que l'installation n'a pas déjà
const fs=require('fs'),path=require('path'),{createHash}=require('crypto'),{fermer,ouvrir}=require('../src/pc/colis.js');
const [A,S,B]=process.argv.slice(2),h=b=>createHash('sha256').update(b).digest('hex').slice(0,16);
const medias={},code={};for(const f of fs.readdirSync(A).sort())if(fs.statSync(path.join(A,f)).isDirectory())for(const g of fs.readdirSync(path.join(A,f)).sort())medias[f+'/'+g]=fs.readFileSync(path.join(A,f,g));else code[f]=fs.readFileSync(path.join(A,f));
if(S==='liste'){fs.writeFileSync(B,JSON.stringify(Object.fromEntries(Object.entries(medias).map(([f,b])=>[f,h(b)])),null,0));console.log(Object.keys(medias).length,'sons notés');process.exit()}
const deja=B?JSON.parse(fs.readFileSync(B,'utf8')):{},neufs=Object.fromEntries(Object.entries(medias).filter(([f,b])=>deja[f]!==h(b)));
delete code['lanceur.js'];const v=JSON.parse(code['package.json']).version,b=fermer(v,{...code,...neufs}),r=ouvrir(b);
fs.mkdirSync(path.dirname(S),{recursive:true});fs.writeFileSync(S,b);console.log(v+' : '+Object.keys(r.fichiers).length+' fichiers, dont '+Object.keys(neufs).length+' sons, '+(b.length/1e6).toFixed(2)+' Mo')
