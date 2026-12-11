"""Fast 151-ID actual WebGL pixel smoke, using the built production renderer.
This isolated QA canvas is not a second game or an earned battle.
"""
import json,os,base64,traceback
from pathlib import Path
from playwright.sync_api import sync_playwright
OUT=Path('qa/premium-vfx-evidence')
OUT.mkdir(parents=True,exist_ok=True)
result={'head':os.environ.get('GITHUB_SHA'),'status':'FAIL','mode':'ISOLATED_BUILT_RENDERER_PIXEL_SMOKE','rows':[],'errors':[]}
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader'])
  page=browser.new_page(viewport={'width':1280,'height':720},service_workers='block')
  page.route('http://127.0.0.1:4173/__qa_artifact_batch__',lambda route:route.fulfill(status=200,content_type='text/html',body='<!doctype html><html><body></body></html>'))
  page.goto('http://127.0.0.1:4173/__qa_artifact_batch__',wait_until='domcontentloaded')
  data=page.evaluate("""async()=>{
   const {paintEnergyFx}=await import('/src/battle-energy.js');
   const {ARTIFACT_ENERGY_PROFILES}=await import('/src/artifact-energy-profiles.js');
   const profiles=Object.values(ARTIFACT_ENERGY_PROFILES),W=480,H=220;
   const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
   const ctx=canvas.getContext('2d',{alpha:true,willReadFrequently:true});
   const sheets=[],rows=[],errors=[];
   let sheet,sc;
   const cellW=210,cellH=150,cols=6,per=42;
   function startSheet(){
    sheet=document.createElement('canvas');sheet.width=cellW*cols;sheet.height=cellH*7;
    sc=sheet.getContext('2d');sc.fillStyle='#141923';sc.fillRect(0,0,sheet.width,sheet.height);
   }
   function inspect(){
    const d=ctx.getImageData(0,0,W,H).data;let pixels=0,hash=2166136261,maxAlpha=0;
    for(let i=0;i<d.length;i+=4){
     if(d[i+3]>8){pixels++;maxAlpha=Math.max(maxAlpha,d[i+3]);}
     hash=Math.imul(hash^(d[i]|d[i+1]<<8|d[i+2]<<16|d[i+3]<<24),16777619);
    }
    return {pixels,maxAlpha,hash:hash>>>0};
   }
   for(let i=0;i<profiles.length;i++){
    if(i%per===0){if(sheet)sheets.push(sheet.toDataURL('image/png'));startSheet();}
    const p=profiles[i],side=i%2,at=i%per,dx=(at%cols)*cellW,dy=Math.floor(at/cols)*cellH;
    const event={type:'artifactCast',side,artifactId:p.id,name:p.name};
    const render=t=>{ctx.clearRect(0,0,W,H);return paintEnergyFx(ctx,{event,elapsed:t*1250,duration:1250,signature:Number(p.id)},W,H);};
    const t0=performance.now(),first=render(.32),a=inspect(),second=render(.55),b=inspect();
    const ok=first==='artifact-'+p.id&&second===first&&a.pixels>=20&&b.pixels>=20&&a.hash!==b.hash;
    if(!ok)errors.push({id:p.id,first,second,a,b});
    rows.push({id:p.id,form:p.form,mode:p.mode,side,ok,phase32:a,phase55:b,sampleMs:Math.round((performance.now()-t0)*100)/100});
    sc.fillStyle=(i%2?'#222c36':'#29343a');sc.fillRect(dx+3,dy+3,cellW-6,cellH-6);
    const center=W*(side===0?.31:.69);
    sc.drawImage(canvas,Math.round(center-100),10,200,190,dx+5,dy+3,200,119);
    sc.fillStyle=ok?'#e6e5df':'#ffb5aa';sc.font='12px sans-serif';
    sc.fillText(p.id+' · '+p.form,dx+10,dy+138);
   }
   if(sheet)sheets.push(sheet.toDataURL('image/png'));
   return {rows,errors,sheets};
  }""")
  result['rows']=data['rows'];result['errors']=data['errors']
  for i,img in enumerate(data['sheets'],1):
   (OUT/('artifact-151-sheet-%02d.png'%i)).write_bytes(base64.b64decode(img.split(',',1)[1]))
  result['passed']=sum(r['ok'] for r in result['rows'])
  result['total']=len(result['rows'])
  result['status']='PASS' if result['total']==151 and result['passed']==151 and not result['errors'] else 'FAIL'
  browser.close()
except Exception as e:
 result['errors'].append(str(e));result['trace']=traceback.format_exc()
finally:
 (OUT/'artifact-151-pixel-audit.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
 print('ARTIFACT_151_PIXEL_SMOKE '+json.dumps({k:v for k,v in result.items() if k!='rows'},ensure_ascii=False))
if result['status']!='PASS':raise SystemExit(1)
