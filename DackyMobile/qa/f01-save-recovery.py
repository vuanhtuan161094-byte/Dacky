"""F01 focused tests against real Chromium storage and the built offline HTML."""
import json,os,traceback
from pathlib import Path
from playwright.sync_api import sync_playwright
OUT=Path('qa/f01-evidence');OUT.mkdir(exist_ok=True,parents=True)
result={'head':os.environ.get('GITHUB_SHA'),'status':'FAIL','cases':[],'errors':[]}
def need(v,m):
    if not v:raise AssertionError(m)
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
        ctx=browser.new_context(viewport={'width':1280,'height':720},service_workers='block')
        page=ctx.new_page()
        page.on('pageerror',lambda e:result['errors'].append(str(e)))
        url='http://127.0.0.1:4173/__f01_storage_test__'
        page.route(url,lambda r:r.fulfill(content_type='text/html',body='<!doctype html><title>F01 storage test</title>'))
        page.goto(url)
        result['cases']+=page.evaluate("""async()=>{
          const S=await import('/src/store.js'),E=await import('/src/engine.js');
          const ok=(v,m)=>{if(!v)throw Error(m)};
          await S.eraseLocalSave();
          const a=E.createNewGame('F01',Date.now());a.resources.gold=123456;
          await S.saveGame(a);
          const b=structuredClone(a);b.resources.gold=123789;
          ok(S.checkpointGame(b),'emergency write');
          ok(JSON.parse(localStorage.getItem(S.FALLBACK_KEY)).version===4,'raw Save format');
          ok((await S.loadGame()).resources.gold===123789,'same-tick fallback');
          return ['same-tick checkpoint','raw Save v4'];
        }""")
        page.reload()
        result['cases']+=page.evaluate("""async()=>{
          const S=await import('/src/store.js'),E=await import('/src/engine.js'),K=S.FALLBACK_KEY,M=K+'-checkpoints',cases=[];
          const ok=(v,m)=>{if(!v)throw Error(m)};
          const a=await S.loadGame();ok(a.resources.gold===123789,'reload lost checkpoint');cases.push('reload recovery');
          await S.saveGame(a);
          const b=structuredClone(a);b.resources.gold=223456;
          const ls=Storage.prototype.setItem,db=IDBObjectStore.prototype.put;
          Storage.prototype.setItem=function(k,v){if(k===K)throw new DOMException('F01 quota','QuotaExceededError');return ls.call(this,k,v)};
          try{await S.saveGame(b)}finally{Storage.prototype.setItem=ls}
          ok(JSON.parse(localStorage.getItem(K)).resources.gold===123789,'torn raw changed');
          ok((await S.loadGame()).resources.gold===223456,'torn raw overrode DB');cases.push('torn local write');
          const c=structuredClone(b);c.resources.gold=323456;
          IDBObjectStore.prototype.put=function(...x){if(this.name==='saves')throw Error('F01 interrupted IDB');return db.apply(this,x)};
          try{
            let failed=false;try{await S.saveGame(c)}catch(e){failed=true;ok(e.fallbackSaved===true,'fallback success not reported')}
            ok(failed&&(await S.loadGame()).resources.gold===323456,'failed IDB lost fallback');cases.push('IDB failure');
            Storage.prototype.setItem=function(k,v){if(k===K||k===M)throw new DOMException('F01 quota','QuotaExceededError');return ls.call(this,k,v)};
            const d=structuredClone(c);d.resources.gold=423456;
            let both=false;try{await S.saveGame(d)}catch(e){both=true;ok(e.fallbackSaved===false,'false save success')}
            ok(both,'expected both failures');cases.push('both writes failed');
          }finally{Storage.prototype.setItem=ls;IDBObjectStore.prototype.put=db}
          ok((await S.loadGame()).resources.gold===323456,'last good save damaged');
          const d=structuredClone(c),e=structuredClone(c);d.resources.gold=523456;e.resources.gold=623456;
          await Promise.all([S.saveGame(d),S.saveGame(e)]);
          localStorage.removeItem(K);localStorage.removeItem(M);
          ok((await S.loadGame()).resources.gold===623456,'old async DB write won');cases.push('overlapping writes');
          const legacy=structuredClone(e);legacy.lastTickAt+=1000;legacy.d08Runtime.settledAt=legacy.lastTickAt;legacy.resources.gold=723456;
          localStorage.setItem(K,JSON.stringify(legacy));
          ok((await S.loadGame()).resources.gold===723456,'legacy newer raw lost');cases.push('legacy save');
          const imported=E.createNewGame('Older import',Date.now()-86400000);
          ok(S.checkpointGame(imported),'import checkpoint');
          ok((await S.loadGame()).profile.name===imported.profile.name,'older imported campaign not selected');cases.push('older campaign import');
          const exported=JSON.parse(await S.exportSave(imported).text());
          ok(exported.format==='dacky-mobile-save'&&exported.version===1&&exported.save.version===4,'export schema changed');
          await S.saveGame(imported);localStorage.setItem(K,'{broken');
          ok((await S.loadGame()).profile.name===imported.profile.name,'corrupt raw blocked DB');cases.push('export/corrupt backup');
          await S.eraseLocalSave();
          ok(localStorage.getItem(K)===null&&localStorage.getItem(M)===null&&(await S.loadGame())===null,'erase left stale data');cases.push('erase');
          return cases;
        }""")
        ctx.close()
        ctx=browser.new_context(viewport={'width':1280,'height':720},service_workers='block')
        page=ctx.new_page()
        page.on('pageerror',lambda e:result['errors'].append(str(e)))
        page.goto(Path('dist/offline.html').resolve().as_uri(),wait_until='domcontentloaded',timeout=90000)
        page.locator('#new-city-name').fill('QA F01 offline',timeout=60000)
        page.locator('form[data-form="new-game"] button').first.click()
        page.locator('#primary-nav [data-view="settings"]').wait_for(timeout=60000)
        page.wait_for_function("""async()=>{if(!localStorage.getItem('dacky-mobile-save-v1'))return false;return await new Promise(resolve=>{const r=indexedDB.open('dacky-mobile-local',1);r.onsuccess=()=>{const db=r.result;if(!db.objectStoreNames.contains('saves')){db.close();resolve(false);return}const q=db.transaction('saves','readonly').objectStore('saves').get('campaign');q.onsuccess=()=>{resolve(!!q.result?.payload);db.close()};q.onerror=()=>{db.close();resolve(false)}};r.onerror=()=>resolve(false)})}""",timeout=30000)
        page.locator('#primary-nav [data-view="settings"]').click()
        toggle=page.locator('[data-setting="sound"]')
        before=toggle.is_checked()
        page.evaluate("""()=>{const p=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(...a){if(this.name==='saves')throw Error('F01 offline interrupted IDB');return p.apply(this,a)}}""")
        toggle.evaluate("el=>el.click()")
        page.wait_for_function("""v=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).settings.sound===v""",arg=not before,timeout=30000)
        page.reload(wait_until='domcontentloaded',timeout=90000)
        toggle=page.locator('[data-setting="sound"]');toggle.wait_for(state='attached',timeout=60000)
        need(toggle.is_checked()==(not before),'offline reload reverted new setting')
        need(page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).version")==4,'offline Save version')
        result['cases'].append('built offline HTML recovers failed IDB')
        ctx.close();browser.close()
    need(not result['errors'],'Browser errors: '+str(result['errors']))
    result['status']='PASS'
except Exception as e:
    result['failure']=str(e);traceback.print_exc()
finally:
    (OUT/'save-recovery.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
    print('F01 SAVE RECOVERY '+json.dumps(result,ensure_ascii=False))
if result['status']!='PASS':raise SystemExit(1)
