// Ce que fait un maître du jeu pendant une longue soirée, en accéléré (exécuté dans la page)
module.exports=n=>`(async()=>{const W=t=>new Promise(r=>setTimeout(r,t));let ap=0;const clic=b=>{if(b){b.click();ap++}};
 for(let k=0;k<${n};k++){
  mode('sons');for(const c of [...document.querySelectorAll('#cats button')]){clic(c);await W(12)}
  clic(document.querySelector('#cats button'));await W(30);const l=[...document.querySelectorAll('#pads .pad')];for(let i=0;i<24;i++){clic(l[(k*11+i*5)%Math.min(120,l.length)]);await W(14)}
  clic($('b-has'));clic($('stop'));for(const [b,d] of [['b-vol','d-vol'],['b-reg','d-reg']]){clic($(b));await W(16);clic($(d).querySelector('[data-ferme]'));await W(8)}
  const pt=document.querySelector('#pads .pts,#pads [aria-label^="Options"]');if(pt){clic(pt);await W(10);document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));$('menu').hidden=true}
  const q=$('q');for(const t of ['perceval','roi','']){q.value=t;q.dispatchEvent(new Event('input',{bubbles:true}));await W(25)}
  mode('fond');for(const o of [...document.querySelectorAll('#f-ong button')]){clic(o);await W(25)}
  clic(document.querySelector('#f-ong button'));await W(20);const t=[...document.querySelectorAll('#f-vue .tuile')];for(let i=0;i<4;i++){clic(t[(k*3+i)%t.length]);await W(140)}
  clic($('f-sv'));await W(60);clic($('f-pp'));clic($('f-pp'));clic($('stop'));await W(40);
 }
 clic($('stop'));return ap})()`;
