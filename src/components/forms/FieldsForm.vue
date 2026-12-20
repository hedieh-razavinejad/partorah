<script>
import { ref, reactive } from 'vue'
import { todayIso, fa } from '../../utils/date.js'
import { fail } from '../../utils/errors.js'
import { SCHEMA } from '../../constants/schema.js'
import { findRow, getSettings } from '../../services/dataStore.js'
import { repositoryFor, sessionRepository, questionRepository, settingsRepository } from '../../services/repositories/index.js'
import { closeSheet } from '../../composables/useUi.js'
import { useFormSubmit } from '../../composables/useFormSubmit.js'
import DateField from './DateField.vue'
import PSelect from './PSelect.vue'

export default {props:['table','domain','id','preset','parent'],components:{DateField,PSelect},
  setup(props){
    const fields=SCHEMA[props.table].fields(props.domain);
    const child=props.table==='session'||props.table==='question';
    let old=null;
    if(props.id){const l=child?findRow('learning',props.parent):null;old=child?((l&&l[props.table+'s'])||[]).find(x=>x.id===props.id)||null:findRow(props.table,props.id)||null}
    const start={};
    fields.forEach(f=>{start[f.key]=f.init!==undefined?f.init:f.type==='date'&&f.required?todayIso():''});
    const preset=props.preset||{};
    const model=reactive({...start,...preset,...(old||{})});
    if(!old)fields.forEach(f=>{if(f.required&&f.options&&model[f.key]===''){const o=f.options(props.domain)[0];if(o&&f.key!=='source')model[f.key]=o[0]}});
    const addKey=ref(''),newName=ref('');
    const setSelect=(f,i)=>{if(i==='__new'){addKey.value=f.key;newName.value='';return}addKey.value='';const o=f.options(props.domain);model[f.key]=i===''?'':o[Number(i)][0]};
    const addOwn=async f=>{const n=newName.value.trim();if(!n){form.error.value='نام را بنویسید.';return}
      try{
        if(f.add){const o=f.options(props.domain).find(x=>String(x[1]).trim()===n);
          if(o)model[f.key]=o[0];
          else{const made=await repositoryFor(f.add.table).create({title:n,domain:f.add.domain||(f.add.table==='courses'?undefined:props.domain),...f.add.init});model[f.key]=made.id}}
        else{const cur=getSettings().custom||{},list=cur[f.key]||[];
          if(!f.options(props.domain).some(x=>x[1]===n))await settingsRepository.update({custom:{...cur,[f.key]:[...list,n]}});
          model[f.key]=n}
        form.error.value='';newName.value='';addKey.value='';
      }catch(e){form.error.value=e.message||'افزودن انجام نشد.'}};
    const selected=f=>{const i=f.options(props.domain).findIndex(o=>String(o[0])===String(model[f.key]));return i<0?'':i};
    const pickFile=(f,ev)=>{
      const file=ev.target.files[0];if(!file)return;
      if(!/\.(pdf|docx?|pptx?|xlsx?|png|jpe?g|zip|txt|mp4)$/i.test(file.name)||file.size>5*1024*1024){form.error.value='نوع یا حجم فایل مجاز نیست.';ev.target.value='';return}
      model[f.key]={name:file.name,size:file.size};
    };
    const isEmpty=v=>v===''||v==null||(typeof v==='string'&&!v.trim());
    const rangeText=f=>f.min!==undefined&&f.max!==undefined?'بین '+fa(f.min)+' تا '+fa(f.max):f.min!==undefined?'حداقل '+fa(f.min):'حداکثر '+fa(f.max);
    const outOfRange=f=>{const v=model[f.key];if(f.type!=='number'||v===''||v==null)return false;
      return!Number.isFinite(Number(v))||(f.min!==undefined&&v<f.min)||(f.max!==undefined&&v>f.max)};
    const form=useFormSubmit(async()=>{
      const missing=fields.find(f=>f.required&&isEmpty(model[f.key]));
      if(missing)throw fail(422,'VAL-01','«'+missing.label+'» را وارد کنید.',missing.key);
      const bad=fields.find(outOfRange);
      if(bad)throw fail(422,'VAL-02','«'+bad.label+'» باید '+rangeText(bad)+' باشد.',bad.key);
      const data={...model};
      fields.forEach(f=>{if(typeof data[f.key]==='string')data[f.key]=data[f.key].trim()});
      if(props.domain)data.domain=props.domain;
      if(props.table==='session'){
        if(props.id)await sessionRepository.update(props.parent,props.id,data);else await sessionRepository.create(props.parent,data);
        return data.date<todayIso()?'ذخیره شد. توجه: این زمان گذشته است.':undefined;
      }
      if(props.table==='question'){if(props.id)await questionRepository.update(props.parent,props.id,data);else await questionRepository.create(props.parent,data);return}
      if(props.table==='learning'){data.sessions=data.sessions||[];data.questions=data.questions||[]}
      const repo=repositoryFor(props.table);
      if(props.id)await repo.update(props.id,data);else await repo.create(data);
    });
    const cats=ref((getSettings().categories||[]).slice()),addingCat=ref(false),newCat=ref('');
    const catOptions=()=>{const l=cats.value.slice();if(model.category&&!l.includes(model.category))l.push(model.category);return[['','بدون دسته'],...l.map(c=>[c,c]),['__new','＋ دسته‌بندی جدید']]};
    const pickCat=(f,v)=>{if(v==='__new'){addingCat.value=true;return}addingCat.value=false;model[f.key]=v};
    const addCat=async f=>{const n=newCat.value.trim();if(!n)return;
      try{const cur=getSettings().categories||[];if(!cur.includes(n))await settingsRepository.update({categories:[...cur,n]});
        cats.value=(getSettings().categories||[]).slice();model[f.key]=n;newCat.value='';addingCat.value=false;form.error.value=''}
      catch(e){form.error.value=e.message||'افزودن انجام نشد.'}};
    const optsFor=f=>[['','انتخاب نشده'],...f.options(props.domain).map((o,i)=>[i,o[1]]),...(f.add||f.custom?[['__new','＋ افزودن '+(f.add?f.add.what:f.what||'گزینه')+' جدید']]:[])];
    return{addKey,newName,addOwn,fields,model,setSelect,selected,pickFile,closeSheet,cats,addingCat,newCat,catOptions,pickCat,addCat,optsFor,...form};
  }}
</script>

<template>
  <form @submit.prevent="submit" novalidate>
    <div v-for="f in fields" :key="f.key" class="field" :class="{invalid:errorField===f.key}"><span>{{f.label}}<b v-if="f.required" class="req"> *</b></span>
      <textarea v-if="f.type==='textarea'" v-model="model[f.key]" rows="2" :aria-label="f.label" maxlength="600"></textarea>
      <div v-else-if="f.type==='select'" class="catbox"><p-select :model-value="selected(f)" :options="optsFor(f)" :label="f.label" @update:modelValue="setSelect(f,$event)"></p-select>
      <div v-if="addKey===f.key" class="catadd"><input v-model="newName" maxlength="40" :placeholder="'نام '+(f.add?f.add.what:'گزینه')+' را بنویسید'" :aria-label="'نام جدید'" @keydown.enter.prevent="addOwn(f)"><button type="button" class="btn gold" @click="addOwn(f)">افزودن</button></div></div>
      <div v-else-if="f.type==='category'" class="catbox"><p-select :model-value="model[f.key]" :options="catOptions()" :label="f.label" @update:modelValue="pickCat(f,$event)"></p-select>
        <div v-if="addingCat" class="catadd"><input v-model="newCat" maxlength="24" placeholder="نام دسته‌بندی جدید" :aria-label="'دسته‌بندی جدید'"><button type="button" class="btn gold" @click="addCat(f)">افزودن</button></div></div>
      <date-field v-else-if="f.type==='date'" v-model="model[f.key]" :required="f.required"></date-field>
      <input v-else-if="f.type==='number'" type="number" inputmode="decimal" v-model.number="model[f.key]" :min="f.min" :max="f.max" :step="f.step" :aria-label="f.label">
      <input v-else-if="f.type==='time'" type="time" v-model="model[f.key]" :aria-label="f.label">
      <template v-else-if="f.type==='file'"><input type="file" @change="pickFile(f,$event)" :aria-label="f.label"><small v-if="model[f.key]">{{model[f.key].name}}</small></template>
      <input v-else-if="f.type==='url'" type="url" dir="ltr" v-model.trim="model[f.key]" :aria-label="f.label">
      <input v-else type="text" v-model="model[f.key]" maxlength="120" :aria-label="f.label" :aria-invalid="errorField===f.key?'true':null">
      <small v-if="errorField===f.key&&error" class="error" role="alert">{{error}}</small>
    </div>
    <p v-if="error&&!errorField" class="error" role="alert">{{error}}</p>
    <div class="actions"><button class="btn" :disabled="busy">ذخیره</button><button type="button" class="btn ghost" @click="closeSheet">انصراف</button></div></form>
</template>
