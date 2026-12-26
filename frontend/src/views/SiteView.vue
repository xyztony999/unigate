<script setup lang="ts">
import { computed,onMounted,ref } from 'vue'
import { call,errorText,identity } from '../lib/api'
import { branding } from '../lib/branding'
import type { Obj } from '../lib/contract'
import ThemeToggle from '../components/ThemeToggle.vue'
import Icon from '../components/Icon.vue'
// 官网首页 /（S05，ADR-050）：siteEnabled 开=完整官网（项目介绍、自己部署、活动、帮助入口），
// 关=品牌门户（活动 + 原公开门户两入口卡）。匿名可读；已登录工作人员页头换成「进入工作台」。
const REPO='https://github.com/xyztony999/unigate'
const events=ref<Obj[]>([]),total=ref(0),listError=ref(''),loading=ref(false),menuOpen=ref(false)
const intro=computed(()=>branding.value.siteEnabled)
const hasEvents=computed(()=>events.value.length>0||total.value>0)
const FEATURES=[{icon:'users',title:'报名与审核',text:'内置报名表，按活动决定收集哪些字段、要不要手机验证；可以先审后发码，后续加人也走审核。'},
 {icon:'file-up',title:'名单接入',text:'CSV 和 Excel 直接导入，先预览、再对应字段、最后整批提交；也能从飞书多维表格、腾讯文档的结果表读取。'},
 {icon:'scan',title:'检票',text:'工作人员用手机扫码，一组多人可以分批进场；平板能当自助检票 kiosk；现场没报名的由负责人补录。'},
 {icon:'chart-bar',title:'统计与导出',text:'累计入场、分批入场和更正记录都能查；明细导出要登记交付对象，到期自动清理个人数据。'},
 {icon:'image',title:'站点设置',text:'站点名称、logo、浏览器图标、官网开关和对外地址都在管理端改，保存即生效。'}]
const GUIDES=[{icon:'calendar',title:'活动负责人',text:'创建活动、配置规则、审核名单、管理检票',to:'/help/guides/organizer'},
 {icon:'shield-check',title:'系统管理员',text:'账号、授权、平台连接与站点设置',to:'/help/guides/admin'},
 {icon:'scan',title:'检票员',text:'领取终端、扫码检票、处理异常',to:'/help/guides/checker'},
 {icon:'ticket',title:'报名者',text:'怎么报名、查看状态、找回入场码',to:'/help/guides/participant'}]
async function load(){
 loading.value=true;listError.value=''
 try{const page=await call('PublicEventList',{page:1,pageSize:100});events.value=page.items||[];total.value=Number(page.total)||events.value.length}
 catch(e){listError.value='活动列表暂时无法加载。'}
 finally{loading.value=false}
}
async function loadMore(){
 if(loading.value||events.value.length>=total.value)return
 loading.value=true
 try{const page=await call('PublicEventList',{page:Math.floor(events.value.length/100)+1,pageSize:100});events.value=[...events.value,...(page.items||[])];total.value=Number(page.total)||events.value.length}
 catch(e){listError.value='活动列表暂时无法加载。'}
 finally{loading.value=false}
}
// 报名状态以服务端 registrationAvailable 为准；其余由报名窗与起止时间推导。标签用文字表达，不单靠颜色。
function registrationState(e:Obj):{text:string;tone:string}{
 if(e.registrationAvailable)return {text:'报名中',tone:'open'}
 const now=Date.now(),starts=Date.parse(String(e.registrationStartsAt||''))
 if(!Number.isNaN(starts)&&starts>now)return {text:fmtDate(starts,e.timeZone)+'开始报名',tone:'pending'}
 const eventStarts=Date.parse(String(e.startsAt||''))
 if(!Number.isNaN(eventStarts)&&eventStarts<=now)return {text:'进行中',tone:'live'}
 return {text:'报名已截止',tone:'closed'}
}
const zone=(tz:unknown)=>typeof tz==='string'&&tz?tz:'Asia/Shanghai'
function parts(ms:number,tz:unknown){return new Intl.DateTimeFormat('zh-CN',{timeZone:zone(tz),month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date(ms)).reduce<Record<string,string>>((m,p)=>(m[p.type]=p.value,m),{})}
function fmtDate(ms:number,tz:unknown){const p=parts(ms,tz);return `${Number(p.month)}月${Number(p.day)}日`}
function fmtStart(iso:unknown,tz:unknown){const ms=Date.parse(String(iso||''));if(Number.isNaN(ms))return '';const p=parts(ms,tz);return `${Number(p.month)}月${Number(p.day)}日 ${p.hour}:${p.minute}`}
function fmtEnd(iso:unknown,tz:unknown){const ms=Date.parse(String(iso||''));if(Number.isNaN(ms))return '';const p=parts(ms,tz);return `${p.hour}:${p.minute}`}
onMounted(load)
</script>
<template>
  <div class="site">
    <a class="skip-link" href="#main">跳至正文</a>
    <header class="site-header">
      <div class="site-header-in">
        <RouterLink class="site-brand" to="/" aria-label="返回首页"><img v-if="branding.logoUrl" class="brand-logo" :src="branding.logoUrl" :alt="branding.name"><template v-else>{{branding.name}}</template></RouterLink>
        <button type="button" class="secondary site-menu" :aria-expanded="menuOpen" @click="menuOpen=!menuOpen">{{menuOpen?'收起导航':'导航'}}</button>
        <nav class="site-nav" :class="{open:menuOpen}" aria-label="站点导航">
          <a v-if="intro" href="#about" @click="menuOpen=false">项目介绍</a>
          <a v-if="hasEvents" href="#events" @click="menuOpen=false">开放报名的活动</a>
          <RouterLink to="/help" @click="menuOpen=false">帮助</RouterLink>
          <RouterLink v-if="identity.staff" class="button" to="/home" @click="menuOpen=false">进入工作台</RouterLink>
          <RouterLink v-else class="button" to="/login" @click="menuOpen=false">工作人员登录</RouterLink>
          <ThemeToggle/>
        </nav>
      </div>
    </header>
    <main id="main" class="site-main">
      <section v-if="intro" class="hero">
        <h1>给活动主办方用的报名与检票系统</h1>
        <p>学校、院系、社团和企业自己部署，把见面会、开放日、讲座这类活动的报名、名单审核和现场检票放在一处。参与者点开链接就能报名，工作人员扫码检票。</p>
        <div class="hero-actions">
          <a v-if="hasEvents" class="button" href="#events">查看开放报名的活动</a>
          <RouterLink v-else class="button" to="/help">查看帮助</RouterLink>
          <RouterLink v-if="hasEvents" class="button secondary" to="/help">查看帮助</RouterLink>
          <a class="quiet" :href="REPO" target="_blank" rel="noopener noreferrer">源码仓库<Icon name="external-link" :size="16"/></a>
        </div>
      </section>
      <section v-else class="hero">
        <h1>{{branding.name}}</h1>
        <p v-if="branding.tagline">{{branding.tagline}}</p>
      </section>

      <section v-if="intro" id="about" class="site-section">
        <h2>项目介绍</h2>
        <p>UniGate 是一个开源、可自己部署的在线报名与入场管理系统。一场活动从发布、收报名、审名单，到入场检票和事后统计都在同一个地方完成，不用在几个工具之间来回导出导入。</p>
        <ul class="feature-list">
          <li v-for="f in FEATURES" :key="f.title"><span class="feature-icon"><Icon :name="f.icon" :size="22"/></span><h3>{{f.title}}</h3><p>{{f.text}}</p></li>
        </ul>
      </section>

      <section v-if="intro" id="self-host" class="site-section">
        <h2>自己部署</h2>
        <ol class="steps">
          <li>准备一台服务器、一个域名，以及一个 PostgreSQL 数据库。</li>
          <li>启动后端，把前端静态文件交给 Nginx；服务启动时会自动建表。</li>
          <li>用初始管理员账号登录并改密码，再创建第一场活动。</li>
        </ol>
        <p class="muted">账号由管理员创建，不开放自助注册。</p>
        <div class="guide-actions"><RouterLink class="button secondary" to="/help/operations/self-host">部署文档</RouterLink><a class="button secondary" :href="REPO" target="_blank" rel="noopener noreferrer">源码仓库</a></div>
      </section>

      <section v-if="hasEvents||listError" id="events" class="site-section">
        <h2>开放报名的活动</h2>
        <p class="muted">点活动卡片进入报名页。</p>
        <p v-if="listError" role="alert" class="alert">{{listError}}<button type="button" class="quiet" @click="load">重试</button></p>
        <ul v-else class="event-grid">
          <li v-for="e in events" :key="String(e.eventId)">
            <RouterLink class="event-card" :to="'/e/'+String(e.eventId)+'/register'">
              <span class="event-state" :class="'tone-'+registrationState(e).tone">{{registrationState(e).text}}</span>
              <strong>{{e.title}}</strong>
              <span>{{fmtStart(e.startsAt,e.timeZone)}} — {{fmtEnd(e.endsAt,e.timeZone)}}</span>
              <span v-if="e.venue">{{e.venue}}</span>
            </RouterLink>
          </li>
        </ul>
        <button v-if="events.length<total" type="button" class="secondary" :disabled="loading" @click="loadMore">{{loading?'正在加载…':'加载更多'}}</button>
      </section>

      <section v-if="intro" class="site-section">
        <h2>帮助中心</h2>
        <p class="muted">按角色看指南，或者直接打开帮助中心浏览全部文档。</p>
        <ul class="guide-grid">
          <li v-for="g in GUIDES" :key="g.to"><RouterLink class="guide-card-link" :to="g.to"><span class="feature-icon"><Icon :name="g.icon" :size="22"/></span><strong>{{g.title}}</strong><span>{{g.text}}</span></RouterLink></li>
        </ul>
      </section>

      <div v-if="!intro" class="portal-grid">
        <section class="card portal-card">
          <span class="portal-icon"><Icon name="log-in" :size="20"/></span>
          <h2>工作人员登录</h2>
          <p>管理活动、名单与现场检票。</p>
          <RouterLink v-if="identity.staff" class="button" to="/home">进入工作台</RouterLink>
          <RouterLink v-else class="button" to="/login">登录</RouterLink>
        </section>
        <section class="card portal-card">
          <span class="portal-icon"><Icon name="ticket" :size="20"/></span>
          <h2>活动报名</h2>
          <p>报名和入场码通过主办方发给你的链接或二维码直接打开；找不到链接时联系活动负责人。</p>
          <p class="muted">链接形如 <code>/e/活动编号/register</code>，通常在报名通知或二维码里。</p>
        </section>
      </div>
    </main>
    <footer class="site-foot"><div class="site-foot-in">
      <span>{{branding.name}} 活动报名与入场服务</span>
      <nav aria-label="页脚导航"><RouterLink to="/help">帮助中心</RouterLink><a :href="REPO" target="_blank" rel="noopener noreferrer">源码仓库</a><span>Apache-2.0</span></nav>
    </div></footer>
  </div>
</template>
