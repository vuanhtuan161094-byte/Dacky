// Offline D04 design audit only; no gameplay. Run node DackyMobile/docs/D04_08_R5_budget_sensitivity.cjs
const fs=require("node:fs");const path=require("node:path");const load=n=>JSON.parse(fs.readFileSync(path.join(__dirname,n),"utf8"));
function runBudget(j,g,r,e,a){
const earlyPack={id:"95605",quantity:3,vouchers:45,minHero:35,eligibleNextStarMax:3,perAccountDay:1,sharedSKUQuota:"same material ID as existing pack; cannot buy both on same day",restricted:"instance-bound to exact owned eligible mount and next unachieved stars 1–3; no trade, sale, conversion, general stock or higher-tier use; unused units persist only for eligible bound mount; no refund; do not change R3 general offer level 50",provenance:"R5 local additional route; source has no required level in inventory; existing star and enhancement gates retained"};
const materialPacks=new Map(j.packRules.map(p=>[p.id,p]));
const gear=j.selectedGear.map(x=>g.gear.find(y=>y.id===x.id));
const artifacts=a.trees.filter(x=>!x.held&&x.sourceMana>0&&x.sourceMana<=250).slice(0,4);
const phaseFor=d=>j.profileStages.find(p=>d<=p.until);
const goalFor=d=>j.policy.target.find(p=>d<=p.day);
const claimSet=p=>r.economy.questClaims.filter(q=>q.objectives.every(o=>o.kind==="fieldRank"?o.need<=p.field:o.kind==="mountainRank"?o.need<=p.mountain:false));
const configs=[{name:"daily_allocated",active:7,div:1,goldFactor:1,forgeVoucherPct:15,goldPct:25,artifactVoucherPct:10,pity:false},{name:"regular_allocated",active:5,div:1,goldFactor:1,forgeVoucherPct:15,goldPct:25,artifactVoucherPct:10,pity:false},{name:"limited_allocated",active:3,div:2,goldFactor:.5,forgeVoucherPct:15,goldPct:25,artifactVoucherPct:10,pity:false},{name:"pity_allocated",active:5,div:1,goldFactor:1,forgeVoucherPct:15,goldPct:25,artifactVoucherPct:10,pity:true}];
function simulate(c){
let earned=0,goldEarned=0,vSpent=0,gSpent=0,aSpent=0,stock={},earlyStock={},buy={},consumed={},seed=12345,maxTx=0,checkpoints=[],receipts=0,errors=[];
let ss=gear.map(g=>({g,lv:0,st:0,attempt:0})),as=artifacts.map((a,i)=>({a,branch:a.branches[i%2],mastery:0,tier:0}));
const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
for(let day=1;day<=365;day++){
let p=phaseFor(day),target=goalFor(day),active=c.active===7||(day-1)%7<c.active,used=new Set(),tx=0;
if(active){
let q=claimSet(p).filter((_,i)=>c.div===1||(i+day)%c.div===0);earned+=q.reduce((s,q)=>s+q.vouchers,0);receipts+=q.length;goldEarned+=Math.floor(p.gold*c.goldFactor);
for(let z of as){if(q.length)z.mastery++;const node=z.branch.nodes[z.tier];if(node&&day>=node.minimumAccountDay&&z.mastery>=node.validCastReceipts&&Math.floor(earned*c.artifactVoucherPct/100)-aSpent>=node.voucherCost){aSpent+=node.voucherCost;z.tier++;}}
for(let step=0;step<250;step++){let progress=false;for(let s of ss){if(s.g.sourceLevel>p.hero)continue;let enh=s.lv<target.enhance;if(!enh&&s.st>=Math.min(target.stars,s.g.local.starCap))continue;let i=enh?s.lv:s.st;if(!enh&&s.lv<[5,5,5,10,10,10,15,15,15,20][i])continue;
let fee=(enh?s.g.local.enhanceGold:s.g.local.starGold)[i], [id,qty]=(enh?s.g.local.enhanceMaterial:s.g.local.starMaterial)[i];if(Math.floor(goldEarned*c.goldPct/100)-gSpent<fee)continue;
let key=id,restricted=id==="95605"&&!enh&&i<3&&p.hero<50;
if(restricted)key="early:"+s.g.id;
let inventory=restricted?earlyStock:stock;
if((inventory[key]??0)<qty){let pack=restricted?earlyPack:materialPacks.get(id);if(!pack||p.hero<pack.minHero||used.has(id)||tx>=10||Math.floor(earned*c.forgeVoucherPct/100)-vSpent<pack.vouchers)continue;vSpent+=pack.vouchers;let grant=restricted?Math.min(pack.quantity,3-s.st):pack.quantity;inventory[key]=(inventory[key]??0)+grant;buy[key]=(buy[key]??0)+1;used.add(id);tx++;}
if((inventory[key]??0)<qty)continue;
inventory[key]-=qty;consumed[key]=(consumed[key]??0)+qty;gSpent+=fee;progress=true;
if(enh){let tier=e.enhancement.tiers.find(t=>i+1>=t.min&&i+1<=t.max);s.attempt++;if(s.attempt>=tier.guaranteeAttempts||(!c.pity&&rand()<tier.probability)){s.lv++;s.attempt=0;}}else s.st++;
}if(!progress)break;}
}
maxTx=Math.max(maxTx,tx);
if(vSpent>Math.floor(earned*c.forgeVoucherPct/100)||aSpent>Math.floor(earned*c.artifactVoucherPct/100)||gSpent>Math.floor(goldEarned*c.goldPct/100)||Object.values(stock).some(x=>x<0)||Object.values(earlyStock).some(x=>x<0)||tx>10)errors.push(day);
if(j.policy.target.some(t=>t.day===day)){const done=ss.reduce((n,s)=>n+s.lv+s.st,0),targetSteps=ss.reduce((n,s)=>n+target.enhance+Math.min(target.stars,s.g.local.starCap),0);checkpoints.push({day,completedSteps:done,targetSteps,completionPct:Math.round(done/targetSteps*1000)/10,earnedVouchers:earned,forgeVoucherBudget:Math.floor(earned*c.forgeVoucherPct/100),forgeVouchersSpent:vSpent,evolutionVoucherBudget:Math.floor(earned*c.artifactVoucherPct/100),evolutionVouchersSpent:aSpent,unallocatedVouchers:earned-Math.floor(earned*c.forgeVoucherPct/100)-Math.floor(earned*c.artifactVoucherPct/100),scenarioGoldIncome:goldEarned,forgeGoldBudget:Math.floor(goldEarned*c.goldPct/100),forgeGoldSpent:gSpent,unallocatedGold:goldEarned-Math.floor(goldEarned*c.goldPct/100),qualifyingReceipts:receipts,gear:ss.map(s=>({id:s.g.id,enhancement:s.lv,stars:s.st})),artifact:as.map(z=>({id:z.a.id,branch:z.branch.key,mastery:z.mastery,tier:z.tier})),purchases:{...buy},materialConsumed:{...consumed},stock:{...stock},boundEarlyStock:{...earlyStock},maxDailyTransactions:maxTx});}}
return {...c,checkpoints,invariantFailures:errors};
}
const scenarios=configs.map(simulate);
return {status:"R5_BUDGET_SENSITIVITY_DESIGN_ONLY",earlyPack,allocation:"15% scenario earned vouchers for forge, 10% evolution; 25% scenario gold for forge; residual reserved, not actual city/army cost simulation",artifactModel:"4 assumed already-owned valid artifact instances; one distinct valid cast receipt per active day per instance assumed if at least one qualifying battle receipt; no real casts/replay tested; branch tiers sequential",artifactIds:artifacts.map(x=>x.id),scenarios,checks:{scenarios:scenarios.length,checkpoints:scenarios.reduce((n,x)=>n+x.checkpoints.length,0),invariantFailures:scenarios.flatMap(x=>x.invariantFailures).length,day90Mount:scenarios.map(s=>({name:s.name,star:s.checkpoints[1].gear.find(x=>x.id==="8509").stars}))},limitations:["Assumed ownership and progression gates, market and forge access; no natural gameplay","Gold input remains hypothetical, unallocated gold and vouchers are not proven sufficient for other systems","Source supply volumes, full consumer reachability, D03 tree balance, D01 passive and 174 legacy identities remain open","Early pack is an explicitly new local offer with bound inventory provenance; no runtime activation"]};
}
const result=runBudget(load("D04_08_R5_ECONOMY_PROGRESSION_DESIGN.json"),load("D04_08_R3_CONTINUATION_EQUIPMENT_CONSUMERS_FINAL.json"),load("D04_08_R4_LEGACY_CONSUMER_ECONOMY_VALIDATION.json"),load("D04_03_ENHANCEMENT_DESIGN.json"),load("D04_08_R5_ARTIFACT_EVOLUTION_DESIGN.json"));
if(result.checks.invariantFailures)process.exitCode=1;console.log(JSON.stringify(result,null,2));
