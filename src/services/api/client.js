/* کلاینت HTTP (fetch؛ بدون وابستگی). تنها جای ارتباط شبکه‌ای برنامه.
   - بدون VITE_API_BASE_URL خطای API_NOT_CONFIGURED می‌دهد و وانمود نمی‌کند سروری هست.
   - خطاها همیشه ApiError با {status, code, message, field?} هستند (همان قالب Adapter محلی).
   - ۴۰۱ → unauthorizedHandler صدا زده می‌شود (خروج و رفتن به صفحهٔ ورود). */
import { apiBaseUrl, apiTimeoutMs } from '../config.js'

export class ApiError extends Error{
  constructor(status,code,message,field){super(message);this.name='ApiError';this.status=status;this.code=code;this.field=field}
}
let tokenProvider=()=>null,unauthorizedHandler=null;
export const setAuthTokenProvider=fn=>{tokenProvider=fn||(()=>null)};
export const setUnauthorizedHandler=fn=>{unauthorizedHandler=fn};
export const isApiConfigured=()=>!!apiBaseUrl();

const STATUS_TEXT={400:'درخواست نامعتبر است.',403:'اجازهٔ این کار را ندارید.',404:'مورد پیدا نشد.',409:'این تغییر با اطلاعات موجود تداخل دارد.',422:'اطلاعات واردشده معتبر نیست.',429:'درخواست‌ها زیاد بود؛ کمی بعد دوباره تلاش کنید.'};
const statusText=s=>STATUS_TEXT[s]||(s>=500?'سرور در دسترس نیست یا خطا داد. بعداً دوباره تلاش کنید.':'درخواست انجام نشد.');

export async function apiRequest(path,{method='GET',body,query,signal,baseUrl,fetchImpl,token,timeoutMs}={}){
  baseUrl=baseUrl!==undefined?baseUrl:apiBaseUrl();
  if(!baseUrl)throw new ApiError(0,'API_NOT_CONFIGURED','اتصال به سرور هنوز تنظیم نشده است.');
  const doFetch=fetchImpl||globalThis.fetch;
  const qs=query?Object.entries(query).filter(([,v])=>v!==undefined&&v!==null&&v!=='').map(([k,v])=>encodeURIComponent(k)+'='+encodeURIComponent(v)).join('&'):'';
  const url=baseUrl.replace(/\/$/,'')+path+(qs?'?'+qs:'');
  const auth=token!==undefined?token:tokenProvider();
  const headers={Accept:'application/json',...(body!==undefined?{'Content-Type':'application/json'}:{}),...(auth?{Authorization:'Bearer '+auth}:{})};
  const ctl=typeof AbortController!=='undefined'?new AbortController():null;
  let timedOut=false;
  const timer=ctl?setTimeout(()=>{timedOut=true;ctl.abort()},timeoutMs||apiTimeoutMs()):null;
  if(ctl&&signal){if(signal.aborted)ctl.abort();else signal.addEventListener('abort',()=>ctl.abort(),{once:true})}
  let res,text='';
  try{
    res=await doFetch(url,{method,headers,body:body===undefined?undefined:JSON.stringify(body),signal:ctl?ctl.signal:signal});
    text=res.status===204?'':await res.text();
  }catch(e){
    if(timedOut)throw new ApiError(0,'TIMEOUT','پاسخ سرور دیر شد. دوباره تلاش کنید.');
    if(e&&e.name==='AbortError')throw new ApiError(0,'ABORTED','درخواست لغو شد.');
    throw new ApiError(0,'NETWORK','ارتباط با سرور برقرار نشد. اتصال اینترنت را بررسی کنید.');
  }finally{if(timer)clearTimeout(timer)}
  let parsed=null,parseFailed=false;
  if(text){try{parsed=JSON.parse(text)}catch {parseFailed=true}}
  if(res.status===401){
    if(unauthorizedHandler){try{unauthorizedHandler()}catch {}}
    throw new ApiError(401,'UNAUTHORIZED','نشست شما تمام شده است. دوباره وارد شوید.');
  }
  if(!res.ok){
    const b=parsed&&typeof parsed==='object'?parsed:{};
    throw new ApiError(res.status,typeof b.code==='string'?b.code:'HTTP_'+res.status,typeof b.message==='string'&&b.message?b.message:statusText(res.status),b.field);
  }
  if(parseFailed)throw new ApiError(res.status,'INVALID_RESPONSE','پاسخ سرور قابل‌فهم نیست.');
  return parsed;
}
