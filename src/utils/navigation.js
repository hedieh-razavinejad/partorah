/* بازگشت درست: اگر کاربر از یک صفحهٔ داخلی آمده، به همان صفحه برمی‌گردیم (تاریخچهٔ مرورگر)،
   وگرنه (ورود مستقیم با آدرس، رفرش، یا آمدن از صفحهٔ ورود/معرفی) به والد منطقی همان صفحه می‌رویم.
   علت باگ قبلی: دکمهٔ بازگشت همیشه به یک مسیر ثابت (مثلاً /dashboard) push می‌کرد. */
const OUTSIDE=['/','/welcome','/login','/register','/about','/paths','/guide','/contact'];
export const isInternalBack=(prev,current)=>
  typeof prev==='string'&&prev.startsWith('/')&&!prev.startsWith('//')&&prev.split(/[?#]/)[0]!==String(current||'').split(/[?#]/)[0]&&!OUTSIDE.includes(prev.split(/[?#]/)[0]);

export function goBack(router,fallback='/dashboard'){
  const state=router.options&&router.options.history&&router.options.history.state;
  const prev=state&&state.back;
  if(isInternalBack(prev,router.currentRoute.value.fullPath))router.back();
  else router.replace(fallback);
}
