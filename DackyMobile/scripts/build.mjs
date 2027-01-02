import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { gzipSync, gunzipSync } from 'node:zlib';
import { Script } from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// The same approved MAP02 atlas must be present in every shipped build.
execFileSync('python3',[path.join(root,'scripts/prepare-map02.py')],{cwd:root,stdio:'inherit'});
execFileSync('python3', [path.join(root,'scripts/install-art13.py'),path.join(root,'assets/art01-city-ground.svg')],{cwd:root,stdio:'inherit'});
// The importer fetches a pinned public source asset; propagate Node's configured
// HTTP proxy to this child process instead of letting fetch connect directly.
execFileSync(process.execPath,['--use-env-proxy',path.join(root,'scripts/import-r3-field.mjs')],{cwd:root,stdio:'inherit'});
if(process.env.DACKY_SOURCE_V3_INTERNAL==='1')execFileSync('python3',[path.join(root,'scripts/import-v4-visual.py')],{cwd:root,stdio:'inherit'});
// R2 backgrounds are committed binary artwork; do not recompose the retired R1 images.
// R2: rejected CI129 atlases are not prepared or embedded.
const dist = process.env.DACKY_BUILD_OUT
  ? path.resolve(root, process.env.DACKY_BUILD_OUT)
  : path.join(root, 'dist');
await mkdir(dist, { recursive: true });
// The browser game uses the bundled catalog in src/catalog.js. Keep the
// optional source/provenance export out of product builds; `npm run data:export`
// remains available for an explicit local inspection artifact.
for (const name of ['index.html','styles.css','native-ui.css','commercial-ui.css','city-presentation.css','manifest.webmanifest','sw.js','src','assets','factory-r2']) {
  await cp(path.join(root, name), path.join(dist, name), { recursive: true });
}
// R6: restore the owner's clear district layout and exact AI render masters.
// Do not synthesize R5 tiers or overwrite the new art at build time.
execFileSync('python3',[path.join(root,'scripts/install-city-ai-r6.py'),path.join(dist,'assets','city-refinement')],{cwd:root,stdio:'inherit'});
execFileSync('python3',[path.join(root,'scripts/compose-city-art-reset.py'),path.join(dist,'assets','city-reset')],{cwd:root,stdio:'inherit'});
const sakugaDir=path.join(dist,'assets','reuse','sakuga');
execFileSync('python3',[path.join(root,'scripts/prepare-sakuga-vfx.py'),sakugaDir],{cwd:root,stdio:'inherit'});
const publicDocs=['BUILD_GUIDE.md','PLAY_GUIDE.md'];
await rm(path.join(dist,'docs'),{recursive:true,force:true});
await mkdir(path.join(dist,'docs'),{recursive:true});
for (const name of publicDocs) await cp(path.join(root,'docs',name),path.join(dist,'docs',name));

const modules = new Map();
const loading=new Set();
let moduleReadBytes=0;
function cleanId(file) { return '/' + path.relative(root, file).split(path.sep).join('/'); }
async function loadModule(file) {
  const id = cleanId(file);
  if (modules.has(id)) return;
  if(loading.has(id))throw Error('Circular offline dependency: '+[...loading,id].join(' -> '));loading.add(id);
  const original = await readFile(file, 'utf8');
  moduleReadBytes+=Buffer.byteLength(original,'utf8');
  let source = original;
  if(/^\s*export\s*\{[^}]+\}\s*from\s*['"]/m.test(source))throw Error('Unsupported offline re-export in '+id+'; import then export local bindings');
  const imports = [...source.matchAll(/import\s+\{([\s\S]*?)\}\s+from\s+['"]([^'"]+)['"];?/g)];
  for (const match of imports) {
    const dep = path.resolve(path.dirname(file), match[2]);
    await loadModule(dep);
    const binding = match[1].trim().replace(/\s+as\s+/g, ': ');
    const depId = cleanId(dep);
    source = source.replace(match[0], `const { ${binding} } = __require(${JSON.stringify(depId)});`);
  }
  const exported = [];
  source = source.replace(/\bexport\s+(?=(?:async\s+)?(?:function|const|let|class)\b)/g, '');
  for (const match of original.matchAll(/\bexport\s+(?:async\s+)?(?:function|const|let|class)\s+([A-Za-z_$][\w$]*)/g)) exported.push(match[1]);
  const exportListBindings = [];
  for (const match of original.matchAll(/\bexport\s*\{([^}]+)\}\s*;?/g)) {
    source = source.replace(match[0], '');
    for (const item of match[1].split(',')) {
      const [local, alias] = item.trim().split(/\s+as\s+/);
      if (local) exportListBindings.push([alias || local, local]);
    }
  }
  const exportBindings = [...new Set(exported)].map(name => [name,name]).concat(exportListBindings);
  if (exportBindings.length) source += `\nObject.assign(__exports,{${exportBindings.map(([name,local])=>`${JSON.stringify(name)}:${local}`).join(',')}});\n`;
  modules.set(id, `function(__require,__exports){\n${source}\nreturn __exports;\n}`);
  loading.delete(id);
}

const entry = path.join(root, 'src/main.js');
await loadModule(entry);
console.log(`Build module I/O: ${modules.size} reads; avoided ${modules.size} repeated reads (${moduleReadBytes} UTF-8 bytes).`);
let bundle = `(()=>{const __factories={${[...modules].map(([id,body])=>`${JSON.stringify(id)}:${body}`).join(',')}};const __cache={};function __require(id){if(__cache[id])return __cache[id];const out=__cache[id]={};if(!__factories[id])throw Error('Module missing: '+id);return __factories[id](__require,out)}__require(${JSON.stringify(cleanId(entry))})})();`;
let html = await readFile(path.join(root,'index.html'),'utf8');
let css = (await Promise.all(['styles.css','native-ui.css','commercial-ui.css','city-presentation.css'].map(name=>readFile(path.join(root,name),'utf8')))).join('\n');
const worker=await readFile(path.join(root,'sw.js'),'utf8');
const revision=(process.env.GITHUB_SHA||createHash('sha256').update(bundle).update(css).update(worker).update(html).digest('hex')).slice(0,12);
html=html.replaceAll('__DACKY_BUILD_REV__',revision);
await writeFile(path.join(dist,'index.html'),html);
await writeFile(path.join(dist,'sw.js'),worker.replace('dacky-mobile-shell-release-local','dacky-mobile-shell-release-'+revision));
const dataUrlCache=new Map();
let verifiedAssetReadsReused=0,verifiedAssetBytesReused=0;
const dataUrlFile=async (file,verifiedBytes)=>{
  const ext=path.extname(file).toLowerCase();
  const mime=({'.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webp':'image/webp','.gif':'image/gif','.svg':'image/svg+xml','.avif':'image/avif','.mp3':'audio/mpeg','.ttf':'font/ttf'})[ext]||'application/octet-stream';
  const bytes=verifiedBytes??await readFile(file),key=mime+':'+createHash('sha256').update(bytes).digest('hex');
  if(verifiedBytes!==undefined){verifiedAssetReadsReused++;verifiedAssetBytesReused+=bytes.length;}
  // Reuse byte-identical catalog art in the offline page's path lookup table.
  if(!dataUrlCache.has(key))dataUrlCache.set(key,`data:${mime};base64,${bytes.toString('base64')}`);
  return dataUrlCache.get(key);
};
const dataUrl=name=>dataUrlFile(path.join(root,'assets',name));
const inlineImages = await Promise.all(['crest.svg','city-panorama.jpg','heroes-atlas.svg','portraits/jiang-zia.webp','portraits/na-tra.webp','buildings/tuvithanh.webp','mobile-source/assets/map-ng/thanh/map008.webp','mobile-source/assets/map-ng/thanh/map00401.webp'].map(async name=>[name,await dataUrl(name)]));
const imageUrls = Object.fromEntries(inlineImages);
// Resolve CSS asset URLs only after the full source map is available.
for (const [name,url] of inlineImages) bundle = bundle.replaceAll(`./assets/${name}`,url);
for (const [name,url] of inlineImages) html = html.replaceAll(`./assets/${name}`,url);
const sourceAssetManifests = await Promise.all(['mobile-source-manifest.json','visual-art-manifest.json','city-refinement/manifest.json','hero-refinement/manifest.json'].map(async file=>JSON.parse(await readFile(path.join(file==='city-refinement/manifest.json'?dist:root,'assets',file),'utf8'))));
const sourceAssetUrls = new Map();
let imperialPlan=null;
if(process.env.DACKY_IMPERIAL_PREVIEW==='1'){
 const folder=path.join(root,'qa/golden');
 imperialPlan=JSON.parse(execFileSync('python3',[path.join(root,'scripts/golden-hit.py'),folder],{encoding:'utf8',maxBuffer:8*1024*1024}));
 if(imperialPlan.foreground!=='apron.png'||Object.keys(imperialPlan.plan.anchors).length!==30||Object.keys(imperialPlan.modules).length!==85)throw Error('Incomplete Inner I art bundle');
 const checksum=async(file,hash)=>{
   const bytes=await readFile(file);
   if(createHash('sha256').update(bytes).digest('hex')!==hash)throw Error('Golden Scene digest: '+file);
   return bytes;
 };
 for(const [name,hash] of Object.entries(imperialPlan.source))await checksum(path.join(root,name.endsWith('.json')?'art-masters/imperial-masterplan':'scripts',name),hash);
 for(const [name,hash] of Object.entries(imperialPlan.files)){
   const file=path.join(folder,name),bytes=await checksum(file,hash);
   if(name.endsWith('.png'))sourceAssetUrls.set('./assets/imperial/'+name,await dataUrlFile(file,bytes));
 }
}
if(imperialPlan){
 const evidence=path.join(root,'qa/player-00-01-evidence');
 await mkdir(evidence,{recursive:true});
 await writeFile(path.join(evidence,'imperial-placement.json'),JSON.stringify(imperialPlan,null,2));
}
if(process.env.DACKY_COURT_REVIEW==='1'){
 const folder=path.join(root,'qa/city-3d-render');
 const receipt=JSON.parse(await readFile(path.join(folder,'inner-manifest.json'),'utf8'));
 for(const page of [1,2]){
  const name='inner'+page+'.png',file=path.join(folder,name),rel='assets/city-court/'+name;
  if(createHash('sha256').update(await readFile(file)).digest('hex')!==receipt.files[name])throw Error('Court render digest: '+name);
  sourceAssetUrls.set('./'+rel,await dataUrlFile(file));
  await mkdir(path.join(dist,'assets/city-court'),{recursive:true});
  await cp(file,path.join(dist,rel));
 }
}
if(process.env.DACKY_CITY_3D_PILOT==='1'){
 for(const name of ['outer','farm-1','farm-2','grove-1','grove-2','mine-1','mine-2','foundryfield-1','foundryfield-2']){
  const rel='assets/city-3d-pilot/'+name+'.png';
  sourceAssetUrls.set('./'+rel,await dataUrlFile(path.join(root,'qa/city-3d-render',name+'.png')));
  await mkdir(path.join(dist,'assets/city-3d-pilot'),{recursive:true});
  await cp(path.join(root,'qa/city-3d-render',name+'.png'),path.join(dist,rel));
 }
}
for(const name of ['outer-city-ground','inner-city-ground','inner-city-2-ground']){
 const rel='assets/city-reset/'+name+'.webp';
 sourceAssetUrls.set('./'+rel,await dataUrlFile(path.join(dist,rel)));
}
// Factory R2 original and supplemental atlases are embedded offline.
const factorySheets=["TT-R4B-01.webp","TT-R4B-02.webp","TT-R4B-03.webp","TT-R4B-04.webp","TT-R4B-05.webp","TT-R4B-06.webp","TT-R4B-07.webp","TT-R4B-08.webp","TT-R4B-09.webp","TT-R4B-10.webp","TT-R4B-11.webp","TT-R4B-12.webp","TT-R4B-13.webp","TT-R4B-14.webp","TT-R4B-15.webp","TT-R4B-16.webp","TT-R4B-17.webp","TT-R4B-18.webp","TT-R4B-19.webp","festival.webp","item0.webp","item1.webp","item2.webp","item3.webp","item4.webp","item5.webp","item6.webp","item7.webp","item8.webp","item9.webp","spirit0.webp","spirit1.webp","spirit2.webp","spirit3.webp","spirit4.webp","spirit5.webp","spirit6.webp","spirit7.webp","spirit8.webp","spirit9.webp","troop0.webp","troop1.webp","troop2.webp","troop3.webp","troop4.webp","troop5.webp","troop6.webp","fx2.webp","fx3.webp","fx18.webp","supplement-01/hud-map.webp","supplement-01/run-1000.webp","supplement-01/run-1010-1020.webp","supplement-01/run-1030-1040.webp","supplement-01/run-1050-1063.webp"];
for(const sheet of factorySheets){
 const name='factory-r2/'+sheet;
 sourceAssetUrls.set('./'+name,await dataUrlFile(path.join(root,name)));
}
// GVS01: reuse approved Kenney CC0 sprites without modifying locked art.
for(const file of ['spark_07.png','smoke_03.png','light_03.png','trace_06.png','circle_03.png']){const name='reuse/kenney-particles/'+file;sourceAssetUrls.set('./assets/'+name,await dataUrl(name));}
const visualCredits=await readFile(path.join(root,'docs','GVS01_THIRD_PARTY_LICENSES.txt'),'utf8');
html=html.replace('</head>',()=>'<script type="text/plain" id="gvs-third-party-credits">'+visualCredits.replaceAll('</script>','<\\/script>')+'</script>\n</head>');
// HERO STATIC FINAL is mandatory for every official build; verify archive-derived SHA256s.
const heroFinalLock=JSON.parse(await readFile(path.join(root,'assets/hero-static-r1/source-lock.json'),'utf8'));
const finalRegistry=JSON.parse(await readFile(path.join(root,'assets/hero-static-r1/registry.json'),'utf8'));
if(finalRegistry.assets.length!==32||heroFinalLock.files.length!==65)throw Error('HERO STATIC FINAL inventory changed');
for(const row of heroFinalLock.files){
 const relative=row.path.replace(/^DackyMobile\//,''),bytes=await readFile(path.join(root,relative));
 if(bytes.length!==row.bytes||createHash('sha256').update(bytes).digest('hex')!==row.sha256)throw Error('HERO STATIC FINAL original bytes changed: '+row.path);
 if(relative.endsWith('.webp'))sourceAssetUrls.set('./'+relative,await dataUrlFile(path.join(root,relative),bytes));
}
for(const row of finalRegistry.assets)for(const variant of ['full','avatar'])if(!sourceAssetUrls.has(row[variant]))throw Error('Missing HERO STATIC FINAL embedded path: '+row[variant]);
console.log('HERO STATIC FINAL: 64 original WebP verified and embedded; approved registry intact.');
const premiumManifest=JSON.parse(await readFile(path.join(root,'assets/premium/manifest.json'),'utf8'));
for(const asset of premiumManifest.assets)sourceAssetUrls.set('./'+asset.path,await dataUrlFile(path.join(root,asset.path)));
 // TRM02: exact independently verified RASTER R1 pack. Only the new UI namespace.
const heroRasterManifest=JSON.parse(await readFile(path.join(root,'assets/hero-raster-r1/manifest.json'),'utf8'));
if(heroRasterManifest.schema!=='hero-raster-r1'||heroRasterManifest.iconRevision!=='R2'||heroRasterManifest.baseline!=='525368b5b685b800cd2c8b24f02f32aee0cb159e'||heroRasterManifest.assets.length!==66||heroRasterManifest.profiles.length!==23)throw Error('RASTER R1 inventory mismatch');
const heroRasterPaths=new Set();
for(const row of heroRasterManifest.assets){
 if(!/^\.\/assets\/hero-raster-r1\/(?:icons|stage|vfx)\/[A-Za-z0-9-]+\.webp$/.test(row.path)||heroRasterPaths.has(row.path))throw Error('Invalid raster path '+row.path);
 const file=path.join(root,row.path),bytes=await readFile(file);
 if(bytes.length!==row.size||createHash('sha256').update(bytes).digest('hex')!==row.sha256)throw Error('RASTER R1 hash mismatch '+row.path);
 heroRasterPaths.add(row.path);sourceAssetUrls.set(row.path,await dataUrlFile(file,bytes));
}
console.log('HERO RASTER R2: 36 icon replacements, 7 unchanged stages, 23 unchanged VFX atlases embedded.');
const heroVfxR2=JSON.parse(await readFile(path.join(root,'assets/hero-raster-r2/manifest.json'),'utf8'));
const heroVfxR2Actions=new Set(['allocatePotential','ascendHero','deifyHero','rebirthHero','refineHero','dissipate']);
if(heroVfxR2.schema!=='dacky.hero-vfx/2'||heroVfxR2.assets.length!==6||heroVfxR2.frameSize.join('x')!=='256x192')throw Error('HERO VFX R2 inventory mismatch');
for(const row of heroVfxR2.assets){
 if(!heroVfxR2Actions.delete(row.name)||row.path!=='./assets/hero-raster-r2/vfx/'+row.name+'.webp'||row.grid!==(['allocatePotential','dissipate'].includes(row.name)?4:6)||row.frames!==row.grid*row.grid)throw Error('Invalid HERO VFX R2 profile '+row.name);
 const file=path.join(root,row.path),bytes=await readFile(file);
 if(bytes.length!==row.size||createHash('sha256').update(bytes).digest('hex')!==row.sha256)throw Error('HERO VFX R2 hash mismatch '+row.name);
 sourceAssetUrls.set(row.path,await dataUrlFile(file,bytes));
}
console.log('HERO VFX R2: six approved-source RGBA atlases, 176 frames verified and embedded offline.');
const commercialArt=[{"name":"portal","size":78504,"sha256":"f872674f361e1258c4f335f25c7a1161f7ab595f83aa58eb5d7c54c719405321"},{"name":"sky","size":16408,"sha256":"12fff4f5f82f11d68d75079337930a76a166485b62656059144d46388f9f2fa6"}];
for(const row of commercialArt){
 const p='./assets/commercial-ui-r1/'+row.name+'.webp',file=path.join(root,p),bytes=await readFile(file);
 if(bytes.length!==row.size||createHash('sha256').update(bytes).digest('hex')!==row.sha256)throw Error('Commercial mockup art mismatch '+row.name);
 sourceAssetUrls.set(p,await dataUrlFile(file,bytes));
}
console.log('Commercial R1: two exact mockup artwork crops verified and embedded.');
const heroCommercialR2=[{"name":"buttons","size":20760,"sha256":"358880b78cf8dab0e44ef42efd7ac55f9e45de4370ab7179a067a658eff4ac0c"},{"name":"frames","size":97170,"sha256":"8ed18a5cb9d393638a9f0201fbe309444dc2ce795ce70e7d92d447cf03f13f40"},{"name":"ornaments","size":83774,"sha256":"01a80905c17547a476405d1b294818e1a1c691a47f6f68637cb27353861be1bc"},{"name":"stages","size":128046,"sha256":"a54c7bbb08992472822f4602637d4ae83f6d7719043811fbf691d0d5b88998dd"}];
for(const row of heroCommercialR2){
 const p='./assets/hero-commercial-r2/'+row.name+'.webp',file=path.join(root,p),bytes=await readFile(file);
 if(bytes.length!==row.size||createHash('sha256').update(bytes).digest('hex')!==row.sha256)throw Error('HERO commercial R2 art mismatch '+row.name);
 sourceAssetUrls.set(p,await dataUrlFile(file,bytes));
}
console.log('HERO commercial R2: four alpha sheets, sixteen generated UI art components verified and embedded offline.');
const ritualArtR3=[{"name":"cultivation","size":155190,"sha256":"43c4421ee83cfc2cd6ea80b5e91a3a07d315ace3c5a86514d2021a093ee6c432"},{"name":"refinement","size":119762,"sha256":"b1af24f1dbf859ceeaa4bfbab1fc58b60e4e7827e88b3e33fca57597ebfffb66"},{"name":"summoning","size":136208,"sha256":"0f92235338cd075db86cd2f59380611e15cb0b0f2c15cf405f025cb31a8481d9"}];
for(const row of ritualArtR3){
 const p='./assets/hero-ritual-r3/'+row.name+'.webp',file=path.join(root,p),bytes=await readFile(file);
 if(bytes.length!==row.size||createHash('sha256').update(bytes).digest('hex')!==row.sha256)throw Error('HERO ritual R3 hash mismatch '+row.name);
 sourceAssetUrls.set(p,await dataUrlFile(file,bytes));
}
console.log('HERO ritual R3: three original scene artworks verified and embedded offline.');
// TRM03 shared artwork: exact offline paths; keep original premium SVGs for locked consumers.
const sharedManifest=JSON.parse(await readFile(path.join(root,'assets/ui-raster-r1/manifest.json'),'utf8'));
const {sharedRasterPath}=await import('../src/ui-raster.js');
const {PREMIUM_ICON_IDS}=await import('../src/premium-art.js');
if(sharedManifest.schema!=='dacky.ui-raster/1'||sharedManifest.baseline!=='c54d97e14b736ede92cc991895c79c1382a63495'||sharedManifest.assets.length!==24||Object.keys(sharedManifest.roles).length!==39)throw Error('TRM03 inventory mismatch');
const sharedPaths=new Set();
for(const row of sharedManifest.assets){
 if(!/^\.\/assets\/ui-raster-r1\/icons\/[a-z]+\.webp$/.test(row.path)||sharedPaths.has(row.path))throw Error('Invalid TRM03 path '+row.path);
 const file=path.join(root,row.path),bytes=await readFile(file);
 if(bytes.length!==row.size||createHash('sha256').update(bytes).digest('hex')!==row.sha256)throw Error('TRM03 hash mismatch '+row.path);
 sharedPaths.add(row.path);sourceAssetUrls.set(row.path,await dataUrlFile(file,bytes));
}
for(const key of PREMIUM_ICON_IDS){const p=sharedRasterPath(key);if(sharedManifest.roles[key]!==p||!sourceAssetUrls.has(p))throw Error('TRM03 role mismatch '+key);}
console.log('TRM03: 39 semantic roles, 24 new shared icons, 15 reused HERO01 R2 icons verified and embedded.');
 // TRM04: only the 69 exact-ID candidate illustrations; source SVG remains embedded.
const itemRasterManifest=JSON.parse(await readFile(path.join(root,'assets/item-raster-r1/manifest.json'),'utf8'));
const {ITEM_RASTER_IDS,itemRasterPath}=await import('../src/item-raster.js');
if(itemRasterManifest.schema!=='dacky.item-raster/1'||itemRasterManifest.baseline!=='04e150d5c92a05b3e864038ccc6885ef4184a74c'||itemRasterManifest.assets.length!==69||itemRasterManifest.held.length!==8||ITEM_RASTER_IDS.length!==69)throw Error('TRM04 inventory mismatch');
const itemRasterPaths=new Set();
for(const row of itemRasterManifest.assets){
 if(!/^\.\/assets\/item-raster-r1\/items\/\d{4}\.webp$/.test(row.path)||itemRasterPath(row.id)!==row.path||itemRasterPaths.has(row.path))throw Error('Invalid TRM04 path '+row.path);
 const file=path.join(root,row.path),bytes=await readFile(file);
 if(bytes.length!==row.size||createHash('sha256').update(bytes).digest('hex')!==row.sha256)throw Error('TRM04 hash mismatch '+row.path);
 itemRasterPaths.add(row.path);sourceAssetUrls.set(row.path,await dataUrlFile(file,bytes));
}
for(const row of itemRasterManifest.held)if(itemRasterPath(row.id))throw Error('TRM04 HOLD changed '+row.id);
console.log('TRM04: 69 exact source-ID WebP candidates verified and embedded, 8 glyph holds preserved.');

 // Include only the seven verified compiled art files in the standalone HTML.
const sakuga=JSON.parse(await readFile(path.join(root,'scripts/sakuga-vfx-source.json'),'utf8'));
const sakugaAudit=JSON.parse(await readFile(path.join(sakugaDir,'build-receipt.json'),'utf8'));
if(sakugaAudit.effects.length!==7||sakugaAudit.revision!==sakuga.revision)throw Error('SAKUGA receipt mismatch');
for(const row of sakuga.effects){
 const asset='reuse/sakuga/'+row.id+'.webp',compiled=path.join(sakugaDir,row.id+'.webp');
 const bytes=await readFile(compiled),receipt=sakugaAudit.effects.find(r=>r.id===row.id);
 if(!receipt||receipt.sourceSha!==row.sha||receipt.sha256!==createHash('sha256').update(bytes).digest('hex'))throw Error('SAKUGA compiled source mismatch '+row.id);
 sourceAssetUrls.set('./assets/'+asset,await dataUrlFile(compiled,bytes));
}
console.log(`Build verified asset I/O: avoided ${verifiedAssetReadsReused} repeated reads (${verifiedAssetBytesReused} bytes).`);
const vfxCredits='VFX: KanaWorks_AI (@KanaWorks_AI)\nhttps://github.com/kanaworksai-hue/kanaworks-sakuga-vfx\n'+(await readFile(path.join(sakugaDir,'LICENSE.md'),'utf8'));
html=html.replace('</head>',()=>'<script type="text/plain" id="bundled-vfx-license">'+vfxCredits.replaceAll('</script>','<\\/script>')+'</script>\n</head>');
// MAP02 verified source tiles are optional in the baseline build; embed them for offline review.
try { const m=JSON.parse(await readFile(path.join(root,'assets/map02/manifest.json'),'utf8')); for(const asset of m.assets)sourceAssetUrls.set('./'+asset.path,await dataUrlFile(path.join(root,asset.path))); } catch(err) {if(err.code!=='ENOENT')throw err;}
sourceAssetUrls.set('./assets/r3/hog-open-field.webp',await dataUrl('r3/hog-open-field.webp'));
for(const scene of ['field','immortal','siege','boss']){const name='battle-screen-r2/'+scene+'.webp';sourceAssetUrls.set('./assets/'+name,await dataUrl(name));}
for(const family of ['camp','commander','infantry','archer','cavalry','siege','elephant']){const name='dacky-b14-'+family+'.webp';sourceAssetUrls.set('./assets/'+name,await dataUrl(name));}
if(process.env.DACKY_SOURCE_V3_INTERNAL==='1'){const m=JSON.parse(await readFile(path.join(root,'assets/v4-internal/manifest.json'),'utf8'));for(const a of m.assets)sourceAssetUrls.set('./'+a.path,await dataUrl(a.path.replace(/^assets\//,'')));}
const art09=JSON.parse(await readFile(path.join(root,'assets/art09-buildings/manifest.json'),'utf8'));
const cityArtReplacements=new Set(['foundryfield','storehouse','grove','caravan','granary','farm','lumber','quarry','mine','manor','watch','workshop','stable']);
for(const id of Object.keys(art09)){if(cityArtReplacements.has(id))continue;const name='art09-buildings/'+id+'.webp';sourceAssetUrls.set('./assets/'+name,await dataUrl(name));}
for (const asset of sourceAssetManifests.flatMap(manifest=>manifest.assets)) {
  const inline=await dataUrlFile(path.join(asset.path.startsWith('assets/city-refinement/')?dist:root,asset.path));
  sourceAssetUrls.set(`./${asset.path}`,inline);
}
// CB06: verify the existing shared art before packing. No second copy in HTML.
const combatAtlas=JSON.parse(await readFile(path.join(root,'scripts/combat-atlas.json'),'utf8'));
const {spearAtlases}=await import('../src/spear-atlases-r122.js');
const {hdTroopFrame,formationArt}=await import('../src/troop-art-r121.js');
const {BATTLE_TROOP_MASTER_ART}=await import('../src/visual-art-catalog.js');
const validated=new Set();
for(const row of combatAtlas.sheets){
 const frame=hdTroopFrame(BATTLE_TROOP_MASTER_ART.spear,row.action,row.side);
 const data=spearAtlases[row.id],bytes=Buffer.from(data,'base64');
 if(row.id!==`spear-${row.action}-${row.side}`||validated.has(row.id)||validated.has(row.sha256)||
    bytes.length!==row.bytes||createHash('sha256').update(bytes).digest('hex')!==row.sha256||
    bytes.toString('ascii',12,16)!=='VP8X'||!(bytes[20]&16)||
    bytes.readUIntLE(24,3)+1!==row.frames*frame.width||bytes.readUIntLE(27,3)+1!==frame.height||
    frame.width!==combatAtlas.cell[0]||frame.height!==combatAtlas.cell[1]||
    frame.anchorX!==combatAtlas.anchor[0]||frame.anchorY!==combatAtlas.anchor[1]||
    row.durationMs!==frame.durationMs||frame.atlasFrames!==row.frames||
    frame.indices.some(i=>i<0||i>=row.frames)||String(frame.indices)!==String(row.sequence)||
    frame.path!=='data:image/webp;base64,'+data||!bundle.includes(data))throw Error('Combat atlas mismatch '+row.id);
 validated.add(row.id);validated.add(row.sha256);
}
if(validated.size!==12||Object.keys(spearAtlases).length!==6)throw Error('Combat atlas count');
const masters=sourceAssetManifests.flatMap(m=>m.assets).filter(a=>a.kind==='generated-combat-character-master');
if(masters.length!==6)throw Error('Combat master count');
for(const row of masters){
 // The historical manifest predates five of the approved branch's runtime variants.
 const key=BATTLE_TROOP_MASTER_ART[row.identity],uri=sourceAssetUrls.get(key);
 const pin=combatAtlas.runtime[row.identity],bytes=Buffer.from(uri?.split(',')[1]||'','base64');
 if(key!=='./'+row.path||pin.path!==key||row.sha256!==pin.historicalSha256||
    bytes.length!==pin.bytes||createHash('sha256').update(bytes).digest('hex')!==pin.sha256)
  throw Error('Combat master mismatch '+row.identity);
}
const strips=combatAtlas.actionStrips;
const actionPaths=new Set();
for(const [role,families] of Object.entries(strips.families)){
 for(const [side,family] of families.entries())for(const action of strips.actions){
  const frame=hdTroopFrame(BATTLE_TROOP_MASTER_ART[role],action,side);
  const meta=sourceAssetManifests.flatMap(m=>m.assets).find(a=>'./'+a.path===frame.path);
  const png=Buffer.from(sourceAssetUrls.get(frame.path)?.split(',')[1]||'','base64');
  if(!meta||actionPaths.has(frame.path)||formationArt[role][side]!==family||meta.family!==family||
     png.length!==meta.bytes||createHash('sha256').update(png).digest('hex')!==meta.sha256||
     png.readUInt32BE(16)!==frame.width*(frame.indices?strips.hitColumns:frame.frames)||
     (frame.indices&&frame.indices.some(i=>i<0||i>=strips.hitColumns))||png.readUInt32BE(20)!==frame.height)
   throw Error('Invalid formation strip '+frame.path);
  actionPaths.add(frame.path);
 }
}
if(actionPaths.size!==24)throw Error('Incomplete formation strip batch');
console.log('CB06 R2 verified 24 native formation strips.');
console.log('CB06: six shared masters and six directional strips verified.');
// Fonts must be literal URLs in @font-face, not CSS custom-property references.
for(const font of ['BeVietnamPro-Regular.ttf','BeVietnamPro-Bold.ttf','BeVietnamPro-SemiBold.ttf','ViaodaLibre-Regular.ttf']){
 const relative='./assets/fonts/'+font;
 if(!css.includes(relative))throw Error('Missing bundled font reference '+font);
 css=css.replaceAll(relative,await dataUrl('fonts/'+font));
}
const fontLicense=(await Promise.all(['OFL.txt','OFL-viaodalibre.txt'].map(n=>readFile(path.join(root,'assets/fonts',n),'utf8')))).join('\n\n');
html=html.replace('</head>',()=>'<script type="text/plain" id="bundled-font-license">'+fontLicense.replaceAll('</script>','<\\/script>')+'</script>\n</head>');
// Preserve every relative CSS image; the old early replacement erased non-inline URLs.
const cssAssets=new Map([...inlineImages.map(([name,url])=>['./assets/'+name,url]),...sourceAssetUrls]);
/* C05: consume exact, previously authored Dark Ink Studio PNGs directly.
   Keep frozen assets unchanged. Package only the explicit source-art allowlist,
   verify the actual Git blob and length before offline embedding. */
const diplomacyStudio=JSON.parse(await readFile(path.join(root,'docs/art-production/dark-ink-ui-kit/DIPLOMACY_RUNTIME_MANIFEST.json'),'utf8'));
const studioPrefix='docs/art-production/dark-ink-ui-kit/output/';
const studioSeen=new Set();
if(diplomacyStudio.assets.length!==27)throw Error('C05 Studio manifest count');
for(const row of diplomacyStudio.assets){
 if(!/^docs\/art-production\/dark-ink-ui-kit\/output\/(frame|button|hud|extra)\/[A-Z0-9-]+\.png$/.test(row.source)||!row.source.startsWith(studioPrefix)||studioSeen.has(row.source))throw Error('Invalid Studio source path: '+row.source);
 studioSeen.add(row.source);
 const file=path.join(root,row.source),bytes=await readFile(file);
 const blob=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
 if(bytes.length!==row.bytes||blob!==row.gitBlob)throw Error('C05 Studio source blob mismatch: '+row.source);
 const relative='./'+row.source;
 if(!css.includes(relative))throw Error('C05 Studio unused source: '+relative);
 cssAssets.set(relative,await dataUrlFile(file,bytes));
 const built=path.join(dist,row.source);await mkdir(path.dirname(built),{recursive:true});await writeFile(built,bytes);
}

for(const match of css.matchAll(/url\(['"]?(\.\/(?:assets\/[^)'"\s]+|docs\/art-production\/dark-ink-ui-kit\/output\/(?:frame|button|hud|extra)\/[A-Z0-9-]+\.png))['"]?\)/g)){const url=match[1];if(cssAssets.has(url))continue;try{cssAssets.set(url,await dataUrl(url.slice('./assets/'.length)));}catch(err){if(err.code!=='ENOENT')throw err;console.warn('Unresolved optional CSS asset:',url);cssAssets.set(url,'');}}
// A larger scene image can appear in several responsive rules. Keep one data
// URL per image in the single-file stylesheet, including its existing placeholders.
const offlineCssImages=new Map();
css=css.replace(/url\(['"]?(\.\/(?:assets\/[^)'"\s]+|docs\/art-production\/dark-ink-ui-kit\/output\/(?:frame|button|hud|extra)\/[A-Z0-9-]+\.png))['"]?\)/g,(_,url)=>{
  const value=cssAssets.get(url)||'';
  if(!offlineCssImages.has(value))offlineCssImages.set(value,`--dacky-offline-image-${offlineCssImages.size}`);
  return `var(${offlineCssImages.get(value)})`;
});
// Reuse the existing binary table for CSS-only and shared images as well.
// Keep all original URLs available; only the storage representation changes.
for(const [assetPath,url] of cssAssets)if(url)sourceAssetUrls.set(assetPath,url);
const assetData=[],assetDataIndex=new Map(),assetIndexes={};
for(const [assetPath,url] of sourceAssetUrls){let index=assetDataIndex.get(url);if(index===undefined){index=assetData.length;assetData.push(url);assetDataIndex.set(url,index);}assetIndexes[assetPath]=index;}
const cssImageIndexes=[...offlineCssImages].map(([url,name])=>[name,url?assetDataIndex.get(url):null]);
if(cssImageIndexes.some(([,index])=>index===undefined))throw Error('Offline CSS asset index missing');
const embeddedSourceAssetTable=JSON.stringify({paths:assetIndexes,data:assetData,css:cssImageIndexes});
const embeddedSourceAssetMap=`(()=>{${imperialPlan?"globalThis.__DACKY_GOLDEN__="+JSON.stringify(imperialPlan)+";":""}const table=${embeddedSourceAssetTable},lookup={};for(const [path,index] of Object.entries(table.paths))lookup[path]=table.data[index];for(const [name,index] of table.css)document.documentElement.style.setProperty(name,"url('"+(index===null?'':table.data[index])+"')");return lookup})()`;
html = html.replace(/^\s*<link rel="manifest" href="\.\/manifest\.webmanifest">\n/m,'');
html = html.replace(/^\s*<link rel="stylesheet" href="\.\/native-ui\.css">\n/m,'');
html = html.replace(/^\s*<link rel="stylesheet" href="\.\/commercial-ui\.css">\n/m,'');
html = html.replace(/^\s*<link rel="stylesheet" href="\.\/city-presentation\.css">\n/m,'');
// Keep the opt-in master layer separately replaceable for fast offline design preview.
const masterMarker='/* Shared native Art Kit.';
const masterOffset=css.indexOf(masterMarker);
const nativeStyles=masterOffset<0?css:css.slice(0,masterOffset);
const masterStyles=masterOffset<0?'':css.slice(masterOffset);
html = html.replace('<link rel="stylesheet" href="./styles.css">',()=>`<style>\n${nativeStyles}\n</style>${masterOffset<0?'':`<style id="dacky-master-art-style">\n${masterStyles}\n</style>`}`);
// CI57 measured: two catalog constants repeat the same two already embedded
// map image URLs 96 times. Keep the exact string values, but reference the
// asset table that is installed before the bundle executes. Restrict the
// transformation to the two generated JSON-shaped constants and exact keys.
const catalogImageRefs=[];
for(const name of ['mobile-source/assets/map-ng/thanh/map008.webp','mobile-source/assets/map-ng/thanh/map00401.webp']){
 const assetPath='./assets/'+name,url=imageUrls[name];
 if(!url||sourceAssetUrls.get(assetPath)!==url||assetData[assetIndexes[assetPath]]!==url)throw Error('Catalog image reference mismatch: '+assetPath);
 for(const key of ['localImage','value']){
  const prefix=JSON.stringify(key)+':';
  catalogImageRefs.push([prefix+JSON.stringify(url),prefix+'globalThis.__DACKY_EMBEDDED_ASSETS__['+JSON.stringify(assetPath)+']']);
 }
}
const catalogBundleBefore=Buffer.byteLength(bundle,'utf8');let catalogRefCount=0;
bundle=bundle.replace(/^const (?:APPROVED_SOURCE_FACTS|MOBILE_SOURCE_DATABASE) = Object\.freeze\(.*\);$/gm,line=>{
 let next=line;
 for(const [literal,ref] of catalogImageRefs){const parts=next.split(literal);catalogRefCount+=parts.length-1;next=parts.join(ref);}
 let restored=next;
 for(const [literal,ref] of catalogImageRefs)restored=restored.split(ref).join(literal);
 if(restored!==line)throw Error('Catalog image reference round-trip mismatch');
 return next;
});
console.log('Offline catalog image references: '+catalogRefCount+'; decoded bundle '+catalogBundleBefore+' -> '+Buffer.byteLength(bundle,'utf8')+' bytes. Exact asset values preserved.');
// PERF FINAL: use V8's JSON parser for large generated data-only catalogs.
 // The four declarations are pure JSON; the exact text survives a string
 // round-trip, top-level freezing and all canonical source values stay intact.
 // Leave catalogs with dynamic asset references and all runtime source alone.
const fastJsonCatalogs=new Set(['LEGACY_QUESTS','LEGACY_CITY_GARRISONS','LEGACY_ELFLAND_FLOORS','LEGACY_ELFLAND_FORMATIONS']);
const fastJsonSeen=new Set();
bundle=bundle.replace(/^const (\w+) = Object\.freeze\((.*)\);$/gm,(line,name,raw)=>{
  if(!fastJsonCatalogs.has(name))return line;
  if(fastJsonSeen.has(name))throw Error('Duplicate fast JSON catalog: '+name);
  // Object literals and JSON.parse have different __proto__ behavior.
  // Reject that property rather than silently changing semantics.
  if(raw.includes('"__proto__"'))throw Error('Unsupported prototype key in '+name);
  JSON.parse(raw);
  const encoded=JSON.stringify(raw);
  if(JSON.parse(encoded)!==raw)throw Error('Fast JSON catalog round-trip mismatch: '+name);
  fastJsonSeen.add(name);
  return 'const '+name+' = Object.freeze(JSON.parse('+encoded+'));';
});
if(fastJsonSeen.size!==fastJsonCatalogs.size)throw Error('Missing fast JSON catalog: '+[...fastJsonCatalogs].filter(n=>!fastJsonSeen.has(n)).join(', '));
console.log('Offline cold-start JSON catalogs: '+fastJsonSeen.size+'; exact input text and freeze preserved.');
// Lossless compression of the very large generated JS/catalog bundle.
// Assets and game data are unchanged. Chromium decodes locally; no fetch or CDN.
// Parse the actual generated classic-script bundle before compressing or writing HTML.
// Node module tests alone cannot catch unsupported ESM syntax left by this bundler.
new Script(bundle,{filename:'dacky-offline-bundle.js'});
console.log('Offline bundle syntax: PASS');
const sourceBytes=Buffer.from(bundle,'utf8'),packed=gzipSync(sourceBytes,{level:9});
if(!gunzipSync(packed).equals(sourceBytes))throw Error('Offline bundle round-trip mismatch');
const chunks=[];for(let i=0;i<packed.length;i+=192*1024)chunks.push(packed.subarray(i,i+192*1024).toString('base64'));
const boot=`<script>performance.mark('dacky:assets-start');globalThis.__DACKY_EMBEDDED_ASSETS__=${embeddedSourceAssetMap};performance.mark('dacky:assets-ready');</script>
<script>
(async()=>{
 const root=document.documentElement;root.dataset.offlineBoot='loading';
 try{
  const chunks=${JSON.stringify(chunks)};
  performance.mark('dacky:decode-start');
  const decode=encoded=>{if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(encoded);const raw=atob(encoded),out=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i);return out;};
  const compressed=new Blob(chunks.map(decode));
  performance.mark('dacky:base64-ready');
  const decoded=await new Response(compressed.stream().pipeThrough(new DecompressionStream('gzip'))).text();
  performance.mark('dacky:inflate-ready');
  const script=document.createElement('script');script.textContent=decoded;
  document.body.appendChild(script);script.remove();performance.mark('dacky:bundle-executed');root.dataset.offlineBoot='loaded';
 }catch(error){
  root.dataset.offlineBoot='failed';
  const scene=document.getElementById('scene');if(scene)scene.textContent='Không thể mở dữ liệu offline. Vui lòng sử dụng Chrome hoặc Edge phiên bản mới.';
  console.error('Offline boot failed',error);
 }
})();
</script>`;
html = html.replace('<script type="module" src="./src/main.js"></script>',()=>boot);
console.log('Offline JS gzip: '+sourceBytes.length+' -> '+packed.length+' bytes; exact round-trip verified.');
const offlineSize=Buffer.byteLength(html,'utf8');
console.log('Offline HTML: '+offlineSize+' bytes.');
if(offlineSize>=100*1024*1024)console.warn('Offline HTML exceeds Git direct-push limit; deliver via Actions artifact.');
await writeFile(path.join(dist,'offline.html'),html);
if(process.env.DACKY_COMBAT_PREVIEW==='1')await writeFile(path.join(dist,'combat-product.html'),html.replace('<head>','<head><script>globalThis.__DACKY_COMBAT_PREVIEW__=true;</script>'));
console.log(`Web assets copied to ${dist}`);
console.log(`Single-file offline build: ${path.join(dist,'offline.html')}`);
console.log(`Bundled ${modules.size} source modules; ${bundle.length.toLocaleString()} JavaScript characters.`);
