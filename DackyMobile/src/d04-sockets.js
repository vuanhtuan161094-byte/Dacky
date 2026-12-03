import {gemRow} from './combat/gem-d04.js';
const colors=['vàng','xanh dương','đỏ'],gates=[0,5,10];
function family(row){const e=row?.effect;if(!e)return null;return [e.target||'red_flat',e.attacker||'',e.defender||'',Object.keys(e.flat||{}).join(','),(e.stats||[]).join(',')].join('|');}
export function socketLayout(row,rank){
 if(!row?.local)return [];
 const order=row.slot==='Ngựa'?colors.slice(1):row.local.socketColorOrder||[];
 return order.map(color=>({color,requiredRank:gates[colors.indexOf(color)],unlocked:rank>=gates[colors.indexOf(color)]}));
}
export function socketQuote(hero,item,row,gem,items,replace=false){
 const u=hero.gearEnhancements?.[item.id]||{},existing=u.gems||[],r=gemRow(gem.mobileSourceId),slots=socketLayout(row,u.rank||0);
 const info={gems:existing.length,maxed:false,slots,color:r?.socket,available:false,evidence:'D04_FINAL',cost:{},failureChance:.03};
 if(!r||!row||item.type==='pháp bảo'||hero.level<row.sourceLevel)return {...info,reason:'HOLD_OR_LEVEL'};
 if((row.slot==='Ngựa')!==(r.effect.target==='mount_march_bonus'))return {...info,reason:'INCOMPATIBLE_SLOT'};
 const slot=slots.find(x=>x.color===r.socket);if(!slot?.unlocked)return {...info,reason:'COLOR_LOCKED',requiredRank:slot?.requiredRank};
 const found=existing.map((id,i)=>({id,i,row:gemRow(items.find(x=>x.id===id)?.mobileSourceId)}));
 const sameColor=found.filter(x=>x.row?.socket===r.socket),old=sameColor[0];
 if(sameColor.length>1)return {...info,reason:'LEGACY_CONFLICT_REMOVE_FIRST'};
 if(found.some(x=>x.i!==old?.i&&family(x.row)===family(r)))return {...info,reason:'DUPLICATE_FAMILY'};
 if(old){if(!replace)return {...info,reason:'REPLACE_REQUIRED',oldGem:old.id};if(old.id===gem.id)return {...info,reason:'SAME_GEM'};return {...info,available:true,oldGem:old.id,index:old.i,cost:{gold:row.local.socketRemovalGold},failureChance:0};}
 if(existing.length>=slots.length)return {...info,maxed:true,reason:'FULL_REMOVE_FIRST'};
 return {...info,available:true,index:existing.length};
}
export function removalQuote(hero,item,row,gemId){
 const gems=hero?.gearEnhancements?.[item?.id]?.gems||[],index=gems.indexOf(gemId);
 if(index<0||!row?.local)return null;
 return {index,cost:{gold:row.local.socketRemovalGold}};
}
