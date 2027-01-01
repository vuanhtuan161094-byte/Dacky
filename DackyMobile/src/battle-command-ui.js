// Presentation adapter: uses frozen snapshot + the same source rules as combat.
// No save mutation, no additional spell slot, no simulated battle outcome.
import {MOBILE_SOURCE_DATABASE,ITEMS} from './catalog.js';
import {ARTIFACT_SLOTS} from './source-v4.js';
import {buildSourceIndex} from './combat/source-rules.js';
import {canEquip,artifactManaCost} from './combat/army-artifacts.js';
import {TACTICAL_STANCES} from './combat/command-v8.js';
import {PRODUCT_POLICY} from './combat/product-v13.js';
import {d08Item} from './d08-content-runtime.js';
import {evolveCast} from './combat/artifact-evolution.js';
import {exclusiveCast} from './combat/artifact-exclusive.js';
import {expandedArtifact} from './combat/artifact-expanded.js';
let index;
const source=()=>index??=buildSourceIndex(MOBILE_SOURCE_DATABASE);
import {formatBattleNumber} from './battle-presentation.js';
const nfmt=formatBattleNumber;
const pct=n=>new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2}).format(Math.abs(n)*100)+'%';
export const REJECTION_TEXT=Object.freeze({UNKNOWN_ID:'Không rõ pháp bảo/tướng',UNKNOWN_REQUIREMENTS:'Chưa xác định điều kiện',LEVEL:'Chưa đủ cấp',OCCUPATION:'Sai nghề',NOT_OWNED:'Không sở hữu',NOT_EQUIPPED:'Chưa trang bị',UNMAPPED:'Hiệu ứng chưa mở',UNKNOWN_MANA_COST:'Chưa rõ MP',MANA:'Không đủ MP',ROUND_SUPPRESSED:'Pháp bảo bị phong ấn/vô hiệu',CONVERSION_POLICY_REQUIRED:'Chưa mở chuyển hóa',SWITCH_LOCKED:'Bị khóa đổi tướng',COMMANDER_EXHAUSTED:'Tướng kiệt sức',UNKNOWN_COMMANDER:'Không có tướng này',NO_VERIFIED_RETURN_ROUTE:'Không có đường về hợp lệ',EXHAUSTED_OR_SPELL_SUPPRESSED:'Kiệt sức hoặc bị phong ấn'});
export const rejectionText=reason=>REJECTION_TEXT[reason]||String(reason||'Không rõ nguyên nhân');
function opLabel(o){
 const who=o.side==='enemy'?'địch':'ta',condition=o.condition==='enemyAtLeastTwiceOwn'?' nếu địch đông gấp đôi':o.condition==='equippedCompanion'?' khi đủ bộ chuyên thuộc':'';
 if(o.kind==='modifier')return (o.ratio>=0?'Tăng ':'Giảm ')+pct(o.ratio)+' '+(o.stat==='attack'?'công':'thủ')+' quân '+who+condition;
 if(o.kind==='troopLoss')return 'Giảm '+pct(o.ratio)+' quân '+who+condition;
 if(o.kind==='troopRecover')return 'Hồi '+pct(o.ratio)+' quân '+who+' (giới hạn quân ban đầu)';
 if(o.kind==='battleAttack'||o.kind==='battleGuard')return 'Tăng '+pct(o.ratio)+' '+(o.kind==='battleAttack'?'công':'thủ')+' đến hết trận';
 if(o.kind==='convert')return (o.from==='mana'?'MP → HP':'HP → MP')+' theo giới hạn';
 if(o.kind==='durability'||o.kind==='loyalty')return (o.kind==='durability'?'Độ bền':'Trung thành')+' '+o.amount;
 return ({cancelArtifact:'Vô hiệu/hấp thụ pháp bảo',cancelSpell:'Hấp thụ pháp thuật',silenceSpell:'Phong ấn pháp thuật',dispelSpells:'Giải trừ hiệu ứng',lockSwitch:'Khóa đổi tướng',setVitalityBoth:'HP hai tướng về 1',battleSeal:'Phong ấn pháp bảo đến hết trận',recoverEnemyLoss:'Hồi quân theo tổn thất địch',sealPassive:'Khóa tuyệt kỹ bị động',skipAttack:'Bỏ đòn đánh thường',blockAttack:'Chặn đòn đánh',reflectLethal:'Phản tổn thất khi bị diệt',floorOne:'Bảo toàn 1 lính'})[o.kind]||o.kind;
}
export function artifactVfxProfile(id){
 const a=source().artifacts[String(id)],ops=a?.ops||[],has=(...k)=>ops.some(o=>k.includes(o.kind));
 // Stable visual motif phase: source ID only, never a gameplay modifier.
 const signature=[...String(id??'')].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,17);
 if(has('cancelArtifact','cancelSpell','silenceSpell','battleSeal','dispelSpells','lockSwitch'))return {signature,family:'seal',tint:'#c7a1ff',fx:'magic'};
 if(has('troopRecover','recoverEnemyLoss','convert'))return {signature,family:'recovery',tint:'#73f2b5',fx:'recovery'};
 if(has('blockAttack','floorOne','battleGuard','reflectLethal')||ops.some(o=>o.kind==='modifier'&&o.stat==='defense'&&o.side==='own'))return {signature,family:'guard',tint:'#92cfff',fx:'guard'};
 if(has('troopLoss','setVitalityBoth'))return {signature,family:'strike',tint:'#ff9771',fx:'critical'};
 return {signature,family:'boost',tint:'#ffdb8a',fx:'artifact'};
}
export function quoteBattleArtifacts(hero,commander,rounds=[],policy=PRODUCT_POLICY){
 const idx=source(),id=String(commander?.heroId??''),mp=Number(commander?.mana??0),equipped=commander?.equippedArtifactIds||[];
 // Match the native commander instance rather than the hero template or army.
 const isCurrent=(id)=>id!=null&&commander?.instanceId!=null&&String(id)===String(commander.instanceId);
 const history=(rounds||[]).flatMap(r=>(r.events||[]).filter(e=>e.type==='artifactCast'&&e.side===0&&isCurrent(e.sideSquadId??r.sides?.[0]?.instanceId)).map(e=>({e,absorbed:r.events.some(x=>x.type==='artifactCanceled'&&x.side===0&&x.castSlot===e.castSlot&&String(x.artifactId)===String(e.artifactId)&&String(x.by)==='8909')})));
 const successful=history.filter(x=>!x.absorbed).map(x=>x.e),paid=policy.artifactPaidFirstCastV1===true?history.map(x=>x.e):successful;
 // Engine persistent seal is scoped to the active commander and cleared only by
 // that commander's dispel. Round-only cancellation must not leak into next turn.
 let sealed=false;
 for(const r of rounds||[])for(const e of r.events||[]){
  if(e.type==='battleSeal'&&e.targetSide===0&&isCurrent(e.opposingSquadId??r.sides?.[0]?.instanceId))sealed=true;
  if(e.type==='dispelSpells'&&e.side===0&&isCurrent(e.sideSquadId??r.sides?.[0]?.instanceId))sealed=false;
 }
 return ARTIFACT_SLOTS.map((slot,i)=>{
  const item=ITEMS.find(x=>x.id===hero?.equipment?.[slot]),aid=item?.mobileSourceId==null?'':String(item.mobileSourceId),a=idx.artifacts[aid];
  if(!item)return {slot,index:i+1,item:null,id:'',reason:'Ô trống',eligible:false,cost:null,effect:''};
  let cost=null,effect=item.mobileDescription||item.effect||'',reason='';
  if(a){
   const first=!paid.some(e=>String(e.artifactId)===aid),used=successful.some(e=>String(e.artifactId)===aid&&e.variant==='EXPANDED');
   const actual=expandedArtifact(exclusiveCast(a,evolveCast(a,commander?.artifactEvolution?.[aid],first),id),id,used);
   cost=artifactManaCost(actual,policy,commander);
   effect=(policy.offlineBalanceV1===true&&d08Item(aid)?.localEffect)||actual.ops.map(opLabel).join(' · ')||a.text||effect;
   const profile=idx.heroes[id],eligibility=profile?canEquip(a,profile,{level:commander?.level,ownedArtifactIds:commander?.ownedArtifactIds}):{ok:equipped.includes(aid),reason:'NOT_EQUIPPED'};
   reason=aid==='8906'&&policy.offlineBalanceV1!==true?'Bản ghi trận cũ · chưa mở pháp bảo':a.status!=='MAPPED'?'Hiệu ứng chưa mở':!eligibility.ok?rejectionText(eligibility.reason):!equipped.includes(aid)?'Không có trong bộ pháp bảo xuất trận':cost===null?'Chưa rõ MP':'';
  }else reason='Không có ánh xạ Engine';
  if(!reason&&Number(commander?.vitality)===0)reason='Tướng kiệt sức';
  if(!reason&&sealed)reason=rejectionText('ROUND_SUPPRESSED');
  return {slot,index:i+1,item,id:aid,cost,effect,eligible:!reason,reason,affordable:cost!==null&&cost<=mp};
 });
}
export function battleDraft(uiState,key){
 if(uiState.battleDraft?.key!==key)uiState.battleDraft={key,stance:'auto',switchTo:'',mode:'auto',selected:[],challenge:false};
 return uiState.battleDraft;
}
const controls=root=>root?.querySelector('.combat-order-deck');
const cards=deck=>[...deck.querySelectorAll('[data-battle-choice="artifact-card"]')];
function setSelected(el,on){el.classList.toggle('active',on);el.setAttribute('aria-pressed',String(on));}
export function syncBattleDeck(root,draft){
 const deck=controls(root);if(!deck||!draft)return;
 const mp=Number(deck.dataset.mp)||0,by=new Map(cards(deck).map(b=>[b.dataset.value,b]));
 const switching=Boolean(draft.switchTo&&draft.switchTo!==deck.dataset.activeCommander);
 const challenge=Boolean(draft.challenge&&!switching&&deck.dataset.challenge==='1');
 if(switching){draft.challenge=false;draft.selected=[];draft.mode='none';}
 if(challenge){draft.selected=[];draft.mode='none';}
 const blocked=switching||challenge||deck.dataset.exhausted==='1';
 draft.selected=draft.selected.filter((id,i,a)=>by.get(id)?.dataset.eligible==='1'&&a.indexOf(id)===i).slice(0,2);
 // A saved UI draft is not authoritative if the live snapshot changed.
 while(draft.selected.reduce((n,id)=>n+Number(by.get(id).dataset.cost),0)>mp)draft.selected.pop();
 const selected=draft.mode==='manual'&&!blocked?draft.selected:[];
 const sum=selected.reduce((n,id)=>n+Number(by.get(id).dataset.cost),0);
 for(const b of cards(deck)){
  const at=selected.indexOf(b.dataset.value),cost=Number(b.dataset.cost),reason=b.dataset.reason||'';
  const why=blocked?(switching?'Đổi tướng mất lượt':challenge?'Đấu pháp thay pháp bảo':'Tướng kiệt sức'):reason||(at<0&&selected.length>=2?'Đã chọn 2 pháp bảo':at<0&&cost+sum>mp?'Không đủ MP còn lại':'');
  b.disabled=at<0&&(!!why||b.dataset.eligible!=='1');setSelected(b,at>=0);
  b.querySelector('[data-cast-order]').textContent=at>=0?'LẦN '+(at+1):'Ô '+b.dataset.slot;
  const status=b.querySelector('[data-cast-status]');if(status)status.textContent=why||(at>=0?'Đã chọn':'Có thể chọn');
 }
 deck.querySelectorAll('[data-battle-choice="artifact-mode"]').forEach(b=>{b.disabled=blocked;setSelected(b,draft.mode===b.dataset.value);});
 deck.querySelectorAll('[data-battle-choice="stance"]').forEach(b=>setSelected(b,b.dataset.value===draft.stance));
 deck.querySelectorAll('[data-battle-choice="switch"]').forEach(b=>setSelected(b,b.dataset.value===(draft.switchTo||deck.dataset.activeCommander)));
 const line=deck.querySelector('[data-stance-info]'),mult=TACTICAL_STANCES[draft.stance];
 if(line){
  const route=deck.querySelectorAll('[data-battle-choice="switch"]').length>1?' · Chạm chân dung đổi tướng':'';
  const delta=x=>(x>1?'+':'')+Math.round((x-1)*100)+'%';
  line.textContent=switching?'Đổi tướng · mất một lượt':mult?
    'Công '+delta(mult.attack)+'   ·   Thủ '+delta(mult.defense)+(draft.stance==='siege'?' · Ưu tiên phá thành':route):
    'Tùy cơ theo thế trận'+route;
 }
 const duel=deck.querySelector('[data-battle-choice="challenge"]');if(duel){duel.disabled=switching||deck.dataset.challenge!=='1'||deck.dataset.exhausted==='1';setSelected(duel,challenge);}
 const summary=deck.querySelector('[data-cast-summary]');
 summary.textContent=switching?'Đổi chỉ huy: mất hành động trong hiệp này.':challenge?'Đấu pháp: thay lượt thi triển pháp bảo.':deck.dataset.exhausted==='1'?'Tướng kiệt sức: không thi triển.':deck.dataset.artifactSealed==='1'?'Pháp bảo của chỉ huy này đang bị phong ấn.':draft.mode==='auto'?'Tướng tự chọn pháp bảo theo MP hiện có.':draft.mode==='none'||!selected.length?'Không thi triển pháp bảo.':'Thứ tự '+selected.map(id=>by.get(id).dataset.name).join(' → ')+' · MP dự kiến −'+nfmt(sum)+' / '+nfmt(mp)+' · còn '+nfmt(Math.max(0,mp-sum));
 summary.title=summary.textContent;
 summary.setAttribute('data-native-tip',summary.textContent);
 // Proxy buttons edit the same draft. Submission still requires the live deck.
 const plan=root.querySelector('.next-orders');
 if(plan){
  const switches=deck.querySelectorAll('[data-battle-choice="switch"]');
  const spells=cards(deck);
  for(const button of root.querySelectorAll('[data-plan-slot],[data-plan-leader]')){
   const slot=button.dataset.planSlot;
   const ref=slot==null?switches[Number(button.dataset.planLeader)]:spells[Number(slot)];
   button.disabled=!ref||ref.disabled;
   if(!ref)continue;
   setSelected(button,ref.getAttribute('aria-pressed')==='true');
   if(slot!=null){
    const idx=selected.indexOf(ref.dataset.value);
    button.querySelector('b').textContent=idx<0?'':String(idx+1);
    button.title=ref.dataset.name+' · '+(ref.querySelector('[data-cast-status]')?.textContent||'')+' · '+(ref.dataset.cost||0)+' MP';
   }else button.title=ref.title;
  }
  const status=plan.querySelector('[data-plan-summary]');
  const available=spells.some(b=>b.dataset.eligible==='1');
  const equipped=spells.filter(b=>b.dataset.cost&&b.dataset.value);
  const low=equipped.length&&equipped.every(b=>Number(b.dataset.cost)>mp);
  status.textContent=switching?'Đổi tướng · mất một lượt':selected.length?'MP '+(mp-sum)+' / '+mp+' · '+selected.length+' pháp bảo':challenge?'Đấu pháp':low?'Còn '+mp+' MP · Không đủ MP':!available?'Không có pháp bảo khả dụng':draft.mode==='auto'?'Pháp bảo tự chọn':'Không thi triển';
 }
 deck.dataset.selection=JSON.stringify(selected);
 deck.dataset.projectedMp=selected.length?String(mp-sum):'';
 deck.querySelector('[data-action="battleCommand"]').disabled=!blocked&&draft.mode==='manual'&&sum>mp;
}
export function chooseBattleDeck(root,draft,button){
 if(!draft||button.disabled)return;
 const deck=controls(root),kind=button.dataset.battleChoice,v=button.dataset.value;
 if(!deck)return;
 if(kind==='stance')draft.stance=v;
 else if(kind==='switch'){draft.switchTo=v===deck.dataset.activeCommander?'':v;draft.mode=draft.switchTo?'none':'auto';draft.selected=[];draft.challenge=false;}
 else if(kind==='artifact-mode'){draft.mode=v;draft.selected=[];draft.challenge=false;}
 else if(kind==='challenge'){draft.challenge=!draft.challenge;draft.mode=draft.challenge?'none':'auto';draft.selected=[];}
 else if(kind==='artifact-card'){if(draft.mode!=='manual')draft.selected=[];draft.mode='manual';const i=draft.selected.indexOf(v);if(i>=0)draft.selected.splice(i,1);else if(draft.selected.length<2)draft.selected.push(v);if(!draft.selected.length)draft.mode='none';draft.challenge=false;}
 syncBattleDeck(root,draft);
}
export function readBattleDeck(root,draft){
 const deck=controls(root);if(!deck||!draft)throw Error('Không có mệnh lệnh chiến trường');
 syncBattleDeck(root,draft);
 const switching=Boolean(draft.switchTo&&draft.switchTo!==deck.dataset.activeCommander),challenge=Boolean(draft.challenge&&!switching&&deck.dataset.challenge==='1');
 const c={stance:draft.stance,switchTo:switching?draft.switchTo:undefined,challenge};
 if(switching||challenge||draft.mode==='none'||deck.dataset.exhausted==='1'){c.artifactId=null;c.artifactId2=null;}
 else if(draft.mode==='manual'){
  const selected=JSON.parse(deck.dataset.selection||'[]');
  if(Number(deck.dataset.projectedMp)<0)throw Error('Không đủ pháp lực dự kiến');
  c.artifactId=selected[0]??null;c.artifactId2=selected[1]??null;
 }
 // Undefined in Auto mode: the engine chooses both slots; never send ignored slot 2.
 return c;
}
