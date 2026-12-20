/* «برنامه من»: ترکیب فعالیت‌های سه حوزه در یک فهرست. فقط می‌خواند (dataStore)؛ نوشتن از راه repositories.
   رخدادهای تکرارشونده با recurrence.js محاسبه می‌شوند (همان منطق بررسی تداخل). */
import { addDays, todayIso, toMin, fromMin } from '../utils/date.js'
import { fail } from '../utils/errors.js'
import { data, findRow, getSettings } from './dataStore.js'
import { occursOn, weeklyRule, yearlyRule } from './recurrence.js'
import { repositoryFor, sessionRepository } from './repositories/index.js'

export const DONE={exams:['done'],assignments:['done'],projects:['done','delivered'],tasks:['done'],events:['done','cancelled']};
export const isDone=(table,r)=>(DONE[table]||[]).includes(r.status);
export function planItems(from,to){
  const out=[],db=data();
  const add=(table,r,type,domain,date,start,end,extra)=>{if(date&&date>=from&&date<=to)out.push({key:table+':'+r.id+':'+date,table,id:r.id,type,domain,title:r.title,date,start:start||null,end:end||null,done:isDone(table,r),priority:r.priority||'',tint:r.color||'',place:r.place||'',color:'',checkable:!!DONE[table],...extra})};
  const rules=db.classes.map(c=>({c,rule:weeklyRule(c)}));
  if(rules.length)for(let d=from;d<=to;d=addDays(d,1))rules.forEach(({c,rule})=>{if(occursOn(rule,d)){const course=findRow('courses',c.courseId)||{};add('classes',c,'class','academic',d,c.start,c.end,{title:course.title,color:course.color,place:c.place})}});
  db.exams.forEach(x=>add('exams',x,'exam','academic',x.date,x.start,x.start?fromMin(toMin(x.start)+Number(x.duration)):null,{color:(findRow('courses',x.courseId)||{}).color}));
  db.assignments.forEach(a=>add('assignments',a,'assignment','academic',a.due,null,null,{color:(findRow('courses',a.courseId)||{}).color,dueTime:a.dueTime}));
  db.projects.forEach(p=>add('projects',p,'project',p.domain,p.due));
  db.tasks.forEach(t=>add('tasks',t,'task',t.domain,t.due));
  db.events.forEach(v=>{if(v.status==='cancelled')return;
    if(v.yearly==='1'&&v.date){const rule=yearlyRule(v);for(let d=from;d<=to;d=addDays(d,1))if(occursOn(rule,d))add('events',v,'event',v.domain,d,v.start,v.end)}
    else add('events',v,'event',v.domain,v.date,v.start,v.end)});
  db.entries.forEach(e=>{if(e.kind!=='step'||!e.date||e.date<from||e.date>to)return;const o=e.ownerTable?findRow(e.ownerTable,e.ownerId):null;
    out.push({key:'entries:'+e.id+':'+e.date,table:'entries',id:e.id,type:'step',domain:e.domain||(o&&o.domain)||'personal',title:e.title+(o?' · '+o.title:''),date:e.date,start:null,end:null,done:!!e.done,priority:'',tint:'',place:e.place||'',color:'',checkable:true})});
  db.learning.forEach(l=>(l.sessions||[]).forEach(s=>{if(s.date>=from&&s.date<=to)out.push({key:'session:'+s.id,table:'learning',id:l.id,sessionId:s.id,type:'session',domain:l.domain,title:l.title,date:s.date,start:s.start,end:fromMin(toMin(s.start)+Number(s.duration)),done:s.status==='done',priority:'',place:'',color:'',checkable:true})}));
  return out.sort((a,b)=>a.date.localeCompare(b.date)||(a.start||'').localeCompare(b.start||''));
}
/* درصد پیشرفت روز: فقط موارد قابل‌علامت‌زدن در مخرج حساب می‌شوند (کلاس و امتحان بدون وضعیت نه) */
export const dayProgress=items=>{const c=items.filter(i=>i.checkable),done=c.filter(i=>i.done).length;return{total:c.length,done,pct:c.length?Math.round(done*100/c.length):0}};
export const dueSoon=()=>planItems(todayIso(),addDays(todayIso(),getSettings().dueDays||3)).filter(i=>['exam','assignment','project','task'].includes(i.type)&&!i.done);

/* تیک انجام‌شدن: همیشه از راه repository و با await؛ خطا به فراخوان می‌رسد */
const missing=()=>fail(404,'DATA','این مورد دیگر وجود ندارد.');
export async function togglePlan(item){
  if(item.table==='entries'){const e=findRow('entries',item.id);if(!e)throw missing();await repositoryFor('entries').patch(e.id,{done:!e.done});return}
  if(item.type==='session'){const l=findRow('learning',item.id),s=l&&(l.sessions||[]).find(x=>x.id===item.sessionId);if(!s)throw missing();
    await sessionRepository.patch(l.id,s.id,{status:s.status==='done'?'todo':'done'});return}
  const r=findRow(item.table,item.id);if(!r)throw missing();
  const open={exams:'upcoming',assignments:'todo',projects:r.domain==='work'?'active':'doing',tasks:'todo',events:'planned'}[item.table];
  const done=item.table==='projects'&&r.domain==='academic'?'delivered':'done';
  await repositoryFor(item.table).patch(r.id,{status:isDone(item.table,r)?open:done});
}
