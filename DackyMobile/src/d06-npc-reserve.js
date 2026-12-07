// G02: no daily free replenishment; only the three persistent faction city ledgers supply forces.
import {reserveG02Threat,releaseG02Threat} from './g02-factions.js';
const DAY=86400000;
export function threatAllowed(s,q,at){
 return !!q&&at-(s.profile?.createdAt??at)>=7*DAY&&!(s.world.treaties||[]).includes(q.nodeId)&&!(s.world.territoryDefenseLog||[]).some(x=>at-x.at<DAY&&x.at<=at)&&s.world.territory?.[q.nodeId]?.owned===true;
}
export function reserveNpcForce(s,q,site,at){return threatAllowed(s,q,at)?reserveG02Threat(s,q,site,at):[];}
export function releaseNpcForce(s,q,settlement=null,captured=null){releaseG02Threat(s,q,settlement,captured);}
