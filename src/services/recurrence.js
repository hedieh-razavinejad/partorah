/* منطق تکرار: تنها منبع حقیقت برای نمایش تقویم (plan.js) و بررسی تداخل (conflict.js).
   شکل ورودی:
     {kind:'date',date}                 یک‌بار
     {kind:'weekly',day,from?,until?}   هفتگی (day: ۰ شنبه … ۶ جمعه)، بازهٔ اعتبار شامل هر دو سر
     {kind:'yearly',date}               سالانه بر اساس روز و ماه شمسی، از تاریخ شروع به بعد
   روزِ ۳۰ اسفند در سال غیرکبیسه رخداد ندارد. */
import { weekIndex, jParts } from '../utils/date.js'

export function occursOn(rule,iso){
  if(!rule||!iso)return false;
  switch(rule.kind){
    case'date':return rule.date===iso;
    case'weekly':return weekIndex(iso)===rule.day&&(!rule.from||iso>=rule.from)&&(!rule.until||iso<=rule.until);
    case'yearly':{if(!rule.date||iso<rule.date)return false;const a=jParts(rule.date),b=jParts(iso);return a.m===b.m&&a.d===b.d}
    default:return false;
  }
}
export const weeklyRule=c=>({kind:'weekly',day:c.day,from:c.from||'',until:c.until||''});
export const yearlyRule=v=>({kind:'yearly',date:v.date});
