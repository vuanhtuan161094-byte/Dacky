import {EXCLUSIVE_ROWS} from './artifact-exclusive-data.js';
const rows=new Map(EXCLUSIVE_ROWS.map(x=>[x.id,x]));
const kinds={troop_restore:'troopRecover',troop_loss:'troopLoss',attack_modifier:'modifier',defense_modifier:'modifier'};
export function exclusiveCast(base,evolved,heroId){
 const row=rows.get(String(base?.id));if(!row||!row.owners.includes(heroId)||!base.ownerIds.includes(heroId))return evolved;
 const r=row.rule;
 if(r.mode==='replace_cast_mp_cost')return {...evolved,manaCost:Math.min(evolved.manaCost??r.base,r.value),exclusiveEvidence:r.provenance};
 const c=row.component,side=c.target==='own_active'?'own':'enemy';
 const hits=base.ops.map((o,i)=>({o,i})).filter(({o})=>o.kind===kinds[c.type]&&o.side===side&&Math.abs(o.ratio-r.base/100)<1e-8&&(o.kind!=='modifier'||o.stat===(c.type==='attack_modifier'?'attack':'defense'))&&!o.condition);
 if(hits.length!==1)return evolved;
 const i=hits[0].i,existing=evolved.ops[i].ratio,v=r.value/100;
 // Both evolution and exclusive rules replace the same source component; do not multiply or add them.
 const ratio=Math.sign(v)===Math.sign(existing)&&Math.abs(existing)>Math.abs(v)?existing:v;
 return {...evolved,ops:evolved.ops.map((o,k)=>k===i?{...o,ratio}:o),exclusiveEvidence:r.provenance};
}
export function exclusiveQuote(artifact,heroId){return exclusiveCast(artifact,artifact,heroId);}
