// Compare the exact previous release's rate consumers with the new rates.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtemp,writeFile,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import * as E from '../src/engine.js';
import * as D from '../src/d05-runtime.js';
import * as T from '../src/territory-r5.js';
import {landReach} from '../src/d06-geography.js';
import {D06_LAND_ROWS} from '../src/d06-world.js';
import {TROOPS,BUILDINGS,TECHNOLOGIES} from '../src/catalog.js';
const baseline='a17b3b84310d034dbf9cf6dc94ff17ed9c4cbbcd';
const tmp=await mkdtemp(join(tmpdir(),'dacky-player-economy-speed-'));
const originals=['engine.js','d05-runtime.js','territory-r5.js'];
const oldURL=name=>pathToFileURL(join(tmp,name+'.mjs')).href;
const close=(a,b,msg)=>assert.ok(Math.abs(a-b)<=Math.max(1e-8,Math.abs(b)*1e-10),msg+': '+a+' != '+b);
const keys=D.cityResourceKeys,rows=[];
try {
 for(const name of originals){
  const source=execFileSync('git',['show',baseline+':DackyMobile/src/'+name],{encoding:'utf8',maxBuffer:32*1024*1024});
  // Resolve dependencies against the unchanged current source. For the three
  // changed economy consumers, use their exact pre-change source together.
  const fixed=source.replace(/from\s+(['"])\.\/([^'"]+)\1/g,(_,q,name)=>'from '+q+(originals.includes(name)?oldURL(name):new URL('../src/'+name,import.meta.url).href)+q);
  await writeFile(join(tmp,name+'.mjs'),fixed);
 }
 const [oldE,oldD,oldT]=await Promise.all(originals.map(name=>import(oldURL(name))));
 const now=1800000000000;
 const s=E.createNewGame('Production x5',now);
 function compare(label,state){
   const before=oldE.productionPerHour(state),after=E.productionPerHour(state);
   for(const k of keys){close(after[k],5*before[k],label+' '+k);close(E.storageCapacity(state,k),oldE.storageCapacity(state,k),'storage '+k);}
   assert.deepEqual(E.capitalEconomyFlow(state).recurring,oldE.capitalEconomyFlow(state).recurring);
   rows.push({label,before,after});
 }
 compare('fresh',s);
 const mid=structuredClone(s);
 for(const b of BUILDINGS)mid.levels[b.id]=Math.min(b.maxLevel,12);
 for(const tech of TECHNOLOGIES)mid.technologies[tech.id]=Math.min(tech.maxLevel,8);
 mid.population=2000;mid.morale=75;
 compare('developed',mid);
 const late=structuredClone(mid);
 for(const b of BUILDINGS)late.levels[b.id]=b.maxLevel;
 for(const tech of TECHNOLOGIES)late.technologies[tech.id]=tech.maxLevel;
 late.population=10000;
 compare('late',late);
 const troop=TROOPS.find(t=>String(t.mobileSourceId)==='1000').id;
 const reach=landReach(mid,T.TERRITORY_HOME,T.territorySite);
 const site=[...reach.keys()].map(id=>T.territoryAt(id%512,id>>9,mid)).find(n=>n?.territoryGenerated&&!n.specialMountain&&!n.landmarkReserved&&n.level>0&&n.mapTerrain!=='water'&&(D06_LAND_ROWS[n.level-1]?.minCitadel||1)<=mid.levels.citadel);
 assert.ok(site,'connected land fixture');
 mid.world.territory[site.id]={owned:true,scouted:true,ownerVersion:1,garrison:{[troop]:10},terrain:site.mapTerrain,level:site.level,guardCount:site.enemy.formation[0].count,supplyFood:1000};
 const oldLand=oldT.territoryView(mid,site,now),land=T.territoryView(mid,site,now);
 assert.ok(oldLand.production>0);close(land.production,5*oldLand.production,'land rate');
 assert.equal(land.stock,oldLand.stock);assert.equal(land.stockMax,oldLand.stockMax);
 compare('developed with owned land (no double multiplier)',mid);
 const city={id:'node-002',nodeId:'node-002',level:5,population:1000,morale:82,taxRate:20,laborRate:100,resources:Object.fromEntries(keys.map(k=>[k,100])),buildings:{farm:3,grove:3,mine:3,foundryfield:3,market:3,altar:3},isCapital:false,army:{},wounded:{},plots:{}};
 const local=structuredClone(s);local.world.captures.push(city.nodeId);local.cities.push(city);
 const before=oldD.satelliteProduction(city,local),after=D.satelliteProduction(city,local);
 for(const k of keys)close(after[k],before[k]*5,'player satellite '+k);
 rows.push({label:'player satellite',before,after});
 const neutral=structuredClone(local);neutral.world.captures=[];
 assert.deepEqual(D.satelliteProduction(city,neutral),oldD.satelliteProduction(city,neutral));
 rows.push({label:'NPC neutral unchanged',before:oldD.satelliteProduction(city,neutral),after:D.satelliteProduction(city,neutral)});
 const init=E.migrateSave(s,now);const rates=E.productionPerHour(init);
 const next=E.advance(init,now+360000).state;
 for(const k of ['timber','stone','iron','jade'])close(next.resources[k],Math.min(Math.max(init.resources[k],E.storageCapacity(init,k)),init.resources[k]+rates[k]*.1),'actual advance '+k);
 const capped=E.advance(init,now+72*3600000);assert.equal(capped.elapsedSeconds,28800);assert.equal(capped.state.version,4);
 D.advanceSatellites(local,.1);
 for(const k of ['timber','stone','iron','jade'])close(city.resources[k],Math.min(Math.max(100,D.satelliteCapacity(city,k,local)),100+after[k]*.1),'satellite actual settlement '+k);
 assert.equal(E.constructionQueueCapacity(s),3);
 // New orders are 10x faster than the original final quote, including the
 // old four-second minimum. Raw costs, rare requirements and unit output stay identical.
 let trainingQuotes=0;
 const trainingRows=[];
 const sameQuote=(label,oldQ,newQ)=>{
   assert.ok(oldQ&&newQ,label);
   close(newQ.durationMs,oldQ.durationMs/10,label+' duration');
   for(const k of ['count','cost','populationCost','rareItemId','rareQty','batchSize','locked','unmetRequirements','ready','reason','maxCount','siteId','siteLevel','seconds'])assert.deepEqual(newQ[k],oldQ[k],label+' '+k);
   trainingQuotes++;
 };
 for(const [label,st] of [['fresh',s],['developed',mid],['late',late]])for(const unit of TROOPS.filter(t=>t.mobileSourceId))for(const count of [1,20,500]){
   const oldQ=oldE.quoteTrainingOrder(st,unit.id,count),newQ=E.quoteTrainingOrder(st,unit.id,count);
   sameQuote(label+' '+unit.id+' '+count,oldQ,newQ);
   if(unit.id===troop&&count===20)trainingRows.push({label,count,beforeMs:oldQ.durationMs,afterMs:newQ.durationMs,ready:newQ.ready});
 }
 const base=E.createNewGame('Training x10',now),q=E.quoteTrainingOrder(base,troop,20);
 assert.ok(q.ready,q.reason);
 const order=E.doAction(base,{type:'train',troopId:troop,count:20},now);
 const job=order.queues.training;
 // Compare absolute timestamps with the same IEEE-754 addition used by the order writer.
 assert.equal(job.startAt,now);
 assert.equal(job.finishAt,job.startAt+q.durationMs,'actual player training deadline');
 for(const [k,v] of Object.entries(q.cost))close(order.resources[k],base.resources[k]-v,'paid cost '+k);
 assert.equal(order.population,base.population-q.populationCost);
 assert.equal(order.army[troop],base.army[troop]);
 const restored=E.migrateSave(JSON.parse(JSON.stringify(order)),now);
 assert.equal(restored.queues.training.finishAt,job.finishAt);
 const done=E.advance(restored,Math.ceil(job.finishAt)).state;
 assert.equal(done.queues.training,null);assert.equal(done.army[troop],base.army[troop]+20);assert.equal(done.stats.troopsTrained,base.stats.troopsTrained+20);
 const repeat=E.advance(done,Math.ceil(job.finishAt)+1).state;assert.equal(repeat.army[troop],done.army[troop]);
 // No rewrite or duplicate grant for an order already scheduled in an existing Save.
 const legacyOrder=oldE.doAction(base,{type:'train',troopId:troop,count:20},now);
 assert.equal(E.migrateSave(legacyOrder,now).queues.training.finishAt,legacyOrder.queues.training.finishAt);
 const satellite=E.createNewGame('Local training x10',now);
 satellite.world.captures.push('node-002');
 satellite.cities.push({id:'node-002',nodeId:'node-002',level:5,population:1000,morale:82,taxRate:20,laborRate:100,resources:Object.fromEntries(keys.map(k=>[k,5000])),buildings:{barracks:1,training:1},isCapital:false,army:{},wounded:{},plots:{}});
 const localOld=oldE.localTrainingQuote(satellite,'node-002',troop,20,now),localQ=E.localTrainingQuote(satellite,'node-002',troop,20,now);
 sameQuote('satellite paid order',localOld,localQ);assert.ok(localQ.ready,localQ.reason);
 trainingRows.push({label:'satellite',count:20,beforeMs:localOld.durationMs,afterMs:localQ.durationMs,ready:localQ.ready});
 const started=E.doAction(satellite,{type:'trainSatellite',cityId:'node-002',troopId:troop,count:20},now),localJob=started.cities.find(c=>c.id==='node-002').trainingJobs.primary;
 assert.equal(localJob.startAt,now);
 assert.equal(localJob.finishAt,localJob.startAt+localQ.durationMs,'actual satellite training deadline');
 for(const [k,v] of Object.entries(localQ.cost))close(started.cities.find(c=>c.id==='node-002').resources[k],5000-v,'local paid cost '+k);
 const finished=E.advance(E.migrateSave(started,now),Math.ceil(localJob.finishAt)).state;
 assert.equal(finished.cities.find(c=>c.id==='node-002').army[troop],20);
 assert.equal(finished.army[troop],satellite.army[troop]);
 assert.equal(finished.version,4);

 const result={status:'PASS',baseline,multiplier:5,trainingMultiplier:10,trainingQuotes,trainingRows,rows,offlineCap:capped.elapsedSeconds,save:4,npc:'unchanged',existingQueue:'preserved'};
 await mkdir('qa/player-economy-speed-evidence',{recursive:true});await writeFile('qa/player-economy-speed-evidence/result.json',JSON.stringify(result,null,2));
 console.log('PLAYER ECONOMY SPEED '+JSON.stringify(result));
} finally {await rm(tmp,{recursive:true,force:true});}
