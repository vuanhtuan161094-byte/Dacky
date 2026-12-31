// TCR01 presentation components. Inputs are escaped strings or trusted existing game markup.
// All data-action values and entity IDs are the existing city event contract.
export function cityCommandDock({queue,guide,guideActive,shortcuts,governor,specialty}){
 return '<section class="city174-dock city-control-studio" aria-label="Điều hành thành trì">'+
 '<div class="city-control-heading"><i aria-hidden="true"></i><strong>Điều hành</strong></div>'+
 '<div class="art01-status-hud city174-activity" data-g00-active="'+guideActive+'">'+queue+guide+'</div>'+
 '<div class="city-r3-idle city174-action-group"><div class="city-r3-shortcuts">'+shortcuts+'</div><div class="city174-governor">'+governor+specialty+'</div></div></section>';
}
export function cityContext({mode,body,notice=''}){
 const open=mode!=='idle',catalog=mode==='catalog';
 return '<aside class="art07-commands city-r3-rail city174-context '+(open?'art07-expanded':'')+'" data-city175-mode="'+mode+'" '+(open?'':'hidden')+' role="region" aria-label="Xây dựng và công trình">'+
 '<div class="art07-command-head"><div class="city174-context-title"><b>'+(catalog?'Danh mục xây dựng':'Công trình')+'</b></div><button data-action="cityDirectory" class="button ghost small" aria-expanded="'+catalog+'">'+(catalog?'Đóng danh mục':'Danh mục')+'</button></div>'+
 notice+'<div class="art07-command-content city174-context-scroll">'+body+'</div></aside>';
}
export function cityCatalogueTile({id,art,name,level,status,tone}){
 return '<button data-action="cityLocate" data-building="'+id+'" class="art01-directory-item r3-building-choice city174-building-tile" data-city174-status="'+tone+'" aria-label="'+name+' · '+level+' · '+status+'"><img src="'+art+'" alt="" loading="eager" decoding="async"><span>'+name+'</span><small>'+level+'</small><i>'+status+'</i></button>';
}
const icon=(path)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
const ZOOM_IN=icon('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5M7.5 10.5h6M10.5 7.5v6"/>');
const OVERVIEW=icon('<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/><rect x="7" y="7" width="10" height="10" rx="1"/>');
const CENTER=icon('<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>');
const LABEL=icon('<path d="M5 6h14M5 12h14M5 18h9"/><circle cx="2.5" cy="6" r=".4"/><circle cx="2.5" cy="12" r=".4"/><circle cx="2.5" cy="18" r=".4"/>');
export function cityMapTools({overview,labels,hammer}){
 const tool=(action,label,glyph,extra='',wide=false)=>'<button data-action="'+action+'" class="button small city-r1-tool'+(wide?' city-tool-primary':'')+'" title="'+label+'" aria-label="'+label+'" '+extra+'><span class="city-tool-glyph" aria-hidden="true">'+glyph+'</span><small>'+label+'</small></button>';
 return '<div class="art01-camera-tools city174-map-tools" role="group" aria-label="Công cụ bản đồ">'+tool('cityZoom',overview?'Phóng to':'Toàn cảnh',overview?ZOOM_IN:OVERVIEW)+tool('cityCenter','Trung tâm',CENTER)+tool('cityDirectory','Xây dựng',hammer,'',true)+tool('cityLabels','Tên nhà',LABEL,'aria-pressed="'+labels+'"')+'</div>';
}
