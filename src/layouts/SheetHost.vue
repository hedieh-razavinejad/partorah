<script>
import { computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { oneName } from '../constants/schema.js'
import { ui, closeSheet } from '../composables/useUi.js'
import FieldsForm from '../components/forms/FieldsForm.vue'
import ItemPanel from '../components/activity/ItemPanel.vue'
import DaySheet from '../components/activity/DaySheet.vue'
import AddSheet from '../components/activity/AddSheet.vue'

export default {
  components: { FieldsForm, ItemPanel, DaySheet, AddSheet },
  setup() {
    const yes=()=>{const c=ui.confirm;ui.confirm=null;c.run()};
    const title=computed(()=>{const s=ui.sheet;if(!s)return'';if(s.kind==='item')return'جزئیات';if(s.kind==='day')return'یادداشت روز';if(s.kind==='add')return'افزودن برنامهٔ جدید';return(s.id?'ویرایش ':'افزودن ')+oneName(s.table,s.domain)});
    watch(()=>!!ui.sheet||!!ui.confirm,v=>document.documentElement.classList.toggle('locked-sheet',v));
    /* دسترس‌پذیری: Escape پنجره را می‌بندد؛ فوکوس به پنجره می‌رود و بعد از بسته‌شدن برمی‌گردد */
    let opener=null;
    const focusIn=async sel=>{await nextTick();const el=document.querySelector(sel);if(el)el.focus({preventScroll:true})};
    watch(()=>ui.sheet,(now,prev)=>{
      if(now&&!prev)opener=document.activeElement;
      if(now)focusIn('.sheet[role=dialog]');
      else if(prev){const o=opener;opener=null;if(o&&document.contains(o)&&o.focus)o.focus({preventScroll:true})}
    });
    watch(()=>ui.confirm,v=>{if(v)focusIn('.sheet.confirm')});
    const onKey=e=>{if(e.key!=='Escape')return;if(ui.confirm){ui.confirm=null;return}if(ui.sheet)closeSheet()};
    onMounted(()=>document.addEventListener('keydown',onKey));
    onUnmounted(()=>{document.removeEventListener('keydown',onKey);document.documentElement.classList.remove('locked-sheet')});
    return{ui,closeSheet,yes,title};
  }
}
</script>

<template>
  <div v-if="ui.sheet" class="overlay" @click.self="closeSheet"><div class="sheet" role="dialog" aria-modal="true" :aria-label="title" tabindex="-1">
        <div class="line"><h2>{{title}}</h2><button class="chip" @click="closeSheet">بستن</button></div>
        <item-panel v-if="ui.sheet.kind==='item'" :key="ui.sheet.n" :item="ui.sheet.item"></item-panel>
        <day-sheet v-else-if="ui.sheet.kind==='day'" :key="ui.sheet.n" :date="ui.sheet.date"></day-sheet>
        <add-sheet v-else-if="ui.sheet.kind==='add'"></add-sheet>
        <fields-form v-else :key="ui.sheet.n" :table="ui.sheet.table" :domain="ui.sheet.domain" :id="ui.sheet.id" :preset="ui.sheet.preset" :parent="ui.sheet.parent"></fields-form></div></div>
      <div v-if="ui.confirm" class="overlay middle"><div class="sheet confirm" role="alertdialog" aria-modal="true" aria-label="تأیید حذف" tabindex="-1"><h2>حذف «{{ui.confirm.name}}»؟</h2><p>{{ui.confirm.note||'این کار برگشت‌پذیر نیست.'}}</p><div class="actions"><button class="btn red" @click="yes">حذف</button><button class="btn ghost" @click="ui.confirm=null">انصراف</button></div></div></div>
      <div v-if="ui.toast" class="toast" role="status">{{ui.toast}}</div>
</template>
