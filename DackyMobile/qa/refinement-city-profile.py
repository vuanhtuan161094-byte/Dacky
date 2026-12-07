"""Profile real pointer input in a fresh, disposable desktop campaign."""
import argparse
import json
from collections import Counter
from math import ceil
from pathlib import Path

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("url")
parser.add_argument("output", type=Path)
parser.add_argument("--chromium", default="/usr/bin/chromium")
args = parser.parse_args()


def quantiles(values):
    ordered = sorted(values)
    return {key: round(ordered[ceil(len(ordered) * fraction) - 1], 1)
            for key, fraction in [("median", .5), ("p95", .95), ("max", 1)]}


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=args.chromium)
    page = browser.new_page(viewport={"width": 1440, "height": 900}, service_workers="block")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(args.url)
    page.locator("#new-city-name").fill("Tây Kỳ")
    page.locator("form[data-form=new-game] button").first.click()
    camera = page.locator(".art01-camera")
    camera.wait_for()
    session = page.context.new_cdp_session(page)
    session.send("Profiler.enable")
    session.send("Profiler.start")
    page.evaluate("""() => {
      const run = window.cityProfile = {frames: [], clicks: [], longTasks: [], running: true};
      let previous;
      function frame(now) {
        if (previous) run.frames.push(now - previous);
        previous = now;
        if (run.running) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
      new PerformanceObserver(list => run.longTasks.push(...list.getEntries().map(e => e.duration)))
        .observe({type: 'longtask'});
      document.addEventListener('click', () => {
        const start = performance.now();
        requestAnimationFrame(() => requestAnimationFrame(() => run.clicks.push(performance.now() - start)));
      }, true);
    }""")
    heap_start = session.send("Runtime.getHeapUsage")["usedSize"]
    directory = page.locator('.art01-camera-tools [data-action="cityDirectory"]')
    directory.click()
    items = page.locator(".art01-directory-item")
    ids = items.evaluate_all("els => els.map(el => el.dataset.building)")
    assert len(set(ids)) == 27
    for index, building in enumerate(ids):
        if index:
            directory.click()
        page.locator(f'.art01-directory-item[data-building="{building}"]').click()
        page.locator(".art01-inspector").wait_for()
        page.keyboard.press("Escape")
    page.locator(".city-management-drawer > summary").click()
    page.locator("#native-city-tab-production").click()
    assert page.locator("#native-city-page-production").is_visible()
    page.keyboard.press("Escape")
    page.locator('.art01-camera-tools [data-action="cityZoom"]').click()
    bounds = camera.bounding_box()
    x, y = bounds["x"] + bounds["width"] * .55, bounds["y"] + bounds["height"] * .55
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x - 160, y - 50, steps=24)
    page.mouse.up()
    page.wait_for_timeout(100)
    samples = page.evaluate("() => { cityProfile.running = false; return cityProfile; }")
    snapshot = session.send("Profiler.stop")["profile"]
    counts = Counter(snapshot["samples"])
    ticks = Counter()
    for node in snapshot["nodes"]:
        name = node["callFrame"]["functionName"]
        if name and not name.startswith("("):
            ticks[name] += counts[node["id"]]
    result = {"browser": browser.version, "viewport": [1440, 900], "buildings": ids,
              "clickCount": len(samples["clicks"]), "clickToTwoFramesMs": quantiles(samples["clicks"]),
              "frameMs": quantiles(samples["frames"]), "longTasksMs": samples["longTasks"],
              "heapBytes": [heap_start, session.send("Runtime.getHeapUsage")["usedSize"]],
              "domNodes": page.locator("*").count(), "cpuTopSamples": ticks.most_common(10),
              "pageErrors": errors}
    args.output.write_text(json.dumps(result, indent=2, ensure_ascii=False) + "\n")
    browser.close()
    assert not errors
