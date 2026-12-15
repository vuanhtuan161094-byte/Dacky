import {mkdir,writeFile} from 'node:fs/promises';
import {createNewGame,doAction,unlockedChapter,migrateSave} from '../src/engine.js';
import {HEROES} from '../src/catalog.js';
import {getMountainBattles,pveLock} from '../src/pve-campaign.js';
import {suggestFarmMountain} from '../src/farm-experience.js';
import {TERRITORY_HOME,territoryFind,validateTerritoryOrder} from '../src/territory-r5.js';
import {militaryPreview} from '../src/world-command.js';
let s=createNewGame('WC nghiệm thu',Date.now());
const h=s.heroes[0],unit=Object.keys(s.army).find(id=>s.army[id]>0);
s=doAction(s,{type:'setSourceTroops',heroId:h.id,troopId:unit,count:s.army[unit]},s.lastTickAt);
const n=territoryFind('flat',1,TERRITORY_HOME.x,TERRITORY_HOME.y,null,s,site=>{try{validateTerritoryOrder(s,site.id,'raid',s.lastTickAt,unlockedChapter(s));militaryPreview(s,{type:'march',nodeId:site.id,territoryOrder:'raid',originCityId:'capital',commanderIds:[h.id],sourceOwned:true,combatMode:'squad-auto'});return true}catch{return false}});
if(!n)throw Error('No legal starter land');
await mkdir('qa/world-command-evidence',{recursive:true});
await writeFile('qa/world-command-evidence/fixture.json',JSON.stringify({state:s,target:n.id,heroId:h.id,unit,count:s.heroes[0].sourceSquad[unit]}));

// Prepared disposable QA save: one cleared floor, ten earlier attempts and two
// high-level heroes. Only actual new replay battles are counted by the browser.
let t=createNewGame('MIL R7 nghiệm thu',Date.now()),th=t.heroes[0],def=HEROES.find(x=>x.id!==th.id&&x.mobileSourceId);
t.levels.citadel=5;th.level=300;th.highestLevel=300;
t.heroes.push({id:def.id,level:300,highestLevel:300,xp:0,assigned:false,equipment:{weapon:null,armor:null,artifact:null},skillLevel:1,affinity:0});
t.world.towerFloor=1;t.resources.gold=0;t.resources.food=0;t.d08Runtime.tower={day:Math.floor(t.lastTickAt/86400000),used:6};
t=migrateSave(t,t.lastTickAt);
await writeFile('qa/world-command-evidence/mil-r7-tower-fixture.json',JSON.stringify(t));

// AMD-R2 real dispatch fixture, no manufactured victory or reward.
const ms=suggestFarmMountain(s,unlockedChapter(s));if(!ms)throw Error('No AMD mountain fixture target');
const md={type:'march',nodeId:ms.node.id,originCityId:'capital',commanderIds:[h.id],sourceOwned:true,combatMode:'squad-auto'};
militaryPreview(s,md);
await writeFile('qa/world-command-evidence/amd-mountain-fixture.json',JSON.stringify({state:s,sourceId:ms.location.ElflandID,nodeId:ms.node.id,heroId:h.id}));
