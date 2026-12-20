import { createRouter, createWebHistory } from 'vue-router'
import { getCurrentUser as currentUser } from '../services/userService.js'
import { auth } from '../services/auth.js'
import { hydrate, isHydrated } from '../services/dataStore.js'
import { ui, toast, closeSheet } from '../composables/useUi.js'
import ListView from '../components/lists/ListView.vue'
import ImportPage from '../views/ImportPageView.vue'
import Dossier from '../views/DossierView.vue'
import Vault from '../views/VaultView.vue'
import WorkResources from '../views/WorkResourcesView.vue'
import Planning from '../views/PlanningView.vue'
import Areas from '../views/AreasView.vue'
import Landing from '../views/LandingView.vue'
import AuthSwitch from '../components/auth/AuthSwitch.vue'
import Dashboard from '../views/DashboardView.vue'
import Plan from '../views/PlanView.vue'
import Notes from '../views/NotesView.vue'
import Schedule from '../views/ScheduleView.vue'
import CourseDetail from '../views/CourseDetailView.vue'
import AcademicProject from '../views/AcademicProjectView.vue'
import WorkProject from '../views/WorkProjectView.vue'
import SkillDetail from '../views/SkillDetailView.vue'
import StudyItem from '../views/StudyItemView.vue'
import WorkLearningItem from '../views/WorkLearningItemView.vue'
import Menu from '../views/MenuView.vue'
import Profile from '../views/ProfileView.vue'
import Settings from '../views/SettingsView.vue'
import Admin from '../views/AdminView.vue'
import About from '../views/AboutView.vue'
import PathsPage from '../views/PathsView.vue'
import Guide from '../views/GuideView.vue'
import Contact from '../views/ContactView.vue'
import NotFound from '../views/NotFoundView.vue'
import HubView from '../views/HubView.vue'

/* مسیرها طبق بخش ۸.۱ سند */
const pub=(path,component,key)=>({path,component,meta:{public:true,guest:true,bare:true,key}});
const page=(path,component,meta,props)=>({path,component,meta:meta||{},props:props||false});
const routes=[
  pub('/',Landing),pub('/welcome',AuthSwitch,'auth'),pub('/login',AuthSwitch,'auth'),pub('/register',AuthSwitch,'auth'),
  /* صفحه‌های معرفی: برای مهمان و کاربر واردشده قابل دیدن‌اند */
  ...[['/about',About],['/paths',PathsPage],['/guide',Guide],['/contact',Contact]].map(([p,c])=>({path:p,component:c,meta:{public:true,bare:true}})),
  page('/dashboard',Dashboard),page('/plan',Plan),{path:'/calendar',redirect:'/plan?tab=month'},page('/profile',Profile),page('/settings',Settings),page('/menu',Menu),page('/notes',Notes),page('/areas',Areas),{path:'/subscription',redirect:'/profile'},
  page('/academic',HubView,{},{ section: 'academic', title: 'تحصیلی' }),
  page('/academic/courses',ListView,{},{ table: 'courses', title: 'درس‌ها', back: '/academic' }),
  page('/academic/courses/:id',CourseDetail),
  page('/academic/schedule',Schedule),
  page('/academic/exams',ListView,{},{ table: 'exams', title: 'امتحان‌ها', back: '/academic' }),
  page('/academic/assignments',ListView,{},{ table: 'assignments', title: 'تکالیف', back: '/academic' }),
  page('/academic/projects',ListView,{},{ table: 'projects', domain: 'academic', title: 'پروژه‌های درسی', back: '/academic' }),
  page('/academic/projects/:id',AcademicProject),
  page('/academic/import',ImportPage),
  page('/academic/study',ListView,{},{ table: 'learning', domain: 'academic', title: 'برنامهٔ مطالعه', back: '/academic' }),
  page('/academic/study/:id',StudyItem),
  page('/academic/resources',ListView,{},{ table: 'resources', domain: 'academic', title: 'منابع تحصیلی', back: '/academic' }),
  page('/work',HubView,{},{ section: 'work', title: 'کاری و مهارتی' }),
  page('/work/projects',ListView,{},{ table: 'projects', domain: 'work', title: 'پروژه‌های کاری', back: '/work' }),
  page('/work/projects/:id',WorkProject),
  page('/work/tasks',ListView,{},{ table: 'tasks', domain: 'work', title: 'وظایف کاری', back: '/work' }),
  page('/work/schedule',ListView,{},{ table: 'events', domain: 'work', title: 'برنامهٔ کاری', back: '/work' }),
  page('/work/skills',ListView,{},{ table: 'skills', title: 'مهارت‌ها', back: '/work' }),
  page('/work/skills/:id',SkillDetail),
  page('/work/learning',ListView,{},{ table: 'learning', domain: 'work', title: 'برنامهٔ یادگیری', back: '/work' }),
  page('/work/learning/:id',WorkLearningItem),
  page('/work/resources',WorkResources),
  page('/work/planning',Planning),
  page('/file/:table/:id',Dossier),
  page('/personal',HubView,{},{ section: 'personal', title: 'شخصی' }),
  page('/personal/tasks',ListView,{},{ table: 'tasks', domain: 'personal', title: 'کارها و پرونده‌های شخصی', back: '/personal' }),
  page('/personal/events',ListView,{},{ table: 'events', domain: 'personal', title: 'تاریخ‌های مهم و قرارها', back: '/personal' }),
  page('/personal/vault',Vault),
  /* مدیریت محصول: داخلی؛ فقط نقش admin (گارد پایین). در حالت واقعی باید سرور هم مجوز را بررسی کند */
  page('/internal/product',Admin,{admin:true}),{path:'/admin/users',redirect:'/internal/product'},
  {path:'/:pathMatch(.*)*',component:NotFound,meta:{public:true,bare:true}}
];
const router=createRouter({history:createWebHistory(import.meta.env.BASE_URL),routes,scrollBehavior:(to,from,saved)=>{
  const calm=typeof window!=='undefined'&&window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(to.hash)return{el:to.hash,top:80,behavior:calm?'auto':'smooth'};
  /* بازگشت به بالا بعد از محو شدن صفحهٔ قبلی تا پرش دیده نشود */
  return new Promise(res=>setTimeout(()=>res(saved||{top:0,behavior:'auto'}),from&&from.path===to.path?0:110));
}});
router.beforeEach(async(to,from)=>{
  closeSheet();ui.confirm=null;
  const user=currentUser();
  if(user&&user.blocked){auth.logout();return'/login'}
  if(!to.meta.public&&!user)return{path:'/login',query:{redirect:to.fullPath}};
  if(to.meta.guest&&user)return'/dashboard';
  if(to.meta.admin&&(!user||user.role!=='admin')){toast('این بخش فقط برای مدیر است.');return'/dashboard'}
  /* حالت api: داده‌ها بعد از ورود یک‌بار از سرور بارگذاری می‌شوند */
  if(user&&!isHydrated()){try{await hydrate()}catch(e){toast((e&&e.message)||'بارگذاری اطلاعات از سرور انجام نشد.')}}
});

export default router;
