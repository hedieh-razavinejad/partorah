/* «بک‌اند» ساختگی: داده در مرورگر می‌ماند؛ در پروژهٔ واقعی با API جایگزین می‌شود.
   این ماژول فقط توسط Adapter محلی، احراز هویت دمو و dataStore استفاده می‌شود؛ صفحه‌ها مستقیم آن را import نمی‌کنند. */
import { todayIso } from '../utils/date.js'
import { KEY, ADMIN_PHONE, TABLES, DEFAULT_CATEGORIES, DEMO_PHONE } from '../constants/app.js'
import { load, stash } from './storage.js'
import { emptyData, sampleData } from './seed.js'

export let users=load(KEY+'-users')||[
  {phone:DEMO_PHONE,name:'کاربر آزمایشی',email:'',blocked:false,joined:todayIso(),role:'user',plan:'free'},
  {phone:ADMIN_PHONE,name:'مدیر محصول',email:'',blocked:false,joined:todayIso(),role:'admin',plan:'free'}];
export let session=load(KEY+'-session');
export let db=emptyData();
export const saveUsers=()=>stash(KEY+'-users',users);
export const persist=()=>{if(session)stash(KEY+'-data-'+session.phone,db)};
const clone=v=>JSON.parse(JSON.stringify(v));
/* هر تغییر داده: اگر ذخیره شکست بخورد، حافظه به حالت قبل برمی‌گردد و خطا بالا می‌رود (موفقیت کاذب نداریم) */
export function mutate(fn){
  const before=clone(db);
  try{const r=fn();persist();return r}
  catch(e){db=before;throw e}
}
export function mutateUsers(fn){
  const before=clone(users);
  try{const r=fn();saveUsers();return r}
  catch(e){users=before;throw e}
}
export function openData(){
  if(!session){db=emptyData();return}
  db=load(KEY+'-data-'+session.phone)||(session.phone===DEMO_PHONE?sampleData():emptyData());
}
/* مهاجرت داده‌های نسخهٔ قبل */
export function upgrade(){
  db.settings=db.settings||{};
  TABLES.forEach(t=>db[t]=db[t]||[]);db.dayColors=db.dayColors||{};
  if(db.settings.v!==3){db.settings.calendarView='month';db.settings.v=3}
  if(!db.settings.categories)db.settings.categories=DEFAULT_CATEGORIES.slice();
  if(!db.settings.custom)db.settings.custom={};
}
export const currentUser=()=>session&&users.find(u=>u.phone===session.phone);

/* متغیرهای export شده را فقط همین ماژول می‌تواند عوض کند */
export function setDb(value){db=value}
export function setUsers(value){users=value;saveUsers()}
export function setSession(value){stash(KEY+'-session',value);session=value}
/* خروج باید همیشه کار کند، حتی اگر ذخیره‌سازی در دسترس نباشد */
export function clearSession(){try{stash(KEY+'-session',null)}catch {}session=null}

openData();
upgrade();
if(session&&!currentUser()){session=null;db=emptyData()}
