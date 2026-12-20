/* شبیه‌ساز localStorage برای اجرای تست‌ها در Node (بدون وابستگی اضافه) */
const mem=new Map();
globalThis.localStorage={getItem:k=>mem.has(k)?mem.get(k):null,setItem:(k,v)=>{mem.set(k,String(v))},removeItem:k=>{mem.delete(k)},clear:()=>mem.clear()};
