// Allège le dessin des logos : node outils/traces.js <icons.json> <noms.json>  -> {nom: tracé} sur la sortie
const svgpath=require('svgpath'),fs=require('fs'),[,,src,noms]=process.argv;
// Dessins aux petits détails : une décimale. Les autres sont arrondis à l'unité (invisible : le dessin fait 512 de côté)
const FINS=new Set('jeep ocarina tic-tac-toe boxing-ring race-car sonic-screech key fruit-bowl pocket-watch ring f1-car life-buoy coins read udder fertilizer-bag palm-tree radar-sweep sushis swan octopus frog-prince imprisoned jump-across conversation orc-head barbecue canned-fish fedora police-officer-head skeleton grab medicines shouting achievement puppet star-formation binoculars burning-skull fox magic-potion peace-dove pirate-hat river'.split(' '));
const I=JSON.parse(fs.readFileSync(src)).icons,o={};
for(const n of JSON.parse(fs.readFileSync(noms))){const c=I[n].body;if(c.split('<path').length!==2)throw Error('Plusieurs tracés : '+n);const d=/ d="([^"]+)"/.exec(c)[1],r=svgpath(d).rel().round(FINS.has(n)?1:0).toString();o[n]=r.length<d.length?r:d}
process.stdout.write(JSON.stringify(o));
