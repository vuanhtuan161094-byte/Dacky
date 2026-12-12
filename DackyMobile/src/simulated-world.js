// Local rules for three unrecovered tables. These values have no source-table parity.
export const WORLD_RULE_EVIDENCE = Object.freeze({
  recruitment: {status:'SIMULATED', sourceHold:'generalrefreshlevellimitinfo'},
  experience: {status:'SIMULATED', sourceHold:'upgradeexp'},
  field: {status:'SIMULATED', sourceHold:'fieldrandeventcfginfo'}
});

export const experienceForLevel = level => 100 + 34 * level * level;
const dayAt = now => Math.floor(now / 86400000);

export function worldOffer(state, now, kind) {
  const day = dayAt(now);
  const previous = state.gameplay?.worldDays?.[kind];
  const seed = ((day ^ Math.floor(state.profile.createdAt / 1000)) >>> 0);
  const chapter = Math.max(1, Math.min(8, 1 + Math.floor(state.world.storyStage / 3)));
  const common = {day, available: previous == null || previous < day};
  if (kind === 'daily') return {...common, name:'Lương bổng ngày', cost:{}, reward:{food:180, gold:120 + chapter * 20}};
  if (kind === 'field') {
    const trips=state.gameplay?.fieldTrips,used=trips?.day===day?trips.used:(previous===day?1:0),bonus=Math.max(0,Math.floor(Number(state.gameplay?.fieldTripBonus)||0));
    const freeRemaining=Math.max(0,1-used),remaining=Math.max(0,Math.min(100-used,freeRemaining+bonus));
    return {...common,available:remaining>0,used,quota:used+remaining,remaining,freeRemaining,bonusTickets:bonus,name:['Đội tuần lương','Thương đoàn lạc đường','Tuần tra biên giới'][seed%3],cost:{food:75+chapter*15},reward:[{timber:180+chapter*30},{gold:120+chapter*30},{stone:120+chapter*30,iron:80}][seed%3]};
  }
  const band = seed % 3;
  return {...common, name:['Đội tuần lương','Thương đoàn lạc đường','Tuần tra biên giới'][band],
    cost:{food:75 + chapter * 15},
    reward:[{timber:180 + chapter * 30}, {gold:120 + chapter * 30}, {stone:120 + chapter * 30, iron:80}][band]};
}

export function recruitmentPromotion(state, now) {
  const day = dayAt(now);
  const refresh = state.gameplay?.recruitmentRefresh === day ? 1 : 0;
  return (Math.imul(day, 31) + state.levels.hostel + refresh * 17) >>> 0;
}

// Remaining experience to the existing level cap. No change to the locked curve.
export function heroXpRoom(hero,cap=300){
 if(!hero||!Number.isFinite(hero.level)||hero.level>=cap)return 0;
 let room=0;for(let l=Math.max(1,Math.floor(hero.level));l<cap;l++)room+=experienceForLevel(l);
 return Math.max(0,room-Math.max(0,Number(hero.xp)||0));
}
