// HERO01: presentation-only grouped navigation. All nine existing action keys remain
// direct targets; no additional navigation state, duplicated controls or game data.
const groups=[
 ['overview','Tổng quan','stats','titles','gear'],
 ['attributes','Thuộc tính','potential'],
 ['growth','Tu luyện','growth'],
 ['evolution','Tiến hóa','path'],
 ['combat','Chiến đấu','skills','artifacts','matrix'],
 ['formation','Chỉ huy','formation','specialty']
];
const rasterAsset=p=>globalThis.__DACKY_EMBEDDED_ASSETS__?.[p]||p;
const navIcon={overview:'overview',attributes:'overview',growth:'growth',evolution:'growth',combat:'combat',formation:'formation'};
const imageMarkup=(key,cls='h01-raster-icon')=>'<img class="'+cls+'" data-h01-raster-icon="'+key+'" alt="" aria-hidden="true" draggable="false" src="'+rasterAsset('./assets/hero-raster-r1/icons/'+key+'.webp')+'">';
const navArt=k=>imageMarkup(navIcon[k]||'overview');
const navHelp={stats:'Chỉ số, tiềm năng, ô trang bị',titles:'Danh hiệu và điều kiện nhận',growth:'EXP, luyện tiên, tiến hóa, tiềm năng',gear:'Đổi, tháo, cường hóa trang bị',artifacts:'Trang bị và tiến hóa pháp bảo',skills:'Chiến kỹ của thần tiên',specialty:'Chuyên tinh chỉ huy',matrix:'Ma trận',formation:'Phối quân từ quân dự bị'};
export function heroStudioTabs(views,active,growthTab='cultivation'){
 const labels=new Map([...views,['potential','Tiềm năng'],['path','Phi thăng / Phong thần']]);
 return groups.map(([key,title,...ids])=>{
  const keys=ids.filter(id=>labels.has(id));if(!keys.length)return '';
  const selected=active==='growth'&&['potential','path'].includes(growthTab)?growthTab:active;const on=keys.includes(selected);
  return '<div class="hero01-nav-group" data-hero01-group="'+key+'" data-active="'+on+'" role="group" aria-label="'+title+'">'+
   '<span class="hero01-group-title">'+navArt(key)+'<b>'+title+'</b></span>'+
   '<div class="hero01-nav-links">'+keys.map(id=>'<button type="button" class="live-hero-tab '+(selected===id?'active':'')+'" '+(['potential','path'].includes(id)?'data-hero-v2-tab="growth" data-hero-v2-sub="'+id+'"':'data-live-hero-tab="'+id+'"')+' title="'+(navHelp[id]||labels.get(id))+'" aria-pressed="'+(selected===id)+'">'+labels.get(id)+'</button>').join('')+'</div></div>';
 }).join('');
}
export function heroStudioIdentity({avatar,status,level,power,metrics=''}){
 return '<div class="hero01-identity-avatar">'+avatar+'</div><div class="hero01-identity-facts"><span>'+level+'</span><span class="hero01-status">'+status+'</span><strong>'+power+'</strong>'+metrics+'</div>';
}

// HERO01 ART: original vector stage ornament, no external image or gameplay data.
// Element motifs are only atmospheric presentation, never elemental combat rules.
const heroElements=new Set(['metal','wood','water','fire','earth','wind']);
export function heroStudioElement(value){
 const key=String(value||'').trim().toLowerCase();
 const aliases={'kim':'metal','mộc':'wood','moc':'wood','thủy':'water','thuỷ':'water','thuy':'water','hỏa':'fire','hoả':'fire','hoa':'fire','thổ':'earth','tho':'earth','phong':'wind'};
 return heroElements.has(key)?key:(aliases[key]||'neutral');
}
export function heroStudioStage(element){
 const key=heroStudioElement(element),url=rasterAsset('./assets/hero-raster-r1/stage/'+key+'.webp');
 return '<span class="h01-art-stage h01-raster-stage" data-h01-art="'+key+'" data-render="raster" aria-hidden="true" style="background-image:url(\''+url+'\')"></span>';
}

// Hero item presentation uses only the real saved count. Rarity and stars are
// separate visual channels; no artificial cap, enhancement or combat value.
export function heroStarTrack(stars,cap){
 const n=Math.max(0,Math.floor(Number(stars)||0)),total=Math.max(n,Math.floor(Number(cap)||0));
 const shown=Math.min(20,total);
 return '<div class="h01-star-track" aria-label="'+n+(total?' trên '+total:'')+' sao"><div class="h01-star-pips" aria-hidden="true">'+Array.from({length:shown},(_,i)=>'<span data-lit="'+(i<n)+'">★</span>').join('')+'</div><strong>'+n+(total?'/'+total:'')+' sao</strong></div>';
}
const elementIcons={metal:'sword',wood:'wood',water:'water',fire:'fire',earth:'earth',wind:'wind',neutral:'neutral'};
export function heroElementIcon(element){return imageMarkup(elementIcons[heroStudioElement(element)]||'neutral')}
