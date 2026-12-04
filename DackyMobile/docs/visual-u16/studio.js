const stage = document.querySelector('#studio');
const nav = document.querySelector('#studios');
const fromGame = path => new URL('../../' + path, import.meta.url).href;
const local = path => new URL(path, import.meta.url).href;
const art = path => local('../art-production/' + path);
const kit = (part, file) => art('dark-ink-ui-kit/output/' + part + '/' + file + '.png');
const runtime = new URL(new URLSearchParams(location.search).get('runtime') || '../../', location.href);

function element(tag, attributes = {}, children = []) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (value !== undefined && value !== null) node.setAttribute(name, value);
  }
  node.append(...(Array.isArray(children) ? children : [children]));
  return node;
}

async function json(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.json();
}

function label(text, input) {
  return element('label', {}, [text, input]);
}

function select(values, name) {
  return element('select', {'aria-label': name}, values.map(([id, text]) => element('option', {value: id}, text)));
}

function button(text, action, attributes = {}) {
  const node = element('button', {type:'button', ...attributes}, text);
  node.onclick = action;
  return node;
}

function heading(title, detail) {
  stage.append(element('div', {class:'heading'}, [element('h2', {}, title), element('small', {}, detail)]));
}

function workspace() {
  const viewport = element('div', {class:'viewport'});
  const inspector = element('aside', {class:'inspector'});
  return {viewport, inspector, panel:element('div', {class:'workspace'}, [viewport, inspector])};
}

const description = rows => element('dl', {}, rows.flatMap(([term, value]) =>
  [element('dt', {}, term), element('dd', {}, String(value))]));

const zoomOptions = () => select([.75, 1, 1.25, 1.5, 2].map(z => [z, z + '×']), 'Zoom');
const check = (text, checked = false) => label(text, element('input', {type:'checkbox', checked: checked ? '' : null}));
const toggle = (tag, callback) => tag.querySelector('input').addEventListener('change', event => callback(event.target.checked));
const searchInput = name => element('input', {type:'search', placeholder:name, 'aria-label':name});
const registryRequest = json(local('MASTER_ASSET_REGISTRY.json'));
const layoutsRequest = json(local('MOCKUP_CATALOGUE.json'));
const image = (src, alt = '') => element('img', {src, alt, decoding:'async'});

function loadImage(url) {
  if (!url) return Promise.resolve(null);
  const bitmap = new Image();
  bitmap.src = url;
  return bitmap.decode().then(() => bitmap);
}

function imgData(bitmap) {
  if (!bitmap) return ['—','—'];
  const {naturalWidth:w,naturalHeight:h} = bitmap;
  const probe = document.createElement('canvas');
  probe.width = w;
  probe.height = h;
  const ctx = probe.getContext('2d', {willReadFrequently:true});
  ctx.drawImage(bitmap, 0, 0);
  const pixels = ctx.getImageData(0, 0, w, h).data;
  let left = w, top = h, right = 0, bottom = 0, transparent = false;
  for (let y = 0, p = 3; y < h; y++) for (let x = 0; x < w; x++, p += 4) {
    if (pixels[p] < 255) transparent = true;
    if (pixels[p]) {
      left = Math.min(left,x); top = Math.min(top,y);
      right = Math.max(right,x+1); bottom = Math.max(bottom,y+1);
    }
  }
  return [w + ' × ' + h, transparent ? [left,top,right,bottom].join(', ') : 'Đục hoàn toàn'];
}

function saveCanvas(canvas, filename) {
  canvas.toBlob(blob => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const download = element('a', {href:url, download:filename});
    download.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}

function uiStudio() {
  heading('UI Component Studio', 'ART01 · Giữ trạng thái duyệt của từng bộ nguồn');
  const grid = element('div', {class:'kit-grid'});
  const card = (title, ...children) => {
    const part = name => kit('frame', 'FRAME-SECONDARY-' + name);
    const frame = element('section', {class:'sample-frame ink-frame'}, [
      element('h3', {}, title), ...children,
      ...['TL','TR','BL','BR','TOP','BOTTOM','LEFT','RIGHT'].map(position => {
        const border = element('i', {class:'ink-border', 'data-edge':position, 'aria-hidden':'true'});
        border.style.backgroundImage=`url(${part(position)})`;
        return border;
      }),
    ]);
    frame.style.setProperty('--frame-material',`url(${part('MATERIAL')})`);
    return frame;
  };
  const artButton = (title, family, action, disabled = false) => {
    const b = button(title, action, {class:'art-button', disabled:disabled ? '' : null});
    for (const [state, name] of [['NORMAL','art'],['HOVER','hover'],['PRESSED','pressed'],['DISABLED','disabled']]) {
      b.style.setProperty('--button-' + name, `url(${kit('button', 'BTN-' + family + '-' + state + '-COMPOSITE')})`);
    }
    return b;
  };
  const status = element('p', {role:'status', class:'muted'}, 'Thử thao tác với các nút.');
  const tabStatus = element('p', {class:'muted'}, 'Đang chọn Trang bị');
  const tabs = ['Trang bị','Kỹ năng','Đã khóa'].map((name, i) => button(name, event => {
    for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab === event.currentTarget));
    tabStatus.textContent = 'Đang chọn ' + name;
  }, {'aria-pressed':String(i === 0), disabled:i === 2 ? '' : null}));
  const tips = element('span', {class:'tooltip-wrap'}, [
    artButton('Xem chú giải', 'SECONDARY', () => {}),
    element('span', {id:'quality-tip', role:'tooltip', class:'tooltip'}, 'Phẩm chất dùng cả màu sắc và hình dấu.'),
  ]);
  tips.querySelector('button').setAttribute('aria-describedby','quality-tip');
  const resources = [['FOOD','Lương'],['WOOD','Gỗ'],['STONE','Đá'],['IRON','Sắt'],['GOLD','Đồng'],['XU','Xu']];
  const qualities = [1,2,3,4,5].map(n => element('img', {src:kit('extra','INK-HERO-QUALITY-' + n), class:'quality-sample', alt:'Phẩm chất ' + n}));
  grid.append(
    card('Khung, nút và phản hồi', element('div', {class:'samples'}, [
      artButton('Xem cửa sổ','PRIMARY',() => document.querySelector('#window').showModal()),
      artButton('Ra lệnh','COMBAT',event => {
        const animations = event.currentTarget.getAnimations();
        if(!matchMedia('(prefers-reduced-motion: reduce)').matches && !animations.length) {
          event.currentTarget.animate([{filter:'brightness(1)'},{filter:'brightness(1.3)'},{filter:'brightness(1)'}],280);
        }
        status.textContent = 'Studio đã nhận thao tác ra lệnh.';
      }),
      artButton('Đã khóa','SECONDARY',null,true),
    ]), status),
    card('Thanh tài nguyên và điều hướng',
      element('div',{class:'resource-list samples'},resources.map(([id,name]) =>
        element('span',{},[image(kit('hud','HUD-ICON-' + id)), name]))),
      element('div',{class:'samples'},[
        button('Thành trì',() => openPane('city')), button('Thế giới',() => openPane('world')),
        button('Kho vật phẩm',() => openPane('items')),
      ])),
    card('Tab và tooltip', element('div',{class:'samples'},tabs), tabStatus, element('div',{class:'samples'},tips)),
    card('Phẩm chất và ô trang bị',
      element('div',{class:'samples'},qualities),
      element('div',{class:'samples'},['EMPTY','SELECTED','LOCKED'].map(state =>
        element('img',{src:kit('extra','INK-SLOT-' + state),class:'quality-sample',alt:state}))))
  );
  stage.append(grid);
}

async function mockupStudio() {
  const {rows} = await layoutsRequest;
  heading('80 mockup U16', 'Bố cục đã khóa · Ảnh vẫn ở trạng thái duyệt trong catalogue');
  const search = searchInput('Tìm mã hoặc tên màn');
  const toolbar = element('div',{class:'toolbar'});
  const grid = element('div',{class:'screen-grid'});
  let index = 0;
  const prev = button('Trang trước', () => {index--;draw()});
  const next = button('Trang sau', () => {index++;draw()});
  const count = element('span',{role:'status'});
  function draw() {
    const term = search.value.trim().toLowerCase();
    const filtered = rows.filter(row => (row.id + ' ' + row.title + ' ' + row.fields.join(' ')).toLowerCase().includes(term));
    prev.disabled = index === 0;
    next.disabled = (index+1)*4 >= filtered.length;
    count.textContent = filtered.length ? `Trang ${index+1} / ${Math.ceil(filtered.length/4)} · ${filtered.length} màn` : 'Không tìm thấy màn';
    grid.replaceChildren(...filtered.slice(index*4,index*4+4).map(row =>
      element('a',{class:'screen-card',href:row.path,target:'_blank',rel:'noopener'},
        [image(row.path,row.id+' '+row.title),element('b',{},row.id+' · '+row.title)])));
  }
  search.oninput = () => {index=0;draw()};
  toolbar.append(search,prev,next,count);
  stage.append(toolbar,grid);
  draw();
}

async function cityStudio() {
  const [design,layout,manifest] = await Promise.all([
    json(art('city-master-landscape/CITY01_MASTER_REGISTRY.json')),
    json(art('city05-native-assembly/R4_ORGANIC_LAYOUT.json')),
    json(fromGame('assets/art09-buildings/manifest.json')),
  ]);
  heading('City Studio', 'CITY05 R4 · 27 điểm đặt và 9 khu vực · xem thử với artwork có trong repo');
  const {viewport,inspector,panel} = workspace();
  const scene = element('div',{class:'city-scene'});
  const type = select([['inner','Nội thành'],['outer','Ngoại thành']], 'Khu vực thành');
  const zones = select([], 'Phân khu');
  const mode = select([['r4','CITY05 R4'],['baseline','Neo ART13']], 'So sánh bố cục');
  const zoom = zoomOptions();
  const effects = check('Hiệu ứng môi trường',true);
  const shadows = check('Bóng tiếp đất',true);
  const tiles = new Map(design.buildings.map(b => [b.id,b]));
  let selected = 'citadel';
  let renderToken = 0;
  viewport.append(scene);
  stage.append(element('div',{class:'toolbar'},[type,zones,mode,zoom,effects,shadows]),panel);

  function inspect(lot, definition) {
    inspector.replaceChildren(element('h3',{},definition.name), description([
      ['Asset ID',definition.key],['Khu vực',definition.zone],['Ảnh gốc',manifest[lot.id].pixelSize.join(' × ')],
      ['Anchor X/Y',lot.anchor.join(', ')],['Footprint thiết kế',definition.rect.slice(2).join(' × ')],
      ['Rộng hiển thị',lot.width+' px'],['Lớp theo Y',lot.anchor[1]],['Tỷ lệ camera',zoom.value+'×'],
    ]));
    const preview = image(fromGame('assets/art09-buildings/' + lot.id + '.webp'));
    preview.className = 'city-inspector-art';
    inspector.append(preview);
  }
  function scale() {
    const fit = Math.min(viewport.clientWidth/1280, viewport.clientHeight/720);
    const z = Number(zoom.value)*fit;
    scene.style.transform = `translate(${(viewport.clientWidth-1280*z)/2}px,${(viewport.clientHeight-720*z)/2}px) scale(${z})`;
  }
  function populateZones() {
    zones.replaceChildren(element('option',{value:''},'Tất cả phân khu'),
      ...design.zones.filter(z => z.map===type.value).map(z => element('option',{value:z.id},z.id+' · '+z.name)));
  }
  function draw() {
    const token = ++renderToken;
    scene.replaceChildren();
    scene.style.backgroundImage = `url(${fromGame(type.value === 'inner' ? 'assets/art01-city-ground.svg' : 'assets/art01-outer-ground.svg')})`;
    const lots = layout[type.value].lots.map(lot => mode.value === 'r4' ? lot :
      {...lot,anchor:manifest[lot.id].foot,width:manifest[lot.id].display[0]});
    if (!lots.some(x=>x.id===selected)) selected=lots[0].id;
    for (const lot of lots.slice().sort((a,b)=>a.anchor[1]-b.anchor[1])) {
      const definition = tiles.get(lot.id);
      const active = selected === lot.id;
      const assetURL = fromGame('assets/art09-buildings/' + lot.id + '.webp');
      const artNode = image(assetURL,definition.name);
      const hit = button('',() => {selected=lot.id;draw()},{
        class:'city-lot', 'aria-label':definition.name,'aria-pressed':String(active),'data-building':lot.id
      });
      hit.append(artNode,element('span',{},definition.name));
      if (shadows.querySelector('input').checked) hit.prepend(element('i',{class:'city-shadow','aria-hidden':'true'}));
      if (zones.value && zones.value!==definition.zone) hit.style.opacity='.36';
      const [w,h] = manifest[lot.id].pixelSize;
      Object.assign(hit.style,{left:lot.anchor[0]+'px',top:lot.anchor[1]+'px',width:lot.width+'px',
        height:lot.width*h/w+'px',zIndex:String(lot.anchor[1])});
      scene.append(hit);
      if (active) {
        inspect(lot,definition);
        loadImage(assetURL).then(bitmap => {
          if(token===renderToken) inspector.querySelector('dl').append(...description([['Alpha',imgData(bitmap)[1]]]).children);
        }).catch(() => {});
      }
    }
    const fx = element('div',{class:'city-fx','aria-hidden':'true'});
    fx.style.zIndex = '1500';
    fx.append(element('i',{class:'mist'}));
    const emitters = type.value==='inner' ? [['foundry','smoke'],['altar','aura'],['market','lantern']] :
      [['farm','water'],['mine','smoke'],['grove','mist']];
    for (const [id,kind] of emitters) {
      const {anchor:[x,y]} = lots.find(lot=>lot.id===id);
      const mote = element('i',{class:kind});
      Object.assign(mote.style,{left:(x-27)+'px',top:(y-36)+'px'});
      fx.append(mote);
    }
    scene.append(fx);
    scale();
  }
  type.onchange = () => {populateZones();draw()};
  zones.onchange = () => {const zone = design.zones.find(z=>z.id===zones.value);if(zone)selected=zone.buildingIDs[0];draw()};
  mode.onchange = zoom.onchange = draw;
  toggle(effects,on=>viewport.classList.toggle('fx-off',!on));
  toggle(shadows,draw);
  zoom.value='1';populateZones();draw();
  const resize=new ResizeObserver(scale);
  resize.observe(viewport);
  return ()=>resize.disconnect();
}

function connectArtworkInput(input,status,onLoad,requiredAtlas) {
  let current=new Map();
  let disposed=false;
  const release=()=>{for(const entry of current.values()) URL.revokeObjectURL(entry.url)};
  input.onchange=async()=>{
    try {
      const files=[...input.files];
      const definition=files.find(file=>file.name==='manifest.json');
      if(!definition) throw new Error('Thư mục phải có manifest.json');
      const manifest=JSON.parse(await definition.text());
      if(disposed) return;
      if(manifest.schema!==1 || !Array.isArray(manifest.entries) || (requiredAtlas && manifest.atlas!==requiredAtlas)) {
        throw new Error('Manifest không đúng loại atlas cho Studio này.');
      }
      const byPath=new Map(files.map(file=>[file.webkitRelativePath,file]));
      const prefix=definition.webkitRelativePath.slice(0,-definition.name.length);
      const next=new Map();
      for(const entry of manifest.entries) {
        const file=byPath.get(prefix+entry.file);
        const key=entry.key+'/'+entry.role;
        if(!file || entry.anchor?.length!==2 || !Array.isArray(entry.appliesTo) || next.has(key)) {
          throw new Error('Lô atlas thiếu dữ liệu hoặc có liên kết trùng.');
        }
        next.set(key,{...entry,file});
      }
      release();
      current=new Map([...next].map(([key,entry])=>[key,{...entry,url:URL.createObjectURL(entry.file)}]));
      status.textContent=manifest.atlas+' · '+current.size+' ảnh chờ duyệt';
      onLoad(current);
    } catch(error) {status.textContent=error.message;}
  };
  return ()=>{disposed=true;release()};
}

async function worldStudio() {
  const [snapshot, map, world, territory, registry] = await Promise.all([
    json(art('art03-world-map-studio/D06_ART03_WORLD_SNAPSHOT.json')),
    import(new URL('src/map02-renderer.js',runtime)),
    import(new URL('src/d06-world.js',runtime)),
    import(new URL('src/territory-r5.js',runtime)),
    registryRequest,
  ]);
  const {MAP02_TILES, MAP02_WORLD, map02CellCenter, map02PickCell, map02Terrain,map02CityArt} = map;
  const groupKey = {capital:'CAPITAL',cities:'CITY',mountains:'MOUNTAIN',strongpoints:'STRONGPOINT',fields:'FIELD'};
  const sites = Object.entries(groupKey).flatMap(([group, namespace]) => snapshot[group].map(([id,name,col,row,w,h]) =>
    ({id,name,col,row,w,h,group,key:namespace+'/'+id})));
  const citySources = new Map(registry.rows.filter(row=>row.namespace==='CITY').map(row=>[row.key,row.existing[0]?.path]));
  const types = [['all','Tất cả'],['capital','Kinh đô'],['cities','Danh thành'],['mountains','Tiên Sơn'],
    ['strongpoints','Cứ điểm'],['fields','Đại trận']];
  heading('World Map Studio', 'MAP02 · 512 × 512 · 730 vị trí D06 theo snapshot');
  const {viewport,inspector,panel} = workspace();
  const type = select(types,'Loại địa điểm');
  const search = searchInput('Tên, tọa độ hoặc Asset ID');
  const choices = select([],'Vị trí');
  const zoom = zoomOptions();
  const footprint = check('Footprint',true);
  const worldFolder=element('input',{type:'file',webkitdirectory:'',hidden:'','aria-label':'Mở lô WORLD03'});
  const worldStatus=element('small',{role:'status'});
  const comparison=check('Xem artwork chờ duyệt');
  const worldDrafts=new Map();
  const ground = element('div',{class:'world-ground'});
  const pins = element('div',{class:'world-pins'});
  const outline = document.createElementNS('http://www.w3.org/2000/svg','svg');
  outline.classList.add('world-footprint');
  viewport.append(ground,pins,outline);
  stage.append(element('div',{class:'toolbar'},[type,search,choices,zoom,footprint,
    button('Mở WORLD03',()=>worldFolder.click()),worldFolder,comparison]),worldStatus,panel);
  const worldAsset = path => new URL(path, runtime).href;
  let site = sites.find(row => row.key==='CITY/250002');
  let origin, drawnAt, picked = null, drag = null;
  let cameraOffset={x:0,y:0};
  const centerCamera=()=>{cameraOffset={x:0,y:0};picked=null};
  const existing = (cell) => {
    if (cell.group==='capital') return map02CityArt(MAP02_TILES);
    if (cell.group==='cities') {
      const city = territory.territoryAt(cell.col,cell.row);
      const source = citySources.get(cell.key);
      return map02CityArt(MAP02_TILES,city?.mobileImage || (source && './'+source));
    }
    if (cell.group==='mountains') {
      const variants = ['linh','dai','dao','dong'].map(k=>MAP02_TILES.find(t=>t.role==='object-elfland-'+k)).filter(Boolean);
      if (variants.length) return variants[Number(cell.id)%variants.length].path;
      return MAP02_TILES.find(t=>t.role==='object-wonderland')?.path;
    }
    return '';
  };
  const project = (p,z) => ({x:(p.x-origin.x)*z,y:(p.y-origin.y)*z});
  function draw() {
    const center = map02CellCenter(site.col,site.row);
    const w=viewport.clientWidth,h=viewport.clientHeight,z=Number(zoom.value);
    const cameraX=Math.max(0,Math.min(MAP02_WORLD.width,center.x+cameraOffset.x));
    const cameraY=Math.max(0,Math.min(MAP02_WORLD.height,center.y+cameraOffset.y));
    cameraOffset={x:cameraX-center.x,y:cameraY-center.y};
    origin={x:cameraX-w/(2*z),y:cameraY-h/(2*z)};
    const bounds=world.d06ChunkBounds(cameraX,cameraY,w,h,z);
    const renderDraft=comparison.querySelector('input').checked;
    const localSites=sites.filter(s=>s.col>=bounds.left-1 && s.col<=bounds.right+1 && s.row>=bounds.top-2 && s.row<=bounds.bottom+2);
    const occupied=localSites.map(s=>({mapCol:s.col,mapRow:s.row}));
    ground.innerHTML=map02Terrain(MAP02_TILES,worldAsset,1,occupied,
      (col,row)=>territory.territoryAt(col,row),bounds);
    for (const layer of [ground,pins]) layer.style.transform=`translate(${-origin.x*z}px,${-origin.y*z}px) scale(${z})`;
    pins.replaceChildren();
    localSites.sort((a,b)=>a.row-b.row || a.col-b.col);
    for (const cell of localSites) {
      const pos=map02CellCenter(cell.col,cell.row);
      const draft=renderDraft && worldDrafts.get(cell.key);
      const resource=draft?.url || existing(cell);
      if (!resource) continue;
      const marker=button('',()=>{site=cell;centerCamera();choices.value=site.key;draw()},
        {class:'world-pin','aria-label':cell.name,'aria-pressed':String(cell===site),'data-site':cell.key});
      marker.style.left=pos.x+'px';marker.style.top=pos.y+'px';
      marker.style.setProperty('--sprite-w', Math.min(200,48+cell.w*24)+'px');
      marker.style.setProperty('--sprite-h',Math.min(150,44+cell.h*16)+'px');
      if (draft) {
        const [, , width,height]=draft.atlasRect;
        marker.style.translate='none';
        marker.style.transform=`translate(-${100*draft.anchor[0]/width}%,-${100*draft.anchor[1]/height}%)`;
        marker.style.setProperty('--sprite-h', Math.min(200,48+cell.w*24)*height/width+'px');
      }
      marker.append(image(draft ? resource : worldAsset(resource)),element('span',{},cell.name));
      pins.append(marker);
    }
    outline.replaceChildren();
    const shown = picked || site;
    if (footprint.querySelector('input').checked) for(let dy=0;dy<(shown.h || 1);dy++) {
      for(let dx=0;dx<(shown.w || 1);dx++) {
        const p=project(map02CellCenter(shown.col+dx,shown.row+dy),z);
        const halfW=MAP02_WORLD.tw*z/2,halfH=MAP02_WORLD.th*z/2;
        const polygon=document.createElementNS(outline.namespaceURI,'polygon');
        polygon.setAttribute('points',`${p.x},${p.y-halfH} ${p.x+halfW},${p.y} ${p.x},${p.y+halfH} ${p.x-halfW},${p.y}`);
        polygon.setAttribute('fill','#ddc38224'); polygon.setAttribute('stroke','#e9cb81');
        polygon.setAttribute('stroke-width','1'); outline.append(polygon);
      }
    }
    const sprite=existing(site);
    inspector.replaceChildren(element('h3',{},site.name),description([
      ['Asset ID',site.key],['Tọa độ D06',site.col+', '+site.row],['Footprint',site.w+' × '+site.h],
      ['Diamond','120 × 72'],['Anchor X/Y',center.x+', '+center.y],
      ['Scale',zoom.value+'×'],['Lớp theo Y',site.row],
      ['Ô vừa chọn',picked ? picked.col+', '+picked.row : '—'],
      ['Vị trí trong viewport',localSites.length],
      ['Sprite',renderDraft && worldDrafts.has(site.key) ? 'WORLD03 · chờ nghiệm thu' : sprite?.split('/').at(-1) || 'Chưa có tệp'],
    ]));
    if (!MAP02_TILES.length) inspector.append(element('p',{class:'muted'},'Mở Studio với đường dẫn tới bản Web đã build để xem atlas MAP02.'));
    const drawId = Symbol(site.key);
    drawnAt = drawId;
    const inspected = renderDraft && worldDrafts.has(site.key) ? worldDrafts.get(site.key).url : sprite && worldAsset(sprite);
    if (inspected) loadImage(inspected).then(bitmap => {
      if(drawnAt!==drawId || !viewport.isConnected) return;
      const [size,alpha]=imgData(bitmap);
      inspector.querySelector('dl').append(...description([['Ảnh gốc',size],['Alpha',alpha]]).children);
    }).catch(()=>{});
  }
  function filter() {
    const term=search.value.trim().toLowerCase();
    const results=sites.filter(s=>(type.value==='all'||s.group===type.value) &&
      (s.key+' '+s.name+' '+s.col+','+s.row).toLowerCase().includes(term));
    choices.replaceChildren(...results.map(s=>element('option',{value:s.key},s.name+' · '+s.col+','+s.row+' · '+String(s.id))));
    if (results.length && !results.includes(site)) site=results[0];
    choices.value=site.key; centerCamera(); draw();
  }
  viewport.onpointerdown=event=>{
    if(event.button!==0 || event.target.closest('button')) return;
    drag={x:event.clientX,y:event.clientY};
    viewport.setPointerCapture(event.pointerId);
  };
  viewport.onpointercancel=()=>{drag=null};
  let skipPick=false;
  viewport.onpointerup=event=>{
    if(!drag) return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y,z=Number(zoom.value);
    drag=null;
    if(Math.hypot(dx,dy)<5) return;
    cameraOffset={x:cameraOffset.x-dx/z,y:cameraOffset.y-dy/z};
    skipPick=true;
    setTimeout(()=>{skipPick=false},0);
    draw();
  };
  viewport.addEventListener('click',event=>{
    if(skipPick){skipPick=false;return}
    if (event.target.closest('button')) return;
    const rect=viewport.getBoundingClientRect(),z=Number(zoom.value);
    picked=map02PickCell((event.clientX-rect.left)/z+origin.x,(event.clientY-rect.top)/z+origin.y);
    draw();
  });
  choices.onchange=()=>{site=sites.find(s=>s.key===choices.value)||site;centerCamera();draw()};
  search.oninput=type.onchange=filter;
  zoom.value='1';zoom.onchange=draw;
  toggle(footprint,draw);
  toggle(comparison,draw);
  const reset=connectArtworkInput(worldFolder,worldStatus,entries=>{
    worldDrafts.clear();
    for(const entry of entries.values()) for(const id of entry.appliesTo) worldDrafts.set(id,entry);
    comparison.querySelector('input').checked=true;
    draw();
  },'WORLD03-R3');
  filter();
  const resize=new ResizeObserver(draw);
  resize.observe(viewport);
  return ()=>{resize.disconnect();reset()};
}

async function assetStudio(pane) {
  const {rows} = await registryRequest;
  const {viewport,inspector,panel} = workspace();
  const scopes = {
    heroes:['HERO','TROOP'],
    items:['ITEM','ARTIFACT','ARTIFACT_NODE','BUILDING','TECH','QUEST'],
    effects:['SKILL','ARTIFACT','ARTIFACT_NODE'],
  };
  const labels = {
    heroes:'Character & Military Studio', items:'Equipment & Item Studio', effects:'Skill & VFX Studio',
  };
  const scope = select(scopes[pane].map(id=>[id,id]),'Nhóm Asset ID');
  const search = searchInput('Tìm Asset ID hoặc tên');
  const choice = select([],'Asset ID');
  const backdrop = select([['neutral','Nền trung tính'],['city','Nền thành'],['battle','Nền chiến trường']],'Nền xem thử');
  const zoom = zoomOptions();
  const anchor = check('Anchor X/Y',true);
  const motion = check('Chuyển động',true);
  const importFolder = element('input',{type:'file',webkitdirectory:'', 'aria-label':'Mở thư mục atlas đã xử lý'});
  importFolder.hidden = true;
  const upload = button('Mở lô artwork',()=>importFolder.click());
  const status = element('small',{role:'status'});
  const originalCanvas = element('canvas',{width:560,height:420});
  const candidateCanvas = element('canvas',{width:560,height:420});
  const original = element('div',{class:'asset-view'},[element('small',{},'Asset đã liên kết'),originalCanvas]);
  const candidate = element('div',{class:'asset-view'},[element('small',{},'Xem trước'),element('i',{class:'asset-aura','aria-hidden':'true'}),candidateCanvas]);
  const vfxList = select([['bang235.webp','Va chạm'],['fire225.webp','Tia sáng'],['fire272.webp','Chiến kỹ'],['bang717r.webp','Linh khí']],'Hiệu ứng từ client');
  const atlasURL = new Map();
  let active = [];
  let drawn = 0;
  let effect;
  heading(labels[pane], 'Tra cứu registry theo ID · So sánh artwork trên nền game');
  viewport.append(element('div',{class:'asset-stage'},[original,candidate]));
  const tools = [scope,search,choice,backdrop,zoom,anchor,motion,upload,importFolder];
  if(pane==='effects') {
    effect=image(fromGame('assets/visual/assets/battle-fx/'+vfxList.value));
    effect.className='fx-sheet';
    candidate.append(effect);
    tools.push(vfxList);
  }
  stage.append(element('div',{class:'toolbar'},tools),status,panel);

  function paint(canvas,bitmap,anchorPos) {
    const ctx=canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if (!bitmap) return;
    const {naturalWidth:w,naturalHeight:h}=bitmap;
    const factor=Math.min(1,(canvas.width-46)/w,(canvas.height-44)/h)*Number(zoom.value);
    const ax=anchorPos?.[0]??w/2,ay=anchorPos?.[1]??h;
    const x=canvas.width/2-ax*factor,y=canvas.height*.83-ay*factor;
    ctx.drawImage(bitmap,x,y,w*factor,h*factor);
    if (!anchor.querySelector('input').checked || !anchorPos) return;
    const cx=x+ax*factor,cy=y+ay*factor;
    ctx.strokeStyle='#ffe5a1';ctx.lineWidth=2;ctx.beginPath();
    ctx.moveTo(cx-11,cy);ctx.lineTo(cx+11,cy);ctx.moveTo(cx,cy-11);ctx.lineTo(cx,cy+11);ctx.stroke();
  }

  async function draw() {
    const run=++drawn;
    original.dataset.backdrop = candidate.dataset.backdrop = backdrop.value;
    const row=active.find(r=>r.key===choice.value);
    if (!row) {
      paint(originalCanvas,null);paint(candidateCanvas,null);
      inspector.replaceChildren(element('p',{},'Không tìm thấy Asset ID.'));
      return;
    }
    const matches=[...atlasURL.values()].filter(item=>item.appliesTo.includes(row.key));
    const rowRoles = matches.map(item=>item.role);
    const role = select(rowRoles.map(id=>[id,id]),'Vai trò artwork');
    const selectedRole = candidate.dataset.role;
    const entry=matches.find(item=>item.role===selectedRole)||matches[0];
    const [base, replacement]=await Promise.all([
      loadImage(row.existing[0]?.path ? fromGame(row.existing[0].path) : null).catch(()=>null),
      loadImage(entry?.url).catch(()=>null),
    ]);
    if (run!==drawn || !viewport.isConnected) return;
    paint(originalCanvas,base);
    paint(candidateCanvas,replacement||base,entry?.anchor);
    candidate.querySelector('small').textContent=replacement?'Lô nhập · chờ duyệt':pane==='effects'?'Nguồn VFX và xem thử':'Cùng nội dung ở nền xem thử';
    const clip = pane==='effects' && !replacement;
    if (effect) {
      effect.hidden=!clip || !motion.querySelector('input').checked;
      candidateCanvas.hidden=clip;
    }
    const [size,alpha]=imgData(replacement||base);
    const output = replacement ? candidateCanvas : originalCanvas;
    inspector.replaceChildren(element('h3',{},row.name),description([
      ['Asset ID',row.key],['Vai trò',row.roles.join(', ') || '—'],['Ảnh gốc',size],['Alpha',alpha],
      ['Anchor X/Y',entry?.anchor.join(', ') || 'Chưa khai báo'],['Footprint',row.footprint ? row.footprint.w+' × '+row.footprint.h : '—'],
      ['Trạng thái',row.hold ? 'HOLD' : replacement ? 'Chờ nghiệm thu' : base ? 'Ứng viên tái sử dụng' : 'Chưa có tệp được liên kết'],
    ]));
    if (matches.length > 1) {
      role.value=entry.role;
      role.onchange=()=>{candidate.dataset.role=role.value;draw()};
      inspector.append(label('Vai trò',role));
    }
    if(base || replacement) inspector.append(button('Xuất ảnh xem trước',()=>saveCanvas(output,row.key.replaceAll('/','-')+'.png')));
  }

  function filter() {
    const term=search.value.trim().toLowerCase();
    active=rows.filter(r=>r.namespace===scope.value && (r.key+' '+r.name).toLowerCase().includes(term));
    const previous=choice.value;
    choice.replaceChildren(...active.map(r=>element('option',{value:r.key},r.id+' · '+r.name)));
    if(active.some(r=>r.key===previous)) choice.value=previous;
    status.textContent=active.length+' ID trong nhóm';
    draw();
  }
  const reset=connectArtworkInput(importFolder,status,entries=>{
    atlasURL.clear();
    for (const [key,entry] of entries) atlasURL.set(key,entry);
    draw();
  });
  toggle(motion,on=>{viewport.classList.toggle('fx-off',!on);draw()});
  toggle(anchor,draw);
  choice.onchange=backdrop.onchange=zoom.onchange=draw;
  vfxList.onchange=()=>{effect.src=fromGame('assets/visual/assets/battle-fx/'+vfxList.value);draw()};
  scope.onchange=search.oninput=filter;
  zoom.value='1';
  filter();
  return reset;
}

const panes = {
  ui:uiStudio, city:cityStudio, world:worldStudio,
  heroes:()=>assetStudio('heroes'), items:()=>assetStudio('items'), effects:()=>assetStudio('effects'),
  mockups:mockupStudio,
};
let transition=Promise.resolve(), cleanup;
function openPane(pane) {
  if (!Object.hasOwn(panes,pane)) pane='ui';
  transition=transition.then(async()=>{
    cleanup?.();
    cleanup=undefined;
    stage.replaceChildren();
    stage.dataset.pane=pane;
    for(const entry of nav.querySelectorAll('button')) {
      if(entry.dataset.pane===pane) entry.setAttribute('aria-current','page');
      else entry.removeAttribute('aria-current');
    }
    history.replaceState(null,'','#'+pane);
    try {cleanup=await panes[pane]();}
    catch(error) {
      stage.replaceChildren(element('p',{role:'alert'},'Không mở được Studio · '+error.message));
    }
  });
}
nav.onclick=event=>{
  const selected=event.target.closest('button[data-pane]');
  if(selected) openPane(selected.dataset.pane);
};
openPane(location.hash.slice(1));
