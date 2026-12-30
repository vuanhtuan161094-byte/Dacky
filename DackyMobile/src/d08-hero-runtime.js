import {D08_HERO_ROWS} from './d08-content-data.js';
import {MOBILE_SOURCE_DATABASE} from './mobile-source-catalog.js';
// Shared hero identity and earned quote; one implementation, no circular flex dependency.
export function exactHero(profile){
 if(!profile)return null;
 const rows=D08_HERO_ROWS.filter(r=>r.name===profile.name&&r.sourceOccupation===profile.occupation&&r.sourceLevel===profile.baseLevel&&Object.entries(r.sourceBase).every(([k,v])=>Number(profile[k])===v));
 return rows.length===1?rows[0]:null;
}
// Owner 2026-12-30: first acquisition of strong heroes needs real military merit.
export function heroRecruitmentPolicy(row){
 if(!row)return null;
 const grade=Number(row.sourceGrade)||1,base=Number(row.sourceLevel)||1,root=Number(row.sourceBase?.root)||0;
 const tier=grade>=4||base>=80||root>=50?3:base>=40?2:grade>=3||root>=45?1:0;
 const level=Math.max(base,row.recruitment?.earned?.minimumHighestOwnedHeroLevel||1);
 const landLevel=[0,3,5,7][tier],role=row.sourceOccupation;
 const raid=(need,min=landLevel)=>({event:'landRaidWon',need,min,label:'Thắng dã địa khác nhau cấp '+min+'+',view:'world'});
 const mountain=(need,min)=>({event:'mountainFloorWon',need,min,label:'Thắng tầng Tiên Sơn khác nhau cấp '+min+'+',view:'pve'});
 const capture=(need,min)=>({event:'landCaptureSettled',need,min,label:'Chiếm dã địa khác nhau cấp '+min+'+',view:'world'});
 const siege=need=>({event:'namedCitySiegeWon',need,min:0,label:'Đã công thành danh thành khác nhau',view:'world',standing:true});
 const boss=need=>({event:'advancedBossWon',need,min:0,label:'Đã thắng Boss khác nhau',view:'pve',standing:true});
 let goals=[];
 if(tier===1)goals=role==='Giáp sĩ'?[raid(3)]:role==='Đạo sĩ'?[raid(2),mountain(1,1)]:[raid(2),capture(1,3)];
 if(tier===2)goals=role==='Giáp sĩ'?[raid(4),capture(1,5)]:role==='Đạo sĩ'?[raid(3),mountain(2,2)]:[raid(3),capture(2,4)];
 if(tier===3)goals=role==='Giáp sĩ'?[raid(5),capture(2,6),mountain(1,3)]:role==='Đạo sĩ'?[raid(4),mountain(4,3)]:[raid(4),capture(2,6),mountain(2,3)];
 const legendary={
 'le-son-lao-mau':['Lê Sơn lập đạo',[raid(4),capture(2,7),mountain(3,3),siege(2),boss(1)]],
 'nam-cuc-tien-ong':['Nam Cực tiên duyên',[raid(4),mountain(5,3),siege(1),boss(1)]],
 'thien-bong-nguyen-soai':['Thiên Bồng xuất chinh',[raid(6,8),capture(3,7),siege(2),boss(1)]],
 'thai-thuong-lao-quan':['Thái Thượng truyền pháp',[raid(3,7),mountain(6,4),siege(1),boss(2)]],
 'bien-dai-tien':['Biện Đại Tiên thử binh',[raid(6,7),capture(3,6),siege(1),boss(1)]],
 'dien-tieu-tien':['Điền Tiểu Tiên thủ thổ',[raid(5,7),capture(4,6),siege(1),boss(1)]],
 'ly-thuong-tien':['Lý Thượng Tiên phá trận',[raid(6,8),capture(2,7),mountain(1,3),siege(1),boss(1)]],
 'thai-tieu-tien':['Thái Tiểu Tiên bình loạn',[raid(5,7),capture(2,7),mountain(2,3),siege(1),boss(1)]],
 'tien-dai-tien':['Tiền Đại Tiên trấn ải',[raid(5,8),capture(3,7),mountain(1,3),siege(1),boss(1)]],
 'chung-quy':['Chung Quỳ phục ma',[raid(4),mountain(4,3),boss(1)]],
 'khong-tuyen':['Khổng Tuyên trấn quân',[raid(5),capture(2,7),mountain(2,3),boss(1)]],
 'tat-dung':['Tát Dũng luyện pháp',[raid(4),mountain(4,3)]],
 'tat-cuong':['Tát Cường lập công',[raid(5),capture(2,6),mountain(1,3)]],
 'tat-kien':['Tát Kiên phá địch',[raid(6),capture(2,6)]],
 'tieu-tai-than':['Tiểu Tài Thần an dân',[raid(4),capture(2,6),mountain(2,3)]]
 }[row.id];
 if(legendary)goals=legendary[1];
 return {tier,level,landLevel,goals,challengeNeed:goals.reduce((n,g)=>n+g.need,0),title:legendary?.[0]||'Chiêu hiền: '+row.name,material:grade>=4?{sourceId:'4713',name:'Tiên Thạch Cao Cấp',need:1}:null};
}
export function earnedHeroQuote(state,profile,now){
 const row=exactHero(profile),policy=heroRecruitmentPolicy(row),sourceOffer=row?.recruitment?.earned;
 const offer=sourceOffer?{...sourceOffer,minimumHighestOwnedHeroLevel:policy.level}:undefined,day=Math.floor(now/86400000);
 const shop=state.d08Runtime?.earnedShop,used=shop?.day===day?shop.used:0;
 const heroUsed=shop?.day===day&&shop.heroUsed;
 const high=Math.max(0,...state.heroes.map(h=>h.highestLevel||h.level||0));
 return {offer,policy,day,used,available:!!offer&&!heroUsed&&used<10&&high>=offer.minimumHighestOwnedHeroLevel&&(state.levels.market||0)>=offer.marketLevel&&(state.levels.altar||0)>=offer.altarLevel&&(state.levels.manor||0)>=offer.manorLevel&&(state.gameplay.questVouchers||0)>=offer.costVouchers};
}

// Explicit reciprocal source links; no fabricated recipients or odds.
const summonLinks=new Map();
for(const row of D08_HERO_ROWS)for(const link of row.recruitment?.sourceItemLinks||[]){const a=summonLinks.get(String(link.itemId))||[];a.push(row.id);summonLinks.set(String(link.itemId),a);}
const summonSources=new Map();
for(const item of MOBILE_SOURCE_DATABASE.categories['vat-pham']){
 const id=String(item.id),expected=summonLinks.get(id);if(!expected)continue;
 const rows=item.details?.filter(d=>d.k==='icon'&&d.t==='Dùng để triệu một thần tiên').flatMap(d=>d.ds)||[];
 const entries=rows.map(x=>({sourceId:String(x.lk||'').replace(/^than-tien\//,''),weight:rows.length===1?1:Number(String(x.p||'').replace(',','.').replace('%',''))}));
 const valid=entries.length===expected.length&&new Set(entries.map(x=>x.sourceId)).size===expected.length&&entries.every(x=>expected.includes(x.sourceId)&&Number.isFinite(x.weight)&&x.weight>0);
 const hold=id==='6080'?'Mô tả Biện Trọng Ngọc ×10 mâu thuẫn với liên kết Đặng Cửu Công':id==='6503'?'Mô tả Sái Công mâu thuẫn với liên kết Thái Công':!valid?'Chưa khớp đủ ID hoặc xác suất nguồn':'';
 summonSources.set(id,{id,name:item.name,entries:hold?[]:entries,hold});
}
export const heroSummonSource=id=>summonSources.get(String(id))||null;
