import test from 'node:test';
import assert from 'node:assert/strict';
import { nativeMeterModel } from '../src/native-runtime.js';
test('native meter uses actual value and clamps only visual fill',()=>{
 assert.deepEqual(nativeMeterModel(45,100),{value:45,max:100,fill:45});
 assert.deepEqual(nativeMeterModel(120,100),{value:120,max:100,fill:100});
 assert.deepEqual(nativeMeterModel(0,100),{value:0,max:100,fill:0});
});
test('unknown maxima do not invent a fill',()=>{
 assert.deepEqual(nativeMeterModel(15,undefined),{value:15,max:null,fill:null});
 assert.deepEqual(nativeMeterModel(0,0),{value:0,max:null,fill:null});
 assert.equal(nativeMeterModel(null,100),null);
 assert.equal(nativeMeterModel(NaN,100),null);
 assert.equal(nativeMeterModel(-5,100),null);
});
