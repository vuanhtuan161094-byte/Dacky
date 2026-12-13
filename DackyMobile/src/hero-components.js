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
const heroElements=new Set(['metal','wood','water','fire','earth']);
export function heroStudioElement(value){
 const key=String(value||'').trim().toLowerCase();
 const aliases={'kim':'metal','mộc':'wood','moc':'wood','thủy':'water','thuỷ':'water','thuy':'water','hỏa':'fire','hoả':'fire','hoa':'fire','thổ':'earth','tho':'earth'};
 return heroElements.has(key)?key:(aliases[key]||'neutral');
}
const motifs={
 metal:'<path d="M27 223Q93 96 280 40M37 262Q118 190 296 125M12 169Q80 79 212 21" class="h01-element-line"/><path d="M44 112l15-34 4 35 30 9-37 6-15 26 3-42zM269 171l8-26 8 26 26 8-26 8-8 27-8-27-26-8z" class="h01-element-fill"/><path d="M54 262l32-46 6 12-21 39zM250 77l14-30 3 15-10 24z" class="h01-element-fill"/>',
 wood:'<path d="M15 285Q104 229 50 155T91 62M305 277Q223 202 269 150T236 59" class="h01-element-line"/><path d="M52 174Q10 161 29 121Q69 128 52 174M77 114Q70 70 118 67Q115 102 77 114M266 189Q309 171 285 136Q245 147 266 189M251 102Q218 92 213 59Q252 61 251 102" class="h01-element-fill"/><path d="M24 238q25-14 30-38q-29 4-30 38M288 227q-32-12-34-33q28 0 34 33" class="h01-element-fill"/>',
 water:'<path d="M-12 276C45 207 105 326 183 268S295 166 338 218M-20 289C53 235 120 336 196 284S300 199 334 233M-20 87C60 18 101 137 183 82S278 34 331 81M-12 102C61 50 115 154 190 98S278 54 330 99" class="h01-element-line"/><path d="M47 185q-16 25 0 31q16-6 0-31M273 118q-13 20 0 25q13-5 0-25M280 267q-8 13 0 16q8-3 0-16" class="h01-element-fill"/>',
 fire:'<path d="M6 304C65 258 12 225 64 169C27 245 111 235 64 305M265 301C214 226 306 231 267 149C327 202 266 249 314 307" class="h01-element-fill"/><path d="M29 299C79 250 25 239 69 205M291 302C247 259 302 229 286 190M42 135Q77 89 52 42M277 155Q241 102 278 72" class="h01-element-line"/><path d="M27 180l5-14 6 12-6 13zM293 112l5-11 5 12-5 8z" class="h01-element-fill"/>',
 earth:'<path d="M19 275L48 202 86 234 57 292ZM241 250L281 197 310 269 278 295ZM41 105L63 65 91 94 78 129ZM253 100L281 61 300 109 274 138Z" class="h01-element-fill"/><path d="M19 275l38 17 29-58M48 202l9 90M241 250l37 45 32-26M281 197l-3 98M41 105l37 24 13-35M253 100l21 38 26-29" class="h01-element-line"/>',
 neutral:'<path d="M22 275Q86 205 160 275T298 275M24 94Q87 30 160 94T296 94" class="h01-element-line"/>'
};
export function heroStudioStage(element){
 const key=heroStudioElement(element);
 const ticks=Array.from({length:12},(_,i)=>'<path d="M160 30v9" transform="rotate('+(i*30)+' 160 144)"/>').join('');
 // SVG remains behind the actual portrait. No text, links, focusable controls, canvas or filters.
 return '<svg class="h01-art-stage" data-h01-art="'+key+'" viewBox="0 0 320 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+
  '<g class="h01-landscape"><path d="M0 186 29 137 44 151 81 90 116 168 142 149 167 193 200 135 224 148 249 80 287 150 320 122V340H0Z"/><path d="M0 244 29 220 57 236 94 196 130 244 167 224 210 246 258 190 290 236 320 215V340H0Z" class="h01-ridge"/><path d="M0 305 61 281 101 294 163 267 231 292 280 280 320 301V340H0Z" class="h01-ground"/></g>'+
  '<g class="h01-halo" fill="none"><circle cx="160" cy="144" r="117" class="h01-rim"/><circle cx="160" cy="144" r="106" class="h01-inner-rim"/><circle cx="160" cy="144" r="96" class="h01-arc"/><path d="M68 79Q160 5 252 79M68 209Q160 283 252 209" class="h01-arc"/><g class="h01-wheel">'+ticks+'<path d="M160 34l5 9-5 9-5-9ZM270 144l-9 5-9-5 9-5ZM160 254l-5-9 5-9 5 9ZM50 144l9-5 9 5-9 5Z"/></g></g>'+
  '<g class="h01-floor" fill="none"><ellipse cx="160" cy="305" rx="119" ry="25"/><ellipse cx="160" cy="305" rx="92" ry="18"/><path d="M55 305H265M102 292l116 26M218 292l-116 26"/></g>'+
  '<g class="h01-energy h01-energy-'+key+'">'+motifs[key]+'</g>'+
  '<g class="h01-stars"><circle cx="25" cy="70" r="1.4"/><circle cx="300" cy="146" r="1.8"/><circle cx="78" cy="30" r="1.3"/><circle cx="250" cy="42" r="1.5"/><circle cx="20" cy="225" r="1.8"/><circle cx="307" cy="248" r="1.1"/></g></svg>';
}
