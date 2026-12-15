import {farmGrantReset} from '../src/auto-farm-policy.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createNewGame} from '../src/engine.js';
import {getPveEncounter,pveLock,pveSameDayCleared} from '../src/pve-campaign.js';
import {playerTabKey} from '../src/native-runtime.js';
const at=1796608365920,day=Math.floor(at/86400000);
test('TPE01 only mountain same-day combat admission is opened',()=>{
 const s=createNewGame('TPE gates',at),n=getPveEncounter('elfland:496:3'),boss=getPveEncounter('advanced:1'),buzhou=getPveEncounter('buzhou:4');
 s.world.pveWins={[n.id]:true,[boss.id]:true,[buzhou.id]:true};
 s.world.pveLastClearDay={[n.id]:day,[boss.id]:day,[buzhou.id]:day};
 assert.equal(pveSameDayCleared(s,n),true);
 if(n.previousId){assert.match(pveLock(s,n,8),/trận trước/);s.world.pveWins[n.previousId]=true;}
 assert.match(pveLock(s,n,8),/Khóa Thời Gian/);
 farmGrantReset(s,[n.id],at);assert.equal(pveLock(s,n,8),'');
 assert.equal(pveLock(s,boss,8),'Đã nhận thưởng hôm nay');
 assert.equal(pveLock(s,buzhou,8),'Đã vượt cửa Bất Chu Sơn');
 assert.equal(pveSameDayCleared(s,n,at+86400000),false);
});
test('TPE stable tab keys do not depend on resource/count labels or order',()=>{
 assert.equal(playerTabKey('Thương Thành · 1.200 Xu'),playerTabKey('Thương Thành · 800 Xu'));
 assert.equal(playerTabKey('Đổi vật phẩm · 1 thẻ'),playerTabKey('Đổi vật phẩm · 0 thẻ'));
 assert.equal(playerTabKey('Phong Thần Tháp'),'Phong Thần Tháp');
 assert.equal(playerTabKey('Giao dịch','exchange'),'market:exchange');
});
