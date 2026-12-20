/* پیشرفت هر حوزه (داشبورد). فرمول یکسان و قابل‌توضیح:
     درصد = انجام‌شده ÷ کل × ۱۰۰ (گرد‌شده)؛ کل = تعداد مواردی که در فهرست زیر هستند، هر مورد فقط یک‌بار.
   موارد حساب‌شده (فقط مواردی که در مدل داده «وضعیت انجام» دارند):
     تحصیلی: تکالیف، امتحان‌ها، پروژه‌های درسی، موردهای برنامهٔ مطالعه
     کاری:  وظایف، پروژه‌های کاری، موردهای برنامهٔ یادگیری
     شخصی: کارهای شخصی
   «انجام‌شده»: تکلیف/وظیفه/امتحان/مورد یادگیری = done ؛ پروژه = done یا delivered.
   موارد بایگانی‌شده حساب نمی‌شوند. رویداد، کلاس و مهارت حساب نمی‌شوند (معنای «انجام‌شدن» روشنی ندارند). */
import { tableRows } from './dataStore.js'

const SOURCES={
  academic:[['assignments',()=>true,['done']],['exams',()=>true,['done']],['projects',r=>r.domain==='academic',['done','delivered']],['learning',r=>r.domain==='academic',['done']]],
  work:[['tasks',r=>r.domain==='work',['done']],['projects',r=>r.domain==='work',['done','delivered']],['learning',r=>r.domain==='work',['done']]],
  personal:[['tasks',r=>r.domain==='personal',['done']]]
};
export function areaProgress(domain){
  let total=0,done=0;
  (SOURCES[domain]||[]).forEach(([table,match,doneStatuses])=>{
    tableRows(table).filter(r=>!r.archivedAt&&match(r)).forEach(r=>{total++;if(doneStatuses.includes(r.status))done++});
  });
  return{total,done,open:total-done,pct:total?Math.round(done*100/total):0};
}
