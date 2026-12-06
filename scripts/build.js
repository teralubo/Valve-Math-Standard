import { cpSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
const root=resolve(import.meta.dirname,'..');const out=resolve(root,'artifacts');const portable=resolve(out,'PortableCLI');
rmSync(portable,{recursive:true,force:true});mkdirSync(portable,{recursive:true});
for(const p of ['cli','core','dictionaries','configuration-center/default.json','package.json','README.md','LICENSE']){const target=resolve(portable,p);mkdirSync(dirname(target),{recursive:true});cpSync(resolve(root,p),target,{recursive:true});}
writeFileSync(resolve(portable,'README.txt'),'Portable VMS CLI\nRequires Node.js twenty or newer. Run: node cli/vms.js --help\n');
writeFileSync(resolve(out,'BUILD-NOTES.txt'),'This build emits a portable JavaScript CLI and unpacked browser extensions. Native EXE and signed browser packages require toolchains/certificates absent from this build environment.\n');
console.log(`Portable CLI staged at ${portable}`);
