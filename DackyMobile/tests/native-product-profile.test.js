import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveUiProfile } from '../src/native-runtime.js';
test('product presentation uses canonical save; QA native mode remains isolated',()=>{
 assert.deepEqual(resolveUiProfile(null,true),{native:true,isolated:false});
 assert.deepEqual(resolveUiProfile('classic',true),{native:true,isolated:false});
 assert.deepEqual(resolveUiProfile('product',true),{native:true,isolated:false});
 assert.deepEqual(resolveUiProfile('native',true),{native:true,isolated:true});
 assert.deepEqual(resolveUiProfile('product',false),{native:false,isolated:false});
 assert.deepEqual(resolveUiProfile('native',false),{native:false,isolated:false});
});
