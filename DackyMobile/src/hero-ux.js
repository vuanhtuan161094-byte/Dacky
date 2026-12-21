import {syncHeroGameArt} from './hero-game-art.js';
import {sharedRasterPath} from './ui-raster.js';
// HERO UX R3: player-facing disclosure; existing game actions and exact data unchanged.
const rasterKeys=new Set(["info","help","sword","shield","star","gem","clock","level","check","lock","alert","bag","army","expand","eye","close","pulse","arrow","potion","scroll","fire","path","matrix","medal","compare","gold","armor","wood","water","earth","wind","neutral","overview","growth","combat","formation"]);
const rasterAsset=p=>globalThis.__DACKY_EMBEDDED_ASSETS__?.[p]||p;
const rasterIcon=key=>rasterAsset(rasterKeys.has(key)?'./assets/hero-raster-r1/icons/'+key+'.webp':sharedRasterPath(key)||'./assets/hero-raster-r1/icons/neutral.webp');
const heroStatRaster=Object.freeze({attack:'sword',magic:'scroll',defense:'armor',resistance:'shield',speed:'wind',leadership:'army',power:'combat'});
function replaceHeroPremiumRaster(root){
 for(const img of root.querySelectorAll('img[data-premium-icon]')){const stat=heroStatRaster[img.closest('[data-h01-stat]')?.dataset.h01Stat],key=stat||img.dataset.premiumIcon,path=stat?null:sharedRasterPath(key);if(stat||path){img.src=stat?rasterIcon(stat):rasterAsset(path);img.dataset.h01RasterIcon=key;img.classList.add('h01-raster-icon')}}
 // Keep real item/portrait pictures unchanged; only replace explicit category SVG fallback.
 for(const img of root.querySelectorAll('img.premium-category-icon:not([data-h01-raster-icon])')){
  if(!img.src.startsWith('data:image/svg+xml')&&!/\.svg(?:\?|$)/i.test(img.getAttribute('src')||''))continue;
  const key=img.dataset.premiumFallback||img.dataset.premiumIcon||'unknown',path=sharedRasterPath(key);
  img.src=path?rasterAsset(path):rasterIcon('info');img.dataset.h01RasterIcon=key;img.classList.add('h01-raster-icon')
 }
}
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=String(text);return n}
export function heroUxIcon(key){const img=document.createElement('img');img.src=rasterIcon(key);img.alt='';img.setAttribute('aria-hidden','true');img.className='h01-ux-icon h01-raster-icon';img.dataset.h01RasterIcon=rasterKeys.has(key)||sharedRasterPath(key)?key:'neutral';img.draggable=false;return img}
const viewIcons={stats:'overview',gear:'armor',artifacts:'artifact',specialty:'star',skills:'scroll',matrix:'matrix',formation:'formation',titles:'medal',growth:'level',cultivation:'clock',refinement:'potion',path:'path',potential:'star'};
const help={
 stats:[['pulse','Chỉ số','Các giá trị hiện tại của thần tiên; rê chuột để xem ý nghĩa.'],['sword','Trang bị','Rê chuột để xem món đồ. Bấm vào ô để đổi hoặc so sánh. Nút kính lúp mở hồ sơ đầy đủ.'],['star','Viền & sao','Màu viền ngoài: phẩm chất. Viền trong: nhóm cường hóa. Cấp và số sao chính xác trong chi tiết.']],
 gear:[['eye','Xem đồ','Rê hoặc dùng bàn phím để đổi món đang xem; bấm Rèn để chuyển đúng món đó. Nút mở rộng xem đầy đủ chỉ số và ngọc.'],['compare','So sánh','Bấm ô vật phẩm để mở túi đồ tương thích và so sánh.'],['potion','Rèn','Chi phí, số đang có và xác suất hiển thị trước khi bấm. Thất bại cường hóa giữ cấp. Thay ngọc hợp lệ trả ngọc cũ.']],
 artifacts:[['gem','Pháp bảo','Bốn vị trí. Rê chuột hoặc mở kính lúp để xem công dụng, tiến hóa và các chỉ số.'],['path','Tiến hóa','Mở nhánh của món đang dùng để xem lượt thi triển và điều kiện còn thiếu.']],
 growth:[['clock','Tiên cảnh','Miễn phí, tối đa 18 giờ/ngày UTC; tích lũy khi offline. Không cộng điểm Chiến Kỹ.'],['potion','Luyện Tiên','Chọn bầu và đan bổ trợ. Xác suất và căn cốt theo báo giá; thất bại mất nguyên liệu, giữ căn cốt.'],['path','Tiến hóa','Phi thăng, Phong thần, Chuyển sinh, Thần thông là các mốc riêng. Chọn nút để xem điều kiện.'],['star','Tiềm năng','Phân bổ điểm đang có; thiên phú dùng mảnh.']],
 skills:[['fire','Chiến Kỹ','Chọn bí kíp để xem hiệu lực hiện tại và sau lần nâng tiếp theo. Tất cả kỹ năng đã học có hiệu lực; hình minh họa là điều kiện hoặc hiệu lực, không phải mô phỏng trận đánh.'],['scroll','Chi tiết','Điều kiện kích hoạt, giới hạn và cách nhận điểm nằm trong Quy tắc Chiến Kỹ.']],
 specialty:[['army','Binh chủng','Thưởng chỉ áp dụng họ binh chủng chuyên tinh đang hiển thị.'],['medal','Bậc','Các mốc XP và phần trăm thưởng lấy từ cấp hiện tại; mốc sáng là bậc đã đạt.']],
 matrix:[['matrix','Ma Trận','Chỉ số các ma trận đã mở cộng dồn. Chọn một vòng sáng để hiển thị.'],['lock','Chưa mở','Xem món đồ và điều kiện kích hoạt khi rê chuột.']],
 formation:[['army','Thống suất','Số đã dùng / sức chứa quân. Thanh tỷ lệ không phóng đại số quân.'],['bag','Dự bị','Phối số quân từ thành đang đóng; nhập 0 để trả quân. Bấm Lưu để xác nhận.'],['check','Ưu tiên','Danh sách chọn nhanh không tự tạo đạo quân.']],
 titles:[['medal','Danh hiệu','Tiến độ, thuộc tính được cộng và thời hạn. Nhận khi đạt điều kiện.'],['clock','Thời hạn','Chỉ đeo một danh hiệu có hiệu lực tại một thời điểm.']],
 recruitment:[['eye','Chân dung','Xem tên, nghề, thuộc tính và nguồn ảnh; ảnh chung không phải chân dung riêng.'],['gold','Chiêu mộ','Giá và lý do chưa đủ điều kiện lấy từ trạng thái tài khoản.'],['scroll','Đổi thẻ','Xem số thẻ cần và điều kiện đổi.']]
};
function iconButton(key,label,fn){const b=el('button','h01-ux-icon-button');b.type='button';b.setAttribute('aria-label',label);b.title=label;b.append(heroUxIcon(key));b.addEventListener('click',fn);return b}
let dialogSequence=0;
function popup(heading,owner,fill,kind='info'){
 const existing=document.querySelector('.h01-ux-dialog[open]');if(existing)existing.close();
 const d=el('dialog','h01-ux-dialog');d.dataset.kind=kind;d.setAttribute('aria-modal','true');
 const title=el('h3','',heading);title.id='h01-ux-dialog-title-'+(++dialogSequence);d.setAttribute('aria-labelledby',title.id);
 const head=el('header','h01-ux-dialog-head'),close=iconButton('close','Đóng',()=>d.close());head.append(title,close);
 const content=el('section','h01-ux-dialog-body');fill(content,d);
 d.append(head,content);if(kind==='artifact'||kind==='skill'||kind==='gear'){const foot=el('footer','h01-inspector-footer');foot.append(el('small','','Hồ sơ chỉ đọc'),iconButton('close','Đóng hồ sơ',()=>d.close()));d.append(foot)}document.body.append(d);
 d.addEventListener('close',()=>{d.remove();if(owner?.isConnected)owner.focus({preventScroll:true})},{once:true});
 d.showModal();close.focus({preventScroll:true});return d;
}
function infoLine(key,label,value){const row=el('div','h01-ux-info-line');row.append(heroUxIcon(key),el('span','',label),el('b','',value));return row}
function itemModel(target){
 const raw=String(target.dataset.gearTip||'').split('\n');const rank=Number(target.dataset.itemRank||0),stars=Number(target.dataset.itemStars||0),gems=Number(target.dataset.itemGems||0);
 const name=raw[0]?(rank?raw[0].replace(/ \+\d+$/,''):raw[0]):target.getAttribute('aria-label')||target.title||'Ô trống';
 return {name,meta:raw[1]||'',rows:raw.slice(2).filter(x=>!x.startsWith('Cường hóa +')),rank,stars,gems,equipped:Boolean(target.dataset.gearTip),art:target.querySelector('img[data-item-art-id]')||target.querySelector('img:not(.h01-ux-icon):not(.h01-raster-icon)')||target.querySelector('img')};
}
function openItem(target,owner){
 if(!target?.isConnected)return;
 const x=itemModel(target),artifact=target.closest('.v4-artifact-dock article');
 popup(artifact?'Hồ sơ pháp bảo':'Chi tiết trang bị',owner,(content,d)=>{
  const summary=el('div','h01-ux-item-heading');if(x.art){const img=el('img','h01-ux-item-art');img.src=x.art.currentSrc||x.art.src;img.alt=x.name;const crop=x.art.style.objectViewBox||getComputedStyle(x.art).objectViewBox;if(crop&&crop!=='none')img.style.objectViewBox=crop;if(x.art.dataset.itemArtId)img.dataset.itemArtId=x.art.dataset.itemArtId;summary.append(img)}
  const id=el('div');id.append(el('small','h01-inspector-kicker',artifact?'PHÁP BẢO':'TRANG BỊ'),el('h3','',x.name),el('p','',x.meta));summary.append(id);content.append(summary);
  const facts=el('section','h01-inspector-facts'),layout=el('div','h01-inspector-columns');layout.append(facts);content.append(layout);
  if(x.equipped&&!artifact){const row=el('div','h01-ux-item-values');row.append(infoLine('level','Cường hóa','+'+x.rank),infoLine('star','Sao',x.stars),infoLine('gem','Ngọc',x.gems));facts.append(row)}
  if(x.equipped){
   const source=el('details','h01-ux-source');source.append(el('summary','','Hồ sơ gốc'));
   let group='facts';for(const value of (x.rows||[])){if(!value)continue;
    if(value==='Hồ sơ nguồn:'){group='source';continue}
    if(value==='Chỉ số gốc:'||value==='Công dụng:'){group='facts';facts.append(el('h4','',value.replace(/:$/,'')));continue}
    if(group==='source'||/^D08 |^Nhấp |^Ảnh |^ID nguồn/.test(value)){source.append(el('p','',value));continue}
    facts.append(el('p','h01-ux-item-detail',value));
   }
   if(source.children.length>1)facts.append(source);
  }
  if(artifact){
   const evolution=artifact.querySelector('.gear-artifact-evolution'),path=el('section','h01-inspector-path');path.append(el('h4','','Lộ trình tiến hóa'));
   if(evolution){const copy=el('div','h01-ux-artifact-evolution');for(const branch of evolution.querySelectorAll('.native-artifact-branch')){const row=branch.cloneNode(true);row.querySelectorAll('button,[data-action]').forEach(n=>n.remove());copy.append(row)}path.append(copy)}else path.append(el('p','','Chưa có lộ trình hiển thị.'));
   layout.append(path);
   const quality=artifact.querySelector('.h01-artifact-quality')?.textContent?.trim();
   if(quality)id.append(el('small','h01-inspector-quality',quality));
   content.append(el('small','h01-ux-artifact-note','Chỉ xem thông tin · không thay đổi trang bị hoặc tiêu hao vật phẩm.'));
  }
  if(target.matches('button[data-hero-gear-slot]')){const b=el('button','h01-ux-dialog-action','Đổi / so sánh');b.type='button';b.prepend(heroUxIcon('compare'));b.onclick=()=>{d.close();if(target.isConnected)target.click()};content.append(b)}
 },artifact?'artifact':'gear');
}
function openSkill(target,owner){
 const card=target.closest('.h01-skill-card');if(!card)return;
 const name=card.dataset.h01Skill||'Chiến Kỹ',detail=card.querySelector('.h01-skill-detail')?.dataset.nativeTip||'Chưa có mô tả chi tiết.';
 const clone=card.cloneNode(true);clone.querySelectorAll('.h01-skill-actions,.h01-skill-detail,[data-h01-open-skill],:scope > header,:scope > progress').forEach(n=>n.remove());clone.querySelectorAll('button').forEach(n=>n.remove());
 popup('Hồ sơ Chiến Kỹ',owner,(content,d)=>{
  const heading=el('div','h01-ux-skill-heading'),art=card.querySelector('.h01-skill-icon')?.cloneNode(true),copy=el('div','h01-ux-skill-copy-head');
  copy.append(el('b','',name),el('small','','Cấp '+(card.dataset.h01Level||0)+'/50 · '+(card.querySelector('.h01-state-chip')?.textContent?.trim()||'Trạng thái hiện tại')));
  if(art)heading.append(art);heading.append(copy);content.append(heading);
  const columns=el('div','h01-inspector-columns h01-skill-inspector-columns'),mechanic=el('section','h01-inspector-facts'),effects=el('section','h01-inspector-path');mechanic.append(el('h4','','Điều kiện kích hoạt'),el('p','h01-ux-skill-description',detail));
  const diagram=clone.querySelector('.h01-ga-skill-diagram');if(diagram)mechanic.append(el('h4','','Cơ chế'),diagram);
  effects.append(el('h4','','Hiệu lực hiện tại / cấp kế tiếp'),clone);columns.append(mechanic,effects);content.append(columns);
  content.append(el('small','h01-ux-skill-note','Chỉ xem thông tin · không học hoặc thi triển kỹ năng.'));
  const action=card.querySelector('.h01-skill-actions button:not(:disabled)');
  if(action){const jump=el('button','h01-ux-dialog-action','Đến thao tác kỹ năng');jump.type='button';jump.prepend(heroUxIcon('level'));jump.onclick=()=>{d.close();action.focus({preventScroll:true})};content.append(jump)}
 },'skill');
}
function initSkillInspector(root){
 if(root.dataset.h01SkillInspector==='1')return;root.dataset.h01SkillInspector='1';
 root.querySelectorAll('[data-h01-open-skill]').forEach(b=>{if(!b.querySelector(':scope > .h01-ux-icon'))b.prepend(heroUxIcon('info'));b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-label','Mở hồ sơ '+(b.closest('.h01-skill-card')?.dataset.h01Skill||'Chiến Kỹ'))});
 root.addEventListener('click',event=>{const b=event.target.closest?.('[data-h01-open-skill]');if(!b||!root.contains(b))return;event.preventDefault();openSkill(b,b)});
}
function decorateHeroTooltips(root){
 for(const target of root.querySelectorAll('[title]')){
  const title=target.getAttribute('title');if(title&&!target.dataset.gearTip&&!target.dataset.itemTip&&!target.dataset.nativeTip)target.dataset.nativeTip=title;
  target.removeAttribute('title');
 }
 root.querySelectorAll('[data-gear-tip],[data-item-tip],[data-native-tip]').forEach(target=>target.setAttribute('aria-keyshortcuts','I'));
}
function decorateButton(b,key){if(b.querySelector(':scope > .h01-ux-icon'))return;b.prepend(heroUxIcon(key));b.classList.add('h01-ux-labeled')}
const actionIcons={enhanceGear:'level',starUpGear:'star',socketGearGem:'gem',removeGearGem:'gem',repairGear:'shield',startCultivation:'clock',cancelCultivation:'close',refineHero:'potion',ascendHero:'level',deifyHero:'star',rebirthHero:'path',trainDivine:'fire',learnCombatSkill:'scroll',upgradeCombatSkill:'level',advanceCombatSkill:'star',evolveArtifact:'path',unequipArtifact:'bag',useMatrix:'matrix',switchMatrix:'compare',setSourceTroops:'check',setReplenish:'army',claimHeroTitle:'medal',recruit:'check',recruitEarned:'scroll',selectHeroHunt:'eye',upgradeTalent:'star'};
function initGear(root,view){
 const targets=[...root.querySelectorAll('.hero-equipment-slot,.p02-gear-grid>.p02-gear-cell,.v4-artifact-dock article[data-gear-tip]')];if(!targets.length)return;
 let selected=targets.find(x=>x.dataset.itemId&&x.dataset.itemId===root.querySelector('.native-forge-item')?.dataset.itemId)||targets.find(x=>x.dataset.gearTip)||targets[0];
 const strip=view==='gear'?el('div','h01-ux-inspector-strip'):null;
 if(strip){
  const button=iconButton('expand','Chi tiết trang bị',()=>openItem(selected,button));button.classList.add('h01-ux-open-inspector');
  const preview=el('div','h01-ux-inspector-preview');const forge=el('button','h01-ga-forge-jump','Rèn');forge.type='button';forge.prepend(heroUxIcon('level'));forge.title='Rèn món đang xem';forge.setAttribute('aria-label',forge.title);strip.append(preview,forge,button);
  root.querySelector('.p02-gear-summary')?.append(strip);
  const paint=()=>{const x=itemModel(selected),name=el('b','h01-ux-selected-name',x.name),values=el('div','h01-ux-preview-values');if(x.equipped){values.append(infoLine('level','Cường hóa','+'+x.rank),infoLine('star','Sao',x.stars),infoLine('gem','Ngọc',x.gems));}preview.replaceChildren(name,values);strip.dataset.selectedItem=selected.dataset.itemId||'';strip.dataset.selectedRank=String(x.rank);strip.dataset.selectedStars=String(x.stars);strip.dataset.selectedGems=String(x.gems);forge.dataset.h01ForgeJump=selected.dataset.h01ForgeIndex||'';forge.dataset.h01ForgeHero=selected.dataset.hero||'';forge.disabled=!x.equipped||selected.dataset.h01ForgeIndex==null||Number(selected.dataset.h01ForgeIndex)<0;forge.title=forge.disabled?'Chưa có trang bị':'Rèn '+x.name;forge.setAttribute('aria-label',forge.title);};
  const choose=e=>{const next=e.target.closest?.('.p02-gear-grid>.p02-gear-cell');if(!next||!targets.includes(next)||next===selected)return;selected=next;targets.forEach(t=>t.dataset.h01InspectCurrent=String(t===selected));paint()};
  root.addEventListener('pointerover',choose);root.addEventListener('focusin',choose);selected.dataset.h01InspectCurrent='true';paint();
 }else{
  const host=root.querySelector(view==='stats'?'.hero-portrait-heading':'.v4-artifact-dock>h4');
  if(host){const b=iconButton('eye','Chi tiết trang bị',()=>openItem(selected,b));b.classList.add('h01-ux-open-inspector');host.append(b)}
  const choose=e=>{const next=e.target.closest?.('.hero-equipment-slot,.v4-artifact-dock article[data-gear-tip]');if(next&&targets.includes(next))selected=next};root.addEventListener('pointerover',choose);root.addEventListener('focusin',choose);
 }
}
export function syncHeroExperience(scene){
 const root=scene.querySelector('.hero01-studio');if(!root||root.dataset.heroUx==='4')return;root.dataset.heroUx='4';
 const view=root.dataset.hero01View||'recruitment';
 replaceHeroPremiumRaster(root);
 const heading=root.querySelector('.hero-premium-header>div>b');
 if(heading){const b=iconButton('help','Hướng dẫn '+(root.querySelector('[data-live-hero-tab][aria-pressed="true"],[data-hero-v2-tab][aria-pressed="true"]')?.textContent||'Chiêu mộ'),()=>popup('Hướng dẫn',b,content=>{for(const [key,title,copy] of help[view]||[]){const row=el('article','h01-ux-help-row');const text=el('div');text.append(el('b','',title),el('p','',copy));row.append(heroUxIcon(key),text);content.append(row)}}));b.classList.add('h01-ux-help-trigger');heading.append(b)}
 root.querySelectorAll('[data-live-hero-tab],[data-p02-growth-tab],[data-hero-v2-tab]').forEach(b=>decorateButton(b,viewIcons[b.dataset.liveHeroTab||b.dataset.p02GrowthTab||b.dataset.heroV2Sub]||'info'));
 root.querySelectorAll('button[data-action]').forEach(b=>{if(actionIcons[b.dataset.action])decorateButton(b,actionIcons[b.dataset.action]);if(b.disabled){const parent=b.closest('.target-card,.native-growth-card,.h01-skill-card,.native-forge-actions>article');const reason=b.title||b.dataset.nativeTip;if(parent&&reason&&!parent.dataset.nativeTip){parent.dataset.nativeTip=reason;parent.tabIndex=0}}});
 root.querySelectorAll('.h01-state-chip').forEach(c=>{const glyph=c.querySelector(':scope > span');if(glyph){const key=['ready','complete'].includes(c.dataset.state)?'check':c.dataset.state==='locked'?'lock':c.dataset.state==='unknown'?'alert':c.dataset.state==='empty'?'bag':c.dataset.state==='active'?'star':'gem';glyph.replaceChildren(heroUxIcon(key))}});
 root.querySelectorAll('.native-growth-card').forEach(c=>{
  const key={jade:'level',gold:'star',violet:'path',blue:'fire'}[c.dataset.stage]||'path',icon=el('span','h01-ux-stage-emblem');
  const idx={jade:0,gold:1,violet:2,blue:3}[c.dataset.stage];
  if(root.classList.contains('commercial-hero')&&idx!==undefined){
   const visual=el('span','commercial-stage-art');visual.dataset.stageIndex=String(idx);visual.setAttribute('aria-hidden','true');icon.append(visual);
  }else icon.append(heroUxIcon(key));
  c.prepend(icon)
 });
 initGear(root,view);
 syncHeroGameArt(root,heroUxIcon);
 initSkillInspector(root);
 decorateHeroTooltips(root);
}
