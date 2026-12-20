// HERO01 RASTER-R1: pre-rendered atlas playback; no SVG, path, particles or canvas at runtime.
const profiles=Object.freeze({"enhanceGear":{"kind":"forge","ms":1700,"grid":5,"frames":25},"starUpGear":{"kind":"constellation","ms":2050,"grid":5,"frames":25},"socketGearGem":{"kind":"crystal-in","ms":1650,"grid":5,"frames":25},"removeGearGem":{"kind":"crystal-out","ms":1450,"grid":4,"frames":16},"refineHero":{"kind":"alchemy","ms":2100,"grid":6,"frames":36},"startCultivation":{"kind":"breath","ms":1700,"grid":5,"frames":25},"finishCultivation":{"kind":"essence","ms":1900,"grid":5,"frames":25},"cancelCultivation":{"kind":"essence","ms":1500,"grid":4,"frames":16},"learnCombatSkill":{"kind":"script","ms":1750,"grid":5,"frames":25},"upgradeCombatSkill":{"kind":"script","ms":1550,"grid":5,"frames":25},"advanceCombatSkill":{"kind":"seal","ms":2050,"grid":5,"frames":25},"upgradeTalent":{"kind":"lotus","ms":1800,"grid":5,"frames":25},"allocatePotential":{"kind":"essence","ms":1200,"grid":4,"frames":16},"ascendHero":{"kind":"ascension","ms":2300,"grid":6,"frames":36},"deifyHero":{"kind":"ascension","ms":2300,"grid":6,"frames":36},"rebirthHero":{"kind":"lotus","ms":2100,"grid":6,"frames":36},"trainDivine":{"kind":"seal","ms":1800,"grid":5,"frames":25},"evolveArtifact":{"kind":"seal","ms":2050,"grid":5,"frames":25},"useMatrix":{"kind":"matrix","ms":1900,"grid":5,"frames":25},"switchMatrix":{"kind":"matrix","ms":1350,"grid":4,"frames":16},"claimHeroTitle":{"kind":"award","ms":1850,"grid":5,"frames":25},"setSourceTroops":{"kind":"ranks","ms":1250,"grid":4,"frames":16},"heroRootGift":{"kind":"alchemy","ms":2100,"grid":6,"frames":36,"asset":"refineHero"},"heroReset":{"kind":"essence","ms":1200,"grid":4,"frames":16,"asset":"allocatePotential"},"reinvestHeroXp":{"kind":"essence","ms":1900,"grid":5,"frames":25,"asset":"finishCultivation"}});
const neutral=Object.freeze({"kind":"dissipate","ms":1500,"grid":4,"frames":16});
const assetUrl=p=>globalThis.__DACKY_EMBEDDED_ASSETS__?.[p]||p;
export const heroFxProfile=(action,ok=true)=>profiles[action]?(ok?profiles[action]:neutral):null;

// Additional authored raster layer; same receipt, independent phase.
const accents=Object.freeze({
 allocatePotential:['finishCultivation','r1',5,25,'gather'],upgradeTalent:['allocatePotential','r2',4,16,'seal'],reinvestHeroXp:['upgradeTalent','r1',5,25,'rise'],
 heroReset:['dissipate','r2',4,16,'release'],startCultivation:['allocatePotential','r2',4,16,'gather'],finishCultivation:['upgradeTalent','r1',5,25,'rise'],
 refineHero:['allocatePotential','r2',4,16,'gather'],ascendHero:['finishCultivation','r1',5,25,'rise'],deifyHero:['upgradeTalent','r1',5,25,'seal'],rebirthHero:['dissipate','r2',4,16,'release'],trainDivine:['advanceCombatSkill','r1',5,25,'seal'],
 learnCombatSkill:['allocatePotential','r2',4,16,'gather'],upgradeCombatSkill:['upgradeTalent','r1',5,25,'seal'],advanceCombatSkill:['finishCultivation','r1',5,25,'rise'],
 useMatrix:['upgradeTalent','r1',5,25,'seal'],switchMatrix:['allocatePotential','r2',4,16,'gather'],evolveArtifact:['upgradeTalent','r1',5,25,'seal'],
 enhanceGear:['allocatePotential','r2',4,16,'gather'],starUpGear:['upgradeTalent','r1',5,25,'seal'],socketGearGem:['allocatePotential','r2',4,16,'gather'],setSourceTroops:['allocatePotential','r2',4,16,'gather']
});
let current=null;
export function clearHeroUiFx(){if(current){cancelAnimationFrame(current.raf||0);clearTimeout(current.timer);current.layer.remove();current=null}}
export function playHeroUiFx(anchor,action,ok=true){
 const profile=heroFxProfile(action,ok);
 if(!profile||!anchor?.isConnected||!anchor.closest('.hero01-studio')||document.body.classList.contains('effects-off')||document.body.classList.contains('reduce-motion')||matchMedia('(prefers-reduced-motion: reduce)').matches)return null;
 const r=anchor.getBoundingClientRect();if(r.width<=0||r.height<=0||r.bottom<0||r.top>innerHeight)return null;
 clearHeroUiFx();
 const layer=document.createElement('div');layer.className='h01-premium-fx h01-raster-fx';layer.dataset.h01FxAction=action;layer.dataset.h01FxKind=profile.kind;layer.dataset.h01FxResult=ok?'success':'unchanged';layer.dataset.h01FxDuration=String(profile.ms);layer.dataset.h01FxGrid=String(profile.grid);layer.dataset.h01FxFrames=String(profile.frames);layer.dataset.h01FxFrame='0';layer.dataset.render='atlas';layer.setAttribute('aria-hidden','true');
 const compactAlchemy=!!anchor.closest('.h01-ga-alchemy-stand,.h01-ux-refine-head'),roomVisual=anchor.classList.contains('h01-room-visual'),compactAction=!!anchor.closest('.h01-ga-attribute-icon,.h01-ux-stage-emblem,.h01-potential-item,[data-action="reinvestHeroXp"]');
 const portraitStage=anchor.classList.contains('g08-command-portrait'),growthStage=ok&&['allocatePotential','upgradeTalent','reinvestHeroXp','heroReset'].includes(action),ritualScene=anchor.classList.contains('commercial-ritual-scene'),major=ok&&['ascendHero','deifyHero','rebirthHero','trainDivine'].includes(action),width=portraitStage?Math.min(240,Math.max(164,r.height*2.1)):growthStage?(action==='allocatePotential'?Math.min(280,Math.max(190,r.width*.34)):Math.min(200,Math.max(145,r.width*.45))):ritualScene?Math.min(230,r.width*.98,r.height*1.3):compactAlchemy?Math.min(122,Math.max(92,r.width*1.8)):roomVisual?Math.min(170,Math.max(115,r.width)):major?Math.min(228,Math.max(180,r.width*2.4)):compactAction?Math.min(166,Math.max(118,r.width*1.5)):Math.min(252,Math.max(160,r.width*.76)),height=portraitStage||growthStage?width:width*.75;
 const cx=r.left+(portraitStage||growthStage||ritualScene||compactAlchemy||roomVisual||compactAction?r.width/2:Math.min(r.width/2,110)),cy=r.top+(portraitStage||growthStage||ritualScene||compactAlchemy||roomVisual||compactAction?r.height/2:Math.min(r.height/2,62));
 layer.style.width=width+'px';layer.style.height=height+'px';layer.style.left=Math.max(0,Math.min(innerWidth-width,cx-width/2))+'px';layer.style.top=Math.max(0,Math.min(innerHeight-height,cy-height/2))+'px';
 const key=ok?(profile.asset||action):'dissipate',revision=['allocatePotential','ascendHero','deifyHero','rebirthHero','refineHero','dissipate'].includes(key)?'r2':'r1';
 const path='./assets/hero-raster-'+revision+'/vfx/'+key+'.webp',url=assetUrl(path),n=profile.grid;layer.dataset.h01FxRevision=revision;
 layer.style.backgroundImage='url("'+url+'")';layer.style.backgroundSize=(n*100)+'% '+(n*100)+'%';layer.style.backgroundPosition='0% 0%';
 const secondary=ok?accents[action]:null;let accent=null,accentImage=null;
 if(secondary){const [name,rev,grid,frames,phase]=secondary;accent=document.createElement('span');accent.className='g08-raster-accent';accent.dataset.phase=phase;const src=assetUrl('./assets/hero-raster-'+rev+'/vfx/'+name+'.webp');accent.style.backgroundImage='url("'+src+'")';accent.style.backgroundSize=(grid*100)+'% '+(grid*100)+'%';accent.style.opacity='0';accentImage=new Image();accentImage.src=src;layer.append(accent);layer.dataset.g08LayerCount='2';}
 document.body.append(layer);const handle={layer,raf:0,timer:0};current=handle;
 const image=new Image();image.src=url;let start=null,last=-1;
 const tick=now=>{if(current!==handle||!layer.isConnected)return;if(start===null)start=now;const t=Math.max(0,now-start),frame=Math.min(profile.frames-1,Math.floor(t/profile.ms*profile.frames));
 if(frame!==last){last=frame;layer.dataset.h01FxFrame=String(frame);layer.style.backgroundPosition=((frame%n)/(n-1)*100)+'% '+(Math.floor(frame/n)/(n-1)*100)+'%'}
 if(accent&&accentImage?.naturalWidth){const q=t/profile.ms,phase=secondary[4],p=phase==='gather'||phase==='release'?Math.min(1,q*1.65):Math.max(0,(q-.22)/.78),grid=secondary[2],idx=Math.min(secondary[3]-1,Math.floor(p*secondary[3]));accent.style.backgroundPosition=((idx%grid)/(grid-1)*100)+'% '+(Math.floor(idx/grid)/(grid-1)*100)+'%';accent.style.opacity=String(Math.max(0,Math.sin(Math.PI*p))*.68);accent.style.transform='scale('+(phase==='release'?1.15+.25*p:phase==='rise'?.68+.65*p:1.18-.25*p)+')';}if(t>=profile.ms){clearHeroUiFx();return}handle.raf=requestAnimationFrame(tick)};
 const begin=()=>{if(current===handle){layer.dataset.decoded='true';handle.raf=requestAnimationFrame(tick)}};
 const fail=()=>{if(current===handle){layer.dataset.renderError='decode';clearHeroUiFx()}};
 handle.timer=setTimeout(()=>{if(current===handle)clearHeroUiFx()},profile.ms+1000);
 if(image.complete&&image.naturalWidth>0)begin();else if(typeof image.decode==='function')image.decode().then(begin,fail);else {image.onload=begin;image.onerror=fail}
 return layer;
}
