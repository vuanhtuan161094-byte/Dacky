"""Focused native UI: construction and two real armies, manual arrival, exit/re-entry, settlement."""
import json,os,traceback
from pathlib import Path
from datetime import datetime,timezone
from playwright.sync_api import sync_playwright
OUT=Path('qa/operations-center-evidence')
data=json.loads((OUT/'fixture.json').read_text());at=data['lastTickAt'];orders=list(data['d08Runtime']['g03']['active'].values());manual=next(q for q in orders if q['combatMode']=='manual');aid=manual['armyId'];bid=manual['battleId']
result={'head':os.environ.get('GITHUB_SHA'),'status':'FAIL','errors':[],'checks':[]}
def need(ok,msg):
 if not ok:raise AssertionError(msg)
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  page=browser.new_page(viewport={'width':1280,'height':720},service_workers='block')
  page.on('pageerror',lambda e:result['errors'].append(str(e)))
  page.clock.install(time=datetime.fromtimestamp(at/1000,tz=timezone.utc))
  page.add_init_script("if(!localStorage.getItem('dacky-mobile-save-v1'))localStorage.setItem('dacky-mobile-save-v1',"+json.dumps(json.dumps(data,ensure_ascii=False))+");")
  page.goto('http://127.0.0.1:4173/#city',wait_until='domcontentloaded',timeout=90000)
  def click(loc):
   loc.wait_for(state='visible',timeout=30000)
   loc.evaluate("el=>el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})")
   p=loc.evaluate("""el=>{const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,h=document.elementFromPoint(x,y);return {x,y,ok:!el.disabled&&!!h&&(h===el||el.contains(h)),hit:h?.outerHTML.slice(0,160)};}""")
   need(p['ok'],'Obstructed or disabled '+str(p));page.mouse.click(p['x'],p['y'])
  def save():return page.evaluate("JSON.parse(localStorage.getItem('dacky-mobile-save-v1'))")
  click(page.locator('#ops-trigger'))
  center=page.locator('#ops-center');center.wait_for(state='visible')
  need(center.locator('[data-ops-army]').count()==2,'All two orders must be present')
  need(center.locator('[data-ops-build]').count()>=1,'Missing actual construction')
  for q in orders:
   row=center.locator('[data-ops-army="'+q['armyId']+'"]')
   need('→' in row.inner_text(),'Missing actual route')
  page.screenshot(path=str(OUT/'01-active-operations.png'))
  result['checks'].append('city-global-trigger-two-armies-construction')
  page.clock.fast_forward(max(1000,int(max(q['finishAt'] for q in orders)-at)+3000))
  page.wait_for_function("""id=>{const s=JSON.parse(localStorage.getItem('dacky-mobile-save-v1'));return !!s?.d08Runtime?.g03?.active?.[id]?.arrivedAt}""",arg=aid,timeout=30000)
  need(bid not in save()['combatReceipts'],'Manual battle must wait without receipt')
  ready=center.locator('[data-ops-army="'+aid+'"][data-ops-phase="WAITING_COMMAND"] [data-action="opsBattle"]')
  ready.wait_for(state='visible',timeout=30000)
  page.screenshot(path=str(OUT/'02-arrived-awaiting-command.png'))
  click(ready);page.locator('.manual-battle-panel .combat-order-deck').wait_for(state='visible',timeout=30000)
  need(bid not in save()['combatReceipts'],'Entering must not settle combat')
  page.screenshot(path=str(OUT/'03-enter-live-battle.png'))
  click(page.locator('[data-action="opsLeaveBattle"]'))
  center.wait_for(state='visible')
  need(bid not in save()['combatReceipts'],'Leaving must not settle combat')
  click(center.locator('[data-ops-army="'+aid+'"] [data-action="opsBattle"]'))
  page.locator('.manual-battle-panel .combat-order-deck').wait_for(state='visible',timeout=30000)
  click(page.locator('.battle-auto[data-action="battleAuto"]'))
  page.wait_for_function("id=>JSON.parse(localStorage.getItem('dacky-mobile-save-v1')).combatReceipts.includes(id)",arg=bid,timeout=30000)
  if page.locator('[data-replay-close]').count():click(page.locator('[data-replay-close]').first)
  click(page.locator('#primary-nav [data-view="reports"]'))
  page.locator('.report-card').first.wait_for(state='visible',timeout=30000)
  page.screenshot(path=str(OUT/'04-settled-reports.png'))
  need(sum(1 for r in save()['reports'] if r.get('combatBattleId')==bid)==1,'Duplicate combat report')
  need(save()['version']==4,'Save schema changed')
  need(not result['errors'],'Page errors '+str(result['errors']))
  result['checks']+=['arrival-waits','enter-leave-reenter','single-settlement','separate-report']
  result['status']='PASS';browser.close()
except Exception as exc:
 result['errors'].append(str(exc));result['trace']=traceback.format_exc()
finally:
 (OUT/'chromium.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
 print('OPS CHROMIUM '+json.dumps(result,ensure_ascii=False))
if result['status']!='PASS':raise SystemExit(1)
