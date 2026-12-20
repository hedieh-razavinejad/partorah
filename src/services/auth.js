/* «بک‌اند» ساختگی: احراز هویت نمایشی است. کد تأیید روی صفحه نشان داده می‌شود و هیچ پیامکی ارسال نمی‌شود.
   در پروژهٔ واقعی کل این ماژول با API احراز هویت جایگزین می‌شود (docs/BACKEND_CONTRACT.md). */
import { addDays, todayIso, latin } from '../utils/date.js'
import { fail } from '../utils/errors.js'
import { KEY, DEMO_PHONE } from '../constants/app.js'
import { emptyData } from './seed.js'
import { db, users, session, persist, openData, upgrade, currentUser, setDb, setSession, clearSession, mutateUsers } from './db.js'
import { stash, drop } from './storage.js'
import { addAudit } from './logs.js'
import { clearRemote } from './dataStore.js'

const dbNow=()=>db;
export let otp=null;
export const attempts={};
export const auth={
  requestCode(phone,mode,profile){
    if(!/^09\d{9}$/.test(phone))throw fail(422,'AUTH-01','شمارهٔ موبایل معتبر نیست. مثال: ۰۹۱۲۳۴۵۶۷۸۹','phone');
    const u=users.find(x=>x.phone===phone);
    if(mode==='login'&&!u)throw fail(404,'NOT_REGISTERED','این شماره ثبت نشده است.');
    if(mode==='register'&&u)throw fail(409,'AUTH-08','این شماره قبلاً ثبت‌نام کرده است. وارد شوید.');
    if(u&&u.blocked)throw fail(403,'AUTH-07','حساب شما مسدود است.');
    if((attempts[phone]||{}).until>Date.now())throw fail(429,'AUTH-05','تلاش‌های اشتباه زیاد بود. چند دقیقه بعد دوباره امتحان کنید.');
    if(otp&&otp.phone===phone&&Date.now()-otp.at<60000)throw fail(429,'AUTH-04','برای دریافت کد جدید کمی صبر کنید.');
    otp={phone,mode,profile,code:String(Math.floor(100000+Math.random()*900000)),at:Date.now()};
    return otp.code;
  },
  verify(phone,code){
    if(!otp||otp.phone!==phone||Date.now()-otp.at>120000)throw fail(422,'AUTH-03','کد منقضی شده است. دوباره کد بگیرید.');
    if(latin(code).trim()!==otp.code){
      const a=attempts[phone]=attempts[phone]||{n:0};
      if(++a.n>=5){a.until=Date.now()+300000;a.n=0;otp=null;throw fail(429,'AUTH-05','تلاش‌های اشتباه زیاد بود. ۵ دقیقه صبر کنید.')}
      throw fail(422,'AUTH-02','کد وارد شده اشتباه است.');
    }
    if(otp.mode==='register')mutateUsers(()=>{users.push({phone,name:otp.profile.name,email:otp.profile.email||'',blocked:false,joined:todayIso(),role:'user',plan:'free'})});
    otp=null;delete attempts[phone];
    setSession({phone});openData();upgrade();
  },
  /* ورود به حساب آزمایشی: بدون OTP و فقط برای همان یک حساب نمایشی؛ داده‌اش جدا از حساب‌های دیگر نگه‌داری می‌شود */
  startDemo(){
    const u=users.find(x=>x.phone===DEMO_PHONE);
    if(!u||u.blocked)throw fail(403,'DEMO-01','حساب آزمایشی در دسترس نیست.');
    otp=null;setSession({phone:DEMO_PHONE});openData();upgrade();
  },
  /* بازگرداندن داده‌های نمونهٔ حساب آزمایشی به حالت اول */
  resetDemo(){
    if(!session||session.phone!==DEMO_PHONE)throw fail(403,'DEMO-02','این کار فقط برای حساب آزمایشی است.');
    drop(KEY+'-data-'+DEMO_PHONE);openData();upgrade();
  },
  setPlan(kind){
    const days={trial:14,month:30,year:365}[kind];
    mutateUsers(()=>{const u=currentUser();u.plan=kind;u.planUntil=days?addDays(todayIso(),days):''});
  },
  logout(){clearSession();clearRemote();setDb(emptyData())},
  changePhone(phone){
    const old=session.phone;
    if(old===DEMO_PHONE)throw fail(403,'DEMO-03','شمارهٔ حساب آزمایشی قابل تغییر نیست.');
    if(users.some(u=>u.phone===phone))throw fail(409,'AUTH-08','این شماره قبلاً ثبت شده است.');
    stash(KEY+'-data-'+phone,JSON.parse(JSON.stringify(dbNow())));
    mutateUsers(()=>{currentUser().phone=phone});
    setSession({phone});persist();
    try{drop(KEY+'-data-'+old)}catch {}
  },
  deleteAccount(){
    const p=session.phone;
    if(p===DEMO_PHONE)throw fail(403,'DEMO-03','حساب آزمایشی قابل حذف نیست؛ برای بازگرداندن داده‌ها از «بازنشانی داده‌های نمونه» استفاده کنید.');
    mutateUsers(()=>{const i=users.findIndex(u=>u.phone===p);if(i>=0)users.splice(i,1)});
    let err=null;try{drop(KEY+'-data-'+p)}catch(e){err=e}
    auth.logout();
    if(err)throw err;
  },
  setBlocked(phone,blocked){
    const u=users.find(x=>x.phone===phone);if(!u)throw fail(404,'ADM-02','کاربر پیدا نشد.');
    mutateUsers(()=>{u.blocked=blocked});addAudit((blocked?'مسدود کردن ':'فعال کردن ')+phone);
  }
};
