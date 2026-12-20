/* تنظیمات محیطی در یک نقطه.
   VITE_DATA_MODE      = local (پیش‌فرض، نسخهٔ نمایشی) | api
   VITE_API_BASE_URL   = نشانی پایهٔ API، مثل https://api.example.com/v1
   VITE_API_TIMEOUT_MS = مهلت هر درخواست (پیش‌فرض ۱۵۰۰۰) */
const env=(typeof import.meta!=='undefined'&&import.meta.env)||{};
let override={};
export const setConfigOverride=o=>{override={...o}};
export const dataMode=()=>(override.dataMode||env.VITE_DATA_MODE||'local')==='api'?'api':'local';
export const apiBaseUrl=()=>override.apiBaseUrl!==undefined?override.apiBaseUrl:(env.VITE_API_BASE_URL||'');
export const apiTimeoutMs=()=>Number(override.apiTimeoutMs||env.VITE_API_TIMEOUT_MS)||15000;
