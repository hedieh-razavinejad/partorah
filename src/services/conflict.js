/* «بک‌اند» ساختگی: داده در مرورگر می‌ماند؛ در پروژهٔ واقعی با API جایگزین می‌شود.
   تداخل زمانی: کلاس هفتگی، امتحان، رویداد (تک‌بار یا سالانه) و جلسهٔ یادگیری.
   رخدادهای تکراری دقیقاً با همان قاعدهٔ recurrence.js (که تقویم هم می‌خواند) سنجیده می‌شوند.
   تاریخ‌های گذشته با رخدادهای تکرارشونده مقایسه نمی‌شوند (ویرایش سابقه نباید قفل شود). */
import { DAY_NAMES, todayIso, addDays, toMin, fromMin, fa, J } from '../utils/date.js'
import { fail } from '../utils/errors.js'
import { isValidTime } from '../utils/validation.js'
import { MIDNIGHT_MESSAGE } from '../utils/validation.js'
import { db } from './db.js'
import { titleOf } from './records.js'
import { occursOn, weeklyRule, yearlyRule } from './recurrence.js'

const HORIZON_DAYS=800;
const okTimes=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&a<b&&b<=1440;

export function timedEntries(){
  const out=[],push=o=>{if(okTimes(o.s,o.e))out.push(o)};
  db.classes.forEach(c=>{if(isValidTime(c.start)&&isValidTime(c.end))push({key:'classes:'+c.id,...weeklyRule(c),s:toMin(c.start),e:toMin(c.end),label:'کلاس '+titleOf('courses',c.courseId)})});
  db.exams.forEach(x=>{if(x.start&&isValidTime(x.start))push({key:'exams:'+x.id,kind:'date',date:x.date,s:toMin(x.start),e:toMin(x.start)+Number(x.duration),label:x.title})});
  db.events.forEach(v=>{if(v.start&&v.end&&v.status!=='cancelled'&&isValidTime(v.start)&&isValidTime(v.end))push({key:'events:'+v.id,...(v.yearly==='1'?yearlyRule(v):{kind:'date',date:v.date}),s:toMin(v.start),e:toMin(v.end),label:v.title})});
  db.learning.forEach(l=>(l.sessions||[]).forEach(s=>{if(isValidTime(s.start))push({key:'session:'+s.id,kind:'date',date:s.date,s:toMin(s.start),e:toMin(s.start)+Number(s.duration),label:'جلسهٔ '+l.title})}));
  return out;
}
function sameOccurrence(a,b,today){
  if(a.kind==='date'&&b.kind==='date')return a.date===b.date;
  if(a.kind==='date'||b.kind==='date'){const d=a.kind==='date'?a:b,r=a.kind==='date'?b:a;return d.date>=today&&occursOn(r,d.date)}
  /* هر دو تکرارشونده: از بزرگ‌ترین «شروع» تا کوچک‌ترین «پایان» (حداکثر HORIZON_DAYS روز) بررسی می‌شود */
  const start=[today,a.from||'',b.from||''].sort().pop(),limit=addDays(start,HORIZON_DAYS);
  const end=[a.until||'9999-12-31',b.until||'9999-12-31',limit].sort()[0];
  for(let day=start;day<=end;day=addDays(day,1))if(occursOn(a,day)&&occursOn(b,day))return true;
  return false;
}
/* x: {key, kind, ..., s, e} — زمان نامعتبر یا NaN هرگز از بررسی عبور نمی‌کند */
export function checkConflict(x){
  if(!okTimes(x.s,x.e))throw fail(422,'VAL-03',MIDNIGHT_MESSAGE,'end');
  const today=todayIso();
  const hits=timedEntries().filter(o=>o.key!==x.key&&x.s<o.e&&o.s<x.e&&sameOccurrence(x,o,today));
  if(!hits.length)return;
  const when=h=>h.kind==='weekly'?DAY_NAMES[h.day]:h.kind==='yearly'?'هر سال '+J.short(h.date):J.short(h.date);
  const text=hits.map(h=>'«'+h.label+'» ('+when(h)+'، '+fa(fromMin(h.s))+' تا '+fa(fromMin(h.e))+')').join('، ');
  throw fail(409,hits.length>1?'CNF-02':x.kind==='weekly'?'CNF-03':'CNF-01','این زمان با '+(hits.length>1?fa(hits.length)+' فعالیت دیگر: ':'')+text+' هم‌زمان است. زمان دیگری انتخاب کنید.','start');
}
