<script>
import { jParts, todayIso, fa } from '../../utils/date.js'
import { NAV, HOME } from '../../constants/siteContent.js'
import { CONTACT, SOCIAL } from '../../constants/contact.js'
import Logo from '../common/AppLogo.vue'

const ICON={
  aparat:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM10 8.5l5 3.5-5 3.5v-7z',
  telegram:'M21 4L3 11l5 2 2 6 3-4 5 4 3-15zM8 13l10-6',
  instagram:'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM17.5 6.5h.01'};

export default {components:{Logo},setup:()=>({year:fa(jParts(todayIso()).y),NAV,CONTACT,SOCIAL,ICON,socials:HOME.contact.items})}
</script>

<template>
  <footer class="lp-foot"><div class="lp-wrap">
    <div class="lp-footgrid">
      <div class="lp-footabout"><router-link class="lp-brand" to="/#home"><logo></logo><span>پرتوراه</span></router-link><p>درس، کار و زندگی شخصی در یک مسیر هماهنگ.</p></div>
      <nav aria-label="دسترسی سریع"><h2>دسترسی سریع</h2><router-link v-for="l in NAV" :key="l.to" :to="l.to">{{l.label}}</router-link><router-link to="/login">ورود / ثبت‌نام</router-link></nav>
      <div class="lp-footsoc"><h2>ارتباط با ما</h2>
        <a v-if="CONTACT.email" :href="'mailto:'+CONTACT.email" dir="ltr">{{CONTACT.email}}</a>
        <ul><li v-for="s in socials" :key="s.key"><a v-if="SOCIAL[s.key]" :href="SOCIAL[s.key]" target="_blank" rel="noopener noreferrer" :aria-label="s.name"><svg viewBox="0 0 24 24" aria-hidden="true"><path :d="ICON[s.key]"/></svg></a><span v-else class="off" :title="s.name+'، به‌زودی'" role="img" :aria-label="s.name+'، به‌زودی'"><svg viewBox="0 0 24 24" aria-hidden="true"><path :d="ICON[s.key]"/></svg></span></li></ul></div>
    </div>
    <div class="lp-footend"><small>© {{year}} پرتوراه. همهٔ حقوق محفوظ است.</small></div>
  </div></footer>
</template>
