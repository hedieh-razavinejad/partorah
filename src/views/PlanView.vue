<script>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { DAY_NAMES, MONTHS, addDays, weekIndex, todayIso, jParts, fa, J, toMin, fromMin } from '../utils/date.js'
import { TYPE } from '../constants/options.js'
import { occasionOf } from '../constants/content.js'
import { planItems, togglePlan, dayProgress } from '../services/plan.js'
import { ui, attempt, openItem } from '../composables/useUi.js'
import { settings } from '../composables/useData.js'
import Icon from '../components/common/AppIcon.vue'
import PageHead from '../components/common/PageHead.vue'
import EmptyState from '../components/common/EmptyState.vue'

/* --- برنامه من (CR-04) --- */

export default {components:{PageHead,EmptyState,Icon},
  setup(){
    const t=todayIso(),route=useRoute(),router=useRouter();
    const TABS=['today','week','month','due'];
    const defaultTab={day:'today',week:'week',month:'month'}[settings().calendarView]||'today';
    const tab=ref(TABS.includes(route.query.tab)?route.query.tab:defaultTab);
    const day=ref(t),sel=ref(t),domain=ref(''),dueWin=ref(settings().dueDays||7);
    const weekFrom=iso=>addDays(iso,-((weekIndex(iso)-settings().weekStart+7)%7));
    const setTab=k=>{tab.value=k;if(route.query.tab!==k)router.replace({path:'/plan',query:{tab:k}})};
    watch(()=>route.query.tab,v=>{if(TABS.includes(v)&&v!==tab.value)tab.value=v});
    const ICON={class:'academic',exam:'target',assignment:'folder',project:'work',task:'check',event:'calendar',session:'bulb'};
    const iconOf=i=>ICON[i.type]||'today';
    const okDom=i=>!domain.value||i.domain===domain.value;
    const itemsOn=(a,b)=>{ui.rev;return planItems(a,b).filter(okDom)};
    const sortT=l=>l.slice().sort((x,y)=>(x.start||'99').localeCompare(y.start||'99'));
    const nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
    /* امروز */
    const dayItems=computed(()=>itemsOn(day.value,day.value));
    const timed=computed(()=>sortT(dayItems.value.filter(i=>i.start)));
    const untimed=computed(()=>dayItems.value.filter(i=>!i.start));
    const important=computed(()=>dayItems.value.filter(i=>!i.done&&(i.priority==='high'||i.type==='exam')));
    /* فقط مواردی که قابل تیک‌زدن‌اند در درصد پیشرفت حساب می‌شوند (کلاس مخرج نیست) */
    const prog=computed(()=>dayProgress(dayItems.value));
    const doneN=computed(()=>prog.value.done),checkableN=computed(()=>prog.value.total),pct=computed(()=>prog.value.pct);
    const dur=i=>{const e=i.end||(i.duration?fromMin(toMin(i.start)+Number(i.duration)):''),m=e?toMin(e)-toMin(i.start):30;return m>0?m:30};
    const rows=computed(()=>{const out=[];let prevEnd=null;const n=day.value===t?nowMin():-1;
      timed.value.forEach(i=>{const s=toMin(i.start),m=dur(i);
        if(prevEnd!==null&&s-prevEnd>=30)out.push({gap:true,key:'g'+i.key,text:fa(s-prevEnd)+' دقیقه فاصله'});
        out.push({i,key:i.key,min:m,live:n>=s&&n<s+m,left:s+m-n,h:Math.round(Math.min(150,Math.max(54,m*0.9)))});
        prevEnd=Math.max(prevEnd||0,s+m)});return out});
    const dayTitle=computed(()=>day.value===t?'امروز':J.long(day.value));
    const shiftDay=n=>{day.value=addDays(day.value,n)};
    /* هفته */
    const wfrom=computed(()=>weekFrom(day.value));
    const wdays=computed(()=>{const list=itemsOn(wfrom.value,addDays(wfrom.value,6));
      return Array.from({length:7},(_,k)=>{const date=addDays(wfrom.value,k),l=sortT(list.filter(i=>i.date===date));return{date,name:DAY_NAMES[weekIndex(date)],num:fa(jParts(date).d),list:l,dots:[...new Set(l.map(x=>x.domain))].slice(0,3),k}})});
    const goDay=d=>{day.value=d;setTab('today')};
    /* ماه */
    const mp=computed(()=>jParts(sel.value));
    const mdays=computed(()=>{const p=jParts(sel.value),first=addDays(sel.value,1-p.d),out=[];for(let d=first;jParts(d).m===p.m;d=addDays(d,1))out.push(d);return out});
    const mitems=computed(()=>itemsOn(mdays.value[0],mdays.value[mdays.value.length-1]));
    const cells=computed(()=>mdays.value.map(d=>{const l=mitems.value.filter(i=>i.date===d);const o=occasionOf(d);return{d,num:fa(jParts(d).d),dots:[...new Set(l.map(x=>x.domain))].slice(0,3),n:l.length,hol:weekIndex(d)===6||!!(o&&o.holiday),occ:o}}));
    const blanks=computed(()=>(weekIndex(mdays.value[0])-settings().weekStart+7)%7);
    const heads=computed(()=>Array.from({length:7},(_,i)=>DAY_NAMES[(settings().weekStart+i)%7].slice(0,1)));
    const pick=d=>{sel.value=d;day.value=d};
    const moveMonth=n=>{const d=mdays.value;sel.value=n>0?addDays(d[d.length-1],1):addDays(d[0],-1);day.value=sel.value};
    const monthTitle=computed(()=>MONTHS[mp.value.m-1]+' '+fa(mp.value.y));
    const selItems=computed(()=>sortT(mitems.value.filter(i=>i.date===sel.value)));
    const occs=computed(()=>cells.value.filter(c=>c.occ));
    /* نزدیک موعد */
    const dueList=computed(()=>{ui.rev;return planItems(t,addDays(t,dueWin.value)).filter(i=>['exam','assignment','project','task'].includes(i.type)&&!i.done&&okDom(i)).sort((a,b)=>a.date.localeCompare(b.date))});
    const dueGroups=computed(()=>{const g=[];dueList.value.forEach(i=>{const p=jParts(i.date),key=p.y+'-'+p.m;let x=g.find(y=>y.key===key);if(!x){x={key,title:MONTHS[p.m-1]+' '+fa(p.y),list:[]};g.push(x)}x.list.push({...i,num:fa(p.d),wd:DAY_NAMES[weekIndex(i.date)],left:daysBetween(t,i.date)})});return g});
    const daysBetween=(a,b)=>Math.round((new Date(b)-new Date(a))/864e5);
    const leftText=n=>n===0?'امروز':n===1?'فردا':fa(n)+' روز مانده';
    const toggle=i=>attempt(()=>togglePlan(i));
    const addAt=(date,start)=>{ui.sheet={kind:'add',n:Date.now(),date,start:start||''}};
    const noteDay=d=>{ui.sheet={kind:'day',date:d,n:Date.now()}};
    return{tab,setTab,day,sel,domain,dueWin,t,rows,untimed,important,pct,doneN,checkableN,dayItems,dayTitle,shiftDay,wdays,goDay,cells,blanks,heads,pick,moveMonth,monthTitle,selItems,occs,dueGroups,dueList,leftText,toggle,addAt,noteDay,openItem,iconOf,TYPE,J,fa,
      tabs:[['today','امروز'],['week','هفته'],['month','ماه'],['due','نزدیک موعد']],
      doms:[['','همه'],['academic','تحصیلی'],['work','کاری'],['personal','شخصی']],dueOpts:[3,7,14,30]};
  }}
</script>

<template>
  <div class="stack myplan"><page-head :title="tab==='month'?'تقویم':'برنامه من'" sub="هرچه می‌نویسی، همین‌جا می‌بینی"><button class="btn" @click="addAt(sel)">＋ کار تازه</button></page-head>
    <nav class="ptabs" aria-label="بخش‌های برنامه"><button v-for="x in tabs" :key="x[0]" :class="{on:tab===x[0]}" @click="setTab(x[0])">{{x[1]}}</button></nav>
    <div class="dchips"><button v-for="d in doms" :key="d[0]" :class="[d[0],{on:domain===d[0]}]" @click="domain=d[0]">{{d[1]}}</button></div>

    <div :key="tab" class="tabpane">
    <template v-if="tab==='today'">
      <section class="dayhero"><div class="dh1"><button class="round" aria-label="روز قبل" @click="shiftDay(-1)"><icon n="back"></icon></button><div class="grow"><b>{{dayTitle}}</b><small>{{J.long(day)}}</small></div><button class="round" aria-label="روز بعد" @click="shiftDay(1)"><icon n="fwd"></icon></button></div>
        <div class="dh2"><div class="ring" :style="{'--p':pct}"><b>{{fa(pct)}}٪</b></div><p><template v-if="checkableN"><b>{{fa(doneN)}} از {{fa(checkableN)}}</b> کار انجام شد</template><template v-else>برای این روز کاری برای علامت‌زدن نیست</template><small v-if="day!==t"><button class="link" @click="day=t">برگشت به امروز</button></small></p></div></section>
      <section v-if="important.length" class="imp"><h3>اول این‌ها</h3><div class="improw"><button v-for="i in important" :key="'m'+i.key" :class="i.domain" @click="openItem(i)"><span><icon :n="iconOf(i)"></icon></span><em>{{i.title}}</em></button></div></section>
      <section v-if="rows.length" class="tline"><h3>برنامهٔ امروز</h3>
        <template v-for="r in rows" :key="r.key"><p v-if="r.gap" class="gap"><icon n="moon"></icon>{{r.text}}</p>
          <div v-else class="trow2" :class="[r.i.domain,{done:r.i.done,live:r.live}]">
            <div class="tt2"><b>{{fa(r.i.start)}}</b><small v-if="r.i.end">{{fa(r.i.end)}}</small></div>
            <div class="node" :style="{height:r.h+'px'}"><icon :n="iconOf(r.i)"></icon></div>
            <button class="tx" @click="openItem(r.i)"><small v-if="r.live" class="liv">{{fa(r.left)}} دقیقه مانده</small><b>{{r.i.title}}</b><small>{{TYPE[r.i.type]}} · {{fa(r.min)}} دقیقه</small><span v-if="r.i.place" class="pl">📍 {{r.i.place}}</span></button>
            <button v-if="r.i.checkable" class="check" :class="{on:r.i.done}" :aria-pressed="r.i.done" :aria-label="'انجام شد: '+r.i.title" @click="toggle(r.i)"><icon v-if="r.i.done" n="check"></icon></button></div></template></section>
      <section v-if="untimed.length" class="loose"><h3>کارهای بدون ساعت</h3>
        <div v-for="i in untimed" :key="i.key" class="urow" :class="[i.domain,{done:i.done}]"><button v-if="i.checkable" class="check" :class="{on:i.done}" :aria-pressed="i.done" :aria-label="'انجام شد: '+i.title" @click="toggle(i)"><icon v-if="i.done" n="check"></icon></button><button class="grow" @click="openItem(i)">{{i.title}}</button><small v-if="i.place">📍 {{i.place}}</small></div></section>
      <empty-state v-if="!dayItems.length" text="برای این روز چیزی ننوشته‌ای." action="افزودن کار" @add="addAt(day)"></empty-state></template>

    <template v-else-if="tab==='week'">
      <div class="wstrip"><button v-for="d in wdays" :key="d.date" :class="{today:d.date===t}" @click="goDay(d.date)"><small>{{d.name.slice(0,1)}}</small><b>{{d.num}}</b><span><i v-for="x in d.dots" :key="x" :class="x"></i></span></button></div>
      <div class="wbands"><section v-for="d in wdays" :key="d.date" class="wband" :class="['w'+d.k,{today:d.date===t}]">
        <button class="wbh" @click="goDay(d.date)"><b>{{d.name}}</b><span>{{d.num}} {{J.short(d.date).split(' ').slice(1).join(' ')}}</span><em v-if="d.list.length">{{fa(d.list.length)}}</em></button>
        <div class="wbi"><button v-for="i in d.list" :key="i.key" :class="[i.domain,{done:i.done}]" @click="openItem(i)"><small>{{i.start?fa(i.start):'روز'}}</small>{{i.title}}</button><small v-if="!d.list.length" class="free">آزاد</small></div></section></div></template>

    <template v-else-if="tab==='month'">
      <section class="mcard"><div class="mhead"><button class="round" aria-label="ماه قبل" @click="moveMonth(-1)"><icon n="back"></icon></button><b>{{monthTitle}}</b><button class="round" aria-label="ماه بعد" @click="moveMonth(1)"><icon n="fwd"></icon></button></div>
        <div class="mgrid"><small v-for="(h,i) in heads" :key="'h'+i">{{h}}</small><span v-for="b in blanks" :key="'b'+b"></span>
          <button v-for="c in cells" :key="c.d" :class="{today:c.d===t,sel:c.d===sel,hol:c.hol}" :aria-label="c.num" @click="pick(c.d)"><b>{{c.num}}</b><i class="dots"><u v-for="x in c.dots" :key="x" :class="x"></u></i></button></div>
        <div class="legend"><span class="academic">تحصیلی</span><span class="work">کاری</span><span class="personal">شخصی</span></div></section>
      <section class="dagenda"><div class="line"><h3>{{J.long(sel)}}</h3><span><button class="chip" @click="noteDay(sel)">یادداشت</button> <button class="chip gold" @click="addAt(sel)">＋ افزودن</button></span></div>
        <button v-for="i in selItems" :key="i.key" class="arow" :class="[i.domain,{done:i.done}]" @click="openItem(i)"><span class="bar"></span><b>{{i.title}}</b><small>{{i.start?fa(i.start)+' · ':''}}{{TYPE[i.type]}}</small></button>
        <p v-if="!selItems.length" class="hint">این روز برنامه‌ای ندارد.</p></section>
      <section v-if="occs.length" class="occs"><h3>مناسبت‌های این ماه</h3><p v-for="c in occs" :key="c.d" :class="{hol:c.occ.holiday}"><b>{{c.num}}</b>{{c.occ.title}}</p></section></template>

    <template v-else>
      <div class="dwin"><span>کارهای مهلت‌دار تا</span><button v-for="n in dueOpts" :key="n" :class="{on:dueWin===n}" @click="dueWin=n">{{fa(n)}} روز</button></div>
      <section v-for="g in dueGroups" :key="g.key" class="dmonth"><h2>{{g.title}}</h2>
        <button v-for="i in g.list" :key="i.key" class="drow" :class="i.domain" @click="openItem(i)"><span class="dday"><b>{{i.num}}</b><small>{{i.wd}}</small></span><span class="grow"><b>{{i.title}}</b><small>{{TYPE[i.type]}}</small></span><em :class="{hot:i.left<=1}">{{leftText(i.left)}}</em></button></section>
      <empty-state v-if="!dueGroups.length" text="در این بازه مهلتی نزدیک نیست؛ خیالت راحت." action="افزودن کار" @add="addAt(t)"></empty-state></template></div></div>
</template>
