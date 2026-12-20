/* ورود برنامهٔ ترم از فایل/نمونه. فقط از راه repositories می‌نویسد (با Adapter محلی و API یکسان کار می‌کند).
   تکراری‌ها (درس هم‌نام، کلاس هم‌روز و هم‌ساعت، امتحان هم‌روز) ساخته نمی‌شوند؛ موارد ردشده گزارش می‌شوند. */
import { tableRows } from './dataStore.js'
import { courseRepository,classRepository,examRepository } from './repositories/index.js'
import { isValidIso,isValidTime } from '../utils/validation.js'

export const SAMPLE_TERM={version:1,title:'برنامهٔ ترم اول ۱۴۰۵–۱۴۰۶',
  courses:[
    {key:'a',title:'درس پایه (کد ۱۴۰)',code:'کرمان-140-علوم',units:3,color:'#2B4C9B'},
    {key:'b',title:'درس عمومی – الهیات (۶۲۰۲)',code:'کرمان-6202-الهیات',units:2,color:'#8C3F6B'},
    {key:'c',title:'درس تخصصی (کد ۱۳۹)',code:'کرمان-139-علوم',units:3,color:'#1C7A68'},
    {key:'d',title:'درس پایه (کد ۱۳۹)',code:'کرمان-139-علوم',units:3,color:'#A87B1E'},
    {key:'e',title:'درس پایه (کد ۱۴۷)',code:'کرمان-147-علوم',units:3,color:'#B0502F'},
    {key:'f',title:'درس عمومی – ادبیات (۴۰۰۲)',code:'کرمان-4002-ادبیات',units:2,color:'#8C3F6B'},
    {key:'g',title:'درس تخصصی (کد ۱۳۳)',code:'کرمان-133-علوم',units:3,color:'#1C7A68'}],
  classes:[
    {course:'a',day:1,start:'07:30',end:'09:30'},{course:'a',day:3,start:'07:30',end:'09:30'},
    {course:'b',day:0,start:'07:30',end:'09:30'},
    {course:'c',day:5,start:'07:30',end:'09:30'},{course:'c',day:5,start:'09:30',end:'10:30'},
    {course:'d',day:0,start:'09:30',end:'11:30'},{course:'d',day:3,start:'12:00',end:'12:45'},
    {course:'e',day:2,start:'07:30',end:'09:30'},{course:'e',day:4,start:'07:30',end:'09:30'},
    {course:'f',day:2,start:'13:30',end:'15:30'},
    {course:'g',day:2,start:'09:30',end:'11:30'},{course:'g',day:2,start:'11:30',end:'12:30'}],
  exams:[
    {course:'d',date:'2027-01-02',start:'08:00',duration:120},{course:'c',date:'2027-01-05',start:'10:30',duration:120},
    {course:'g',date:'2027-01-09',start:'10:30',duration:120},{course:'e',date:'2027-01-11',start:'08:00',duration:120},
    {course:'a',date:'2027-01-13',start:'10:30',duration:120},{course:'b',date:'2027-01-16',start:'14:00',duration:120},
    {course:'f',date:'2027-01-28',start:'16:00',duration:120}],
  until:'2026-12-31'};

export async function importSchedule(pack){
  const map={},out={courses:0,classes:0,exams:0,skipped:[]};
  const tryDo=async(label,fn)=>{try{await fn()}catch(e){out.skipped.push(label+': '+((e&&e.message)||'نشد'))}};
  const titleOfCourse=id=>(tableRows('courses').find(r=>r.id===id)||{}).title;
  for(const co of pack.courses||[]){
    const ex=tableRows('courses').find(r=>String(r.title).trim()===String(co.title).trim());
    if(ex){map[co.key]=ex.id;continue}
    await tryDo(co.title,async()=>{const r=await courseRepository.create({title:co.title,teacher:co.teacher||'',units:co.units||'',code:co.code||'',desc:co.desc||'نام درس در برگه نبود؛ از «ویرایش» نام درست را بنویس.',color:co.color||'#2B4C9B'});map[co.key]=r.id;out.courses++});
  }
  for(const cl of pack.classes||[]){const cid=map[cl.course];if(!cid)continue;
    if(tableRows('classes').some(r=>r.courseId===cid&&r.day===cl.day&&r.start===cl.start))continue;
    await tryDo('کلاس '+titleOfCourse(cid),async()=>{await classRepository.create({courseId:cid,day:cl.day,start:cl.start,end:cl.end,teacher:cl.teacher||'',place:cl.place||'',from:cl.from||pack.from||'',until:cl.until||pack.until||'',desc:''});out.classes++});
  }
  for(const x of pack.exams||[]){const cid=map[x.course];if(!cid)continue;
    if(tableRows('exams').some(r=>r.courseId===cid&&r.date===x.date))continue;
    await tryDo('امتحان '+titleOfCourse(cid),async()=>{await examRepository.create({courseId:cid,title:x.title||'امتحان پایان‌ترم',date:x.date,start:x.start||'',duration:x.duration||90,place:x.place||'',scope:'',desc:'',status:'upcoming'});out.exams++});
  }
  return out;
}

const optList=v=>v===undefined||Array.isArray(v);
/* قالب فایل: version (اختیاری، فعلاً ۱)، courses، classes، exams */
export const packValid=p=>{
  if(!p||typeof p!=='object'||Array.isArray(p))return false;
  if(p.version!==undefined&&p.version!==1)return false;
  if(!Array.isArray(p.courses)||!optList(p.classes)||!optList(p.exams))return false;
  if(!p.courses.every(c=>c&&c.key&&typeof c.title==='string'&&c.title.trim()))return false;
  const keys=p.courses.map(c=>c.key);
  if(new Set(keys).size!==keys.length)return false;
  if(!(p.classes||[]).every(c=>c&&keys.includes(c.course)&&Number.isInteger(c.day)&&c.day>=0&&c.day<=6&&isValidTime(c.start)&&isValidTime(c.end)&&c.end>c.start))return false;
  if(!(p.exams||[]).every(x=>x&&keys.includes(x.course)&&isValidIso(x.date)&&(x.start===undefined||x.start===''||isValidTime(x.start))&&(x.duration===undefined||(Number.isFinite(Number(x.duration))&&Number(x.duration)>0))))return false;
  for(const k of['until','from'])if(p[k]!==undefined&&p[k]!==''&&!isValidIso(p[k]))return false;
  return true;
};
