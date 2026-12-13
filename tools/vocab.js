const L=require('../src/lemma.js');global.window={};require('../src/texts.js');require('../src/texts2.js');
const fs=require('fs');
let dict=new Set();
for(const f of ['src/dict.txt','src/dict2.txt','src/dict3.txt']) if(fs.existsSync(f)) for(const line of fs.readFileSync(f,'utf8').split('\n')){const l=line.split('|')[0].trim(); if(l&&!l.startsWith('#')) dict.add(l.toLowerCase());}
const miss=new Map();
for(const t of window.EAP_TEXTS){for(const tok of L.tokenize(t.body)){const lem=L.lemmatize(tok.w,x=>dict.has(x)); if(!dict.has(lem.toLowerCase())){miss.set(lem,(miss.get(lem)||0)+1);}}}
console.log('texts',window.EAP_TEXTS.length,'dict',dict.size,'missing',miss.size);console.log([...miss.keys()].sort().join(' '));
