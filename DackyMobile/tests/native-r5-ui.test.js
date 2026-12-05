import test from 'node:test';
import assert from 'node:assert/strict';
import { nativeArmyFilter,nativeLandFilter } from '../src/native-runtime.js';
test('army query and availability use actual quotes without changing data',()=>{
 const rows=[{id:'a',name:'Âm Dương Đao',role:'bộ binh'},{id:'b',name:'Thiên Đình Kỵ',role:'kỵ binh'},{id:'c',name:'Đao Binh',role:'bộ binh'}];
 const before=structuredClone(rows),quote=t=>({locked:t.id==='a'});
 assert.deepEqual(nativeArmyFilter(rows,'dao','all',quote).map(t=>t.id),['a','c']);
 assert.deepEqual(nativeArmyFilter(rows,'bo binh','open',quote).map(t=>t.id),['c']);
 assert.deepEqual(nativeArmyFilter(rows,'','locked',quote).map(t=>t.id),['a']);
 assert.deepEqual(nativeArmyFilter(rows,'unknown','all',quote),[]);
 assert.deepEqual(rows,before);
});
test('territory filters preserve source identity, coordinates, and resource labels',()=>{
 const rows=[{id:'land-a',name:'Rừng xanh',mapCol:105,mapRow:203},{id:'land-b',name:'Ruộng lúa',mapCol:203,mapRow:105}];
 const data={'land-a':{resource:'wood',level:3},'land-b':{resource:'food',level:4}};
 const name=id=>({wood:'Gỗ',food:'Lương thực'})[id];
 assert.deepEqual(nativeLandFilter(rows,'105,203','all',r=>data[r.id],name).map(r=>r.id),['land-a']);
 assert.deepEqual(nativeLandFilter(rows,'luong thuc','food',r=>data[r.id],name).map(r=>r.id),['land-b']);
 assert.deepEqual(nativeLandFilter(rows,'rung','food',r=>data[r.id],name),[]);
});
