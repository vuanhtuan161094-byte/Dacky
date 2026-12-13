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
