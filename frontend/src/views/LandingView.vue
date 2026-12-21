<script setup lang="ts">
import { computed,onMounted,ref } from 'vue'
import { useRouter } from 'vue-router'
import { call,identity,errorText } from '../lib/api'
import { enumCode,display,statusTexts,type Obj } from '../lib/contract'
import Icon from '../components/Icon.vue'
// 员工主页 /home（应用壳 v1.5）：登录后默认落地，按角色聚合快捷入口；
// 负责人/管理员附「我的活动」速览（状态 + 报名窗口 chip，延续窗口可见性语义）。
const router=useRouter(),error=ref(''),events=ref<Obj[]>([]),busy=ref(false)
const roles=computed(()=>identity.staff?.roles.map(enumCode)||[])
const displayName=computed(()=>identity.staff?.displayName||'')
const isOrganizer=computed(()=>roles.value.includes('ORGANIZER'))
const seesEvents=computed(()=>roles.value.includes('ORGANIZER')||roles.value.includes('ADMIN'))
const firstEvent=computed(()=>String(events.value[0]?.eventId||''))
function fmt(v?:string){if(!v)return '';const t=Date.parse(v);if(Number.isNaN(t))return '';return new Date(t).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})}
function win(e:Obj){const s=e.registrationStartsAt?Date.parse(e.registrationStartsAt):NaN,t=e.registrationEndsAt?Date.parse(e.registrationEndsAt):NaN,n=Date.now()
 if(!Number.isNaN(t)&&n>t)return{text:`报名已截止 · ${fmt(e.registrationEndsAt)}`,tone:'closed'}
 if(!Number.isNaN(s)&&n<s)return{text:`报名 ${fmt(e.registrationStartsAt)} 开始`,tone:'soon'}
 if(!Number.isNaN(t))return{text:`报名进行中 · ${fmt(e.registrationEndsAt)} 截止`,tone:'open'}
 return{text:'',tone:'na'}}
type Entry={icon:string;label:string;desc:string;to:string}
const entries=computed<Entry[]>(()=>{const eid=firstEvent.value;const out:Entry[]=[]
 if(seesEvents.value){out.push({icon:'calendar',label:'活动列表',desc:'创建与管理活动',to:'/manage/events'})
  if(eid)out.push({icon:'user-check',label:'名单审核',desc:'审核报名与增员',to:'/manage/events/'+eid+'/reviews'},{icon:'monitor',label:'检票台与终端',desc:'发放终端、开停检票',to:'/manage/events/'+eid+'/gate'},{icon:'chart-bar',label:'活动统计',desc:'报名与入场数据',to:'/manage/events/'+eid+'/statistics'})}
 if(roles.value.includes('ADMIN'))out.push({icon:'id-card',label:'账号与活动授权',desc:'工作人员账号与授权',to:'/admin/accounts'},{icon:'plug',label:'平台来源连接',desc:'飞书/腾讯文档接入',to:'/admin/connections'},{icon:'pulse',label:'后台任务',desc:'来源拉取与清理任务',to:'/admin/jobs'})
 if(roles.value.includes('CHECKER')&&eid)out.push({icon:'scan',label:'检票台',desc:'扫码核销入场码',to:'/check/events/'+eid+'/scan'})
 if(roles.value.includes('READER')&&eid)out.push({icon:'chart-pie',label:'统计报表',desc:'只读查看活动数据',to:'/read/events/'+eid+'/statistics'})
 if(!roles.value.includes('ADMIN'))out.push({icon:'shield-check',label:'我的有效授权',desc:'查看获准的活动与权限',to:'/account/access'})
 return out})
onMounted(async()=>{if(!identity.staff){await router.replace({path:'/login',query:{redirect:'/home'}});return}
 if(seesEvents.value||roles.value.includes('CHECKER')||roles.value.includes('READER')){busy.value=true
  try{if(seesEvents.value)events.value=(await call('EventList',{page:1,pageSize:5})).items||[]
   else events.value=((await call('MyGrantList',{})).items||[]).map((g:Obj)=>({eventId:g.eventId}))}catch(e){error.value=errorText(e)}finally{busy.value=false}}})
function open(e:Obj){void router.push('/manage/events/'+e.eventId+'/settings')}
</script>
<template>
 <section class="landing">
  <h1>你好，{{ displayName }}</h1>
  <p v-if="identity.staff?.roles.length" class="role-line"><span v-for="r in identity.staff.roles" :key="r.code" class="role-chip">{{ r.label }}</span></p>
  <p v-if="error" class="alert" role="alert">{{ error }}</p>
  <section v-if="seesEvents" class="card"><div class="card-heading"><h2>我的活动</h2><RouterLink class="button secondary" to="/manage/events">全部活动</RouterLink></div>
   <p v-if="busy&&!events.length" role="status" class="muted">正在读取…</p>
   <p v-else-if="!events.length" class="empty">还没有活动。到「活动列表」创建第一个活动，配置报名规则后发布。</p>
   <template v-else><div v-for="e in events" :key="e.eventId" class="event-row"><button type="button" class="event-main" @click="open(e)"><strong>{{ e.title }}</strong><span class="event-meta"><span class="status-pill">{{ statusTexts[enumCode(e.status)]||display(e.status) }}</span><span v-if="win(e).text" class="win-chip" :class="win(e).tone">{{ win(e).text }}</span><span class="muted">{{ e.allocatedCount||0 }}/{{ e.capacity }} 名额</span></span></button><RouterLink v-if="isOrganizer&&enumCode(e.status)==='READY'" class="quiet" :to="'/manage/events/'+e.eventId+'/reviews'">去审核</RouterLink></div></template>
  </section>
  <section class="card"><div class="card-heading"><h2>快捷入口</h2></div>
   <div v-if="entries.length" class="entry-grid"><RouterLink v-for="it in entries" :key="it.to" class="entry" :to="it.to"><Icon :name="it.icon"/><span class="entry-text"><strong>{{ it.label }}</strong><span class="muted">{{ it.desc }}</span></span></RouterLink></div>
   <p v-else class="empty">暂无可用入口，请联系管理员配置授权。</p>
  </section>
 </section>
</template>
