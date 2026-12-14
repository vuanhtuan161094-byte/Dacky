import {syncHeroGameArt} from './hero-game-art.js';
// HERO UX R3: player-facing disclosure; existing game actions and exact data unchanged.
const ns='http://www.w3.org/2000/svg';
const shapes={
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v1"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 8a3 3 0 1 1 4 3c-1 .5-1 1.5-1 2m0 4v.5"/>',
 sword:'<path d="m4 20 4-4m-2-2 4 4M8 16l9-12 3-1-1 4-9 11"/>',
 shield:'<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6z"/>',
 star:'<path d="m12 2 3 7 7 .5-5.5 5 2 7-6.5-4-6.5 4 2-7L2 9.5 7 9z"/>',
 gem:'<path d="M3 8l4-5h10l4 5-9 13zM3 8h18M7 3l5 18 5-18"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 level:'<path d="M5 19h14M6 15l6-7 6 7M6 9l6-7 6 7"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 lock:'<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
 alert:'<path d="M12 3 2 21h20zM12 9v5m0 3v1"/>',
 bag:'<path d="M7 7h10l4 13H3zM8 7a4 4 0 0 1 8 0"/>',
 army:'<path d="M3 4h18v6H3zM3 14h8v6H3zM13 14h8v6h-8z"/>',
 expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 pulse:'<path d="M2 12h5l3-8 4 16 3-8h5"/>',
 arrow:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
 potion:'<path d="M9 3h6M10 3v6L4 18q-1 3 3 3h10q4 0 3-3l-6-9V3M7 15h10"/>',
 scroll:'<path d="M7 3h13v15H9l-2 3H4V6q0-3 3-3zm3 5h6m-6 4h6"/>',
 fire:'<path d="M12 3c5 5 8 10 6 15-2 5-10 5-12 0-2-4 1-8 3-10 0 4 2 3 3-5z"/>',
 path:'<circle cx="5" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7 5h9v7H8v7h9"/>',
 matrix:'<path d="m12 2 10 10-10 10L2 12zM12 6l6 6-6 6-6-6z"/>',
 medal:'<circle cx="12" cy="9" r="6"/><path d="m8 14-2 8 6-3 6 3-2-8"/>',
 compare:'<path d="M3 5h7v14H3zM14 5h7v14h-7zM12 2v20"/>',
 gold:'<circle cx="12" cy="12" r="9"/><path d="M8 8h8v8H8z"/>'
};
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=String(text);return n}
export function heroUxIcon(key){const s=document.createElementNS(ns,'svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.8');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');s.classList.add('h01-ux-icon');s.innerHTML=shapes[key]||shapes.info;return s}
const viewIcons={stats:'pulse',gear:'sword',artifacts:'gem',specialty:'medal',skills:'fire',matrix:'matrix',formation:'army',titles:'medal',growth:'level',cultivation:'clock',refinement:'potion',path:'path',potential:'star'};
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
function popup(heading,owner,fill){
 const existing=document.querySelector('.h01-ux-dialog');if(existing?.open)existing.close();
 const d=el('dialog','h01-ux-dialog');d.setAttribute('aria-label',heading);
 const head=el('header','h01-ux-dialog-head');head.append(el('h3','',heading),iconButton('close','Đóng',()=>d.close()));
 const content=el('section','h01-ux-dialog-body');fill(content,d);
 d.append(head,content);document.body.append(d);d.addEventListener('close',()=>{d.remove();if(owner?.isConnected)owner.focus({preventScroll:true})},{once:true});d.showModal();
 return d;
}
function infoLine(key,label,value){const row=el('div','h01-ux-info-line');row.append(heroUxIcon(key),el('span','',label),el('b','',value));return row}
function itemModel(target){
 const raw=String(target.dataset.gearTip||'').split('\n');const rank=Number(target.dataset.itemRank||0),stars=Number(target.dataset.itemStars||0),gems=Number(target.dataset.itemGems||0);
 const name=raw[0]?(rank?raw[0].replace(/ \+\d+$/,''):raw[0]):target.getAttribute('aria-label')||target.title||'Ô trống';
 return {name,meta:raw[1]||'',rows:raw.slice(2).filter(x=>!x.startsWith('Cường hóa +')),rank,stars,gems,equipped:Boolean(target.dataset.gearTip),art:target.querySelector('img')};
}
function openItem(target,owner){
 if(!target?.isConnected)return;
 const x=itemModel(target);
 popup('Chi tiết trang bị',owner,(content,d)=>{
  const summary=el('div','h01-ux-item-heading');if(x.art){const img=x.art.cloneNode();img.removeAttribute('data-item-tip');img.removeAttribute('title');img.className='h01-ux-item-art';summary.append(img)}
  const id=el('div');id.append(el('h3','',x.name),el('p','',x.meta));summary.append(id);content.append(summary);
  if(x.equipped){const row=el('div','h01-ux-item-values');row.append(infoLine('level','Cường hóa','+'+x.rank),infoLine('star','Sao',x.stars),infoLine('gem','Ngọc',x.gems));content.append(row);
   const source=el('details','h01-ux-source');source.append(el('summary','','Hồ sơ gốc'));
   let group='facts';for(const value of x.rows){if(!value)continue;
    if(value==='Hồ sơ nguồn:'){group='source';continue}
    if(value==='Chỉ số gốc:'||value==='Công dụng:'){group='facts';content.append(el('h4','',value.replace(/:$/,'')));continue}
    if(group==='source'||/^D08 |^Nhấp |^Ảnh |^ID nguồn/.test(value)){source.append(el('p','',value));continue}
    content.append(el('p','h01-ux-item-detail',value));
   }
   if(source.children.length>1)content.append(source);
  }
  if(target.matches('button[data-hero-gear-slot]')){const b=el('button','h01-ux-dialog-action','Đổi / so sánh');b.type='button';b.prepend(heroUxIcon('compare'));b.onclick=()=>{d.close();if(target.isConnected)target.click()};content.append(b)}
 });
}
function decorateButton(b,key){if(b.querySelector(':scope > .h01-ux-icon'))return;b.prepend(heroUxIcon(key));b.classList.add('h01-ux-labeled')}
const actionIcons={enhanceGear:'level',starUpGear:'star',socketGearGem:'gem',removeGearGem:'gem',repairGear:'shield',startCultivation:'clock',cancelCultivation:'check',refineHero:'potion',ascendHero:'level',deifyHero:'star',rebirthHero:'path',trainDivine:'fire',learnCombatSkill:'scroll',upgradeCombatSkill:'level',advanceCombatSkill:'star',evolveArtifact:'path',unequipArtifact:'bag',useMatrix:'matrix',switchMatrix:'eye',setSourceTroops:'check',setReplenish:'army',claimHeroTitle:'medal',recruit:'check',recruitEarned:'scroll',selectHeroHunt:'eye',upgradeTalent:'star'};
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
 const root=scene.querySelector('.hero01-studio');if(!root||root.dataset.heroUx==='3')return;root.dataset.heroUx='3';
 const view=root.dataset.hero01View||'recruitment';
 const heading=root.querySelector('.hero-premium-header>div>b');
 if(heading){const b=iconButton('help','Hướng dẫn '+(root.querySelector('[data-live-hero-tab][aria-pressed="true"]')?.textContent||'Chiêu mộ'),()=>popup('Hướng dẫn',b,content=>{for(const [key,title,copy] of help[view]||[]){const row=el('article','h01-ux-help-row');const text=el('div');text.append(el('b','',title),el('p','',copy));row.append(heroUxIcon(key),text);content.append(row)}}));b.classList.add('h01-ux-help-trigger');heading.append(b)}
 root.querySelectorAll('[data-live-hero-tab],[data-p02-growth-tab]').forEach(b=>decorateButton(b,viewIcons[b.dataset.liveHeroTab||b.dataset.p02GrowthTab]||'info'));
 root.querySelectorAll('button[data-action]').forEach(b=>{if(actionIcons[b.dataset.action])decorateButton(b,actionIcons[b.dataset.action]);if(b.disabled){const parent=b.closest('.target-card,.native-growth-card,.h01-skill-card,.native-forge-actions>article');const reason=b.title||b.dataset.nativeTip;if(parent&&reason&&!parent.dataset.nativeTip){parent.dataset.nativeTip=reason;parent.tabIndex=0}}});
 root.querySelectorAll('.h01-state-chip').forEach(c=>{const glyph=c.querySelector(':scope > span');if(glyph){const key=['ready','complete'].includes(c.dataset.state)?'check':c.dataset.state==='locked'?'lock':c.dataset.state==='unknown'?'alert':c.dataset.state==='empty'?'bag':c.dataset.state==='active'?'star':'gem';glyph.replaceChildren(heroUxIcon(key))}});
 root.querySelectorAll('.native-growth-card').forEach(c=>{const key={jade:'level',gold:'star',violet:'path',blue:'fire'}[c.dataset.stage]||'path';const icon=el('span','h01-ux-stage-emblem');icon.append(heroUxIcon(key));c.prepend(icon)});
 initGear(root,view);
 syncHeroGameArt(root,heroUxIcon);
}
