import {mkdirSync,writeFileSync} from 'node:fs';
import {createNewGame,migrateSave} from '../src/engine.js';
import {ITEMS,TROOPS} from '../src/catalog.js';
import {matrixCatalog} from '../src/live-source-p1.js';
const t=Date.UTC(2026,11,10,0),s=createNewGame('QA Hero R2',t);
s.levels.manor=5;s.levels.government=1;s.levels.citadel=8;
const h=s.heroes[0];h.assigned=false;h.sourceSquad={};h.level=20;h.xp=0;
const unit=TROOPS.find(x=>String(x.mobileSourceId)==='1000');s.army[unit.id]=100;
for(const id of ['4405','4716','4717','4723','8955','8956','4718','4719','4721','4722']){const i=ITEMS.find(x=>String(x.mobileSourceId)===id);if(i)s.items.push(i.id);}
if(process.env.DACKY_PLAYER_SCOPE==='08.04'){
 h.combatSkillPoints=60000;
 const matrices=matrixCatalog(ITEMS).filter(i=>i.type==='vật phẩm').slice(0,2);if(matrices.length!==2)throw Error('Missing matrix materials');
 for(const i of matrices)s.items.push(i.id);
}
const out=migrateSave(s,t);mkdirSync('qa/hero-progression-r2-evidence',{recursive:true});
writeFileSync('qa/hero-progression-r2-evidence/fixture.json',JSON.stringify(out));