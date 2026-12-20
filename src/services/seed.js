/* «بک‌اند» ساختگی: داده در مرورگر می‌ماند؛ در پروژهٔ واقعی با API جایگزین می‌شود. */
import { addDays, todayIso, J } from '../utils/date.js'
import { TABLES, DEFAULT_CATEGORIES } from '../constants/app.js'

export const defaultSettings=()=>({timezone:'Asia/Tehran',weekStart:0,dueDays:3,calendarView:'day',categories:DEFAULT_CATEGORIES.slice(),custom:{},v:3});
export const emptyData=()=>{const d={settings:defaultSettings(),nextId:100,dayColors:{}};TABLES.forEach(t=>d[t]=[]);return d};
export function sampleData(){
  const t=todayIso(),d=emptyData(),at=n=>addDays(t,n);
  /* برنامهٔ درسی نمونه بر پایهٔ برگهٔ انتخاب واحد یک نیم‌سال واقعی (روز و ساعت کلاس، تاریخ و ساعت امتحان، واحد و نوع درس).
     روز کلاس: شنبه ۰ … جمعه ۶. نام درس‌ها در برگه نیست و نمونه‌اند؛ فقط همین‌جا ویرایش می‌شوند. اطلاعات هویتی، مالی و نشانی در داده نیامده است. */
  const ex=(y,m,dd)=>J.toIso(y,m,dd);
  d.courses=[
    {id:1,code:'گروه ۱۴۰',title:'ریاضی ۲',teacher:'',units:3,kind:'پایه',color:'#183451'},
    {id:2,code:'گروه ۶۲۰۲',title:'معارف اسلامی',teacher:'',units:2,kind:'عمومی',color:'#8C5E3C'},
    {id:3,code:'گروه ۱۳۹',title:'معماری کامپیوتر',teacher:'',units:3,kind:'تخصصی',color:'#A9501C'},
    {id:4,code:'گروه ۱۳۹',title:'فیزیک',teacher:'',units:3,kind:'پایه',color:'#1C7A68'},
    {id:5,code:'گروه ۱۴۷',title:'معادلات دیفرانسیل',teacher:'',units:3,kind:'پایه',color:'#8A5A00'},
    {id:6,code:'گروه ۴۰۰۲',title:'ادبیات فارسی',teacher:'',units:2,kind:'عمومی',color:'#6B4429'},
    {id:7,code:'گروه ۱۳۳',title:'درس تخصصی (گروه ۱۳۳)',teacher:'',units:3,kind:'تخصصی',color:'#24506F'}];
  d.classes=[
    {id:11,courseId:1,day:1,start:'07:30',end:'09:30',place:'علوم، گروه ۱۴۰'},
    {id:12,courseId:1,day:3,start:'07:30',end:'09:30',place:'علوم، گروه ۱۴۰'},
    {id:13,courseId:2,day:0,start:'07:30',end:'09:30',place:'الهیات، گروه ۶۲۰۲'},
    {id:14,courseId:3,day:5,start:'07:30',end:'09:30',place:'علوم، گروه ۱۳۹'},
    {id:15,courseId:3,day:5,start:'09:30',end:'10:30',place:'علوم، گروه ۱۳۹'},
    {id:16,courseId:4,day:0,start:'09:30',end:'11:30',place:'علوم، گروه ۱۳۹'},
    {id:17,courseId:4,day:3,start:'12:00',end:'12:45',place:'علوم، گروه ۱۳۹'},
    {id:18,courseId:5,day:2,start:'07:30',end:'09:30',place:'علوم، گروه ۱۴۷'},
    {id:19,courseId:5,day:4,start:'07:30',end:'09:30',place:'علوم، گروه ۱۴۷'},
    {id:20,courseId:6,day:2,start:'13:30',end:'15:30',place:'ادبیات، گروه ۴۰۰۲'},
    {id:22,courseId:7,day:2,start:'09:30',end:'11:30',place:'علوم، گروه ۱۳۳'},
    {id:23,courseId:7,day:2,start:'11:30',end:'12:30',place:'علوم، گروه ۱۳۳'}];
  d.exams=[
    {id:21,scope:'مکانیک و دینامیک، فصل‌های ۱ تا ۵',courseId:4,title:'امتحان فیزیک',date:ex(1405,10,12),start:'08:00',duration:120,place:'',status:'upcoming'},
    {id:24,scope:'فصل‌های ۱ تا ۴: مجموعه دستورات و حافظه',courseId:3,title:'امتحان معماری کامپیوتر',date:ex(1405,10,15),start:'10:30',duration:120,place:'',status:'upcoming'},
    {id:25,scope:'مباحث نیم‌سال تا پایان',courseId:7,title:'امتحان درس تخصصی (گروه ۱۳۳)',date:ex(1405,10,19),start:'10:30',duration:120,place:'',status:'upcoming'},
    {id:26,scope:'معادلات مرتبهٔ اول و دوم، تبدیل لاپلاس',courseId:5,title:'امتحان معادلات دیفرانسیل',date:ex(1405,10,21),start:'08:00',duration:120,place:'',status:'upcoming'},
    {id:27,scope:'انتگرال‌های چندگانه و سری‌ها',courseId:1,title:'امتحان ریاضی ۲',date:ex(1405,10,23),start:'10:30',duration:120,place:'',status:'upcoming'},
    {id:28,scope:'درس‌های ۱ تا ۱۰',courseId:2,title:'امتحان معارف اسلامی',date:ex(1405,10,26),start:'14:00',duration:120,place:'',status:'upcoming'},
    {id:29,scope:'متون منتخب نظم و نثر',courseId:6,title:'امتحان ادبیات فارسی',date:ex(1405,11,8),start:'16:00',duration:120,place:'',status:'upcoming'}];
  const ago=h=>Date.now()-h*3600000;
  /* ---------- تحصیل ---------- */
  d.assignments=[
    {id:31,courseId:1,title:'تمرین سری‌ها',due:at(1),priority:'high',status:'todo',desc:'مسائل ۱ تا ۱۲ فصل سری‌ها'},
    {id:32,courseId:4,title:'گزارش آزمایش فیزیک',due:t,priority:'mid',status:'doing',desc:'آزمایش آونگ ساده',resourceId:83},
    {id:33,courseId:5,title:'حل تمرین معادلات مرتبهٔ اول',due:at(6),priority:'low',status:'todo'},
    {id:34,courseId:3,title:'تمرین طراحی حافظهٔ نهان',due:at(3),priority:'high',status:'doing',desc:'جدول برخورد و خطا برای سه پیکربندی'},
    {id:35,courseId:1,title:'حل تمرین دترمینان',due:at(-2),priority:'mid',status:'done'},
    {id:36,courseId:6,title:'خلاصهٔ متن منتخب',due:at(8),priority:'low',status:'todo'}];
  d.projects=[
    {id:41,domain:'academic',title:'شبیه‌ساز حافظهٔ نهان',courseId:3,startDate:at(-10),due:at(14),status:'doing',priority:'mid',members:'گروه دونفره',desc:'شبیه‌سازی ساده برای مقایسهٔ سیاست‌های جایگزینی'},
    {id:43,domain:'academic',title:'گزارش پایانی فیزیک',courseId:4,startDate:at(-3),due:at(18),status:'planned',priority:'low'},
    {id:42,domain:'work',title:'سایت تمرینی',org:'پروژهٔ تمرینی',startDate:at(-7),due:at(20),status:'active',priority:'high',desc:'ساخت یک وب‌سایت کوچک برای تمرین کار تیمی'},
    {id:44,domain:'work',title:'بازطراحی رزومه',org:'شخصی',startDate:at(5),due:at(25),status:'planned',priority:'mid'}];
  d.resources=[
    {id:81,domain:'academic',title:'جزوهٔ فصل اول ریاضی ۲',type:'جزوه',courseId:1,url:'https://example.com/note'},
    {id:83,domain:'academic',title:'دستور کار آزمایشگاه فیزیک',type:'PDF',courseId:4},
    {id:84,domain:'academic',title:'نمونه سؤال معادلات دیفرانسیل',type:'نمونه سؤال',courseId:5},
    {id:82,domain:'work',title:'مستندات Vue Router',url:'https://router.vuejs.org',projectId:42,skillId:71},
    {id:85,domain:'work',title:'صورت‌جلسهٔ اول پروژه',category:'جلسه',projectId:42,desc:'تقسیم کار و زمان‌بندی اولیه'}];
  d.learning=[
    {id:94,domain:'academic',title:'مرور امتحان ریاضی ۲',source:'exams:27',courseId:1,goal:'انتگرال‌های چندگانه و سری‌ها',status:'learning',
      sessions:[{id:95,date:at(2),start:'16:00',duration:90,goal:'انتگرال دوگانه',status:'todo'},{id:96,date:at(5),start:'16:00',duration:90,goal:'سری‌های توانی',status:'todo'}],
      questions:[{id:97,text:'تفاوت همگرایی مطلق و مشروط چیست؟',answer:'',status:'open'}]},
    {id:98,domain:'academic',title:'آمادگی امتحان فیزیک',source:'exams:21',courseId:4,goal:'مکانیک و دینامیک',status:'learning',
      sessions:[{id:99,date:at(1),start:'20:00',duration:60,goal:'قوانین نیوتن',status:'todo'},{id:100,date:at(3),start:'20:00',duration:60,goal:'کار و انرژی',status:'todo'}],questions:[]},
    {id:91,domain:'work',title:'یادگیری Vue Router',source:'resources:82',skillId:71,goal:'مسیرها و Route Guard',status:'learning',
      sessions:[{id:92,date:at(1),start:'19:00',duration:60,goal:'مسیرهای تو در تو',status:'todo'}],
      questions:[{id:93,text:'Route Guard سراسری چه فرقی با guard هر مسیر دارد؟',answer:'',status:'open'}]}];
  /* ---------- کار ---------- */
  d.tasks=[
    {id:51,domain:'work',title:'طراحی صفحهٔ ورود',projectId:42,startDate:at(-2),due:at(2),priority:'high',status:'doing'},
    {id:54,domain:'work',title:'ساخت اسکلت پروژه با Vue',projectId:42,due:at(-1),priority:'mid',status:'done'},
    {id:55,domain:'work',title:'اتصال صفحهٔ ورود به داده‌های نمونه',projectId:42,due:at(7),priority:'mid',status:'todo'},
    {id:56,domain:'work',title:'جمع‌آوری نمونه‌کار برای رزومه',projectId:44,due:at(9),priority:'low',status:'todo'},
    /* ---------- زندگی شخصی ---------- */
    {id:52,domain:'personal',title:'خرید دفتر و خودکار',category:'خرید',due:t,priority:'low',status:'todo'},
    {id:57,domain:'personal',title:'پرداخت قبض اینترنت',category:'امور اداری',due:at(1),priority:'high',status:'todo'},
    {id:58,domain:'personal',title:'ورزش صبحگاهی',category:'ورزش',due:t,priority:'mid',status:'done'},
    {id:59,domain:'personal',title:'مرتب‌کردن میز مطالعه',category:'خانه',due:at(2),priority:'low',status:'todo'},
    {id:53,domain:'personal',title:'مادر',category:'خانواده',priority:'mid',status:'todo',desc:'همه چیزهایی که دربارهٔ مادر باید یادم باشد'},
    {id:60,domain:'personal',title:'پدر',category:'خانواده',priority:'mid',status:'todo',desc:'اطلاعات و کارهای مربوط به پدر'}];
  d.events=[
    {id:61,domain:'work',title:'جلسهٔ تیم، سایت تمرینی',date:at(2),start:'17:00',end:'18:00',place:'آنلاین',resourceId:85,desc:'مرور پیشرفت صفحهٔ ورود'},
    {id:64,domain:'work',title:'تحویل مرحلهٔ اول سایت تمرینی',date:at(12),start:'10:00',end:'11:00',place:'آنلاین'},
    {id:62,domain:'personal',title:'وقت دندان‌پزشکی',date:at(4),start:'18:30',end:'19:15',kind:'نوبت پزشک',status:'planned'},
    {id:63,domain:'personal',title:'تولد مادر',kind:'تولد',yearly:'1',date:at(9),status:'planned'},
    {id:65,domain:'personal',title:'تولد دوست',kind:'تولد',yearly:'1',date:at(15),status:'planned'},
    {id:66,domain:'personal',title:'سفر کوتاه خانوادگی',kind:'سفر',date:at(30),status:'planned',place:'شمال'}];
  d.skills=[
    {id:71,title:'Vue 3',category:'برنامه‌نویسی',level:'مبتدی',target:'پیشرفته',why:'برای ساخت پروژهٔ سایت تمرینی',projectId:42,status:'learning'},
    {id:72,title:'طراحی رابط کاربری',category:'طراحی',level:'مبتدی',target:'متوسط',why:'ظاهر بهتر پروژه‌ها',projectId:42,status:'planned'},
    {id:73,title:'ارائهٔ مؤثر',category:'ارتباطی',level:'متوسط',target:'پیشرفته',status:'planned'}];
  /* ---------- بارش فکری: ایده‌های خام که هنوز به کار تبدیل نشده‌اند ---------- */
  d.notes=[
    {id:301,title:'ایدهٔ سفر خانوادگی',category:'شخصی',createdAt:ago(2)},
    {id:302,title:'یادگیری یک فریم‌ورک جدید',category:'کار',createdAt:ago(5)},
    {id:303,title:'موضوع مقالهٔ پژوهشی دربارهٔ حافظهٔ نهان',category:'تحصیل',createdAt:ago(27)},
    {id:304,title:'خرید هدیهٔ سالگرد',category:'شخصی',createdAt:ago(30)},
    {id:305,title:'اپ ساده برای پیگیری عادت‌ها',category:'ایده',createdAt:ago(52)},
    {id:306,title:'ارائهٔ کوتاه دربارهٔ برنامه‌ریزی برای هم‌کلاسی‌ها',category:'تحصیل',createdAt:ago(75)}];
  /* ---------- جزئیات وابسته: مرحله‌ها، اطلاعات مهم و یادداشت‌ها ---------- */
  d.entries=[
    {id:201,kind:'info',domain:'personal',ownerTable:'tasks',ownerId:53,title:'گل مورد علاقه',body:'رز سفید'},
    {id:202,kind:'note',domain:'personal',ownerTable:'tasks',ownerId:53,title:'چیزهایی که دوست ندارد',body:'غذای خیلی تند؛ سروصدای زیاد'},
    {id:203,kind:'step',domain:'personal',ownerTable:'tasks',ownerId:53,title:'خرید هدیهٔ تولد',date:at(7),cost:500000,done:false},
    {id:209,kind:'step',domain:'personal',ownerTable:'events',ownerId:63,title:'سفارش کیک تولد',date:at(8),cost:300000,done:false},
    {id:210,kind:'step',domain:'personal',ownerTable:'events',ownerId:62,title:'آماده‌کردن کارت بیمه و سوابق',date:at(3),done:false},
    {id:211,kind:'info',domain:'personal',ownerTable:'tasks',ownerId:60,title:'شمارهٔ پزشک خانوادگی',body:'۰۳۴-۱۲۳۴۵۶۷۸'},
    {id:212,kind:'step',domain:'personal',ownerTable:'tasks',ownerId:60,title:'یادآوری وقت چکاپ',date:at(10),done:false},
    {id:204,kind:'info',domain:'personal',ownerTable:'',ownerId:0,title:'نشانی مغازهٔ آقای رضایی',body:'خیابان ولیعصر، نبش کوچهٔ ۱۲',place:'مغازه'},
    {id:205,kind:'step',domain:'work',ownerTable:'projects',ownerId:42,title:'نهایی‌کردن طرح صفحات',date:at(3),cost:0,done:false},
    {id:206,kind:'step',domain:'work',ownerTable:'projects',ownerId:42,title:'گرفتن فایل لوگو',date:at(1),done:true},
    {id:207,kind:'info',domain:'work',ownerTable:'projects',ownerId:42,title:'آدرس مخزن کد',body:'مخزن خصوصی تیم'},
    {id:213,kind:'note',domain:'work',ownerTable:'projects',ownerId:42,title:'درخواست‌ها و انتظارات',body:'رابط ساده، فارسی و راست‌چین؛ سازگار با موبایل'},
    {id:208,kind:'note',domain:'work',ownerTable:'skills',ownerId:71,title:'قالب لازم',body:'یک قالب ساده برای شروع پروژه Vue پیدا کنم'},
    {id:214,kind:'step',domain:'academic',ownerTable:'projects',ownerId:41,title:'نوشتن هستهٔ شبیه‌ساز',date:at(5),done:false},
    {id:215,kind:'step',domain:'academic',ownerTable:'projects',ownerId:41,title:'مقایسهٔ سیاست‌های جایگزینی',date:at(10),done:false}];
  d.nextId=Math.max(d.nextId||0,400);
  return d;
}
