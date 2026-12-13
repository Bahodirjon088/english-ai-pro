global.window={};require('../src/i18n.js');const I=window.EAP.I18N;const fs=require('fs');
const code=['ui.js','ui2.js','session.js','main.js','data.js'].map(f=>fs.readFileSync('src/'+f,'utf8')).join('\n');
const used=new Set([...code.matchAll(/\bt\('([a-zA-Z0-9_]+)'/g)].map(m=>m[1]).filter(k=>!k.endsWith('_')));
const dyn={st:['new','learning','mastered','due'],ex:['mixed','flashcard','choice','writing','context','matching','listening','reread'],g:['0','1','2','3'],nav:['home','texts','dict','practice','stats','settings'],pos:['n','v','adj','adv','prep','pron','conj','det','num','phr','aux'],topic:['daily','education','profession','travel','science','health','technology','nature','culture','other'],err:['tooLarge','read','unknown','badCard','badJson','notBackup','badVersion','badFormat','badRow','notPack','emptyPack']};
dyn.exd=dyn.ex;for(const p in dyn)dyn[p].forEach(s=>used.add(p+'_'+s));
let bad=0;for(const l of ['uz','ru','en']){const miss=[...used].filter(k=>!(k in I[l]));if(miss.length){bad=1;console.log(l,'missing',miss.join(' '));}}
const all=new Set([...Object.keys(I.uz),...Object.keys(I.ru),...Object.keys(I.en)]);
for(const l of ['uz','ru','en']){const m=[...all].filter(k=>!(k in I[l]));if(m.length){bad=1;console.log(l,'lacks',m.join(' '));}}
console.log(bad?'FAIL':'i18n OK', used.size,'keys used');
