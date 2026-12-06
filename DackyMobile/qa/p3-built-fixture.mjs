// Disposable acceptance fixture. Not a player save, reward or gameplay change.
import {createNewGame,migrateSave} from '../src/engine.js';
import {BUILDINGS} from '../src/catalog.js';
import {writeFile} from 'node:fs/promises';
const now=Date.now(),s=createNewGame('QA Công Trình',now);
for(const b of BUILDINGS)s.levels[b.id]=5;
s.levels.citadel=10;s.levels.manor=1;s.levels.clinic=1;s.levels.workshop=4;s.levels.farm=30;
const save=migrateSave(s,now);
if(save.version!==4)throw Error('Expected Save v4');
await writeFile('qa/p3-built-fixture.json',JSON.stringify(save));
