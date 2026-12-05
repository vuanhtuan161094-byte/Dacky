import test from 'node:test';
import assert from 'node:assert/strict';
import { nativeMatches,nativeRosterFilter,nativeRecruitFilter } from '../src/native-runtime.js';

test('native search ignores Vietnamese accents, matches all terms across actual fields',()=>{
  assert.equal(nativeMatches('dac ky 3001','Đắc Kỷ','3001'),true);
  assert.equal(nativeMatches('thiên mộc','Thiên Đình',['Hệ Mộc']),true);
  assert.equal(nativeMatches('missing','Đắc Kỷ'),false);
  assert.equal(nativeMatches('',null,undefined),true);
});

test('roster filter uses owned runtime rows and does not mutate assigned state',()=>{
  const rows=[{data:{id:'h1',name:'Na Tra',mobileFaction:'Xiển giáo'},save:{id:'h1',assigned:true,level:12}},{data:{id:'h2',name:'Đắc Kỷ',mobileFaction:'Triệt giáo'},save:{id:'h2',assigned:false,level:1}}];
  const prior=structuredClone(rows);
  assert.deepEqual(nativeRosterFilter(rows,'dac ky','reserve').map(x=>x.save.id),['h2']);
  assert.deepEqual(nativeRosterFilter(rows,'xien','assigned').map(x=>x.save.id),['h1']);
  assert.deepEqual(nativeRosterFilter(rows,'','reserve').map(x=>x.save.id),['h2']);
  assert.deepEqual(rows,prior);
});
test('recruit status distinguishes owned, unowned and current offers without granting heroes',()=>{
  const owned=new Set(['h1']),today=new Set(['h2']);
  assert.equal(nativeRecruitFilter({id:'h1'},'owned',owned,today),true);
  assert.equal(nativeRecruitFilter({id:'h1'},'unowned',owned,today),false);
  assert.equal(nativeRecruitFilter({id:'h2'},'offer',owned,today),true);
  assert.equal(nativeRecruitFilter({id:'h3'},'offer',owned,today),false);
  assert.deepEqual([...owned],['h1']);
});
