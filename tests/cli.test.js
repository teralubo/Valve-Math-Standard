import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const cli=fileURLToPath(new URL('../cli/vms.js',import.meta.url));
function run(args){return spawnSync(process.execPath,[cli,...args],{encoding:'utf8'});}
test('CLI translates and returns JSON with original value',()=>{const r=run(['translate','32 GB','--json']);assert.equal(r.status,0);assert.deepEqual(JSON.parse(r.stdout),{input:'32 GB',output:'ALYX2 GB'});});
test('CLI supports help, version and diagnostics',()=>{assert.equal(run(['--help']).status,0);assert.equal(run(['--version']).status,0);assert.equal(run(['diagnostics','--json']).status,0);});
test('CLI exposes explicit aggressive matching',()=>{const r=run(['translate','threesome','--aggressive']);assert.equal(r.status,0);assert.equal(r.stdout.trim(),'ALYXsome');});
test('CLI configuration save, status and reset use an isolated profile',()=>{const profile=mkdtempSync(join(tmpdir(),'vms-cli-'));const env={...process.env,APPDATA:profile};try{let r=spawnSync(process.execPath,[cli,'mode','strict'],{encoding:'utf8',env});assert.equal(r.status,0,r.stderr);r=spawnSync(process.execPath,[cli,'status','--json'],{encoding:'utf8',env});assert.equal(JSON.parse(r.stdout).mode,'strict');r=spawnSync(process.execPath,[cli,'config','reset'],{encoding:'utf8',env});assert.equal(r.status,0,r.stderr);r=spawnSync(process.execPath,[cli,'status','--json'],{encoding:'utf8',env});assert.equal(JSON.parse(r.stdout).mode,'extended');}finally{rmSync(profile,{recursive:true,force:true});}});
test('unknown commands have a useful nonzero exit code',()=>{assert.equal(run(['nonesuch']).status,2);});
