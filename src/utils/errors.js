/* قالب یکسان خطا در تمام لایه‌ها (Adapter محلی و API): { status, code, message, field? } */
export const fail=(status,code,message,field)=>{const e=new Error(message);e.status=status;e.code=code;e.field=field;return e};
export const isStorageError=e=>!!e&&typeof e.code==='string'&&e.code.startsWith('STORAGE_');
