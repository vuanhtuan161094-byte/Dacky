import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {portraitCell,itemCell,unitCell,cellInset,troopFrame,hudCell,bossArtBinding} from '../src/factory-r2.js';
const root=new URL('../factory-r2/',import.meta.url);
const read=file=>readFileSync(new URL(file,root),'utf8');
const seen=new Set();
function check(c,file,i){
 assert.equal(c.path,'./factory-r2/'+file+'.webp');
 assert.ok(existsSync(new URL('../'+c.path,import.meta.url)));
 assert.equal(c.row*c.cols+c.col,i);
 assert.ok(!cellInset(c).includes('NaN'));
 const key=c.path+'#'+i;
 assert.ok(!seen.has(key),key);
 seen.add(key);
}
test('factory sheets match manifest rows and preserve unknown fallback',()=>{
 for(const line of read('Dacky-TT-R4B-atlas-mapping.csv').trim().split(/\r?\n/).slice(1)){
  const [sheet,,r,c,,slug]=line.split(',');
  check(portraitCell(slug),sheet,(r-1)*5+Number(c)-1);
 }
 for(const r of JSON.parse(read('troop-proposed.json'))){
  check(unitCell(r.id),r.sheet,r.idle-1);
  check(unitCell(r.id,true),r.sheet,r.contact-1);
 }
 for(const r of JSON.parse(read('artifact-proposed.json'))){
  check(itemCell(r.id),r.item,r.cell-1);
  check(itemCell(r.id,true),r.spirit,r.cell-1);
 }
 for(const r of JSON.parse(read('festival.json')))check(itemCell(r.id),'festival',r.cell-1);
 assert.equal(seen.size,811);
 for(const fn of [unitCell,portraitCell,itemCell])assert.equal(fn('unknown'),null);
});

test('supplement runtime frames and HUD follow the exact manifest',()=>{
 const manifest=JSON.parse(read('supplement-01/atlas.json'));
 for(const s of manifest.sheets)for(const row of s.frames){
  const frame=row.id?troopFrame(row.id,'run'):null,c=frame?.grid||hudCell(row.key);
  assert.ok(c);assert.equal(c.path,'./factory-r2/supplement-01/'+s.file);
  assert.equal(c.row,row.y/s.cell);assert.equal(c.col+(row.pose==='run-b'?1:0),row.x/s.cell);
  assert.equal(c.cols,s.cols);assert.equal(c.rows,s.rows);
 }
 assert.equal(troopFrame('unknown','run'),null);assert.equal(hudCell('unknown'),null);
});

test('all advanced boss art bindings keep source identity and explicit shared references',()=>{
 const rows=JSON.parse(read('boss.json'));
 for(const r of rows){const b=bossArtBinding('advanced:'+r.id);assert.equal(b.name,r.name);assert.equal(b.slug,r.avatarSlug);assert.equal(b.shared,r.match!=='exact-name');assert.ok(portraitCell(b.slug));}
 assert.equal(rows.length,25);assert.equal(bossArtBinding('advanced:26'),null);assert.equal(bossArtBinding('node-4'),null);
});
