"""Player acceptance 00.01 only: isolated single-file cold boot without networking."""
import hashlib
import json
import os
import shutil
import socket
import subprocess
import tempfile
import traceback
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

OUT = Path("qa/player-00-01-evidence")
OUT.mkdir(parents=True, exist_ok=True)
source = Path("dist/offline.html").resolve()
result = {"head": subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip(),
          "status": "FAIL", "scope": "00.01", "requests": [], "errors": [],
          "networkAttempts": [], "localDependencies": [], "failedRequests": []}

def need(condition, message):
    if not condition:
        raise AssertionError(message)

def digest(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()

def safe_url(url):
    return url.split(":", 1)[0] + ":<embedded>" if url.startswith(("data:", "blob:")) else url

try:
    result["interfaces"] = [name for _, name in socket.if_nameindex()]
    result["routes"] = Path("/proc/net/route").read_text().splitlines()
    need(set(result["interfaces"]) == {"lo"}, "Network namespace is not isolated")
    need(len(result["routes"]) <= 1, "Network namespace has a route")
    result["htmlBytes"] = source.stat().st_size
    result["sha256"] = digest(source)
    expected = Path("dist/offline.sha256").read_text().split()[0]
    need(result["sha256"] == expected, "HTML checksum mismatch")
    with tempfile.TemporaryDirectory(prefix="dacky-0001-") as folder:
        target = Path(folder) / "offline.html"
        shutil.copyfile(source, target)
        need(list(Path(folder).iterdir()) == [target], "Unexpected sibling assets")
        need(digest(target) == expected, "Isolated file differs from build")
        url = target.as_uri()
        result["isolatedFile"] = url
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path="/usr/bin/google-chrome",
                headless=True, args=["--no-sandbox", "--disable-dev-shm-usage",
                "--disable-background-networking"])
            ctx = browser.new_context(viewport={"width": 1280, "height": 720},
                                      service_workers="block", offline=True)
            def capture_request(req):
                address = req.url
                scheme = urlsplit(address).scheme
                record = {"url": safe_url(address), "type": req.resource_type}
                result["requests"].append(record)
                if scheme in ("http", "https", "ws", "wss", "ftp"):
                    result["networkAttempts"].append(record)
                elif scheme == "file" and address != url:
                    result["localDependencies"].append(record)
            def block_network(route):
                route.abort("internetdisconnected")
            ctx.route("**/*", lambda route: block_network(route)
                      if urlsplit(route.request.url).scheme in ("http", "https", "ws", "wss", "ftp")
                      else route.continue_())
            ctx.on("request", capture_request)
            ctx.on("requestfailed", lambda req: result["failedRequests"].append(
                {"url": safe_url(req.url), "failure": req.failure}))
            page = ctx.new_page()
            page.on("pageerror", lambda error: result["errors"].append(str(error)))
            page.on("console", lambda msg: result["errors"].append(msg.text[:500])
                    if msg.type == "error" else None)
            try:
                page.goto(url, wait_until="domcontentloaded", timeout=90000)
                page.locator('form[data-form="new-game"]').wait_for(state="visible", timeout=60000)
                page.wait_for_function("document.documentElement.dataset.offlineBoot === 'loaded'", timeout=30000)
                page.evaluate("document.fonts.ready")
                page.wait_for_function("""() => [...document.images].filter(i=>i.getClientRects().length)
                    .every(i=>i.complete && i.naturalWidth>0)""", timeout=15000)
                page.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
                result["runtime"] = page.evaluate("""() => ({
                  protocol: location.protocol, online: navigator.onLine,
                  boot: document.documentElement.dataset.offlineBoot,
                  title: document.title, heading: document.querySelector('.game-login h1')?.textContent,
                  start: document.querySelector('form[data-form="new-game"] button')?.textContent,
                  images: [...document.images].filter(i=>i.getClientRects().length)
                     .map(i=>({embedded:i.currentSrc.startsWith('data:'),width:i.naturalWidth,height:i.naturalHeight})),
                  embeddedAssets: Object.keys(globalThis.__DACKY_EMBEDDED_ASSETS__||{}).length,
                  resources: performance.getEntriesByType('resource').map(e=>({
                     url: /^(data|blob):/.test(e.name)?e.name.split(':')[0]+':<embedded>':e.name,
                     type:e.initiatorType
                  }))
                })""")
                page.screenshot(path=str(OUT / "00.01-offline-startup.png"), timeout=20000)
                runtime = result["runtime"]
                need(runtime["protocol"] == "file:", "Not file://")
                need(runtime["online"] is False, "Browser reports online")
                need(runtime["heading"] == "Đắc Kỷ Trụ Vương", "Startup heading missing")
                need(runtime["start"].strip() == "Khai mở cơ đồ", "Startup action missing")
                need(runtime["embeddedAssets"] > 0, "Embedded asset registry missing")
                need(runtime["images"] and all(i["embedded"] and i["width"] > 0 for i in runtime["images"]),
                     "Visible startup image not embedded/decoded")
                need(not result["networkAttempts"], "External request attempted")
                need(not result["localDependencies"], "Companion file requested")
                need(not result["failedRequests"], "Resource request failed")
                need(not result["errors"], "Browser errors")
                result["status"] = "PASS"
            except Exception:
                if not (OUT / "00.01-offline-startup.png").exists():
                    try:
                        page.screenshot(path=str(OUT / "00.01-failure.png"), timeout=5000)
                    except Exception:
                        pass
                raise
            finally:
                ctx.close()
                browser.close()
except Exception as exc:
    result["failure"] = str(exc)
    traceback.print_exc()
finally:
    (OUT / "00.01-receipt.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    print("PLAYER 00.01 " + json.dumps(result, ensure_ascii=False))
if result["status"] != "PASS":
    raise SystemExit(1)
