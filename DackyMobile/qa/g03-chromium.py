"""Fixture-backed real UI check of two canonical marches (no fake combat)."""
import json,os,traceback
from pathlib import Path
from datetime import datetime,timezone
from playwright.sync_api import sync_playwright
OUT=Path('qa/g03-evidence');OUT.mkdir(exist_ok=True,parents=True)
mode=os.getenv('DACKY_WILDERNESS_CASE')
data=json.loads((OUT/('wilderness-'+mode+'-save.json' if mode else 'two-armies.json')).read_text());at=data['lastTickAt'];ids=list(data['d08Runtime']['g03']['active'])
result={'head':os.environ.get('GITHUB_SHA'),'status':'FAIL','errors':[]}
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  page=browser.new_page(viewport={'width':1280,'height':720},service_workers='block')
  page.on('pageerror',lambda e:result['errors'].append(str(e)))
  page.clock.install(time=datetime.fromtimestamp(at/1000,tz=timezone.utc))
  page.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(json.dumps(data,ensure_ascii=False))+");")
  if mode:
   flow=json.loads((OUT/('wilderness-'+mode+'.json')).read_text());army=flow['armyId'];bid=flow['battleId']
   def saved():return page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
   def count():return sum(r.get('combatBattleId')==bid for r in saved()['reports'])
   def clock(ms):
    page.clock.set_system_time(datetime.fromtimestamp(ms/1000,tz=timezone.utc))
    page.wait_for_timeout(1200)
   def shot(name):page.screenshot(path=str(OUT/('wilderness-'+mode+'-'+name+'.png')))
   page.goto('http://127.0.0.1:4173/offline.html#world',wait_until='domcontentloaded',timeout=90000)
   page.locator('#primary-nav').wait_for(timeout=90000)
   clock(flow['arrivedAt']+300)
   notice=page.locator('[data-march13-arrived="'+army+'"]')
   stage=page.locator('.manual-battle-panel[data-auto-field="PREPARING"]')
   active=saved()['d08Runtime']['g03']['active'][army]
   result['arrival']={'phase':active['phase'],'noticeVisible':notice.is_visible(),'noticeAttached':notice.count(),'liveVisible':stage.is_visible(),'opsVisible':page.locator('#ops-center').is_visible(),'bodyClass':page.locator('body').get_attribute('class'),'view':page.locator('#scene').get_attribute('data-native-view'),'reportCount':count()}
   assert active['phase']=='PREPARING' and count()==0,result['arrival']
   shot('00-restored-arrival')
   if stage.is_visible():
    result['arrival']['entry']='automatic live entry after restored moving save'
   elif notice.is_visible():
    assert 'Chuẩn bị giao chiến' in notice.inner_text()
    notice.locator('[data-action="opsBattle"]').click()
    result['arrival']['entry']='arrival notice'
   else:
    result['arrival']['entry']='operations fallback; notice and live both hidden'
    if not page.locator('#ops-center').is_visible():page.keyboard.press('F3')
    page.locator('#ops-center [data-action="opsBattle"][data-army-id="'+army+'"]').click(timeout=7000)
   stage.wait_for(timeout=10000)
   assert 'CHUẨN BỊ GIAO CHIẾN' in stage.locator('[data-live-round]').inner_text();shot('01-preparation')
   clock(flow['prepEnd']+300)
   stage=page.locator('.manual-battle-panel[data-auto-field="FIGHTING"]');stage.wait_for(timeout=15000)
   assert count()==0;shot('02-live')
   stage.locator('[data-action="opsLeaveBattle"]').click()
   clock(flow['end']+500)
   page.wait_for_function("""id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).reports.some(r=>r.combatBattleId===id)""",arg=bid,timeout=20000)
   assert count()==1
   report=next(r for r in saved()['reports'] if r.get('combatBattleId')==bid);rid=str(report['id'])
   row=page.locator('#ops-center [data-ops-completed="'+rid+'"]');row.wait_for(timeout=15000);shot('03-report')
   if mode=='capture':
    page.locator('#ops-center [data-action="opsOccupation"][data-army-id="'+army+'"]').click()
    confirm=page.locator('[data-action="confirmOccupation"][data-army-id="'+army+'"]');confirm.wait_for(timeout=15000)
    shot('04-garrison')
    page.locator('#occupation-unit').select_option(flow['unit']);page.locator('#occupation-count').fill('1');confirm.click()
    page.wait_for_function("""id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.g03.active[id]?.occupation?.status==='OCCUPYING'""",arg=army,timeout=15000)
    actual=saved()['d08Runtime']['g03']['active'][army]['finishAt'];assert not saved()['world']['territory'][flow['nodeId']]['owned'];shot('05-occupying')
    clock(actual+500)
    page.wait_for_function("""id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).world.territory[id].owned===true""",arg=flow['nodeId'],timeout=15000)
   order=saved()['d08Runtime']['g03']['active'][army];assert order['phase']=='RETURNING'
   shot('06-returning');clock(order['finishAt']+1500)
   page.wait_for_function("""id=>!JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).d08Runtime.g03.active[id]""",arg=army,timeout=15000)
   assert count()==1;assert saved()['combatReceipts'].count(bid)==1
   final=next(r for r in saved()['reports'] if r.get('combatBattleId')==bid)
   assert final['returnStatus']=='ARRIVED'
   if mode=='raid':assert final['lootDelivery']=='DELIVERED' and final['loot']==flow['loot']
   else:assert saved()['world']['territory'][flow['nodeId']]['owned'] and saved()['world']['territory'][flow['nodeId']]['garrison'][flow['unit']]==1
   shot('07-returned')
   assert not result['errors'],result['errors'];result.update(status='PASS',mode=mode,node=flow['nodeId'],reportCount=1,returnComplete=True,returnStatus=final['returnStatus'],lootDelivery=final.get('lootDelivery'),occupationStatus=final.get('occupationStatus'))
   browser.close()
  elif os.getenv('DACKY_BATTLE_FLOW')=='1':
   flow=json.loads((OUT/'field-flow.json').read_text());army=flow['armyId'];bid=flow['battleId']
   def saved():return page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
   def report_count():return sum(r.get('combatBattleId')==bid for r in saved()['reports'])
   def clock(ms):
    page.clock.set_system_time(datetime.fromtimestamp(ms/1000,tz=timezone.utc))
    page.wait_for_timeout(1300)
   page.goto('http://127.0.0.1:4173/offline.html#world',wait_until='domcontentloaded',timeout=90000)
   page.locator('#primary-nav').wait_for(timeout=90000)
   clock(flow['arrivedAt']+500)
   notice=page.locator('[data-march13-arrived="'+army+'"]')
   notice.wait_for(timeout=20000)
   assert 'Chuẩn bị giao chiến' in notice.inner_text(),notice.inner_text()
   assert report_count()==0
   page.screenshot(path=str(OUT/'field-01-arrived.png'))
   notice.locator('[data-action="opsBattle"]').click()
   stage=page.locator('.manual-battle-panel[data-auto-field="PREPARING"]');stage.wait_for(timeout=20000)
   assert stage.locator('[data-action="battleCommand"]').count()==0
   assert report_count()==0
   assert 'CHUẨN BỊ GIAO CHIẾN' in stage.locator('[data-live-round]').inner_text()
   page.screenshot(path=str(OUT/'field-02-preparing.png'))
   if os.getenv('DACKY_BATTLE_FLOW_DELTA')!='1':
    clock(flow['prepEnd']+500)
    stage=page.locator('.manual-battle-panel[data-auto-field="FIGHTING"]');stage.wait_for(timeout=20000)
    assert report_count()==0
    page.wait_for_timeout(400)
    page.screenshot(path=str(OUT/'field-03-live.png'))
   stage.locator('[data-action="opsLeaveBattle"]').click()
   clock(flow['end']-3000)
   assert report_count()==0
   clock(flow['end']+1500)
   page.wait_for_function("""id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).reports.some(r=>r.combatBattleId===id)""",arg=bid,timeout=20000)
   assert report_count()==1
   report=next(r for r in saved()['reports'] if r.get('combatBattleId')==bid)
   rid=str(report['id'])
   row=page.locator('#ops-center [data-ops-completed="'+rid+'"]')
   row.wait_for(timeout=20000)
   page.screenshot(path=str(OUT/'field-04-ops-report.png'))
   row.locator('[data-action="battleNoticeReport"]').click()
   card=page.locator('[data-p10-report-id="'+rid+'"]')
   card.wait_for(timeout=20000)
   page.screenshot(path=str(OUT/'field-05-report.png'))
   replay=card.locator('[data-action="battleReplay"]')
   replay.click()
   theater=page.locator('.replay-theater');theater.wait_for(timeout=20000)
   assert theater.get_attribute('data-replay-report')==rid
   page.wait_for_timeout(500)
   page.screenshot(path=str(OUT/'field-06-replay.png'))
   assert report_count()==1
   assert saved()['combatReceipts'].count(bid)==1
   assert not result['errors'],result['errors']
   result.update(status='PASS',flow=flow,reportCount=1,reportInOperations=True,replayReportId=rid,replayReceiptCount=1,nativePlayback=True)
   browser.close()
  else:
   page.goto('http://127.0.0.1:4173/#world',wait_until='domcontentloaded',timeout=90000)
   panel=page.locator('[data-g03-panel]');panel.wait_for(timeout=90000)
   summary=panel.locator(':scope > summary')
   result['closedLayout']=summary.evaluate("""el=>{const p=el.getBoundingClientRect(),m=document.querySelector('[data-world-map]').getBoundingClientRect(),t=document.querySelector('.ux169-world-tools').getBoundingClientRect(),h=document.elementFromPoint(p.left+p.width/2,p.top+p.height/2);return {center:!!h&&(h===el||el.contains(h)),commandAboveMap:p.bottom<=m.top+1,commandAboveTools:p.bottom<=t.top+1};}""")
   assert all(result['closedLayout'].values()),result['closedLayout']
   summary.click();page.locator('[data-g03-order]').first.wait_for()
   # UX209 explicitly moved the expanded panel onto the map, not above it.
   # Keep stronger checks for unblocked close target and exposed map/tools.
   result['openLayout']=panel.evaluate("""el=>{const p=el.getBoundingClientRect(),map=document.querySelector('[data-world-map]'),m=map.getBoundingClientRect(),t=document.querySelector('.ux169-world-tools').getBoundingClientRect(),s=el.querySelector(':scope > summary'),r=s.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2),x=m.left+m.width*.2,y=m.top+m.height*.5,free=document.elementFromPoint(x,y);return {closeHit:!!hit&&(hit===s||s.contains(hit)),panelAboveTools:p.bottom<=t.top+1,mapHeight:m.height,panelWidth:p.width,mapWidth:m.width,exposedMap:!!free&&(free===map||map.contains(free))};}""")
   assert result['openLayout']['closeHit'] and result['openLayout']['panelAboveTools'] and result['openLayout']['exposedMap'] and result['openLayout']['mapHeight']>=350 and result['openLayout']['panelWidth']<=result['openLayout']['mapWidth']*.5,result['openLayout']
   assert page.locator('[data-g03-order]').count()==2,'Two actual orders must be visible'
   assert page.locator('[data-g03-route]').count()==2,'Both actual map routes required'
   rows=page.locator('[data-g03-order]').all_inner_texts()
   assert all('Đạo quân' in row and 'Chỉ huy:' in row and 'MOVING' not in row and 'capital' not in row for row in rows),rows
   page.screenshot(path=str(OUT/'01-two-armies.png'))
   summary.click(timeout=10000);assert not panel.evaluate('e=>e.open'),'Pointer close must work'
   summary.click(timeout=10000);assert panel.evaluate('e=>e.open'),'Pointer reopen must work'
   def click(loc):
    loc.evaluate("el=>el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})")
    p=loc.evaluate("""el=>{const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,h=document.elementFromPoint(x,y);return {x,y,ok:!el.disabled&&!!h&&(h===el||el.contains(h))};}""")
    assert p['ok'],str(p);page.mouse.click(p['x'],p['y'])
   def selected(id):
    page.wait_for_function("""id=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1'));return s.d08Runtime.g03.selected===id}""",arg=id,timeout=30000)
   for id in ids:
    loc=panel.locator('[data-action="g03Select"][data-army-id="'+id+'"]')
    if not loc.is_visible():panel.locator(':scope > summary').click()
    click(loc);selected(id)
   page.reload(wait_until='domcontentloaded');panel.wait_for(timeout=90000)
   assert page.locator('[data-g03-order]').count()==2
   assert not result['errors'],result['errors']
   result.update(status='PASS',armies=ids,selected=ids[-1]);browser.close()
except Exception as ex:
 result['errors'].append(str(ex));result['trace']=traceback.format_exc()
finally:
 (OUT/('wilderness-'+mode+'-chromium.json' if mode else 'chromium.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
 print('G03 CHROMIUM '+json.dumps(result,ensure_ascii=False))
if result['status']!='PASS':raise SystemExit(1)
