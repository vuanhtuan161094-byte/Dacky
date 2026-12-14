// HERO01: presentation-only grouped navigation. All nine existing action keys remain
// direct targets; no additional navigation state, duplicated controls or game data.
const groups=[
 ['overview','Tổng quan','stats','titles'],
 ['growth','Tu luyện','growth'],
 ['equipment','Trang bị','gear','artifacts'],
 ['combat','Chiến kỹ','skills','specialty','matrix'],
 ['formation','Phối binh','formation']
];
const icons={
 overview:'<path d="M12 3l8 5v8l-8 5-8-5V8l8-5z"/><circle cx="12" cy="12" r="3"/>',
 growth:'<path d="M12 20V9m0 5C6 14 5 9 5 5c4 0 7 2 7 6m0 3c6 0 7-5 7-9-4 0-7 2-7 6"/>',
 equipment:'<path d="M4 8l4-4 4 2 4-2 4 4-3 4v8H7v-8L4 8z"/>',
 combat:'<path d="m4 20 9-9m-2 2-4-4 4-4 8-1-1 8-4 4-3-3M3 17l4 4"/>',
 formation:'<path d="M4 5h6v6H4zM14 5h6v6h-6zM9 15h6v6H9zM7 11v2h10v-2m-5 2v2"/>'
};
const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>';
export function heroStudioTabs(views,active){
 const labels=new Map(views);
 return groups.map(([key,title,...ids])=>{
  const keys=ids.filter(id=>labels.has(id));if(!keys.length)return '';
  const on=keys.includes(active);
  return '<div class="hero01-nav-group" data-hero01-group="'+key+'" data-active="'+on+'" role="group" aria-label="'+title+'">'+
   '<span class="hero01-group-title">'+svg(key)+'<b>'+title+'</b></span>'+
   '<div class="hero01-nav-links">'+keys.map(id=>'<button type="button" class="live-hero-tab '+(active===id?'active':'')+'" data-live-hero-tab="'+id+'" aria-pressed="'+(active===id)+'">'+labels.get(id)+'</button>').join('')+'</div></div>';
 }).join('');
}
export function heroStudioIdentity({avatar,status,level,power}){
 return '<div class="hero01-identity-avatar">'+avatar+'</div><div class="hero01-identity-facts"><span>'+level+'</span><span class="hero01-status">'+status+'</span><strong>'+power+'</strong></div>';
}

// HERO01 ART: original vector stage ornament, no external image or gameplay data.
// Element motifs are only atmospheric presentation, never elemental combat rules.
const heroElements=new Set(['metal','wood','water','fire','earth','wind']);
export function heroStudioElement(value){
 const key=String(value||'').trim().toLowerCase();
 const aliases={'kim':'metal','mộc':'wood','moc':'wood','thủy':'water','thuỷ':'water','thuy':'water','hỏa':'fire','hoả':'fire','hoa':'fire','thổ':'earth','tho':'earth','phong':'wind'};
 return heroElements.has(key)?key:(aliases[key]||'neutral');
}
// R2: tapered translucent ribbons and layered light instead of wireframe.
const motifs={
 metal:'<path class="h01-ribbon" d="M8 244Q57 115 290 33Q113 123 8 244ZM35 290Q113 212 306 144Q150 218 35 290Z"/><path class="h01-core" d="M8 244Q73 110 290 33M35 290Q143 205 306 144"/><path class="h01-glint" d="M47 104l3 15 15 3-15 3-3 15-3-15-15-3 15-3ZM284 174l2 10 10 2-10 2-2 10-2-10-10-2 10-2Z"/>',
 wood:'<path class="h01-ribbon" d="M6 304C107 235 23 151 94 51C43 161 131 226 6 304ZM314 289C228 230 289 149 231 53C309 139 250 237 314 289Z"/><path class="h01-core" d="M6 304C109 225 35 152 94 51M314 289C230 230 289 149 231 53"/><path class="h01-leaf" d="M53 172Q17 154 32 121Q70 128 53 172ZM77 108Q69 72 112 63Q112 100 77 108ZM267 191Q303 171 284 141Q248 151 267 191ZM249 106Q218 90 217 57Q255 64 249 106ZM24 247Q51 228 53 213Q24 217 24 247ZM292 239Q263 229 261 212Q291 219 292 239Z"/>',
 water:'<path class="h01-ribbon" d="M-15 264C52 183 102 316 190 255S277 151 338 207C276 177 253 234 193 274S58 230-15 284ZM-12 91C54 11 105 133 183 78S277 27 332 79C272 54 252 83 184 94S57 46-12 105Z"/><path class="h01-core" d="M-15 264C52 183 102 316 190 255S277 151 338 207M-12 91C54 11 105 133 183 78S277 27 332 79"/><path class="h01-leaf" d="M44 183Q27 207 44 216Q60 210 44 183ZM283 119Q271 137 283 142Q297 137 283 119Z"/>',
 fire:'<path class="h01-flame" d="M10 320C45 283 19 261 43 228C62 199 37 170 71 137C57 187 98 209 77 246C57 279 81 300 60 328ZM265 329C237 288 269 261 248 218C226 179 266 161 269 123C300 180 277 209 302 248C318 282 282 303 310 330Z"/><path class="h01-core" d="M13 306C47 276 28 262 51 232Q68 211 60 187M303 310C278 280 302 269 277 236Q257 208 271 176"/><path class="h01-flame" d="M39 146Q51 126 45 110Q62 130 52 151ZM277 106Q284 88 275 74Q294 88 286 109Z"/><circle class="h01-glint" cx="23" cy="203" r="2"/><circle class="h01-glint" cx="298" cy="161" r="2.5"/>',
 earth:'<path class="h01-ribbon" d="M-5 301Q64 265 161 281T325 296Q238 290 160 300T-5 312Z"/><g class="h01-crystals"><path class="h01-shard" d="M22 271L43 231 61 253 48 289Z M260 270L282 227 300 261 282 286Z M39 122L55 96 72 111 59 139Z M263 103L278 83 292 109 276 125Z"/><path class="h01-facet" d="M22 271L43 231 48 289ZM260 270L282 227 282 286ZM39 122L55 96 59 139ZM263 103L278 83 276 125Z"/><path class="h01-shard" d="M72 297l12-20 10 16-12 15ZM229 292l9-18 13 19-13 11Z"/></g>',
 wind:'<path class="h01-ribbon" d="M-14 231C38 263 104 175 179 195S286 165 330 109C288 179 259 220 179 211S45 284-14 245ZM-14 112C57 62 108 154 180 102S282 28 334 49C268 48 247 105 178 120S54 77-14 126Z"/><path class="h01-core" d="M-14 231C38 263 104 175 179 195S286 165 330 109M-14 112C57 62 108 154 180 102S282 28 334 49"/><path class="h01-glint" d="M35 182l20-13-9 16ZM282 241l23-12-12 16Z"/>',
 neutral:'<path class="h01-ribbon" d="M-8 277Q82 205 160 275T328 275Q245 300 160 287T-8 290Z"/><path class="h01-core" d="M-8 277Q82 205 160 275T328 275"/>'
};
export function heroStudioStage(element){
 const key=heroStudioElement(element);
 const ticks=Array.from({length:12},(_,i)=>'<path d="M160 30v9" transform="rotate('+(i*30)+' 160 144)"/>').join('');
 // SVG remains behind the actual portrait. No text, links, focusable controls, canvas or filters.
 return '<svg class="h01-art-stage" data-h01-art="'+key+'" viewBox="0 0 320 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+
  '<defs><linearGradient id="h01-ribbon-light" x1="0" y1="1" x2="1" y2="0"><stop offset="0" class="h01-stop-edge"/><stop offset=".42" class="h01-stop-mid"/><stop offset=".62" class="h01-stop-core"/><stop offset="1" class="h01-stop-edge"/></linearGradient><linearGradient id="h01-flame-light" x1="0" y1="1" x2="0" y2="0"><stop offset="0" class="h01-stop-core"/><stop offset=".28" class="h01-stop-mid"/><stop offset="1" class="h01-stop-edge"/></linearGradient><radialGradient id="h01-ground-light"><stop offset="0" class="h01-stop-ground"/><stop offset="1" class="h01-stop-edge"/></radialGradient><linearGradient id="h01-mist-light" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="h01-stop-edge"/><stop offset="1" class="h01-stop-mist"/></linearGradient></defs><g class="h01-landscape"><path d="M0 186 29 137 44 151 81 90 116 168 142 149 167 193 200 135 224 148 249 80 287 150 320 122V340H0Z"/><path d="M0 244 29 220 57 236 94 196 130 244 167 224 210 246 258 190 290 236 320 215V340H0Z" class="h01-ridge"/><path d="M0 305 61 281 101 294 163 267 231 292 280 280 320 301V340H0Z" class="h01-ground"/></g>'+
  '<path class="h01-mist" d="M0 169Q89 134 160 174T320 155V340H0Z"/><ellipse class="h01-floor-light" cx="160" cy="305" rx="142" ry="31"/><g class="h01-halo" fill="none"><circle cx="160" cy="144" r="117" class="h01-rim"/><circle cx="160" cy="144" r="106" class="h01-inner-rim"/><circle cx="160" cy="144" r="96" class="h01-arc"/><path d="M68 79Q160 5 252 79M68 209Q160 283 252 209" class="h01-arc"/><g class="h01-wheel">'+ticks+'<path d="M160 34l5 9-5 9-5-9ZM270 144l-9 5-9-5 9-5ZM160 254l-5-9 5-9 5 9ZM50 144l9-5 9 5-9 5Z"/></g></g>'+
  '<g class="h01-floor" fill="none"><ellipse cx="160" cy="305" rx="119" ry="25"/><ellipse cx="160" cy="305" rx="92" ry="18"/><path d="M55 305H265M102 292l116 26M218 292l-116 26"/></g>'+
  '<g class="h01-energy h01-energy-'+key+'">'+motifs[key]+'</g>'+
  '<g class="h01-stars"><circle cx="25" cy="70" r="1.4"/><circle cx="300" cy="146" r="1.8"/><circle cx="78" cy="30" r="1.3"/><circle cx="250" cy="42" r="1.5"/><circle cx="20" cy="225" r="1.8"/><circle cx="307" cy="248" r="1.1"/></g></svg>';
}


// Hero item presentation uses only the real saved count. Rarity and stars are
// separate visual channels; no artificial cap, enhancement or combat value.
export function heroStarTrack(stars,cap){
 const n=Math.max(0,Math.floor(Number(stars)||0)),total=Math.max(n,Math.floor(Number(cap)||0));
 const shown=Math.min(20,total);
 return '<div class="h01-star-track" aria-label="'+n+(total?' trên '+total:'')+' sao"><div class="h01-star-pips" aria-hidden="true">'+Array.from({length:shown},(_,i)=>'<span data-lit="'+(i<n)+'">★</span>').join('')+'</div><strong>'+n+(total?'/'+total:'')+' sao</strong></div>';
}
const elementShapes={
 metal:'<path d="m6 19 13-13-2 8-9 9-4-4zm2-3-3-3m4 5-4 4"/>',
 wood:'<path d="M5 19Q6 5 20 4Q22 17 8 19m0 0 9-10M6 21l2-2"/>',
 water:'<path d="M12 3C9 8 5 12 5 16a7 7 0 0 0 14 0c0-4-4-8-7-13zM8 16q0 3 3 4"/>',
 fire:'<path d="M12 3c5 5 2 8 6 10l2-3c5 10-2 13-8 13S2 19 5 13q2 2 3 1c-1-5 3-7 4-11zM11 20q-3-3 1-7 4 4 1 7"/>',
 earth:'<path d="m2 20 8-13 5 7 3-5 4 11H2zm5-8 3 2 2-2"/>',
 wind:'<path d="M3 8h12q5 0 3-4M2 13h17q6 0 3 5M4 18h9q4 0 3 4"/>',
 neutral:'<path d="m12 3 9 9-9 9-9-9z"/>'
};
export function heroElementIcon(element){
 const key=heroStudioElement(element);
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+elementShapes[key]+'</svg>';
}
