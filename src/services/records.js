/* «بک‌اند» ساختگی: داده در مرورگر می‌ماند؛ در پروژهٔ واقعی با API جایگزین می‌شود.
   این ماژول منطق Adapter محلی است؛ صفحه‌ها از طریق repositories به آن می‌رسند.
   Create و Update کاملاً جدا هستند: update برای شناسهٔ ناموجود خطای ۴۰۴ می‌دهد و هیچ چیزی ثبت نمی‌کند. */
import { todayIso } from '../utils/date.js'
import { fail } from '../utils/errors.js'
import { checkDates, checkTimeRange, checkStartDuration, checkTime } from '../utils/validation.js'
import { db, mutate } from './db.js'
import { checkConflict } from './conflict.js'
import { weeklyRule, yearlyRule } from './recurrence.js'

export const find=(table,id)=>(db[table]||[]).find(r=>r.id===Number(id));
export const titleOf=(table,id)=>(find(table,id)||{}).title||'';
export const sourceOf=ref=>{if(!ref)return null;const [table,id]=ref.split(':');return{table,id:Number(id),row:find(table,id)}};
const notFound=(what='مورد')=>fail(404,'DATA','این '+what+' دیگر وجود ندارد.');
const must=(table,id)=>{if(!db[table])throw fail(400,'DATA','جدول ناشناخته: '+table);const r=find(table,id);if(!r)throw notFound();return r};

export function validate(table,r,id){
  checkDates(r);
  if(table==='courses'&&db.courses.some(c=>c.id!==id&&c.title.trim()===r.title.trim()))throw fail(422,'VAL','این درس را قبلاً ثبت کرده‌اید.','title');
  if(r.startDate&&r.due&&r.due<r.startDate)throw fail(422,'VAL-03','تاریخ پایان قبل از تاریخ شروع است.','due');
  if(table==='classes'){
    if(r.from&&r.until&&r.until<r.from)throw fail(422,'VAL-03','پایان تکرار قبل از شروع تکرار است.','until');
    const {s,e}=checkTimeRange(r.start,r.end);
    checkConflict({key:'classes:'+id,...weeklyRule(r),s,e});
  }
  if(table==='exams'&&r.start){
    const {s,e}=checkStartDuration(r.start,r.duration);
    checkConflict({key:'exams:'+id,kind:'date',date:r.date,s,e});
  }
  if(table==='assignments'&&r.dueTime)checkTime(r.dueTime,'ساعت مهلت','dueTime');
  if(table==='events'){
    if(r.start&&!r.end)throw fail(422,'VAL','ساعت پایان را هم وارد کنید.','end');
    if(r.end&&!r.start)throw fail(422,'VAL','ساعت شروع را هم وارد کنید.','start');
    if(r.start){
      const {s,e}=checkTimeRange(r.start,r.end);
      if(r.status!=='cancelled')checkConflict({key:'events:'+id,...(r.yearly==='1'?yearlyRule(r):{kind:'date',date:r.date}),s,e});
    }
  }
  if(table==='resources'){
    if(!r.url&&!r.file)throw fail(422,'VAL','فایل یا لینک را وارد کنید.','url');
    if(r.url&&!/^https?:\/\/\S+$/i.test(r.url))throw fail(422,'VAL','لینک باید با http یا https شروع شود.','url');
  }
  if(table==='learning'&&r.domain==='academic'&&!r.courseId)throw fail(422,'VAL','درس مرتبط الزامی است.','courseId');
}

/* ---- Create / Update / Patch / Remove ---- */
export function createRecord(table,data){
  if(!db[table])throw fail(400,'DATA','جدول ناشناخته: '+table);
  validate(table,data,undefined);
  return mutate(()=>{
    const now=new Date().toISOString(),id=db.nextId++;
    db[table].push({archivedAt:null,...data,id,createdAt:now,updatedAt:now});
    return id;
  });
}
export function updateRecord(table,id,data){
  const old=must(table,id);
  validate(table,{...old,...data},old.id);
  return mutate(()=>{
    const i=db[table].findIndex(r=>r.id===old.id);
    db[table][i]={...old,...data,id:old.id,createdAt:old.createdAt,updatedAt:new Date().toISOString()};
    return old.id;
  });
}
/* تغییر جزئی (مثل وضعیت انجام‌شده): بدون بررسی تداخل، فقط تاریخ‌ها معتبر باشند */
export function patchRecord(table,id,partial){
  const old=must(table,id);
  checkDates(partial);
  return mutate(()=>{
    Object.assign(old,partial,{id:old.id,updatedAt:new Date().toISOString()});
    return old.id;
  });
}
export function removeRecord(table,id){
  const old=must(table,id);id=old.id;
  mutate(()=>{
    db[table]=db[table].filter(r=>r.id!==id);
    if(table!=='entries')db.entries=(db.entries||[]).filter(e=>!(e.ownerTable===table&&e.ownerId===id));
    if(table==='courses'){['classes','exams','assignments'].forEach(t=>db[t]=db[t].filter(r=>r.courseId!==id));['projects','resources','learning'].forEach(t=>db[t].forEach(r=>{if(r.courseId===id)r.courseId=''}))}
    if(table==='projects'){db.tasks.forEach(r=>{if(r.projectId===id)r.projectId=''});['resources','skills'].forEach(t=>db[t].forEach(r=>{if(r.projectId===id)r.projectId=''}))}
    if(table==='skills')['resources','learning'].forEach(t=>db[t].forEach(r=>{if(r.skillId===id)r.skillId=''}));
  });
}

/* ---- جلسه و سؤال (فرزندان مورد یادگیری) ---- */
const LISTS={sessions:'جلسه',questions:'سؤال'};
const parent=id=>{const l=find('learning',id);if(!l)throw notFound('مورد یادگیری');return l};
const child=(l,list,id)=>{if(!LISTS[list])throw fail(400,'DATA','فهرست ناشناخته: '+list);const c=(l[list]||[]).find(x=>x.id===Number(id));if(!c)throw notFound(LISTS[list]);return c};
function validateSession(s,id){
  if(!s||typeof s!=='object')throw fail(422,'VAL','اطلاعات جلسه ناقص است.');
  checkDates(s,['date']);
  if(!s.date)throw fail(422,'VAL-01','«تاریخ» را وارد کنید.','date');
  const {s:a,e:b}=checkStartDuration(s.start,s.duration);
  checkConflict({key:'session:'+id,kind:'date',date:s.date,s:a,e:b});
}
const questionRow=q=>({...q,status:q.answer&&q.answer.trim()?'answered':'open'});
function validateQuestion(q){if(!q||!String(q.text||'').trim())throw fail(422,'VAL','متن سؤال خالی است.','text')}
export function createChild(learningId,list,data){
  const l=parent(learningId);
  if(!LISTS[list])throw fail(400,'DATA','فهرست ناشناخته: '+list);
  list==='sessions'?validateSession(data,undefined):validateQuestion(data);
  return mutate(()=>{const id=db.nextId++,row=list==='questions'?questionRow({...data,id}):{...data,id};(l[list]=l[list]||[]).push(row);return id});
}
export function updateChild(learningId,list,id,data){
  const l=parent(learningId),old=child(l,list,id);
  const merged={...old,...data};
  list==='sessions'?validateSession(merged,old.id):validateQuestion(merged);
  return mutate(()=>{const i=l[list].findIndex(x=>x.id===old.id);l[list][i]=list==='questions'?questionRow({...merged,id:old.id}):{...merged,id:old.id};return old.id});
}
export function patchChild(learningId,list,id,partial){
  const l=parent(learningId),old=child(l,list,id);
  return mutate(()=>{Object.assign(old,partial,{id:old.id});return old.id});
}
export function removeChild(learningId,list,id){
  const l=parent(learningId),old=child(l,list,id);
  mutate(()=>{l[list]=l[list].filter(x=>x.id!==old.id)});
}
export const pastWarning=date=>date<todayIso()?'ذخیره شد. توجه: این زمان گذشته است.':'';
