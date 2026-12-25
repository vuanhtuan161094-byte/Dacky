// Owner: exact quest navigation is presentation only, never a grant or command path.
const routes=Object.freeze({
 developmentCompleted:['city','development','Xây dựng'],
 cultivationCompleted:['heroes','growth','Tiên cảnh'],
 trainingCompleted:['army','train','Luyện quân'],
 squadAssigned:['heroes','formation','Phối binh'],
 heroRecruited:['heroes','recruit','Chiêu mộ'],
 eligibleGearEquipped:['heroes','gear','Trang bị'],
 gearEnhanceSucceeded:['heroes','enhance','Cường hóa'],
 heroAscended:['heroes','growth','Tiến hóa'],
 landScoutSettled:['world','scout','Trinh sát'],
 landRaidWon:['world','raid','Cướp đất'],
 landCaptureSettled:['world','capture','Chiếm đất'],
 garrisonSettled:['world','garrison','Đồn trú'],
 armyDispatchSettled:['world','dispatch','Điều quân'],
 namedCitySiegeWon:['world','named','Danh thành'],
 secondaryCityFounded:['world','named','Chiếm danh thành'],
 convoyDelivered:['city','convoy','Vận tải'],
 allianceJoined:['world','society','Ngoại giao NPC'],
 allianceContributionSettled:['world','donation','Đóng góp ngoại giao'],
 marketTradeSettled:['market','trade','Đổi tài nguyên'],
 mountainFloorWon:['pve','mountain','Tiên Sơn'],
 towerFloorWon:['pve','tower','Phong Thần Tháp'],
 buzhouFloorWon:['pve','buzhou','Bất Chu Sơn'],
 advancedBossWon:['pve','advanced','Đại trận'],
 bossWon:['pve','campaign','Quyết chiến Triều Ca'],
 highestOwnedHeroLevel:['heroes','growth','Tu luyện'],
 ownedTerritoryCount:['world','capture','Chiếm đất'],
 distinctMountainFloorsWon:['pve','mountain','Tiên Sơn'],
 distinctNamedCitiesCaptured:['world','named','Danh thành'],
 distinctAdvancedBossWins:['pve','advanced','Đại trận']
});
export function questDestination(o){
 if(!o||typeof o!=='object')return null;
 const kind=o.kind==='milestone'?o.metric:o.kind;
 const row=kind==='building'?['city','building','Công trình']:kind==='technology'?['tech','research','Khoa kỹ']:routes[kind==='event'?o.event:kind];
 return row?{view:row[0],focus:row[1],label:row[2]}:null;
}
export function guideQuestObjective(g){
 if(g?.supportObjective)return g.supportObjective;
 if(g?.objective)return g.objective;
 const d=g?.data||{};
 const events={train:'trainingCompleted',equip:'eligibleGearEquipped',setSourceTroops:'squadAssigned',recruit:'heroRecruited',territoryScout:'landScoutSettled',march:'landRaidWon'};
 if(g?.action==='upgrade')return {kind:'building',id:d.buildingId};
 const event=events[g?.action];
 if(!event)return null;
 return {kind:'event',event,heroId:d.heroId,unitId:d.troopId,need:d.count,nodeId:g.target||d.nodeId,slot:d.slot,itemId:d.itemId,minTargetLevel:1};
}
