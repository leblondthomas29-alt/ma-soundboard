// Colis d'une mise à jour : les fichiers réunis, compressés, puis fermés avec un mot de passe que l'application connaît. S'il est abîmé ou changé en route, il ne s'ouvre pas.
// Ce mot de passe est dans l'application, donc ce n'est pas un vrai secret : la sécurité vient de l'adresse des mises à jour, où seul le propriétaire de l'espace GitHub peut écrire
const z=require('zlib'),c=require('crypto');
const CLE=Buffer.from('FqAhCU2kjf0X/yPIwBu2ltUb1101NncPjvn6mX6VzAg=','base64'),NOM=/^(?:(?:sons|fond|ambiances)\/)?[\w-]+\.(?:js|json|html|css|png|woff2|ps1|mp3|opus)$/;
const fermer=(v,fichiers)=>{
 const l=Object.entries(fichiers);for(const [f] of l)if(!NOM.test(f))throw Error('nom refusé : '+f);
 const t=Buffer.from(JSON.stringify({v,l:l.map(([f,b])=>[f,b.length])})),n=Buffer.alloc(4);n.writeUInt32LE(t.length);
 const iv=c.randomBytes(12),k=c.createCipheriv('aes-256-gcm',CLE,iv),d=Buffer.concat([k.update(z.brotliCompressSync(Buffer.concat([n,t,...l.map(x=>x[1])]))),k.final()]);
 return Buffer.concat([Buffer.from('SBM1'),iv,k.getAuthTag(),d])};
const ouvrir=b=>{
 if(b.length<40||b.toString('latin1',0,4)!=='SBM1')throw Error('ce fichier n\'est pas une mise à jour');
 let d;try{const k=c.createDecipheriv('aes-256-gcm',CLE,b.subarray(4,16),{authTagLength:16});k.setAuthTag(b.subarray(16,32));d=z.brotliDecompressSync(Buffer.concat([k.update(b.subarray(32)),k.final()]),{maxOutputLength:6e8})}catch{throw Error('le fichier est abîmé')}
 const n=d.readUInt32LE(0),{v,l}=JSON.parse(d.toString('utf8',4,4+n)),fichiers={};let i=4+n;
 for(const [f,t] of l){if(!NOM.test(f)||i+t>d.length)throw Error('le fichier est abîmé');fichiers[f]=d.subarray(i,i+=t)}
 for(const f of ['main.js','preload.js','index.html','package.json'])if(!fichiers[f])throw Error('le fichier est incomplet');
 if(!/^\d+\.\d+\.\d+$/.test(v)||JSON.parse(fichiers['package.json'].toString()).version!==v)throw Error('le fichier est incomplet');
 return{v,fichiers}};
module.exports={fermer,ouvrir};
