import { migrateSave } from './engine.js';
import { isolatedNativePreview } from './native-runtime.js';

const storeProfile = globalThis.__DACKY_COMBAT_PREVIEW__ ? 'combat-integration' : isolatedNativePreview ? 'native-preview' : 'mobile';
const DB_NAME = storeProfile==='mobile' ? 'dacky-mobile-local' : 'dacky-'+storeProfile+'-dev';
const DB_VERSION = 1;
const SAVE_KEY = 'campaign';
// Keep earned combat reports, including large old indented JSON exports.
const MAX_SAVE_FILE_BYTES = 64 * 1024 * 1024;
export const FALLBACK_KEY = 'dacky-'+storeProfile+'-save-v1';
// F01: ordering is storage metadata only, never part of the Save v4 payload.
// Keep the existing raw JSON key and legacy backups readable.
const CHECKPOINT_KEY=FALLBACK_KEY+'-checkpoints';
let lastCheckpoint=0,writeTail=Promise.resolve();
const validStamp=v=>Number.isSafeInteger(v)&&v>0;
const payloadClock=s=>Math.max(Number(s?.lastTickAt)||0,Number(s?.d08Runtime?.settledAt)||0);
// Torn-write detector, not an authentication mechanism.
function checkpointSignature(raw){
  let h=2166136261;
  for(let i=0;i<raw.length;i++)h=Math.imul(h^raw.charCodeAt(i),16777619);
  return raw.length+':'+(h>>>0);
}
function readCheckpointStamps(){
  try{const rows=JSON.parse(localStorage.getItem(CHECKPOINT_KEY)||'[]');return Array.isArray(rows)?rows.filter(r=>validStamp(r?.at)&&typeof r.signature==='string').slice(0,2):[];}
  catch{return [];}
}
function matchingStamp(raw,rows){
  if(typeof raw!=='string'||!rows.length)return 0;
  const signature=checkpointSignature(raw);
  return Math.max(0,...rows.filter(r=>r.signature===signature).map(r=>r.at));
}
function createCheckpoint(payload){
  const rows=readCheckpointStamps(),at=lastCheckpoint=Math.max(Date.now(),lastCheckpoint+1,...rows.map(r=>r.at+1));
  let fallbackSaved=false;
  try{
    const raw=JSON.stringify(payload),priorAt=matchingStamp(localStorage.getItem(FALLBACK_KEY),rows),prior=rows.find(r=>r.at===priorAt);
    // Write-ahead sidecar keeps the descriptor for the previous complete raw
    // value as well as the incoming one, so either value can survive a torn write.
    try{localStorage.setItem(CHECKPOINT_KEY,JSON.stringify([{at,signature:checkpointSignature(raw)},...(prior?[prior]:[])]));}
    catch(error){console.warn('Không ghi được thứ tự bản lưu dự phòng:',error.message);}
    localStorage.setItem(FALLBACK_KEY,raw);fallbackSaved=true;
  }catch(error){console.warn('Bản dự phòng localStorage không ghi được:',error.message);}
  return {at,fallbackSaved};
}
export function checkpointGame(state){return createCheckpoint(state).fallbackSaved;}
function enqueueDatabaseWrite(operation){const job=writeTail.then(operation);writeTail=job.catch(()=>{});return job;}

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!globalThis.indexedDB) return reject(new Error('IndexedDB không khả dụng.'));
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('saves')) db.createObjectStore('saves', { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Không mở được IndexedDB.'));
    request.onblocked = () => reject(new Error('Một tab khác đang nâng cấp kho lưu game.'));
  });
}

async function databaseRequest(mode, operation) {
  const db = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('saves', mode);
      const store = tx.objectStore('saves');
      let request;
      try { request = operation(store); } catch (error) { reject(error); return; }
      tx.oncomplete = () => resolve(request?.result);
      tx.onerror = () => reject(tx.error || request?.error || new Error('Giao dịch lưu thất bại.'));
      tx.onabort = () => reject(tx.error || new Error('Giao dịch lưu bị hủy.'));
    });
  } finally { db.close(); }
}

// Rollback archive is not an active save. Keep one original payload per account.
async function preserveHeroV1Rollback(payload,raw=null){
  if(!payload||payload.heroMechanicsRevision===2||!payload.heroes?.length)return;
  const id='hero-v1-rollback:'+String(payload.profile?.createdAt??'legacy'),key=FALLBACK_KEY+'-'+id;
  const bytes=raw??JSON.stringify(payload);
  let saved=false;
  try{if(localStorage.getItem(key)===null)localStorage.setItem(key,bytes);saved=true;}catch{}
  if(!saved)try{const old=await databaseRequest('readonly',store=>store.get(id));if(!old)await databaseRequest('readwrite',store=>store.put({id,raw:bytes,rollback:true}));saved=true;}catch{}
  if(!saved)throw Error('Không thể bảo toàn bản lưu trước HERO V2; chưa chuyển đổi.');
}
export async function loadGame(){
  let primary=null,backup=null,backupAt=0;
  try{primary=await databaseRequest('readonly',store=>store.get(SAVE_KEY));}
  catch(error){console.info('Dùng bản lưu dự phòng cục bộ:',error.message);}
  try{const raw=localStorage.getItem(FALLBACK_KEY);if(raw){backup=JSON.parse(raw);backupAt=matchingStamp(raw,readCheckpointStamps());}}
  catch(error){console.warn('Không đọc được bản lưu dự phòng:',error.message);}
  const primaryAt=validStamp(primary?.savedAt)?primary.savedAt:0;
  lastCheckpoint=Math.max(lastCheckpoint,primaryAt,backupAt);
  // Verified checkpoints handle same-tick updates and deliberate older imports.
  // Unstamped legacy saves use strictly newer engine time; ties prefer IDB.
  const backupFirst=backupAt?backupAt>primaryAt:payloadClock(backup)>payloadClock(primary?.payload);
  const candidates=backupFirst?[backup,primary?.payload]:[primary?.payload,backup];
  let failure=null;
  for(const candidate of candidates)if(candidate!==null&&candidate!==undefined){
    try{await preserveHeroV1Rollback(candidate,candidate===backup?localStorage.getItem(FALLBACK_KEY):null);return migrateSave(candidate);}
    catch(error){failure=error;console.warn('Bản lưu không hợp lệ:',error.message);}
  }
  if(failure)throw failure;
  return null;
}
export async function saveGame(state){
  await preserveHeroV1Rollback(state);const payload=migrateSave(state),{at,fallbackSaved}=createCheckpoint(payload);
  try{await enqueueDatabaseWrite(()=>databaseRequest('readwrite',store=>store.put({id:SAVE_KEY,payload,savedAt:at})));}
  catch(error){const failure=new Error(error.message||'Không lưu được IndexedDB.',{cause:error});failure.fallbackSaved=fallbackSaved;throw failure;}
  return payload;
}

export function exportSave(state) {
  const payload = migrateSave(state);
  const body = JSON.stringify({ format: 'dacky-mobile-save', version: 1, exportedAt: new Date().toISOString(), save: payload });
  return new Blob([body], { type: 'application/json' });
}

// 00.06: archive and replace the active campaign in ONE IndexedDB transaction.
// No erase, no overwrite of older archives; Save v4 envelope remains unchanged.
const CAMPAIGN_ARCHIVE_PREFIX='campaign-archive:';
export async function archiveAndStartCampaign(previous,next){
  const blob=exportSave(previous);
  if(blob.size>MAX_SAVE_FILE_BYTES)throw Error('Bản sao lưu vượt giới hạn nhập 64 MiB; chưa tạo cơ đồ mới.');
  const raw=await blob.text(),payload=migrateSave(next);
  const id=CAMPAIGN_ARCHIVE_PREFIX+(globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2));
  const archivedAt=Date.now(),archive={id,raw,name:previous.profile.name,archivedAt};
  await enqueueDatabaseWrite(async()=>{
    const at=lastCheckpoint=Math.max(Date.now(),lastCheckpoint+1,...readCheckpointStamps().map(r=>r.at+1));
    await databaseRequest('readwrite',store=>{
      store.add(archive);
      return store.put({id:SAVE_KEY,payload,savedAt:at});
    });
    // The primary is already committed; fallback is best-effort, as in F01.
    createCheckpoint(payload);
  });
  return payload;
}
export async function campaignArchives(){
  const rows=await databaseRequest('readonly',store=>store.getAll());
  return rows.filter(row=>row.id?.startsWith(CAMPAIGN_ARCHIVE_PREFIX)&&typeof row.raw==='string')
    .sort((a,b)=>b.archivedAt-a.archivedAt||b.id.localeCompare(a.id));
}

export async function importSaveFile(file) {
  if (!file || !file.size || file.size > MAX_SAVE_FILE_BYTES) throw new Error('Tệp lưu trống hoặc lớn hơn giới hạn 64 MiB.');
  const data = JSON.parse(await file.text());
  if (data.format !== 'dacky-mobile-save' || !data.save) throw new Error('Đây không phải tệp lưu Dacky Mobile hợp lệ.');
  await preserveHeroV1Rollback(data.save);return migrateSave(data.save);
}

export async function eraseLocalSave() {
  localStorage.removeItem(FALLBACK_KEY);
  localStorage.removeItem(CHECKPOINT_KEY);
  try { await enqueueDatabaseWrite(()=>databaseRequest('readwrite',store=>store.delete(SAVE_KEY))); } catch(error){console.warn(error);}
}
