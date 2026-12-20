<script>
import PublicLayout from '../components/public/PublicLayout.vue'
import { vReveal } from '../composables/useReveal.js'
import { HOME, DIMENSIONS, PHONE } from '../constants/siteContent.js'
import { SOCIAL } from '../constants/contact.js'
import '../assets/home.css'

/* هوم‌پیج تک‌صفحه‌ای: هیرو، درباره + سه مسیر، راهنما، ارتباط، دعوت نهایی. متن‌ها در constants/siteContent.js و آدرس شبکه‌ها در constants/contact.js */
const ICON={
  aparat:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM10 8.5l5 3.5-5 3.5v-7z',
  telegram:'M21 4L3 11l5 2 2 6 3-4 5 4 3-15zM8 13l10-6',
  instagram:'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM17.5 6.5h.01'};

export default {components:{PublicLayout},directives:{reveal:vReveal},
  setup(){
    const steps=[...DIMENSIONS.map(d=>({name:d.name,text:d.text,c:d.color})),{name:HOME.paths.end.name,text:HOME.paths.end.text,c:'gold',end:true}];
    return{HOME,PHONE,ICON,steps,links:SOCIAL};
  }}
</script>

<template>
  <public-layout>
    <!-- ۱. هیرو: فقط عنوان، زیرعنوان و دکمه‌ها، وسط‌چین در دل یک ترکیب نوری -->
    <section id="home" class="lp-sec hx" aria-labelledby="hero-title">
      <div class="hx-light" aria-hidden="true"><i class="hx-halo"></i></div>
      <div class="hx-body">
        <h1 id="hero-title"><span>{{HOME.hero.title[0]}}</span><span>{{HOME.hero.title[1]}}</span></h1>
        <p class="hx-sub">{{HOME.hero.sub}}</p>
        <div class="hx-cta"><router-link class="lp-btn gold big" to="/welcome">{{HOME.hero.cta}}</router-link><router-link class="lp-btn ghost big" to="/login">{{HOME.hero.login}}</router-link></div>
      </div>
    </section>

    <!-- ۲. درباره پرتوراه و در انتها سه مسیر به‌صورت یک جریان -->
    <section id="about" class="lp-sec ab" aria-labelledby="about-title">
      <div class="lp-wrap">
        <header class="ab-head"><p v-reveal class="lp-eyebrow center">{{HOME.about.eyebrow}}</p><h2 id="about-title" v-reveal="60" class="lp-h2">{{HOME.about.title}}</h2>
          <p v-for="(t,i) in HOME.about.paras" :key="i" v-reveal="120+i*80" class="ab-p">{{t}}</p>
          <p v-reveal="300" class="ab-note">{{HOME.about.note}}</p></header>
        <div class="fl-wrap">
          <p v-reveal class="lp-eyebrow center">{{HOME.paths.eyebrow}}</p><h3 v-reveal="60" class="fl-title">{{HOME.paths.title}}</h3>
          <ol v-reveal="100" class="fl">
            <li v-for="s in steps" :key="s.name" class="fl-n" :class="['c-'+s.c,{end:s.end}]"><i aria-hidden="true"></i><h4>{{s.name}}</h4><p>{{s.text}}</p></li>
          </ol>
        </div>
      </div>
    </section>

    <!-- ۳. راهنما: گوشی با نمای داشبورد + توضیح -->
    <section id="guide" class="lp-sec gd" aria-labelledby="guide-title">
      <div class="lp-wrap gd-grid">
        <div class="gd-text"><p v-reveal class="lp-eyebrow">{{HOME.guide.eyebrow}}</p><h2 id="guide-title" v-reveal="60" class="lp-h2">{{HOME.guide.title}}</h2><p v-reveal="120" class="gd-p">{{HOME.guide.text}}</p>
          <ol class="gd-steps"><li v-for="(s,i) in HOME.guide.steps" :key="s.h" v-reveal="160+i*70"><b>{{s.h}}</b><span>{{s.p}}</span></li></ol></div>
        <div v-reveal class="ph-stage">
          <div class="ph" role="img" aria-label="نمایی از داشبورد پرتوراه در گوشی">
            <span class="ph-notch"></span>
            <div class="ph-screen">
              <div class="pm-top"><span class="pm-brand">پرتوراه</span><i class="pm-gear"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/></svg></i></div>
              <div class="pm-greet"><i class="pm-av">ک</i><div><b>{{PHONE.user}}</b><small>قدم‌به‌قدم، اما با هدف.</small></div></div>
              <h5>حوزه‌های من</h5>
              <div class="pm-areas"><span v-for="a in PHONE.areas" :key="a.k" :class="a.k"><b>{{a.n}}</b><u><s :style="{width:a.v+'%'}"></s></u></span></div>
              <h5>برنامهٔ امروز</h5>
              <ul class="pm-list"><li v-for="r in PHONE.today" :key="r.x" :class="r.k"><time>{{r.t}}</time>{{r.x}}</li></ul>
              <p class="pm-due"><b>نزدیک موعد</b>{{PHONE.due.x}}<em>{{PHONE.due.s}}</em></p>
              <div class="pm-brain"><b><svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>بارش فکری</b><span v-for="x in PHONE.ideas" :key="x">{{x}}</span></div>
              <nav class="pm-nav" aria-hidden="true"><i></i><i></i><i class="mid"></i><i></i><i></i></nav>
            </div>
          </div>
          <p class="ph-idea"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>{{HOME.guide.brain}}</p>
        </div>
      </div>
    </section>

    <!-- ۴. ارتباط با ما -->
    <section id="contact" class="lp-sec ct" aria-labelledby="contact-title">
      <div class="lp-wrap">
        <header class="ab-head"><p v-reveal class="lp-eyebrow center">{{HOME.contact.eyebrow}}</p><h2 id="contact-title" v-reveal="60" class="lp-h2">{{HOME.contact.title}}</h2><p v-reveal="120" class="ab-p">{{HOME.contact.text}}</p></header>
        <ul class="ct-list">
          <li v-for="(s,i) in HOME.contact.items" :key="s.key" v-reveal="i*90" class="ct-item" :class="s.key">
            <svg class="ct-ic" viewBox="0 0 24 24" aria-hidden="true"><path :d="ICON[s.key]"/></svg>
            <h3>{{s.name}}</h3><p>{{s.text}}</p>
            <a v-if="links[s.key]" class="ct-go" :href="links[s.key]" target="_blank" rel="noopener noreferrer">{{s.name}}</a>
            <span v-else class="ct-go off">{{HOME.contact.soon}}</span>
          </li>
        </ul>
      </div>
    </section>

    <!-- ۵. دعوت نهایی -->
    <section class="lp-sec fn" aria-labelledby="final-title">
      <div class="fn-glow" aria-hidden="true"></div>
      <div class="lp-wrap"><div class="fn-frame"><h2 id="final-title" v-reveal class="fn-title">{{HOME.final.title}}</h2><p v-reveal="80" class="fn-p">{{HOME.final.text}}</p>
        <div v-reveal="160" class="hx-cta"><router-link class="lp-btn gold big" to="/welcome">{{HOME.final.cta}}</router-link><router-link class="lp-btn ghost big" to="/login">{{HOME.final.login}}</router-link></div></div></div>
    </section>
  </public-layout>
</template>
