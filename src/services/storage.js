/* «بک‌اند» ساختگی: داده در مرورگر می‌ماند؛ در پروژهٔ واقعی با API جایگزین می‌شود.
   قرارداد: load → مقدار یا null (نبودن/خراب‌بودن)، stash/drop → در صورت شکست خطای STORAGE_* می‌اندازند. */
import { fail } from '../utils/errors.js'

export const toStorageError=e=>{
  const name=e&&e.name;
  if(name==='QuotaExceededError'||name==='NS_ERROR_DOM_QUOTA_REACHED'||(e&&(e.code===22||e.code===1014)))
    return fail(507,'STORAGE_QUOTA','حافظهٔ مرورگر پر است و تغییرات ذخیره نشد. مقداری از داده‌ها (مثلاً تصویر پروفایل) را حذف کنید.');
  if(name==='SecurityError')
    return fail(403,'STORAGE_DENIED','مرورگر اجازهٔ ذخیره‌سازی نمی‌دهد (مثلاً حالت خصوصی). تغییرات ذخیره نشد.');
  return fail(500,'STORAGE_ERROR','ذخیره در مرورگر انجام نشد.');
};
/* داده‌ای که خراب است پاک نمی‌شود؛ نسخهٔ خام زیر کلید «k-corrupt» نگه داشته می‌شود */
export const load=k=>{
  let raw=null;
  try{raw=localStorage.getItem(k)}catch {return null}
  if(raw===null||raw===undefined)return null;
  try{return JSON.parse(raw)}
  catch {try{localStorage.setItem(k+'-corrupt',raw)}catch {}return null}
};
export const stash=(k,v)=>{
  try{localStorage.setItem(k,JSON.stringify(v))}
  catch(e){throw toStorageError(e)}
};
export const drop=k=>{
  try{localStorage.removeItem(k)}
  catch(e){throw toStorageError(e)}
};
/* برای لاگ‌ها: شکست ذخیرهٔ لاگ نباید عملیات اصلی را خراب کند */
export const stashQuiet=(k,v)=>{try{stash(k,v);return true}catch {return false}};
