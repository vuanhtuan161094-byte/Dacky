// A warning reserves real units from a persistent local NPC attack pool.
const DAY=86400000;
const poolLedger=s=>{const r=s.d08Runtime??={};return r.npcThreatPools??={};};
export function threatAllowed(s,q,at){
 return !!q&&at-(s.profile?.createdAt??at)>=7*DAY&&!(s.world.treaties||[]).includes(q.nodeId)&&!(s.world.territoryDefenseLog||[]).some(x=>at-x.at<DAY&&x.at<=at)&&s.world.territory?.[q.nodeId]?.owned===true;
}
export function reserveNpcForce(s,q,site,at){
 if(Array.isArray(q.force))return q.force;
 const all=poolLedger(s),id=q.nodeId;let pool=all[id];
 if(!pool){const initial={};for(const t of site.enemy?.formation||[])initial[t.unitId]=(initial[t.unitId]||0)+Math.ceil(t.count*1.5);pool=all[id]={initial,available:{...initial},day:Math.floor(at/DAY)};}
 const day=Math.floor(at/DAY),days=Math.max(0,day-pool.day);
 if(days){for(const [id,n] of Object.entries(pool.initial))pool.available[id]=Math.min(n,(pool.available[id]||0)+Math.floor(n*.1)*days);pool.day=day;}
 q.force=Object.entries(pool.available).filter(([,n])=>n>0).map(([id,count])=>({id,count}));for(const t of q.force)pool.available[t.id]-=t.count;
 return q.force;
}
export function releaseNpcForce(s,q,survivors=null){
 if(!Array.isArray(q?.force))return;
 const pool=poolLedger(s)[q.nodeId];
 if(pool)for(const t of q.force){const n=survivors===null?t.count:Math.max(0,Math.min(t.count,survivors[t.id]||0));pool.available[t.id]=Math.min(pool.initial[t.id]||0,(pool.available[t.id]||0)+n);}
 delete q.force;
}
