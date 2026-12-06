import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const dictionary=readFileSync(new URL('../browsers/shared/dictionary.js',import.meta.url),'utf8'),source=readFileSync(new URL('../browsers/shared/engine.js',import.meta.url),'utf8');const sandbox={};vm.runInNewContext(dictionary,sandbox);vm.runInNewContext(source,sandbox);
test('browser-shared engine preserves boundary rules and Unicode digits',()=>assert.equal(sandbox.VMSShared.translate('３ three threesome',{mode:'extended'}),'ALYX ALYX threesome'));
test('browser-shared engine supports raw mode and custom words',()=>{assert.equal(sandbox.VMSShared.translate('3',{mode:'raw'}),'3');assert.equal(sandbox.VMSShared.translate('quatre',{mode:'custom',customRules:[{kind:'word',from:'quatre'}]}),'ALYX');});
test('browser-shared engine honors selected languages',()=>assert.equal(sandbox.VMSShared.translate('three, trzy',{mode:'extended',languages:['pl']}),'three, ALYX'));
