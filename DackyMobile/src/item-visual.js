// P03-D: presentation taxonomy only; never changes item IDs or gameplay.
import {bagGroup} from './source-v4.js';
import {gemRow} from './combat/gem-d04.js';
export const ITEM_VISUAL_FAMILIES=Object.freeze({gear:'Trang bị',artifact:'Pháp bảo / bảo vật',gem:'Châu báu',potion:'Đan dược',chest:'Bảo rương',material:'Nguyên liệu',speed:'Tăng tốc',production:'Sản xuất',quest:'Tín vật nhiệm vụ'});
// Retain Vietnamese accents: thuốc (medicine) is not thước (ruler/artifact).
const potionName=v=>/(?:^|[\s·,()_-])(?:đan|dược|thuốc|linh tán|tiên lộ|linh chi)(?=$|[\s·,()_-])/iu.test(String(v||'').normalize('NFC'));
export function itemVisualFamily(item){
 if(!item)return 'material';
 if(item.type==='pháp bảo')return 'artifact';
 if(item.type!=='vật phẩm')return 'gear';
 const group=bagGroup(item);
 if(gemRow(item.mobileSourceId)||group==='gem')return 'gem';
 if(group!=='material')return group;
 if(item.localMatrix||/^Ảo Hóa(?:\s|$)/iu.test(item.name||''))return 'artifact';
 if(potionName(item.name)||item.mobileGroup==='Đan dược')return 'potion';
 return 'material';
}
