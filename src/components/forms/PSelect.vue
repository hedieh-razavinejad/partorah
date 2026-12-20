<script>
import { ref, computed, onMounted, onUnmounted } from 'vue'

/* انتخاب‌گر شیشه‌ای: جای select بومی؛ گزینه‌ها [مقدار، برچسب] */

export default {props:['modelValue','options','placeholder','label'],emits:['update:modelValue'],
  setup(props,{emit}){
    const open=ref(false),root=ref(null),menuStyle=ref({});
    const current=computed(()=>{const o=(props.options||[]).find(x=>String(x[0])===String(props.modelValue));return o?o[1]:''});
    const place=()=>{
      const b=root.value&&root.value.querySelector('.pbtn');if(!b)return;
      const r=b.getBoundingClientRect(),vh=window.innerHeight,below=vh-r.bottom-14,above=r.top-14,up=below<200&&above>below;
      const w=Math.max(r.width,150),left=Math.min(Math.max(8,r.right-w),window.innerWidth-w-8);
      menuStyle.value={position:'fixed',left:left+'px',right:'auto',width:w+'px',maxHeight:Math.min(260,Math.max(130,up?above:below))+'px',top:up?'auto':r.bottom+6+'px',bottom:up?vh-r.top+6+'px':'auto'};
    };
    let t0=0;const toggle=()=>{open.value=!open.value;if(open.value){t0=Date.now();place()}};
    const choose=v=>{emit('update:modelValue',v);open.value=false};
    const away=e=>{if(open.value&&root.value&&!root.value.contains(e.target)&&!(e.target&&e.target.closest&&e.target.closest('.pmenu')))open.value=false};
    const shut=e=>{if(Date.now()-t0<400)return;if(open.value&&!(e.target&&e.target.closest&&e.target.closest('.pmenu')))open.value=false};
    const onEsc=e=>{if(e.key==='Escape'&&open.value){open.value=false;e.stopPropagation();const b=root.value&&root.value.querySelector('.pbtn');if(b)b.focus()}};
    onMounted(()=>{window.addEventListener('keydown',onEsc,true);document.addEventListener('pointerdown',away);window.addEventListener('scroll',shut,true);window.addEventListener('resize',shut)});
    onUnmounted(()=>{window.removeEventListener('keydown',onEsc,true);document.removeEventListener('pointerdown',away);window.removeEventListener('scroll',shut,true);window.removeEventListener('resize',shut)});
    return{open,root,current,choose,toggle,menuStyle};
  }}
</script>

<template>
  <div ref="root" class="psel" :class="{open:open}"><button type="button" class="pbtn" :aria-label="label" :aria-haspopup="'listbox'" :aria-expanded="open?'true':'false'" @click="toggle"><span :class="{ph:!current}">{{current||placeholder||'انتخاب'}}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"></path></svg></button>
    <teleport to="body"><div v-if="open" class="pmenu" role="listbox" dir="rtl" :style="menuStyle"><button type="button" v-for="o in options" :key="o[0]" role="option" :class="{on:String(o[0])===String(modelValue)}" @click="choose(o[0])">{{o[1]}}</button></div></teleport></div>
</template>
