#!/usr/bin/env node
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, existsSync, renameSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { translate, reverse, stats } from '../core/engine.js';
import defaults from '../configuration-center/default.json' with { type: 'json' };

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const version='1.0.0';
const args=process.argv.slice(2);
const json=args.includes('--json');
const values=args.filter(x=>x!=='--json');
const modePos=values.indexOf('--mode');const modeOverride=modePos>=0?values.splice(modePos,2)[1]:undefined;
const aggressivePos=values.indexOf('--aggressive');const aggressiveOverride=aggressivePos>=0;if(aggressivePos>=0)values.splice(aggressivePos,1);
const configPath=resolve(process.env.APPDATA || process.env.HOME || root,'.vms','config.json');
function emit(data) { process.stdout.write(json ? JSON.stringify(data)+'\n' : (typeof data==='string'?data:JSON.stringify(data,null,2))+'\n'); }
function readConfig() { if(!existsSync(configPath))return structuredClone(defaults);const c=JSON.parse(readFileSync(configPath,'utf8'));validate(c);return {...structuredClone(defaults),...c,cache:{...defaults.cache,...c.cache}}; }
function validate(c) { if(!c||typeof c!=='object'||c.schemaVersion!==1||!['standard','extended','presentation','shell','browser','developer','strict','raw','custom'].includes(c.mode)||typeof c.enabled!=='boolean') throw new Error('Invalid VMS configuration');if(c.languages!==undefined&&(!Array.isArray(c.languages)||c.languages.some(x=>typeof x!=='string'||x.length>12)))throw new Error('Languages must be a list of short language codes');if(c.customRules!==undefined&&(!Array.isArray(c.customRules)||c.customRules.some(r=>!r||typeof r.from!=='string'||!r.from.length||r.from.length>256||typeof r.to!=='string'||r.to.length>256||!['word','phrase'].includes(r.kind))))throw new Error('Invalid custom rule');if(c.cache?.maxEntries!==undefined&&(!Number.isInteger(c.cache.maxEntries)||c.cache.maxEntries<0||c.cache.maxEntries>100000))throw new Error('Cache limit must be from 0 to 100000'); }
function save(c) { mkdirSync(dirname(configPath),{recursive:true}); const tmp=configPath+'.tmp';writeFileSync(tmp,JSON.stringify({...c,schemaVersion:1},null,2)+'\n',{encoding:'utf8',mode:0o600}); if(existsSync(configPath))copyFileSync(configPath,configPath+'.bak');renameSync(tmp,configPath); }
function detect() { const sh=process.env.SHELL||process.env.ComSpec||'unknown'; return {os:process.platform,arch:process.arch,node:process.version,shell:sh,browsers:'Manual extension install only',integration:'Opt-in text engine and browser extensions'}; }
function usage() { return `VMS ${version} — ALYX is not a number. It is a standard.

Usage: vms <command> [options]
  status | enable | disable | detect
  mode <standard|extended|presentation|shell|browser|developer|strict|raw|custom>
  translate <text> [--mode MODE] [--aggressive] | reverse <text>
  config export [file] | config import <file> | config reset
  component list | diagnostics | logs | --help | --version
Use --json for automation; machine output includes original values.`; }
try {
 const cmd=values[0]; const config=readConfig();
 if(!cmd||cmd==='--help'||cmd==='help') {emit(usage());}
 else if(cmd==='--version'||cmd==='version') emit(json?{version}:{version});
 else if(cmd==='status') emit({enabled:config.enabled??true,mode:config.mode??'extended',version,components:{cli:'available',browserExtensions:'available as unpacked packages',shellAdapters:'not installed',windowsPresentation:'unsupported'},stats:stats()});
 else if(cmd==='enable'||cmd==='disable') {config.enabled=cmd==='enable';save(config);emit({ok:true,enabled:config.enabled,configPath});}
 else if(cmd==='mode') { const mode=values[1];if(!['standard','extended','presentation','shell','browser','developer','strict','raw','custom'].includes(mode)) throw new Error('Unknown mode');config.mode=mode;config.enabled=mode!=='raw';save(config);emit({ok:true,mode,configPath}); }
 else if(cmd==='translate'||cmd==='reverse') { const input=values.slice(1).join(' ')||readFileSync(0,'utf8').replace(/\r?\n$/,'');const output=cmd==='translate'?translate(input,{...config,mode:modeOverride??config.mode??'extended',aggressive:aggressiveOverride||config.aggressive}):reverse(input);emit(json?{input,output}:output); }
 else if(cmd==='detect'||(cmd==='shell'&&values[1]==='detect')||(cmd==='browser'&&values[1]==='detect')) emit(detect());
 else if(cmd==='component'&&values[1]==='list') emit([{name:'cli',status:'available'},{name:'browser-gecko',status:'packaged-unpacked'},{name:'browser-chromium',status:'packaged-unpacked'},{name:'shell-adapters',status:'unsupported'},{name:'windows-presentation',status:'unsupported'}]);
 else if(cmd==='config'&&values[1]==='export') { const target=values[2];const out=JSON.stringify({...config,schemaVersion:1},null,2)+'\n';if(target)writeFileSync(resolve(target),out);else process.stdout.write(out); }
 else if(cmd==='config'&&values[1]==='import') {const imported=JSON.parse(readFileSync(resolve(values[2]),'utf8'));validate(imported);save(imported);emit({ok:true,configPath});}
 else if(cmd==='config'&&values[1]==='reset') {save(structuredClone(defaults));emit({ok:true,reset:true,configPath});}
 else if(cmd==='diagnostics') emit({runtime:detect(),configPath,configExists:existsSync(configPath),stats:stats(),kernelModifications:0,telemetry:false});
 else if(cmd==='logs') emit({message:'Diagnostic logging is disabled by default.',enabled:config.diagnostics?.enabled??false});
 else throw new Error(`Unsupported command: ${values.join(' ')}`);
} catch(e) { process.stderr.write(`vms: ${e.message}\n`);process.exitCode=2; }
