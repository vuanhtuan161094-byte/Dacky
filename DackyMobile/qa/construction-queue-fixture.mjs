import {fixture} from './construction-queue-fixture-lib.mjs';import {mkdirSync,writeFileSync} from 'node:fs';
mkdirSync('qa/construction-evidence',{recursive:true});writeFileSync('qa/construction-evidence/fixture.json',JSON.stringify(fixture()));
