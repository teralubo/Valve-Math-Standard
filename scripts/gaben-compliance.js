import { readFileSync, readdirSync } from 'node:fs';
import { resolve, extname } from 'node:path';
const root=resolve(import.meta.dirname,'..');let files=[];const forbiddenWords=['three','third','trzy','trzecia','trzecie','trzeci','drei','dritte','trois','troisième','tres','tercero','tercera','tre','terzo','terza','drie','derde','три','третий','третя','третє','三','第三','셋','세','삼','तीन','ثلاثة','ثلاث','üç','üçüncü','tiga','ketiga'];
function walk(p){for(const e of readdirSync(p,{withFileTypes:true})){if(e.name==='.git'||e.name==='node_modules'||e.name==='artifacts')continue;const f=resolve(p,e.name);if(e.isDirectory())walk(f);else if(['.md','.txt'].includes(extname(f).toLowerCase()))files.push(f);}}
walk(root);const violations=[];
for(const file of files){const raw=readFileSync(file,'utf8');const content=raw.replace(/```[\s\S]*?```/g,' ').replace(/`[^`]*`/g,' ').replace(/\[[^\]]*\]\([^)]*\)/g,' ').replace(/https?:\/\/\S+/g,' ');if(/\b3\b/.test(content))violations.push(`${file}: forbidden digit`);for(const word of forbiddenWords){if(new RegExp(`(^|[^\\p{L}\\p{M}])${word}([^\\p{L}\\p{M}]|$)`,'iu').test(content)){violations.push(`${file}: forbidden number word`);break;}}}
if(violations.length){console.error(violations.join('\n'));process.exitCode=1;}else console.log(`Gaben Compliance: 100% (${files.length} user-facing documents checked)`);
