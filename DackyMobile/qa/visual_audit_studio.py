"""Visual Audit Studio (VAS01), review instrumentation only.
Run via hero01-chromium.py; no production code, no save mutations. Geometry
candidates are not aesthetic judgments. Only explicit scoped contracts gate CI.
"""
from pathlib import Path
import json, html
SCAN=r"""() => {
 const root=document.querySelector('.hero01-studio');
 if(!root)return null;
 const box=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height}};
 const overlap=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
 const visible=e=>{const b=box(e),c=getComputedStyle(e);return b.w>0&&b.h>0&&c.visibility==='visible'&&c.display!=='none'&&b.y+b.h>0&&b.y<innerHeight&&b.x+b.w>0&&b.x<innerWidth};
 const contains=(a,b)=>b.x>=a.x-1&&b.y>=a.y-1&&b.x+b.w<=a.x+a.w+1&&b.y+b.h<=a.y+a.h+1;
 const label=e=>e.dataset.visualRole||e.dataset.h01Stat||e.dataset.action||e.dataset.gearSlot||e.className?.baseVal||String(e.className||e.tagName).slice(0,100);
 const issues=[],strict=[],elements=[];
 const issue=(rule,e,extra={},level='candidate')=>{
  const data={rule,level,component:label(e),text:(e.textContent||'').trim().slice(0,100),rect:box(e),...extra};
  issues.push(data);if(level==='contract')strict.push(data);
 };
 const bounds={x:0,y:0,w:innerWidth,h:innerHeight};
 const clip=e=>{
  let r={...bounds};let scroll=false;
  for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){
   const c=getComputedStyle(p),b=box(p);
   for(const axis of ['x','y']){
    const ov=axis==='x'?c.overflowX:c.overflowY;
    if(!['hidden','clip','auto','scroll'].includes(ov))continue;
    const d=axis==='x'?'w':'h',left=Math.max(r[axis],b[axis]),right=Math.min(r[axis]+r[d],b[axis]+b[d]);r[axis]=left;r[d]=Math.max(0,right-left);
    if(['auto','scroll'].includes(ov))scroll=true;
   }
  }return {rect:r,scroll};
 };
 const semantic=root.querySelectorAll('button,input,select,summary,small,b,strong,h3,h4,[data-visual-role],[data-native-tip],[data-gear-tip]');
 for(const e of semantic){
  if(!visible(e))continue;const b=box(e),cl=clip(e),c=getComputedStyle(e),font=parseFloat(c.fontSize),isControl=e.matches('button,input,select,summary'),text=(e.textContent||'').trim();
  if(!overlap(b,cl.rect))continue; // outside a deliberate scroll viewport is not a visible defect.
  elements.push({component:label(e),rect:b,font,scroll:cl.scroll,text:text.slice(0,100),control:isControl});
  if(isControl&&!e.disabled&&!contains(cl.rect,b))issue('PARTIAL_CONTROL',e,{scroll:cl.scroll});
  if(isControl&&!e.disabled&&b.h<32&&text)issue('SMALL_CONTROL',e,{height:b.h});
  if(!isControl&&text&&font<12)issue('SMALL_TEXT',e,{font});
  if(text&&e.clientWidth>0&&e.scrollWidth>e.clientWidth+2&&c.overflowX!=='visible')issue('HORIZONTAL_CLIP',e,{client:e.clientWidth,scrollWidth:e.scrollWidth,tooltip:!!(e.dataset.nativeTip||e.title||e.closest('[data-gear-tip]'))});
  if(text&&e.clientHeight>0&&e.scrollHeight>e.clientHeight+2&&['hidden','clip'].includes(c.overflowY))issue('VERTICAL_CLIP',e,{client:e.clientHeight,scrollHeight:e.scrollHeight});
  // Contrast is only an estimate for fully opaque, solid computed backgrounds.
  if(!isControl&&text&&e.children.length===0){
   const rgb=v=>{const m=v.match(/^rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)$/);return m?[+m[1],+m[2],+m[3],m[4]===undefined?1:+m[4]]:null};
   let bg=null,unknown=false;
   for(let p=e;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p);if(s.backgroundImage!=='none'||+s.opacity<1){unknown=true;break}const a=rgb(s.backgroundColor);if(a&&a[3]===1){bg=a;break}if(a&&a[3]>0){unknown=true;break}}
   const fg=rgb(c.color),lum=a=>a.slice(0,3).map(x=>{x/=255;return x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4)}).reduce((n,x,i)=>n+x*[.2126,.7152,.0722][i],0);
   if(bg&&fg&&fg[3]===1&&!unknown){const l=[lum(bg),lum(fg)].sort((a,b)=>b-a),ratio=(l[0]+.05)/(l[1]+.05);if(ratio<(font>=24?3:4.5))issue('SOLID_CONTRAST_ESTIMATE',e,{ratio:+ratio.toFixed(2)})}
  }
 }
 const view=root.dataset.hero01View||'recruitment';
 const slots=[...root.querySelectorAll('.hero-equipment-slot,.p02-gear-grid>.p02-gear-cell')].filter(visible);
 const slotRows=slots.map(e=>{
  const b=box(e),art=e.querySelector('.h01-slot-art,.h01-loadout-art'),rank=Number(e.dataset.itemRank||0),stars=Number(e.dataset.itemStars||0),band=rank>=15?3:rank>=8?2:rank>0?1:0;
  if(!art||e.querySelector('.h01-gear-state,.gear-gems,.h01-slot-rank,.h01-loadout-rank,.h01-slot-stars,.h01-loadout-copy'))issue('VAS02-01-VISIBLE_BADGE',e,{},'contract');
  if(Math.abs(b.w-b.h)>2)issue('ICON_PROPORTION_REVIEW',e,{width:b.w,height:b.h}); // visual candidate only; not an artistic gate
  if(art&&!contains(b,box(art)))issue('VAS02-01-ART_CLIP',e,{},'contract');
  if(e.dataset.gearTip&&(Number(e.dataset.itemRankBand||0)!==band||!e.getAttribute('aria-label')||rank>0&&!e.dataset.gearTip.includes('Cường hóa +'+rank)||stars>0&&!e.dataset.gearTip.includes(stars+'★')))issue('VAS02-01-EXACT_INSPECT_DATA',e,{},'contract');
  if(rank>0&&getComputedStyle(e).boxShadow==='none')issue('VAS02-01-FRAME_MISSING',e,{},'contract');
  return {slot:e.dataset.gearSlot||e.dataset.heroGearSlot,rect:b,art:art?box(art):null,rank,stars,band,frame:getComputedStyle(e).boxShadow,gems:e.dataset.itemGems||null};
 });
 if(!root.querySelector('.h01-ux-help-trigger'))issue('HUX03-HELP_UNREACHABLE',root,{},'contract');
 if(view==='gear'){const strip=root.querySelector('.h01-ux-inspector-strip');if(!strip||!strip.querySelector('.h01-ux-open-inspector'))issue('HUX03-ITEM_INSPECTOR_MISSING',root,{},'contract');}
 if(['skills','matrix','titles'].includes(view)){const gallery=root.querySelector('[data-h01-gallery="'+view+'"]');if(!gallery||gallery.querySelectorAll('[data-h01-gallery-choice][aria-pressed="true"]').length!==1||gallery.querySelectorAll('[data-h01-gallery-visible="true"]').length!==1)issue('GA04-UNREACHABLE_SELECTION',root,{},'contract');}
 const tip=document.querySelector('#native-tooltip[data-tip-scope="hero"].gear-tooltip:not([hidden])');
 if(tip){const rank=Number(tip.dataset.itemRank||0),stars=Number(tip.dataset.itemStars||0);
  if([...tip.querySelectorAll('.gear-tip-row')].some(e=>e.textContent.startsWith('Cường hóa +'))||rank>0&&tip.querySelector('.gear-tip-name')?.textContent.endsWith(' +'+rank)||stars>0&&(tip.querySelectorAll('.h01-tooltip-star-count').length!==1||tip.querySelector('.gear-tip-stars')))issue('VAS02-15-REPEATED_PROGRESS',tip,{},'contract');
 }
 for(const e of root.querySelectorAll('small,p,summary'))if(visible(e)&&!e.children.length&&(e.textContent||'').trim().length>100&&overlap(box(e),clip(e).rect))issue('LONG_VISIBLE_COPY',e,{characters:e.textContent.trim().length});
 if(view==='skills'&&root.querySelector('.p02-skill-preview-drawer'))issue('VAS02-09-GENERIC_VFX',root,{},'contract');
 if(view==='titles')for(const e of root.querySelectorAll('.hero-title-grid>article'))if(visible(e)&&!e.querySelector('.h01-title-bonus'))issue('VAS02-17-UNLABELED_BONUS',e,{},'contract');
 const costRows=[...root.querySelectorAll('.h01-cost-material')].filter(visible).map(e=>({source:e.dataset.visualMaterial,name:e.dataset.materialName,resolved:e.dataset.materialResolved==='true',image:!!e.querySelector('img'),rect:box(e)}));
 for(const e of root.querySelectorAll('.native-forge-actions>article'))if(visible(e)&&e.querySelector('p')?.textContent.match(/\b\d{4,}\s*[×x]\s*\d+/))issue('VAS-H01-03-RAW_MATERIAL_CODE',e,{},'contract');
 for(const row of costRows){if(!row.name||!row.image||row.name===row.source)issue('VAS-H01-03-UNNAMED_MATERIAL',root,{material:row},'contract')}
 if(view==='gear'&&root.querySelector('.native-forge-item')&&root.querySelectorAll('.native-forge-facts .native-fact').length!==2)issue('VAS-H01-04-DUPLICATE_FORGE_FACT',root.querySelector('.native-forge-item'),{},'contract');
 if(view==='stats'&&root.querySelector('.hero-portrait-heading>b')?.textContent===root.querySelector('.hero-name')?.textContent)issue('VAS-H01-05-DUPLICATE_IDENTITY',root,{},'contract');
 return {view,viewport:bounds,componentCount:elements.length,elements,issues,strict,slots:slotRows,costRows,tooltip:document.querySelector('#native-tooltip')?.classList.contains('visible')||false};
}"""
class VisualAuditStudio:
 def __init__(self,out,head):
  self.out=Path(out);self.head=head;self.captures=[];self.errors=[]
 def capture(self,page,name):
  try:
   data=page.evaluate(SCAN)
   if data is None:return
   data['image']=name+'.png'
   self.captures.append(data)
  except Exception as e:self.errors.append({'image':name+'.png','error':str(e)})
 def finish(self):
  # Keep candidates distinct from hard policy violations and manual art review.
  primary={'view-stats.png','view-gear.png','art-wood.png','ux-forge-before.png','ux-forge-after.png'}
  violations=[{'image':c['image'],**i} for c in self.captures if c['image'] in primary or c['image'].startswith('vas02-') or c['image'].startswith('hux03-') or c['image'].startswith('ga04-') or c['image'].startswith('pf05-') or c['image'].startswith('ux-') or c['image']=='view-titles.png' or c['image']=='view-skills.png' for i in c['strict']]
  by_rule={}
  for c in self.captures:
   for i in c['issues']:by_rule[i['rule']]=by_rule.get(i['rule'],0)+1
  required={'view-'+s+'.png' for s in ['stats','growth','gear','artifacts','specialty','skills','matrix','formation','titles']}|{'growth-'+s+'.png' for s in ['refinement','path','potential','cultivation']}|{'recruitment.png','art-wood.png','ux-forge-before.png','ux-forge-star-burst.png','ux-forge-after.png','micro-skill-upgraded.png','vas02-pinned-item.png','vas02-growth-path-last.png','vas02-growth-refine-last.png','vas02-formation-last.png','vas02-skill-rules.png','vas02-compact-stats.png','vas02-wide-stats.png','hux03-item-inspector.png','hux03-help-gear.png','ga04-direct-forge.png','ga04-gallery-skills.png','ga04-gallery-matrix.png','ga04-gallery-titles.png','pf05-skill-learn.png','pf05-skill-upgrade.png','pf05-star-gather.png','pf05-star-impact.png'}
  missing=sorted(required-{c['image'] for c in self.captures})
  result={'version':'PF05','head':self.head,'status':'FAIL' if violations or missing or self.errors else 'PASS_GEOMETRY_CONTRACTS_ONLY','manualArtAcceptance':'PENDING','coverage':len(self.captures),'missing':missing,'scanErrors':self.errors,'ruleCounts':by_rule,'contractViolations':violations,'captures':self.captures}
  (self.out/'visual-audit.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
  esc=lambda x:html.escape(str(x))
  cards=[]
  for c in self.captures:
   counts={}
   for i in c['issues']:counts[i['rule']]=counts.get(i['rule'],0)+1
   lines=''.join('<li><b>'+esc(i['rule'])+'</b> — '+esc(i['component'])+' · '+esc(i['text'])+' · '+esc(i['rect'])+'</li>' for i in c['issues'])
   # SVG overlay is evidence metadata, not altered game screenshot. Toggle by details.
   marks=''.join('<rect x="'+str(i['rect']['x'])+'" y="'+str(i['rect']['y'])+'" width="'+str(i['rect']['w'])+'" height="'+str(i['rect']['h'])+'" fill="none" stroke="'+('#ff817b' if i['level']=='contract' else '#f3d27c')+'" stroke-width="2"><title>'+esc(i['rule'])+'</title></rect>' for i in c['issues'][:100])
   cards.append('<article><h2>'+esc(c['image'])+'</h2><p>'+str(c['componentCount'])+' visible component records · '+esc(counts)+'</p><div class="shot"><img loading="lazy" src="'+esc(c['image'])+'"><svg viewBox="0 0 '+str(c['viewport']['w'])+' '+str(c['viewport']['h'])+'">'+marks+'</svg></div><details><summary>Findings / rectangles</summary><ul>'+lines+'</ul></details><p>Manual art review: pending. Candidate flags are not confirmed defects.</p></article>')
  page='<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Dacky Visual Audit Studio</title><style>body{font:14px system-ui;background:#142732;color:#ece6d7;margin:24px}h1,h2{color:#f3d9a5}article{max-width:1280px;margin:16px auto;padding:12px;background:#203743;border:1px solid #50717a;border-radius:6px}.shot{position:relative}.shot img{display:block;width:100%}.shot svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0}body.mark .shot svg{opacity:1}li{margin:5px 0;overflow-wrap:anywhere}button{padding:8px}details{margin:8px 0}</style><h1>Dacky — Visual Audit Studio PF05</h1><p>Commit '+esc(self.head)+' · '+esc(result['status'])+' · manual review PENDING</p><p>Coverage '+str(len(self.captures))+' · missing '+esc(missing)+' · contracts '+str(len(violations))+' · scan errors '+str(len(self.errors))+'</p><button onclick="document.body.classList.toggle(\'mark\')">Show / hide detected regions</button>'+''.join(cards)+'</html>'
  (self.out/'visual-audit.html').write_text(page,encoding='utf-8')
  return {k:v for k,v in result.items() if k!='captures'}


# C05: reuse generic geometry, without hero-specific contracts.
DIPLOMACY_SCAN=SCAN.replace("document.querySelector('.hero01-studio')","document.querySelector('.c05-court')").replace(" const view=root.dataset.hero01View||'recruitment';"," return {view:'diplomacy',viewport:bounds,componentCount:elements.length,elements,issues,strict};\n const view=root.dataset.hero01View||'recruitment';")
def scan_diplomacy(page):
 return page.evaluate(DIPLOMACY_SCAN)
