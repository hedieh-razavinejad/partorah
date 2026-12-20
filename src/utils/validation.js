/* اعتبارسنجی مشترک تاریخ و ساعت (یک محل برای همهٔ فرم‌ها و سرویس‌ها)
   سیاست نیمه‌شب (MVP): فعالیتی که از ۲۴:۰۰ عبور کند پشتیبانی نمی‌شود و با پیام روشن رد می‌شود. */
import { fail } from './errors.js'
import { toMin } from './date.js'

export const MIDNIGHT_MESSAGE='ساعت پایان باید بعد از ساعت شروع و در همان روز باشد. فعالیت‌هایی که از نیمه‌شب عبور می‌کنند در این نسخه پشتیبانی نمی‌شوند؛ آن را به دو بخش تقسیم کنید.';
export const isValidTime=v=>typeof v==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v);
export const isValidIso=v=>{
  if(typeof v!=='string'||!/^\d{4}-\d\d-\d\d$/.test(v))return false;
  const [y,m,d]=v.split('-').map(Number),x=new Date(Date.UTC(y,m-1,d));
  return y>=1900&&y<=2200&&x.getUTCFullYear()===y&&x.getUTCMonth()===m-1&&x.getUTCDate()===d;
};
const DATE_LABELS={date:'تاریخ',due:'مهلت',startDate:'تاریخ شروع',until:'تاریخ پایان تکرار',from:'تاریخ شروع تکرار'};
/* هر کلید تاریخیِ پرشده باید تاریخ واقعی باشد */
export function checkDates(r,keys=Object.keys(DATE_LABELS)){
  keys.forEach(k=>{const v=r[k];if(v===undefined||v===null||v==='')return;
    if(!isValidIso(v))throw fail(422,'VAL-04','«'+(DATE_LABELS[k]||k)+'» معتبر نیست.',k)});
}
export function checkTime(value,label,field){
  if(!isValidTime(value))throw fail(422,'VAL-05','«'+label+'» معتبر نیست (قالب ۲۴ ساعته، مثل ۱۴:۳۰).',field);
}
/* بازهٔ شروع/پایان در یک روز */
export function checkTimeRange(start,end){
  checkTime(start,'ساعت شروع','start');checkTime(end,'ساعت پایان','end');
  if(toMin(end)<=toMin(start))throw fail(422,'VAL-03',MIDNIGHT_MESSAGE,'end');
  return{s:toMin(start),e:toMin(end)};
}
/* شروع + مدت (دقیقه) */
export function checkStartDuration(start,duration,field='duration'){
  checkTime(start,'ساعت شروع','start');
  const n=Number(duration);
  if(!Number.isFinite(n)||n<=0)throw fail(422,'VAL','مدت باید عدد مثبت باشد.',field);
  const s=toMin(start);
  if(s+n>1440)throw fail(422,'VAL-03',MIDNIGHT_MESSAGE,field);
  return{s,e:s+n};
}
