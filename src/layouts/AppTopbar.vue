<script>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { auth } from '../services/auth.js'
import { closeSheet, touch } from '../composables/useUi.js'
import Icon from '../components/common/AppIcon.vue'
import Logo from '../components/common/AppLogo.vue'

/* سربرگ ثابت: لوگو و نام سمت راست، تنظیمات سریع سمت چپ */

export default {components:{Logo,Icon},
  setup(){
    const open=ref(false),root=ref(null),router=useRouter();
    const away=e=>{if(open.value&&root.value&&!root.value.contains(e.target)&&!(e.target&&e.target.closest&&e.target.closest('.pmenu')))open.value=false};
    onMounted(()=>document.addEventListener('pointerdown',away));
    onUnmounted(()=>document.removeEventListener('pointerdown',away));
    return{open,root,go:p=>{open.value=false;router.push(p)},logout:()=>{open.value=false;closeSheet();auth.logout();router.replace('/login');touch()}};
  }}
</script>

<template>
  <header ref="root" class="topbar"><logo></logo><b>پرتوراه</b><div class="qs"><button class="gear" aria-label="تنظیمات سریع" :aria-expanded="open?'true':'false'" @click="open=!open"><icon n="settings"></icon></button>
    <div v-if="open" class="pmenu qmenu"><button type="button" @click="go('/settings')"><icon n="settings"></icon>تنظیمات</button><button type="button" @click="go('/profile')"><icon n="personal"></icon>پروفایل</button><button type="button" @click="go('/subscription')"><icon n="star"></icon>اشتراک</button><hr class="pm-sep"><button type="button" class="danger" @click="logout"><icon n="exit"></icon>خروج از حساب</button></div></div></header>
</template>
