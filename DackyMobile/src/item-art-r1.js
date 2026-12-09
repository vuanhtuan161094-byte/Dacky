// Art-only bindings; no changes to catalog data, eligibility, effects, inventory or Save.
import {premiumItemPath} from './premium-art.js';
import {LOCAL_ITEM_SPRITES} from './item-art-r1-data.js';

const starter=Object.freeze(['jade-sword','mountain-saber','demon-bow','iron-armor','cloud-robe','beast-helmet','star-pendant','jade-ruler','fire-spear','immortal-banner','jade-vase','sea-pearl','lingzhi','qi-pill','command-talisman','ancient-map','bronze-token','soul-jade']);
const starterNames=Object.freeze(['Bạch Ngọc Kiếm','Trấn Sơn Đao','Phục Ma Cung','Huyền Thiết Giáp','Lưu Vân Bào','Bách Thú Khôi','Thất Tinh Bội','Càn Khôn Xích','Hỏa Tiêm Thương','Tụ Tiên Kỳ','Bình Ngọc Tịnh','Định Hải Châu','Linh Chi Ngàn Năm','Tụ Khí Đan','Quân Lệnh Phù','Bản Đồ Cổ','Lệnh Bài Triều Ca','Hồn Ngọc']);
const shapes=Object.freeze([
 ['vũ khí','Kiếm','jade-sword'],['giáp','Chiến Bào','battle-robe'],['pháp bảo','Kim Chung','bell'],['vật phẩm','Tiên Lộ','elixir'],
 ['vũ khí','Phủ','axe'],['giáp','Hộ Thủ','bracers'],['pháp bảo','Tháp','pagoda'],['vật phẩm','Bùa Lương','ration-talisman'],
 ['vũ khí','Phi Đao','throwing-dagger'],['giáp','Huyền Khôi','beast-helmet'],['pháp bảo','Bảo Châu','sea-pearl'],['vật phẩm','Tán','powder'],
 ['vũ khí','Thương','fire-spear'],['giáp','Mão','crown'],['pháp bảo','Linh Hồ','gourd'],['vật phẩm','Tụ Linh Hương','incense-censer'],
 ['vũ khí','Song Câu','hook-swords'],['giáp','Pháp Y','cloud-robe'],['pháp bảo','Ấn','seal'],['vật phẩm','Tiên Quả','immortal-fruit']
]);
const materials=Object.freeze([
 ['Huyền Thiết','saturate(.55) brightness(.84)'],['Xích Kim','saturate(1.25) hue-rotate(-14deg)'],['Bạch Ngọc','saturate(.45) brightness(1.15)'],['Tử Sa','hue-rotate(225deg) saturate(.78)'],
 ['Côn Ngô','hue-rotate(35deg) saturate(.85)'],['Thanh Đồng','hue-rotate(72deg) saturate(.65)'],['Tinh Vân','hue-rotate(165deg) saturate(.85)'],['Hàn Ngọc','hue-rotate(130deg) saturate(.72) brightness(1.10)'],
 ['Long Cốt','sepia(.24) saturate(.65) brightness(1.05)'],['Phượng Vũ','hue-rotate(-31deg) saturate(1.20)'],['Hắc Diệu','hue-rotate(230deg) saturate(.55) brightness(.76)'],['Lưu Ly','hue-rotate(105deg) saturate(1.12)']
]);
const refinements=['Hạ Phẩm','Trung Phẩm','Thượng Phẩm','Địa Phẩm','Thiên Phẩm','Cổ Phẩm','Huyền Phẩm','Vô Song'];
const hoanHi=Object.freeze({helmet:'beast-helmet',weapon:'jade-sword',armor:'iron-armor',gloves:'bracers',belt:'belt',boots:'boots'});
const local=(key,kind='LOCAL_ORIGINAL',filter='',label='Minh họa nội bộ theo ID')=>LOCAL_ITEM_SPRITES[key]?{path:LOCAL_ITEM_SPRITES[key],kind,key,filter,label}:null;
export function itemArtBinding(item){
 if(!item)return null;
 const id=String(item.id??''),sid=String(item.mobileSourceId??item.sourceId??'');
 // Original Mobile images and existing approved per-source art win unconditionally.
 if(item.mobileImage||item.localImage)return {path:item.mobileImage||item.localImage,kind:'MOBILE_SOURCE',key:sid||id,filter:'',label:'Ảnh hồ sơ nguồn'};
 const made=premiumItemPath(item);
 if(made)return {path:made,kind:'APPROVED_ORIGINAL',key:sid||id,filter:'',label:'Minh họa bổ sung theo ID nguồn'};
 if(item.legacySourceId||id.startsWith('legacy-quest-good-'))return {path:null,kind:'LEGACY_UNKNOWN',key:String(item.legacySourceId??id),filter:'',label:'Tín vật legacy · chưa xác minh hình ảnh'};
 const base=id.match(/^item-(0[1-9]|1[0-8])$/);
 if(base){
  const n=Number(base[1])-1;if(item.name!==starterNames[n])return null;
  // Same exact named object as source ID 5019; reuse image, not its gameplay identity.
  if(n===8)return {path:'./assets/mobile-source/assets/items/n_item_5019.jpg',kind:'NAMED_REFERENCE',key:'5019',filter:'',label:'Minh họa tham chiếu Hỏa Tiêm Thương ID 5019; vật phẩm nội bộ'};
  return local(starter[n]);
 }
 const generated=id.match(/^item-(\d{4})$/);
 if(generated){
  const i=Number(generated[1])-19;if(i<0||i>=2137)return null;
  const [type,form,key]=shapes[i%20],material=materials[Math.floor(i/30)%materials.length],refine=refinements[Math.floor(i/360)%refinements.length];
  if(item.type!==type||!String(item.name).startsWith(refine+' '+material[0]+' '+form+' · '))return null;
  return local(key,'LOCAL_FORM_VARIANT',material[1],'Minh họa hình dáng '+form+' · '+material[0]+' · '+refine);
 }
 const set=id.match(/^offline-hoan-hi-(helmet|weapon|armor|gloves|belt|boots)$/);
 if(set&&item.localSet==='Hoan Hỉ')return local(hoanHi[set[1]],'LOCAL_SET_VARIANT','hue-rotate(-12deg) saturate(1.20)','Bộ Hoan Hỉ · minh họa nội bộ');
 const matrix=id.match(/^offline-matrix-(\d+)$/);
 if(matrix&&item.localMatrix){const n=Number(matrix[1]);if(n<1||n>37)return null;const tier=n<=12?0:n<=24?1:2;return local('matrix','LOCAL_MATRIX_VARIANT','hue-rotate('+([220,0,-32][tier]+((n-1)%12)*3)+'deg) saturate(1.15)','Ảo Hóa nội bộ · hình trận dùng chung, biến thể '+n);}
 if(id==='offline-ascension-order')return local('bronze-token','LOCAL_ORIGINAL','','Lệnh Phi Thăng nội bộ');
 return null;
}
