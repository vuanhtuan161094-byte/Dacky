export const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
export function enrich(task,catalog){
 const text=' '+normalize(task)+' ';
 const hits=catalog.core.filter(s=>s.aliases.some(a=>text.includes(' '+normalize(a)+' ')));
 return [task,...hits.map(s=>s.id+' '+s.tags.slice(0,5).join(' '))].join(' ');
}
export function select(result,catalog,discover){
 const approved=new Map(catalog.core.map(s=>[s.id,s]));
 return (result.matches||[]).filter(s=>s.match_score>=35&&(s.match_details?.matched_signals||[]).length>0&&['A','B','C'].includes(s.security)).filter(s=>discover||approved.has(s.id)).slice(0,3).map(s=>discover?{id:s.id,source:s.source,url:s.githubUrl,score:s.match_score,security:s.security,reason:s.reason,status:'REVIEW_REQUIRED'}:{id:s.id,path:approved.get(s.id).localPath,sourceCommit:approved.get(s.id).sourceCommit,score:s.match_score,reason:s.reason,signals:s.match_details?.matched_signals||[]});
}
