import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const root=resolve(import.meta.dirname,'..');const data=JSON.parse(readFileSync(resolve(root,'dictionaries/words.json'),'utf8'));
for(const language of Object.keys(data))data[language]=[...new Set(data[language])];
const count=Object.values(data).reduce((n,words)=>n+words.length,0);
writeFileSync(resolve(root,'browsers/shared/dictionary.js'),`globalThis.VMSDictionary = ${JSON.stringify(data)};\n`);
console.log(`Generated browser dictionary with ${count} language-word pairs.`);
