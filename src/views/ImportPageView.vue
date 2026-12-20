<script>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { fa } from '../utils/date.js'
import { attempt } from '../composables/useUi.js'
import { SAMPLE_TERM, importSchedule, packValid } from '../services/importer.js'
import PageHead from '../components/common/PageHead.vue'

/* --- ورود برنامه: فایل، نمونه، و (به‌زودی) عکس با هوش مصنوعی --- */

export default {components:{PageHead},
  setup(){
    const pack=ref(null),err=ref(''),done=ref(null),router=useRouter();
    const summary=computed(()=>pack.value?{title:pack.value.title||'برنامهٔ واردشده',c:(pack.value.courses||[]).length,k:(pack.value.classes||[]).length,x:(pack.value.exams||[]).length}:null);
    const useSample=()=>{err.value='';done.value=null;pack.value=SAMPLE_TERM};
    const onFile=ev=>{const f=ev.target.files[0];err.value='';done.value=null;if(!f)return;
      if(f.size>1024*1024){err.value='فایل بزرگ‌تر از یک مگابایت است.';return}
      const r=new FileReader();r.onload=()=>{try{const p=JSON.parse(r.result);if(!packValid(p))throw 0;pack.value=p}catch {pack.value=null;err.value='قالب فایل درست نیست (ساختار، ساعت‌ها یا تاریخ‌ها را بررسی کنید). نمونهٔ قالب در پایین صفحه است.'}};r.readAsText(f);ev.target.value=''};
    const apply=async()=>{err.value='';const r=await attempt(()=>importSchedule(pack.value));if(r.ok){done.value=r.value;pack.value=null}else err.value='واردکردن برنامه انجام نشد: '+((r.error&&r.error.message)||'خطای نامشخص')};
    const example='{"version":1,"courses":[{"key":"a","title":"ریاضی ۱","units":3}],"classes":[{"course":"a","day":0,"start":"08:00","end":"10:00"}],"exams":[{"course":"a","date":"2027-01-10","start":"09:00","duration":120}]}';
    return{pack,err,done,summary,useSample,onFile,apply,example,fa,go:p=>router.push(p)};
  }}
</script>

<template>
  <div class="stack"><page-head title="ورود برنامه" sub="برنامهٔ ترم را یک‌جا وارد کن" back="/academic"></page-head>
    <section class="card aiwait"><span class="soon">به‌زودی</span><h3>عکس یا PDF برنامه را بده</h3><p>قرار است هوش مصنوعی عکس یا PDF برنامه‌ات را بخواند، درس‌ها، ساعت‌ها و امتحان‌ها را بسازد و برایشان یادآوری بگذارد. این بخش هنوز وصل نشده؛ فعلاً با گزینه‌های پایین کار می‌کند.</p></section>
    <section class="card"><h3>گزینه‌های فعال</h3>
      <button class="btn gold" @click="useSample">افزودن برنامهٔ ترم نمونه</button>
      <label class="btn ghost filebtn">انتخاب فایل برنامه (JSON)<input type="file" accept=".json,application/json" @change="onFile"></label>
      <p v-if="err" class="err" role="alert">{{err}}</p></section>
    <section v-if="summary" class="card prev"><h3>{{summary.title}}</h3><p>{{fa(summary.c)}} درس، {{fa(summary.k)}} جلسهٔ کلاس و {{fa(summary.x)}} امتحان اضافه می‌شود. مواردی که از قبل داری تکرار نمی‌شوند.</p><button class="btn" @click="apply">تأیید و افزودن</button></section>
    <section v-if="done" class="card prev ok"><h3>انجام شد</h3><p>{{fa(done.courses)}} درس، {{fa(done.classes)}} کلاس و {{fa(done.exams)}} امتحان اضافه شد.</p>
      <p v-for="s in done.skipped" :key="s" class="hint">ردشد: {{s}}</p>
      <button class="btn" @click="go('/academic/schedule')">دیدن برنامهٔ کلاسی</button><button class="btn ghost" @click="go('/plan?tab=week')">دیدن در برنامهٔ هفته</button></section>
    <details class="card fmt"><summary>قالب فایل JSON</summary><pre dir="ltr">{{example}}</pre><p class="hint">day: ۰ شنبه تا ۶ جمعه. تاریخ امتحان به میلادی و به شکل سال-ماه-روز.</p></details></div>
</template>
