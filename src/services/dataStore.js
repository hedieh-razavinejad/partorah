/* دسترسی خواندنی به داده برای صفحه‌ها و سرویس‌ها (صفحه‌ها db را import نمی‌کنند).
   حالت local: همان دادهٔ محلی. حالت api: حافظهٔ نهان که با hydrate() از Adapter پر و بعد از هر نوشتن تازه می‌شود. */
import { db } from './db.js'
import { emptyData } from './seed.js'
import { TABLES } from '../constants/app.js'
import { dataMode } from './config.js'
import { getDataAdapter, onDataChanged } from './repositories/index.js'

let remote=null,hydrated=false;
export const isRemote=()=>dataMode()==='api';
export const data=()=>{if(!isRemote())return db;if(!remote)remote=emptyData();return remote};
export const isHydrated=()=>!isRemote()||hydrated;
export const tableRows=table=>data()[table]||[];
export const findRow=(table,id)=>tableRows(table).find(r=>String(r.id)===String(id));
export const titleOf=(table,id)=>(findRow(table,id)||{}).title||'';
export const sourceOf=ref=>{if(!ref)return null;const [table,id]=ref.split(':');return{table,id:Number(id),row:findRow(table,id)}};
export const getSettings=()=>data().settings;
export const getDayColors=()=>data().dayColors||{};

export async function hydrate(){
  if(!isRemote())return;
  const ad=getDataAdapter(),next=emptyData();
  await Promise.all(TABLES.map(async t=>{next[t]=await ad.getAll(t)}));
  next.settings={...next.settings,...(await ad.getSettings())};
  next.dayColors=await ad.getDayColors();
  remote=next;hydrated=true;
}
export async function refresh(scope){
  if(!isRemote()||!hydrated)return;
  const ad=getDataAdapter();
  if(scope==='settings')remote.settings={...remote.settings,...(await ad.getSettings())};
  else if(scope==='dayColors')remote.dayColors=await ad.getDayColors();
  else if(TABLES.includes(scope))remote[scope]=await ad.getAll(scope);
}
export const clearRemote=()=>{remote=null;hydrated=false};
onDataChanged(refresh);
