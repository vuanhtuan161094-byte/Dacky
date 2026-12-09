// P03-D: presentation taxonomy only; never changes item IDs or gameplay.
import {bagGroup} from './source-v4.js';
import {gemRow} from './combat/gem-d04.js';
export const ITEM_VISUAL_FAMILIES=Object.freeze({gear:'Trang bị',artifact:'Pháp bảo / bảo vật',gem:'Châu báu',potion:'Đan dược',chest:'Bảo rương',material:'Nguyên liệu',speed:'Tăng tốc',production:'Sản xuất',quest:'Tín vật nhiệm vụ'});
const normalize=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();
export function itemVisualFamily(item){
 if(!item)return 'material';
 if(item.type==='pháp bảo')return 'artifact';
 if(item.type!=='vật phẩm')return 'gear';
 const group=bagGroup(item);
 if(gemRow(item.mobileSourceId)||group==='gem')return 'gem';
 if(group!=='material')return group;
 if(/\b(dan|duoc|thuoc|linh tan|tien lo|hoi menh)\b/.test(normalize(item.name)+' '+normalize(item.mobileGroup)))return 'potion';
 return 'material';
}
