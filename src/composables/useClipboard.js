import { toast } from './useUi.js'

/* --- پروندهٔ هر مورد: مرحله‌ها، اطلاعات مهم و یادداشت‌ها --- */
export const copyText=async t=>{try{await navigator.clipboard.writeText(String(t));toast('کپی شد')}catch {toast('کپی نشد؛ متن را نگه دارید و کپی کنید')}};
