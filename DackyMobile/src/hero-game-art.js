// GAME ART R4 — display only. Original cards and their actual actions stay in DOM.
const choices=new Map();
function node(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=String(text);return e}
const txt=e=>e?.textContent?.trim()||'';
function artCopy(img){if(!img)return null;const a=node('img','h01-ga-choice-art');a.src=img.currentSrc||img.src;a.alt='';a.decoding='async';if(img.style.objectViewBox)a.style.objectViewBox=img.style.objectViewBox;a.style.objectFit='contain';a.style.objectPosition=img.style.objectPosition||'center';return a}
function emblem(icon,key,cls='h01-ga-emblem'){const e=node('span',cls);e.append(icon(key));return e}
const states={active:'Đang dùng',owned:'Đã mở',complete:'Hoàn thành',ready:'Có thể mở',locked:'Chưa mở',empty:'Trống'};
const skillMarks={
 'Truy kích':{mark:'sword',limit:75,side:'Binh lực địch'},
 'Tử chiến':{mark:'fire',limit:35,side:'Binh lực ta'},
 'Mưu lược':{mark:'shield',caption:'Công & thủ'},
 'Ban phúc':{mark:'pulse',caption:'Hồi quân mỗi vòng'},
 'Trùng sinh':{mark:'pulse',caption:'Hồi quân khi hết quân'},
 'Né chiêu':{mark:'shield',caption:'Xác suất né'}
};
function skillDiagram(card,icon){
 const model=skillMarks[card.dataset.h01Skill];if(!model)return;
 const section=node('section','h01-ga-skill-diagram'),visual=emblem(icon,model.mark,'h01-ga-sigil'),copy=node('div','h01-ga-diagram-copy');
 if(model.limit){
  const bar=node('div','h01-ga-threshold');bar.setAttribute('role','img');bar.setAttribute('aria-label',model.side+' dưới '+model.limit+' phần trăm');bar.style.setProperty('--threshold',model.limit+'%');bar.append(node('span','h01-ga-threshold-fill'),node('i','h01-ga-threshold-marker'));
  const labels=node('div','h01-ga-threshold-labels');labels.append(node('span','','0%'),node('b','','Dưới '+model.limit+'%'),node('span','','100%'));copy.append(node('b','',model.side),bar,labels);
 }else{copy.append(node('b','',model.caption));const sigils=node('div','h01-ga-skill-glyphs');sigils.append(icon(model.mark),icon('arrow'),icon(card.dataset.h01Skill==='Né chiêu'?'shield':'pulse'));copy.append(sigils)}
 section.append(visual,copy);card.insertBefore(section,card.querySelector('.h01-skill-effects'));
}
const gallery={
 skills:{container:'.live-skill-grid',card:'.h01-skill-card',key:c=>c.dataset.h01Skill,name:c=>c.dataset.h01Skill,state:c=>c.dataset.h01SkillState,summary:c=>'Cấp '+c.dataset.h01Level+'/50',image:c=>c.querySelector('.h01-skill-icon'),label:'Bí kíp'},
 matrix:{container:'.live-matrix-grid',card:'.live-matrix-card',key:c=>c.dataset.itemId,name:c=>txt(c.querySelector('.h01-matrix-copy>b')),state:c=>c.dataset.h01MatrixState,summary:c=>txt(c.querySelector('.h01-matrix-copy>small')),image:c=>c.querySelector(':scope > img'),label:'Pháp trận'},
 titles:{container:'.hero-title-grid',card:'article',key:c=>c.querySelector('[data-title]')?.dataset.title,name:c=>txt(c.querySelector(':scope > b')),state:c=>c.dataset.h01TitleState,summary:c=>txt(c.querySelector('.h01-title-bonus')),image:c=>c.querySelector('.h01-title-icon'),label:'Huy hiệu'}
};
function mountGallery(root,view,icon){
 const cfg=gallery[view],grid=root.querySelector(cfg.container);if(!grid)return;
 const cards=[...grid.querySelectorAll(':scope > '+cfg.card)];if(!cards.length)return;
 const key=(root.querySelector('.hero-dossier')?.dataset.p02Hero||'')+':'+view,keys=cards.map(cfg.key);
 const shell=node('section','h01-ga-gallery');shell.dataset.h01Gallery=view;
 const rail=node('div','h01-ga-rail');rail.setAttribute('role','group');rail.setAttribute('aria-label',cfg.label);
 const stage=node('div','h01-ga-stage');grid.before(shell);shell.append(rail,stage);stage.append(grid);grid.classList.add('h01-ga-detail-grid');
 const buttons=cards.map((card,i)=>{
  const b=node('button','h01-ga-choice');b.type='button';b.dataset.h01GalleryChoice=String(keys[i]);b.dataset.state=cfg.state(card)||'locked';
  const visual=node('span','h01-ga-choice-visual');visual.append(artCopy(cfg.image(card))||emblem(icon,'medal'),emblem(icon,['complete','owned','active'].includes(b.dataset.state)?'check':b.dataset.state==='ready'?'star':'lock','h01-ga-choice-state'));
  const copy=node('span','h01-ga-choice-copy');copy.append(node('b','',cfg.name(card)),node('small','',cfg.summary(card)));b.append(visual,copy);b.title=cfg.name(card)+' · '+cfg.summary(card)+(states[b.dataset.state]?' · '+states[b.dataset.state]:'');b.setAttribute('aria-label',b.title);b.onclick=()=>select(i,true);rail.append(b);
  if(view==='skills'){
   skillDiagram(card,icon);
   const action=card.querySelector('.h01-skill-actions'),detail=card.querySelector('.h01-skill-detail');
   if(action&&detail)detail.before(action);
  }
  if(view==='titles')card.prepend(emblem(icon,card.dataset.titleKind==='attack'?'sword':card.dataset.titleKind==='magic'?'fire':card.dataset.titleKind==='defense'?'shield':'medal','h01-ga-title-crest'));
  if(view==='matrix'){const art=card.querySelector(':scope > img');if(art){const frame=node('div','h01-ga-matrix-seal');art.before(frame);frame.append(art,emblem(icon,card.dataset.matrixActive==='true'?'check':card.dataset.matrixUnlocked==='true'?'eye':'lock','h01-ga-seal-state'))}}
  return b;
 });
 function select(i,remember){const next=cards[i];if(!next)return;if(remember)choices.set(key,keys[i]);cards.forEach((c,j)=>{c.dataset.h01GalleryVisible=String(j===i);c.hidden=j!==i;buttons[j].setAttribute('aria-pressed',String(j===i))});shell.dataset.selected=String(keys[i]);shell.dataset.selectedState=cfg.state(next)||'locked'}
 select(Math.max(0,keys.indexOf(choices.get(key))),false);
 // Put secondary lore below the actionable codex; keep the original details and tooltip content.
 if(view==='skills'){
  const panel=root.querySelector('[data-live-hero-panel="skills"]');
  if(panel)for(const drawer of panel.querySelectorAll(':scope > .hero-skill-panel,:scope > .hero-artifact-affinity'))panel.append(drawer);
 }
 rail.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;const i=buttons.indexOf(document.activeElement);if(i<0)return;e.preventDefault();const n=e.key==='Home'?0:e.key==='End'?buttons.length-1:(i+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)+buttons.length)%buttons.length;select(n,true);buttons[n].focus()});
}
function enhanceFormation(root){
 for(const row of root.querySelectorAll('.v4-troop-row')){
  const input=row.querySelector('[data-source-troop]'),save=row.querySelector('[data-action="setSourceTroops"]');if(!input||!save)continue;
  const initial=Number(input.value)||0,blocked=save.disabled,controls=node('div','h01-ga-troop-controls'),quick=node('div','h01-ga-troop-quick'),pop=Number(row.dataset.h01TroopPop)||1,returned=row.dataset.h01TroopReturn||'';
  function setCount(n){input.value=String(Math.max(0,Math.min(Number(input.max)||0,n)));input.dispatchEvent(new Event('input',{bubbles:true}));input.focus()}
  const min=node('button','h01-ga-count-button','0');min.type='button';min.title='Trả hết quân (chưa lưu)';min.setAttribute('aria-label',min.title);min.onclick=()=>setCount(0);
  const max=node('button','h01-ga-count-button','Max');max.type='button';max.title='Phối tối đa (chưa lưu)';max.setAttribute('aria-label',max.title);max.onclick=()=>setCount(Number(input.max)||0);min.disabled=max.disabled=blocked;input.disabled=blocked;
  const draft=node('small','h01-ga-troop-draft');draft.setAttribute('aria-live','polite');draft.hidden=true;
  input.before(controls);quick.append(min,input,max);controls.append(quick,save,draft);
  const update=()=>{const value=Number(input.value);const valid=input.value.trim()!==''&&Number.isSafeInteger(value)&&value>=0&&value<=Number(input.max);save.disabled=blocked||!valid;draft.hidden=false;draft.textContent=valid?(value===initial?'Đang phối '+value.toLocaleString('vi-VN')+' quân':initial.toLocaleString('vi-VN')+' → '+value.toLocaleString('vi-VN')+' quân · chưa lưu')+' · '+(value*pop).toLocaleString('vi-VN')+' thống suất'+(returned&&value>0?' · Trả '+returned+' về dự bị':''):'Quân số không hợp lệ · tối đa '+Number(input.max).toLocaleString('vi-VN');draft.dataset.valid=String(valid)};input.addEventListener('input',update);update();
 }
}
// R2 is already embedded by the canonical build. Reuse a real atlas frame as art, never as a fake transaction.
function rasterStill(name,n,frame,cls){
 const e=node('span',cls);e.setAttribute('aria-hidden','true');
 const path='./assets/hero-raster-r2/vfx/'+name+'.webp';
 e.style.backgroundImage='url("'+(globalThis.__DACKY_EMBEDDED_ASSETS__?.[path]||path)+'")';
 e.style.backgroundSize=(n*100)+'% '+(n*100)+'%';
 e.style.backgroundPosition=((frame%n)/(n-1)*100)+'% '+(Math.floor(frame/n)/(n-1)*100)+'%';
 return e;
}
function enhanceCultivation(root){
 const sessions=[...root.querySelectorAll('.r2-session-grid>.h01-ux-session')];
 sessions.forEach((card,i)=>{const ring=card.querySelector('.h01-ux-time-ring');if(ring)ring.prepend(rasterStill('allocatePotential',4,[6,8,10][i]??8,'h01-ritual-still'))});
 const active=root.querySelector('.h01-room-visual');if(active)active.prepend(rasterStill('ascendHero',6,19,'h01-active-ritual-still'));
}
function enhanceRefinement(root,icon){
 const grid=root.querySelector('.r2-refine-grid');if(!grid)return;grid.classList.add('h01-ga-alchemy-tray');
 for(const card of grid.querySelectorAll(':scope > .target-card')){const head=card.querySelector('.h01-ux-refine-head'),art=head?.querySelector('img');if(art){const stand=node('span','h01-ga-alchemy-stand');art.before(stand);stand.append(rasterStill('refineHero',6,20,'h01-ritual-still'),art,emblem(icon,'potion','h01-ga-alchemy-seal'))}}
}
function enhancePotential(root,icon){
 const icons=['sword','fire','scroll','shield','pulse'];[...root.querySelectorAll('.p02-potential-stat')].forEach((r,i)=>{const b=r.querySelector('b');if(b)b.prepend(emblem(icon,icons[i]||'star','h01-ga-attribute-icon'))});
}
export function syncHeroGameArt(root,icon){
 if(!root||root.dataset.heroGameArt==='4')return;root.dataset.heroGameArt='4';
 const view=root.dataset.hero01View;
 if(gallery[view])mountGallery(root,view,icon);
 if(view==='formation')enhanceFormation(root);
 if(view==='growth'){enhanceCultivation(root);enhanceRefinement(root,icon);enhancePotential(root,icon)}
}
