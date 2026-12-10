// R2 deterministic planning model only; no runtime import or Save mutation.
const BOOKS={"4301":1000,"4302":10000,"4303":100000,"6316":10000000,"8902":500000,"8903":1000000,"8904":5000000,"8905":50000000,"8910":10000};
const STAGES=[{"gate":80,"roomHourly":10000,"battleXp":5000,"skillWin":600,"books":[["4301",1,10,1],["4302",1,5,4],["4303",2,1,8]]},{"gate":120,"roomHourly":35000,"battleXp":12000,"skillWin":900,"books":[["8902",2,1,1],["4303",1,1,1]]},{"gate":160,"roomHourly":70000,"battleXp":25000,"skillWin":1500,"books":[["8903",2,1,1],["8902",5,1,1]]},{"gate":200,"roomHourly":120000,"battleXp":45000,"skillWin":2400,"books":[["8904",5,1,1],["8903",5,1,1]]},{"gate":250,"roomHourly":200000,"battleXp":75000,"skillWin":3600,"books":[["6316",4,1,1],["8904",7,1,1]]},{"gate":300,"roomHourly":250000,"battleXp":100000,"skillWin":4800,"books":[["6316",4,1,1],["8905",30,1,1]]}];
const PROFILES=[{"id":"casual","hours":6,"wins":3,"losses":1,"bookInterval":2,"bookCount":0.5,"rebirths":5},{"id":"standard","hours":12,"wins":6,"losses":2,"bookInterval":1,"bookCount":1,"rebirths":5},{"id":"intensive","hours":18,"wins":9,"losses":3,"bookInterval":0.75,"bookCount":1,"rebirths":5},{"id":"noBooks","hours":12,"wins":6,"losses":2,"bookInterval":0,"bookCount":0,"rebirths":5}];
function need(level){return 100*(level-1)+34*(level-1)*level*(2*level-1)/6}
function levelOf(xp){let l=1;while(l<300&&need(l+1)<=xp)l++;return l}
function simulate(p){
 let asc=0,reb=0,xp=0,highest=1,skill=0,stageDay=0,completed=false,completionDay=null,roomCredit=0,battleCredit=0,bookCredit=0,discarded=0;
 const stock={},used={},milestones=[],snapshots=[],checks=[30,90,180,365],maxSkillCost=15000+25500+900*(50*51/2-1);
 for(let day=1;day<=365;day++){
   const s=STAGES[asc];stageDay++;
   skill+=(p.wins+p.losses/2)*s.skillWin;
   if(!completed){
     const goal=asc===1&&reb<p.rebirths?59:s.gate,remaining=need(goal)-xp;
     const a=Math.min(remaining,p.hours*s.roomHourly);xp+=a;roomCredit+=a;
     const b=Math.min(need(goal)-xp,(p.wins+p.losses/2)*s.battleXp);xp+=b;battleCredit+=b;
     discarded+=(p.hours*s.roomHourly+(p.wins+p.losses/2)*s.battleXp)-a-b;
     if(p.bookCount>0)for(const [id,interval,count,first] of s.books){
       const step=Math.max(1,Math.ceil(interval*p.bookInterval));
       if(stageDay>=first&&(stageDay-first)%step===0)stock[id]=(stock[id]||0)+Math.max(1,Math.floor(count*p.bookCount));
     }
     for(const id of Object.keys(stock).sort((a,b)=>BOOKS[b]-BOOKS[a])){
       const n=Math.min(stock[id],Math.floor((need(goal)-xp)/BOOKS[id]));
       if(n>0){stock[id]-=n;used[id]=(used[id]||0)+n;xp+=n*BOOKS[id];bookCredit+=n*BOOKS[id];}
     }
     highest=Math.max(highest,levelOf(xp));
     if(xp>=need(goal)){
       if(asc===1&&reb<p.rebirths){reb++;milestones.push({day,kind:"rebirth",number:reb,level:goal});xp=0;}
       else if(asc<5){asc++;milestones.push({day,kind:"ascension",number:asc,level:goal});xp=0;stageDay=0;}
       else{completed=true;completionDay=day;milestones.push({day,kind:"level300",level:300});}
     }
   }
   if(checks.includes(day))snapshots.push({day,level:completed?300:levelOf(xp),highest,asc,reb,skillPoints:skill,fullSkillFamilies:Math.min(6,Math.floor(skill/maxSkillCost)),roomCredit,battleCredit,bookCredit,bookCount:Object.values(used).reduce((a,b)=>a+b,0)});
 }
 return {profile:p.id,completionDay,milestones,snapshots,bookUsed:used,bookStock:stock,discardedXPAtGates:discarded,skillCostOne:maxSkillCost,skillCostAll:6*maxSkillCost};
}
function expectedAttempts(p,delta,bonus=0,span=5){
 const e=Array(span+1).fill(0);for(let i=span-1;i>=0;i--){const q=Math.min(.95,Math.max(.20,p-.05*i)+bonus);e[i]=1/q+e[Math.min(span,i+delta)];}return Math.round(e[0]*100)/100;
}
console.log(JSON.stringify({status:'DESIGN_CANDIDATE_NOT_RUNTIME',xpTo300:need(300),fiveAscensions:STAGES.slice(0,5).reduce((a,s)=>a+need(s.gate),0),rebirthXp:5*need(59),results:PROFILES.map(simulate)},null,2));
