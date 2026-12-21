// HERO01 Sanctuary navigation — five vertical workspaces, all original destinations preserved.
const directTabs=[['stats','Tổng quan','profile'],['titles','Danh hiệu','profile'],['gear','Trang bị','equipment'],['artifacts','Pháp bảo','equipment'],['growth','Tiên cảnh','growth'],['refinement','Luyện Tiên','growth'],['path','Tiến hóa','growth'],['potential','Tiềm năng','growth'],['skills','Chiến kỹ','combat'],['matrix','Ma trận','combat'],['formation','Phối binh','army'],['specialty','Chuyên tinh','army']];
const rasterAsset=p=>globalThis.__DACKY_EMBEDDED_ASSETS__?.[p]||p;
const navIcon={profile:'overview',growth:'growth',equipment:'bag',combat:'sword',army:'army'};
const imageMarkup=(key,cls='h01-raster-icon')=>'<img class="'+cls+'" data-h01-raster-icon="'+key+'" alt="" aria-hidden="true" draggable="false" src="'+rasterAsset('./assets/hero-raster-r1/icons/'+key+'.webp')+'">';
const navArt=k=>imageMarkup(navIcon[k]||'overview');
const navHelp={stats:'Hồ sơ tổng quan: chân dung, thuộc tính và sức mạnh hiện tại.',titles:'Danh hiệu: mốc tiến trình, điều kiện và phần thưởng.',gear:'Trang bị: chín vị trí, so sánh chỉ số và rèn vật phẩm.',artifacts:'Pháp bảo: bốn vị trí, công dụng, lượt thi triển và nhánh tiến hóa.',growth:'Tiên cảnh: EXP, giới hạn tu luyện và lịch sử tích lũy.',refinement:'Luyện Tiên: nguyên liệu, xác suất, bảo lưu căn cốt và kết quả.',path:'Tiến hóa: điều kiện phi thăng, phong thần, chuyển sinh và thần thông.',potential:'Tiềm năng: phân bổ thử, so sánh thuộc tính trước khi xác nhận.',skills:'Chiến Kỹ: điều kiện kích hoạt, hiệu lực hiện tại và cấp kế tiếp.',matrix:'Ma trận: hiệu ứng, trạng thái sở hữu và điều kiện kích hoạt.',formation:'Phối binh: quân số, thống suất và tác động lên đạo quân.',specialty:'Chuyên tinh: cấp bậc và cộng hưởng binh chủng.'};
const growthSubViews=new Set(['refinement','path','potential']);
const workspaceGroups=[['profile','Hồ sơ',['stats','titles']],['growth','Tu luyện',['growth','refinement','path','potential']],['equipment','Trang bị',['gear','artifacts']],['combat','Chiến kỹ',['skills','matrix']],['army','Quân đội',['formation','specialty']]];
const directTabIds=new Set(directTabs.map(([id])=>id));
export function heroStudioTabs(views,active,growthTab='cultivation'){
 const labels=new Map([...views,['growth','Tiên cảnh'],['refinement','Luyện Tiên'],['path','Tiến hóa'],['potential','Tiềm năng']]);
 const selected=active==='growth'&&growthTab!=='cultivation'?growthTab:active;
 return '<div class="hero01-nav-groups">'+workspaceGroups.map(([key,title,ids])=>{
  const keys=ids.filter(id=>directTabIds.has(id)&&labels.has(id)),on=keys.includes(selected);
  return '<section class="hero01-nav-group" data-hero01-group="'+key+'" data-active="'+on+'" role="group" aria-label="'+title+'"><button type="button" class="hero01-group-title hero01-group-entry" data-hero-workspace-entry="'+keys[0]+'" aria-expanded="'+on+'" aria-controls="hero-group-'+key+'">'+navArt(key)+'<b>'+title+'</b><span aria-hidden="true">'+(on?'−':'+')+'</span></button><div id="hero-group-'+key+'" class="hero01-nav-links"'+(on?'':' hidden')+'>'+keys.map(id=>{
   const label=labels.get(id),activeNow=selected===id,attrs=growthSubViews.has(id)?'data-hero-v2-tab="growth" data-hero-v2-sub="'+id+'"':'data-live-hero-tab="'+id+'"';
   return '<button type="button" class="live-hero-tab hero01-direct-tab '+(activeNow?'active':'')+'" '+attrs+' aria-label="'+label+'" aria-pressed="'+activeNow+'" '+(activeNow?'aria-current="page" ':'')+'data-native-tip="'+(navHelp[id]||label)+'">'+label+'</button>';
  }).join('')+'</div></section>';
 }).join('')+'</div>';
}
export function heroStudioIdentity({avatar,status,level,power,metrics=''}){
 return (avatar?'<div class="hero01-identity-avatar">'+avatar+'</div>':'')+'<div class="hero01-identity-facts"><span>'+level+'</span><span class="hero01-status">'+status+'</span><strong>'+power+'</strong>'+metrics+'</div>';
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
