import json
import os
import pathlib
import shutil
import subprocess
import time
from playwright.sync_api import sync_playwright

OUT = pathlib.Path(os.environ.get('DACKY_SCREENSHOT_DIR', 'qa/barracks-final'))
OUT.mkdir(parents=True, exist_ok=True)
KEY = 'dacky-mobile-save-v1'


def save_video(source):
    target = pathlib.Path(os.environ.get('DACKY_VIDEO_PATH', str(OUT / 'barracks-interaction-fullhd.webm')))
    target.parent.mkdir(parents=True, exist_ok=True)
    if target.suffix.lower() != '.mp4':
        shutil.copy2(source, target)
        return
    ffmpeg = shutil.which('ffmpeg')
    if not ffmpeg:
        try:
            import imageio_ffmpeg
            ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
        except ImportError as error:
            raise RuntimeError('MP4 capture requested but no ffmpeg executable is available') from error
    subprocess.run([
        ffmpeg, '-hide_banner', '-loglevel', 'error', '-y', '-i', str(source),
        '-c:v', 'libx264', '-preset', 'fast', '-crf', '22', '-pix_fmt', 'yuv420p', str(target),
    ], check=True)


def capture(page, name):
    page.screenshot(path=str(OUT / (name + '.png')), full_page=False)


def state(page):
    return page.evaluate('(key) => JSON.parse(localStorage.getItem(key) || "null")', KEY)


def wait_state(page, predicate, timeout=12):
    end = time.monotonic() + timeout
    while time.monotonic() < end:
        saved = state(page)
        if saved and predicate(saved):
            return saved
        page.wait_for_timeout(80)
    raise AssertionError('Expected gameplay state was not saved')


def page_count(page):
    text = page.locator('.b15-family-list .b9-pages span').inner_text()
    return int(text.split('/')[-1].strip())


with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=os.environ.get('DACKY_CHROMIUM_PATH', '/usr/bin/google-chrome'),
        args=['--no-sandbox'],
    )
    errors = []
    for name, width, height in [('desktop', 1280, 720), ('desktop-wide', 1920, 879), ('desktop-fullhd', 1920, 1080)]:
        video_dir = OUT / 'video-tmp' if name == 'desktop-fullhd' else None
        if video_dir:
            shutil.rmtree(video_dir, ignore_errors=True)
            video_dir.mkdir(parents=True, exist_ok=True)
            context = browser.new_context(
                viewport={'width': width, 'height': height},
                record_video_dir=str(video_dir),
                record_video_size={'width': width, 'height': height},
                service_workers='block',
            )
        else:
            context = browser.new_context(viewport={'width': width, 'height': height}, service_workers='block')
        page = context.new_page()
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.clock.install()
        page.goto('http://127.0.0.1:4173/', wait_until='domcontentloaded', timeout=60000)
        page.locator('[data-form="new-game"] button').click(timeout=20000)
        page.locator('#primary-nav [data-view="army"]').click()
        page.locator('#train-count').fill('2')

        filters = page.locator('.b16-family-filter [data-army-family]')
        assert filters.count() == 4, (name, 'family filters')
        filter_counts = [int(filters.nth(i).locator('small').inner_text()) for i in range(filters.count())]
        assert filter_counts == [25, 12, 7, 6], (name, filter_counts)
        assert page.locator('#train-unit').count() == 0, (name, 'legacy dropdown still present')

        page.locator('[data-army-family="all"]').click()
        found_ids = set()
        for index in range(page_count(page)):
            cards = page.locator('.b15-family-list [data-army-unit]')
            for card in cards.all():
                found_ids.add(card.get_attribute('data-army-unit'))
            if index + 1 < page_count(page):
                page.locator('.b15-family-list [data-army-page][aria-label="Trang sau"]').click()
        assert len(found_ids) == 25 and None not in found_ids, (name, len(found_ids))
        page.locator('[data-army-family="all"]').click()

        assert page.locator('.b15-family-list [data-army-unit]').count() == min(25, 5 if width >= 1600 else 4), name
        assert page.locator('.b15-family-list [data-army-unit][aria-pressed="true"]').count() == 1, name
        assert page.locator('.b9-stats span').count() >= 5, name
        # Read all geometry from one DOM snapshot. The live clock may replace
        # the screen between separate Playwright bounding_box calls.
        page.wait_for_function("""() => {
          const a=document.querySelector('.b9-inspect'), b=a?.querySelector('.b14-detail-art');
          const img=b?.querySelector('img.b14-family-art');
          return !!a?.getClientRects().length && !!b?.getClientRects().length && img?.complete && img.naturalWidth>0;
        }""")
        geometry=page.evaluate("""() => {
          const a=document.querySelector('.b9-inspect'), b=a?.querySelector('.b14-detail-art');
          const rect=e=>e?e.getBoundingClientRect().toJSON():null;
          return {inspect:rect(a),art:rect(b),stats:[...a.querySelectorAll('.b9-stats span')].map(rect)};
        }""")
        inspect,art=geometry['inspect'],geometry['art']
        assert inspect and inspect['height']>0 and art and art['height'] >= 110 and art['width'] >= 100, (name, 'collapsed art', geometry)
        assert len(geometry['stats'])>=5, (name, 'missing stats')
        for box in geometry['stats']:
            assert box and box['height']>0 and box['y'] + box['height'] <= inspect['y'] + inspect['height'] + 1, (name, 'clipped stat', box, inspect)

        locked = page.locator('.b15-family-list [data-army-unit][data-troop-locked="true"]')
        assert locked.count() > 0, (name, 'locked source units are not shown')
        locked_id = locked.first.get_attribute('data-army-unit')
        locked.first.click()
        assert page.locator('.b14-detail-art').get_attribute('data-army-troop') == locked_id, (name, 'locked card did not select exact unit')
        assert page.locator('.b9-primary[data-action="train"]').is_disabled(), (name, 'locked troop order enabled')
        capture(page, name + '-locked-unit')

        page.locator('[data-army-family="cavalry"]').click()
        assert page.locator('.b15-family-list [data-army-unit]').count() <= (5 if width >= 1600 else 4), name
        assert page.locator('.b15-family-list [data-army-unit]').evaluate_all('(cards) => cards.every(card => card.dataset.armyFamilyId === "cavalry")'), name
        page.locator('.b15-family-list [data-army-unit]').first.hover()
        assert page.locator('.b15-family-list [data-army-unit]').first.evaluate('(card) => getComputedStyle(card).transform !== "none"'), (name, 'hover motion missing')
        capture(page, name + '-cavalry-filter')

        page.locator('[data-army-family="all"]').click()
        ready = page.locator('.b15-family-list [data-army-unit][data-troop-locked="false"]').first
        troop_id = ready.get_attribute('data-army-unit')
        ready.click()
        assert page.locator('.b15-family-list [data-army-unit][aria-pressed="true"]').get_attribute('data-army-unit') == troop_id, name
        page.locator('#train-count').fill('2')
        button = page.locator('.b9-primary[data-action="train"]')
        assert button.get_attribute('data-troop') == troop_id, (name, 'order does not follow selected card')
        assert button.is_enabled(), (name, 'ready troop order disabled')
        scene = page.locator('#scene').bounding_box()
        rect = button.bounding_box()
        assert rect and scene and rect['height'] > 0 and rect['y'] + rect['height'] <= min(height, scene['y'] + scene['height']) + 1, (name, 'order clipped', rect, scene)
        capture(page, name + '-train')

        if name == 'desktop-fullhd':
            saved_before = wait_state(page, lambda saved: bool(saved['profile']['name']))
            trained_before = saved_before['stats']['troopsTrained']
            page.locator('[data-army-family="infantry"]').click()
            page.locator('.b15-family-list [data-army-unit][data-army-family-id="infantry"]').nth(1).click()
            page.locator('#train-count').fill('2')
            page.locator('.b9-primary[data-action="train"]').hover()
            page.wait_for_timeout(250)
            page.locator('.b9-primary[data-action="train"]').click()
            queued = wait_state(page, lambda saved: bool(saved['queues']['training']))
            page.locator('[data-army-tab="queue"]').click()
            capture(page, name + '-queue-active')
            page.clock.run_for(6000)
            page.wait_for_timeout(700)
            capture(page, name + '-queue-progress')
            finish_at = queued['queues']['training']['finishAt']
            page.clock.fast_forward(max(1000, int(finish_at - page.evaluate('Date.now()')) + 1500))
            complete = wait_state(page, lambda saved: saved['stats']['troopsTrained'] >= trained_before + 2)
            assert not complete['queues']['training'], (name, 'queue did not settle')
            assert sum(complete['wounded'].values()) == 0, (name, 'unexpected wounds before the healing flow')
            page.wait_for_timeout(700)
            capture(page, name + '-queue-complete')
            page.locator('[data-army-tab="roster"]').click()
            capture(page, name + '-roster-trained')

            # Build a real clinic before producing wounds; new Save v4 has none.
            page.locator('#primary-nav [data-view="city"]').click()
            page.locator('.art01-camera-tools [data-action="cityDirectory"]').click()
            page.locator('.art01-directory [data-action="cityLocate"][data-building="clinic"]').click()
            page.locator('[data-action="upgradePlot"][data-building="clinic"]:not([disabled]), [data-action="upgrade"][data-building="clinic"]:not([disabled])').first.click()
            built=wait_state(page,lambda saved:bool(saved['queues']['construction']))
            page.clock.fast_forward(max(1000,int(built['queues']['construction']['finishAt']-page.evaluate('Date.now()'))+1500))
            wait_state(page,lambda saved:saved['levels'].get('clinic',0)>=1 or any(x['buildingId']=='clinic' and x['level']>=1 for x in saved.get('cityPlots',{}).values()))
            page.locator('#primary-nav [data-view="world"]').click()
            page.locator('[data-map-search]').select_option('node-015')
            selected_troop = page.locator('#march-unit').input_value()
            max_count = int(page.locator('#march-count').get_attribute('max'))
            page.locator('#march-count').fill(str(max_count))
            page.locator('[data-action="march"]').click()
            marched = wait_state(page, lambda saved: bool(saved['queues']['march']))
            page.clock.fast_forward(max(1000, int(marched['queues']['march']['finishAt'] - page.evaluate('Date.now()')) + 1500))
            def finish_return():
                settled=wait_state(page,lambda saved:not saved['queues']['march'] or saved['queues']['march'].get('phase') in ('RETURNING','OCCUPYING'),timeout=15)
                if settled['queues']['march'] and settled['queues']['march'].get('phase')=='OCCUPYING':
                    page.locator('[data-action="cancelOccupation"]').click()
                    settled=wait_state(page,lambda saved:saved['queues']['march'].get('phase')=='RETURNING')
                if settled['queues']['march']:
                    page.clock.fast_forward(max(1000,int(settled['queues']['march']['finishAt']-page.evaluate('Date.now()'))+1500))
                return wait_state(page,lambda saved:not saved['queues']['march'],timeout=15)
            injured = finish_return()
            attempts = 0
            while not sum(injured['wounded'].values()) and attempts < 2:
                attempts += 1
                page.locator('#primary-nav [data-view="world"]').click()
                next_node = 'node-014' if attempts == 1 else 'node-013'
                page.locator('[data-map-search]').select_option(next_node)
                page.locator('#march-unit').select_option(selected_troop)
                available = page.locator('#march-count').get_attribute('max')
                page.locator('#march-count').fill(available)
                page.locator('[data-action="march"]').click()
                march_state = wait_state(page, lambda saved: bool(saved['queues']['march']))
                page.clock.fast_forward(max(1000, int(march_state['queues']['march']['finishAt'] - page.evaluate('Date.now()')) + 1500))
                injured = finish_return()
            assert sum(injured['wounded'].values()) > 0, (name, 'legal PvE trial produced no wounded troops for healing review')
            page.locator('#primary-nav [data-view="army"]').click()
            page.locator('[data-army-tab="queue"]').click()
            heal_button = page.locator('[data-action="heal"]')
            assert heal_button.is_enabled(), (name, 'healing unavailable with wounded troops')
            capture(page, name + '-healing-ready')
            before_heal = state(page)
            heal_button.click()
            for _ in range(20):
                pending=wait_state(page,lambda saved: not sum(saved['wounded'].values()) or any(b['status']=='ADMITTED' for b in saved.get('d08Runtime',{}).get('treatment',{}).get('batches',[])))
                if not sum(pending['wounded'].values()):break
                due=min(b['finishAt'] for b in pending['d08Runtime']['treatment']['batches'] if b['status']=='ADMITTED')
                page.clock.fast_forward(max(1000,int(due-page.evaluate('Date.now()'))+1500))
            healed = wait_state(page, lambda saved: sum(saved['wounded'].values()) == 0)
            assert sum(healed['army'].values()) > sum(before_heal['army'].values()), (name, 'healed troops not returned to reserve')
            assert healed['d08Runtime']['treatment']['recovered'] > 0, (name, 'missing treatment recovery ledger')
            page.wait_for_timeout(700)
            capture(page, name + '-healing-complete')
        else:
            page.locator('[data-army-tab="roster"]').click()
            capture(page, name + '-roster')
            page.locator('[data-army-tab="queue"]').click()
            capture(page, name + '-queue')
            page.locator('[data-army-tab="catalog"]').click()
            capture(page, name + '-catalog')

        context.close()
        if video_dir:
            video_files = list(video_dir.rglob('*.webm'))
            assert len(video_files) == 1, ('interaction video missing', video_files)
            save_video(video_files[0])
            shutil.rmtree(video_dir, ignore_errors=True)
        print('BARRACKS_VIEWPORT_PASS', name, flush=True)

    browser.close()
    assert not errors, errors

manifest = {
    'sourceCommit': os.environ.get('GITHUB_SHA'),
    'scope': 'BARRACKS_REVIEW_ONLY',
    'ci': os.environ.get('GITHUB_RUN_ID'),
}
if not pathlib.Path('dist/build.json').exists():
    pathlib.Path('dist/build.json').write_text(json.dumps(manifest))
print('BARRACKS_INTERACTION_PASS', flush=True)
