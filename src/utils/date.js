/* ===== services: «بک‌اند» ساختگی؛ در پروژهٔ واقعی با API جایگزین می‌شود ===== */
export const DAY_NAMES=['شنبه','یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه'];
export const MONTHS=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
export const pad=n=>String(n).padStart(2,'0');
export const isoOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
export const dateOf=iso=>{const [y,m,d]=iso.split('-').map(Number);return new Date(y,m-1,d,12)};
export const addDays=(iso,n)=>{const d=dateOf(iso);d.setDate(d.getDate()+n);return isoOf(d)};
export const weekIndex=iso=>(dateOf(iso).getDay()+1)%7;
export const todayIso=()=>isoOf(new Date());
export const jFmt=new Intl.DateTimeFormat('en-US-u-ca-persian',{year:'numeric',month:'numeric',day:'numeric'});
export const jParts=iso=>{const o={};jFmt.formatToParts(dateOf(iso)).forEach(p=>{if(p.type!=='literal')o[p.type]=parseInt(p.value,10)});return{y:o.year,m:o.month,d:o.day}};
export const fa=v=>String(v==null?'':v).replace(/\d/g,c=>'۰۱۲۳۴۵۶۷۸۹'[c]);
export const latin=v=>String(v).replace(/[۰-۹]/g,c=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c));
export const J={
  parts:jParts,
  long:iso=>{if(!iso)return'';const p=jParts(iso);return DAY_NAMES[weekIndex(iso)]+' '+fa(p.d)+' '+MONTHS[p.m-1]},
  short:iso=>{if(!iso)return'';const p=jParts(iso);return fa(p.d)+' '+MONTHS[p.m-1]},
  full:iso=>{if(!iso)return'';const p=jParts(iso);return fa(p.d)+' '+MONTHS[p.m-1]+' '+fa(p.y)},
  dayNum:iso=>fa(jParts(iso).d),
  toIso(y,m,d){
    const base=addDays((y+621)+'-03-19',(m<=7?(m-1)*31:(m-1)*30+6)+d-1);
    for(let i=0;i<5;i++){const iso=addDays(base,i),p=jParts(iso);if(p.y===y&&p.m===m&&p.d===d)return iso}
    return null;
  }
};
export const toMin=t=>{const [h,m]=t.split(':').map(Number);return h*60+m};
export const fromMin=n=>pad(Math.floor(n/60)%24)+':'+pad(n%60);
