import { DAY_NAMES, weekIndex, todayIso } from '../utils/date.js'
import { PRIORITY, WORK_TASK, LEVELS } from './options.js'
import { data, getSettings } from '../services/dataStore.js'

export const asOptions=o=>Array.isArray(o)?o.map((x,i)=>Array.isArray(x)?x:[x,x]):Object.entries(o);
export const customOf=key=>((getSettings()&&getSettings().custom)||{})[key]||[];
export const refs=table=>domain=>(data()[table]||[]).filter(r=>!domain||!r.domain||r.domain===domain).map(r=>[r.id,r.title]);
export const F=(key,label,type,extra)=>({key,label,type:type||'text',...extra});
export const R={required:true};
export const priorityField=F('priority','اولویت','select',{required:true,options:()=>asOptions(PRIORITY),init:'mid'});
export const statusField=o=>F('status','وضعیت','select',{required:true,options:()=>asOptions(o),init:Object.keys(o)[0]});
export const select=(key,label,list,extra)=>F(key,label,'select',{options:()=>asOptions(list).concat(extra&&extra.custom?customOf(key).map(x=>[x,x]):[]),...extra});
export const courseField=req=>F('courseId','درس مرتبط','select',{required:req,options:refs('courses'),add:{table:'courses',what:'درس',init:{color:'#2B4C9B'}}});
export const projectField=F('projectId','پروژهٔ مرتبط','select',{options:()=>refs('projects')('work'),add:{table:'projects',what:'پروژه',domain:'work',init:{priority:'mid',status:'planned'}}});
export const SCHEMA={
  courses:{one:'درس',fields:()=>[F('title','نام درس','text',R),F('teacher','نام استاد'),F('units','تعداد واحد','number',{min:.5,max:10,step:.5}),F('code','کد درس'),F('desc','توضیحات','textarea'),
    select('color','رنگ',[['#2B4C9B','سرمه‌ای روشن'],['#A87B1E','طلایی'],['#1C7A68','سبزآبی'],['#8C3F6B','ارغوانی'],['#B0502F','آجری']],{required:true,init:'#2B4C9B'})]},
  classes:{one:'کلاس',fields:()=>[courseField(true),select('day','روز هفته',DAY_NAMES.map((n,i)=>[i,n]),{required:true,init:weekIndex(todayIso())}),F('start','ساعت شروع','time',{required:true,init:'08:00'}),F('end','ساعت پایان','time',{required:true,init:'10:00'}),F('teacher','نام استاد'),F('place','محل برگزاری'),F('from','تاریخ شروع تکرار','date'),F('until','تاریخ پایان تکرار','date'),F('desc','توضیحات','textarea')]},
  exams:{one:'امتحان',fields:()=>[courseField(true),F('title','عنوان امتحان','text',R),F('date','تاریخ','date',R),F('start','ساعت شروع','time'),F('duration','مدت (دقیقه)','number',{min:1,max:600,init:90}),F('place','محل امتحان'),F('scope','محدودهٔ مطالب'),F('desc','توضیحات','textarea'),statusField({upcoming:'پیش‌رو',done:'انجام‌شده'})]},
  assignments:{one:'تکلیف',fields:()=>[F('title','عنوان','text',R),courseField(true),F('desc','توضیحات','textarea'),F('startDate','تاریخ شروع','date'),F('due','مهلت تحویل','date',R),F('dueTime','ساعت مهلت','time'),priorityField,statusField(WORK_TASK),F('resourceId','منبع مرتبط','select',{options:()=>refs('resources')('academic')})]},
  projects:{one:'پروژه',fields:d=>d==='academic'
    ?[F('title','نام پروژه','text',R),F('desc','توضیحات','textarea'),courseField(false),F('startDate','تاریخ شروع','date'),F('due','مهلت تحویل','date'),statusField({planned:'برنامه‌ریزی‌شده',doing:'در حال انجام',delivered:'تحویل‌شده'}),priorityField,F('members','اعضای گروه')]
    :[F('title','عنوان','text',R),F('desc','توضیحات','textarea'),F('org','کارفرما یا سازمان'),F('startDate','تاریخ شروع','date'),F('due','تاریخ پایان','date'),statusField({planned:'برنامه‌ریزی‌شده',active:'فعال',paused:'متوقف',done:'تمام‌شده'}),priorityField]},
  tasks:{one:d=>d==='work'?'وظیفه':'کار شخصی',fields:d=>d==='work'
    ?[F('title','عنوان','text',R),F('desc','توضیحات','textarea'),projectField,F('startDate','تاریخ شروع','date'),F('due','موعد','date'),priorityField,statusField(WORK_TASK),F('note','یادداشت','textarea')]
    :[F('title','عنوان','text',R),F('desc','توضیحات','textarea'),F('category','دسته‌بندی','category'),F('due','تاریخ انجام','date'),priorityField,statusField({todo:'انجام‌نشده',done:'انجام‌شده'}),F('note','یادداشت','textarea')]},
  events:{one:d=>d==='work'?'جلسه یا قرار':'رویداد',fields:d=>[F('title','عنوان','text',R),F('date','تاریخ','date',R),F('start','ساعت شروع','time',{required:d==='work'}),F('end','ساعت پایان','time',{required:d==='work'}),F('place',d==='work'?'مکان یا لینک جلسه':'مکان'),F('desc','توضیحات','textarea'),
    ...(d==='work'?[F('resourceId','فایل مرتبط','select',{options:()=>refs('resources')('work')})]:[select('kind','نوع',['تولد','نوبت پزشک','مناسبت','قرار','سفر','سایر'],{custom:true,what:'نوع'}),select('yearly','تکرار',[['0','فقط یک‌بار'],['1','هر سال (مثل تولد)']],{init:'0'}),statusField({planned:'برنامه‌ریزی‌شده',done:'انجام‌شده',cancelled:'لغوشده'})])]},
  skills:{one:'مهارت',fields:()=>[F('title','نام مهارت','text',R),select('category','دسته',['برنامه‌نویسی','طراحی','زبان','ارتباطی','تخصصی','سایر'],{custom:true,what:'دستهٔ'}),F('why','چرا لازم است'),projectField,select('level','سطح فعلی',LEVELS),select('target','سطح هدف',LEVELS),statusField({planned:'برنامه‌ریزی‌شده',learning:'در حال یادگیری',learned:'یادگرفته'})]},
  resources:{one:'منبع',fields:d=>d==='academic'
    ?[F('title','عنوان','text',R),select('type','نوع',['جزوه','کتاب','PDF','اسلاید','نمونه سؤال','ویدئو','لینک آموزشی','فایل تمرین','سایر'],{required:true,init:'جزوه',custom:true,what:'نوع'}),courseField(false),F('desc','توضیحات','textarea'),F('file','فایل (حداکثر ۵ مگابایت)','file'),F('url','لینک خارجی','url'),F('category','دسته')]
    :[F('title','عنوان','text',R),F('file','فایل (حداکثر ۵ مگابایت)','file'),F('url','لینک','url'),F('desc','توضیحات','textarea'),F('category','دسته'),projectField,F('skillId','مهارت مرتبط','select',{options:refs('skills'),add:{table:'skills',what:'مهارت',init:{status:'planned'}}})]},
  learning:{one:'مورد یادگیری',fields:d=>[F('title','عنوان','text',R),
    F('source','منبع','select',{options:()=>(d==='academic'?['resources','exams','assignments']:['resources','projects','tasks']).flatMap(t=>data()[t].filter(r=>!r.domain||r.domain===d).map(r=>[t+':'+r.id,r.title]))}),
    d==='academic'?courseField(true):F('skillId','مهارت مرتبط','select',{options:refs('skills'),add:{table:'skills',what:'مهارت',init:{status:'planned'}}}),
    F('goal','می‌خواهم چه چیزی یاد بگیرم','textarea'),statusField({planned:'برنامه‌ریزی‌شده',learning:'در حال یادگیری',done:'تمام‌شده'}),F('note','یادداشت','textarea')]}
};
SCHEMA.entries={one:'مورد',fields:()=>[select('kind','نوع',[['note','یادداشت'],['step','مرحله یا کار'],['info','اطلاعات مهم (آدرس، شماره، کد)']],{required:true,init:'note'}),F('title','عنوان','text',R),F('body','متن یا مقدار','textarea'),F('date','تاریخ','date'),F('cost','هزینه (تومان)','number',{min:0}),F('place','مکان یا نشانی')]};
SCHEMA.session={one:'جلسه',fields:()=>[F('date','تاریخ','date',R),F('start','ساعت شروع','time',{required:true,init:'17:00'}),F('duration','مدت (دقیقه)','number',{required:true,init:60}),F('goal','هدف جلسه'),statusField({todo:'انجام‌نشده',done:'انجام‌شده'}),F('note','یادداشت','textarea')]};
SCHEMA.question={one:'سؤال',fields:()=>[F('text','متن سؤال','textarea',R),F('answer','پاسخ','textarea')]};
export const oneName=(table,domain)=>{const o=SCHEMA[table].one;return typeof o==='function'?o(domain):o};
export const optionLabel=(table,domain,key,value)=>{const f=SCHEMA[table].fields(domain).find(x=>x.key===key);if(!f||!f.options)return value;const o=f.options(domain).find(p=>String(p[0])===String(value));return o?o[1]:''};
