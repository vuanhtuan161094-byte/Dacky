const CACHE = 'dacky-mobile-shell-premium-p5';
const SHELL = [
  './src/premium-art.js', './assets/premium/manifest.json',
  "./assets/premium/icons/city.svg",
  "./assets/premium/icons/heroes.svg",
  "./assets/premium/icons/inventory.svg",
  "./assets/premium/icons/army.svg",
  "./assets/premium/icons/world.svg",
  "./assets/premium/icons/pve.svg",
  "./assets/premium/icons/tech.svg",
  "./assets/premium/icons/library.svg",
  "./assets/premium/icons/quests.svg",
  "./assets/premium/icons/events.svg",
  "./assets/premium/icons/market.svg",
  "./assets/premium/icons/reports.svg",
  "./assets/premium/icons/settings.svg",
  "./assets/premium/icons/food.svg",
  "./assets/premium/icons/timber.svg",
  "./assets/premium/icons/stone.svg",
  "./assets/premium/icons/iron.svg",
  "./assets/premium/icons/gold.svg",
  "./assets/premium/icons/jade.svg",
  "./assets/premium/icons/hp.svg",
  "./assets/premium/icons/mp.svg",
  "./assets/premium/icons/damage.svg",
  "./assets/premium/icons/critical.svg",
  "./assets/premium/icons/heal.svg",
  "./assets/premium/icons/guard.svg",
  "./assets/premium/icons/artifact.svg",
  "./assets/premium/icons/skill.svg",
  "./assets/premium/icons/armor.svg",
  "./assets/premium/icons/helmet.svg",
  "./assets/premium/icons/mount.svg",
  "./assets/premium/icons/gem.svg",
  "./assets/premium/icons/scroll.svg",
  "./assets/premium/icons/potion.svg",
  "./assets/premium/icons/chest.svg",
  "./assets/premium/icons/unit.svg",
  "./assets/premium/icons/unknown.svg",
  "./assets/premium/icons/auto.svg",
  "./assets/premium/icons/balanced.svg",
  "./assets/premium/icons/siege.svg",
  "./assets/premium/fx/normal.svg",
  "./assets/premium/fx/critical.svg",
  "./assets/premium/fx/artifact.svg",
  "./assets/premium/fx/skill.svg",
  "./assets/premium/fx/magic.svg",
  "./assets/premium/fx/recovery.svg",
  "./assets/premium/fx/guard.svg",
  "./assets/premium/fx/wall.svg",
  "./assets/premium/fx/matrix.svg",
  "./assets/premium/fx/projectile.svg",
  './native-ui.css', './src/native-runtime.js', './assets/fonts/BeVietnamPro-Regular.ttf', './assets/fonts/BeVietnamPro-Bold.ttf', './assets/fonts/OFL.txt',
  './', './index.html', './styles.css', './manifest.webmanifest', './src/catalog.js', './src/mobile-source-catalog.js', './src/legacy-quest-catalog.js', './src/legacy-buzhou-catalog.js', './src/legacy-troop-time-catalog.js', './src/legacy-troop-requirement-catalog.js', './src/mobile-effect-rate.js', './src/engine.js',
  './src/source-v4.js', './src/source-v4-visual.js', './src/completion-r4.js', './src/live-source-p1.js', './src/live-product-p2.js', './src/combat/squad-ownership.js', './assets/r3/hog-open-field.webp', './src/store.js', './src/ui.js', './src/battle-presentation.js', './src/battle-canvas.js', './src/troop-art-r121.js', './src/spear-atlases-r122.js', './src/map02-renderer.js', './src/territory-r5.js', './src/main.js', './src/visual-art-catalog.js', './src/source-adapter.js', './src/approved-source-data.js', './src/legacy-city-garrison-catalog.js', './src/legacy-elfland-catalog.js',
  './src/simulated-world.js', './src/gameplay-p15.js', './src/quest-conditions-p16.js', './src/pve-campaign.js', './src/legacy-endgame-catalog.js', './src/legacy-pve-troops.js', './src/combat/army-artifacts.js', './src/combat/army-battle.js', './src/combat/battle-session-v10.js', './src/combat/command-v8.js', './src/combat/core.js', './src/combat/hero-progression.js', './src/combat/legacy-duel-facts.js', './src/combat/legacy-duel.js', './src/combat/legacy-progression-facts.js', './src/combat/product-v13.js', './src/combat/progression-v3.js', './src/combat/runtime-v7.js', './src/combat/source-rules.js', './src/combat/strategic-v6.js', './src/combat/tactics-v6.js',
  './assets/art09-buildings/citadel.webp', './assets/art09-buildings/government.webp', './assets/art09-buildings/altar.webp', './assets/art09-buildings/academy.webp', './assets/art09-buildings/manor.webp', './assets/art09-buildings/embassy.webp', './assets/art09-buildings/hostel.webp', './assets/art09-buildings/market.webp', './assets/art09-buildings/granary.webp', './assets/art09-buildings/storehouse.webp', './assets/art09-buildings/housing.webp', './assets/art09-buildings/clinic.webp', './assets/art09-buildings/caravan.webp', './assets/art09-buildings/barracks.webp', './assets/art09-buildings/training.webp', './assets/art09-buildings/workshop.webp', './assets/art09-buildings/skirmisher.webp', './assets/art09-buildings/stable.webp', './assets/art09-buildings/foundry.webp', './assets/art09-buildings/wall.webp', './assets/art09-buildings/watch.webp', './assets/art09-buildings/lumber.webp', './assets/art09-buildings/grove.webp', './assets/art09-buildings/quarry.webp', './assets/art09-buildings/mine.webp', './assets/art09-buildings/farm.webp', './assets/art09-buildings/foundryfield.webp', './assets/art01-city-ground.svg', './assets/art01-outer-ground.svg', './assets/crest.svg', './assets/city-panorama.jpg', './assets/heroes-atlas.svg', './assets/portraits/jiang-zia.webp', './assets/portraits/na-tra.webp', './assets/buildings/tuvithanh.webp',
  './assets/mobile-source/assets/map-ng/thanh/map008.webp', './assets/mobile-source/assets/map-ng/thanh/map00401.webp', './assets/visual-art-manifest.json',
  './assets/mobile-source/flash/city/RES_BARBACK_IMAGE.png', './assets/mobile-source/flash/city/RES_LUMBERYARD_IMAGE.png', './assets/mobile-source/flash/city/RES_QUARRY_IMAGE.png', './assets/mobile-source/flash/city/RES_IRONSMITH_IMAGE.png', './assets/mobile-source/flash/city/RES_FSMARKET_IMAGE.png', './assets/mobile-source/flash/city/RES_SCHOOL_IMAGE.png', './assets/mobile-source/flash/city/RES_CALLHERO_IMAGE.png', './assets/mobile-source/flash/city/RES_GYMKHANA_IMAGE.png', './assets/mobile-source/flash/city/RES_HOSPITAL_IMAGE.png', './assets/mobile-source/flash/city/RES_WARFLAMESTAGE_IMAGE.png', './assets/mobile-source/flash/city/RES_CROPLAND_IMAGE.png', './assets/mobile-source/flash/city/RES_IRONOREFIELD_IMAGE.png', './assets/mobile-source/flash/city/RES_HONGLUTEMPLE_IMAGE.png', './assets/mobile-source/flash/city/RES_DAK_IMAGE.png', './assets/mobile-source/flash/city/RES_GOVERNMENT_IMAGE.png', './assets/mobile-source/flash/city/RES_HOUSE_IMAGE.png', './assets/mobile-source/flash/city/RES_HOSTEL_IMAGE.png', './assets/mobile-source/flash/city/RES_ARTISANWORKSHOP_IMAGE.png', './assets/mobile-source/flash/city/RES_SkirmisherBarrack_IMAGE.png', './assets/mobile-source/flash/city/RES_HORSESTALL_IMAGE.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.addAll(SHELL.map(url=>new Request(url,{cache:'reload'})));
    const manifest=await cache.match('./assets/visual-art-manifest.json');
    const assets=(await manifest.json()).assets.map(asset=>'./'+asset.path);
    for(let i=0;i<assets.length;i+=24)await cache.addAll(assets.slice(i,i+24));
    const mapManifest=await fetch('./assets/map02/manifest.json');
    if(!mapManifest.ok)throw Error('MAP02 manifest missing');
    const mapAssets=(await mapManifest.json()).assets.map(a=>'./'+a.path);
    if(!mapAssets.length)throw Error('MAP02 terrain missing');
    for(let i=0;i<mapAssets.length;i+=24)await cache.addAll(mapAssets.slice(i,i+24));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('dacky-mobile-') && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request, { ignoreVary: true });
    const url=new URL(request.url);
    const scope=new URL(self.registration.scope);
    const relative=url.pathname.slice(scope.pathname.length);
    const freshShell=request.mode==='navigate'||relative===''||relative==='index.html'||relative==='build.json'||relative==='styles.css'||relative==='native-ui.css'||relative.startsWith('src/');
    // Online players must get current code; retain cached files only as offline fallback.
    if (cached&&!freshShell) return cached;
    try {
      const response = await fetch(request,freshShell?{cache:'no-cache'}:undefined);
      if (response.ok) cache.put(request, response.clone());
      return response;
    } catch {
      if (cached) return cached;
      if (request.mode === 'navigate') {
        return await cache.match(new URL('./index.html', self.location.href).href) || Response.error();
      }
      return Response.error();
    }
  })());
});
