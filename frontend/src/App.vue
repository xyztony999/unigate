<script setup lang="ts">
import { computed, onMounted, ref,watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { contract, enumCode, type Obj } from './lib/contract'
import { identity, initStaff, call, bootstrap, errorText } from './lib/api'
import { NAV_ICONS } from './lib/icons'
import { branding,loadBranding } from './lib/branding'
import Icon from './components/Icon.vue'
import M3Select from './components/M3Select.vue'
import ConfirmDialog from './components/ConfirmDialog.vue'
const route=useRoute(),router=useRouter(),ready=ref(false),error=ref(''),events=ref<Obj[]>([])
const page=computed(()=>route.meta.page as Obj|undefined)
const publicPage=computed(()=>route.path==='/'||['S05','S06','P01','P02','P03','P04','S01','S04'].includes(page.value?.id))
const roles=computed(()=>identity.staff?.roles.map(enumCode)||[])
// 侧栏五组 26 条目（navigation-ia.md §4.1）：S02 呈现为「设置」入口（/settings），「帮助」指向 S06 帮助中心（匿名可读，对所有登录角色可见），其余沿用契约页标题与路由。
const NAV_ORDER:{label:string;items:{id:string;label?:string;route?:string}[]}[]=[
 {label:'个人',items:[{id:'home',label:'主页',route:'/home'},{id:'S02',label:'设置',route:'/settings'},{id:'S03'},{id:'help',label:'帮助',route:'/help'}]},
 {label:'活动管理',items:[{id:'O01'},{id:'O02'},{id:'O03'},{id:'O05'},{id:'O06'},{id:'O07'},{id:'O08'},{id:'O10'},{id:'O11'},{id:'O12'},{id:'O13'},{id:'O14'},{id:'O15'},{id:'O16'},{id:'O17'}]},
 {label:'检票',items:[{id:'C01'}]},
 {label:'只读统计',items:[{id:'R01'},{id:'R02'}]},
 {label:'平台管理',items:[{id:'A01'},{id:'A02'},{id:'A03'},{id:'A04'}]},
]
const navGroups=computed(()=>{
 const accessible=contract.pages.filter(p=>!['S01','S04','O04','O09','C02','C03'].includes(p.id)&&!p.id.startsWith('P')&&p.roles.some((r:string)=>roles.value.includes(r)))
 const byId:Record<string,Obj>=Object.fromEntries(accessible.map(p=>[p.id,p]))
 return NAV_ORDER.map(g=>({label:g.label,items:g.items.map(it=>({id:it.id,label:it.label||String(byId[it.id]?.title||''),route:it.route||String(byId[it.id]?.route||''),icon:NAV_ICONS[it.id]||it.id,page:byId[it.id]})).filter(it=>it.page||it.id==='home'||it.id==='help')})).filter(g=>g.items.length)
})
const eventId=computed(()=>String(route.params.eventId||events.value[0]?.eventId||''))
function href(item:{route:string}) { return item.route.replace(':eventId',eventId.value).replace(':partyId','') }
const pageTitle=computed(()=>page.value?.id==='S02'?'设置':route.path==='/home'?'主页':String(page.value?.title||''))
const isHome=computed(()=>route.path==='/home')
async function load() { void loadBranding();try { await router.isReady();if(route.name==='P04'){await bootstrap();return} await initStaff()
  // 登录守卫（shared 规格「应用壳」节）：未登录访问非公开路由直接 replace 到 /login?redirect=，无中间提示页。
  if(!identity.staff){ if(!publicPage.value) await router.replace({path:'/login',query:{redirect:route.fullPath}});return }
  // mustChangePassword 强制直达设置页；改密完成前其他工作区路由不可达。
  if(identity.staff.mustChangePassword&&page.value?.id!=='S02'){ await router.replace('/settings');return }
  // 已登录访问根路径：停留官网首页（S05），页头提供「进入工作台」（ADR-050 起不再跳转默认落地）。
  if(route.path==='/')return
  if(identity.staff&&!identity.staff.mustChangePassword&&roles.value.some(r=>['ORGANIZER','CHECKER','READER'].includes(r))) events.value=(await call('EventList',{page:1,pageSize:100})).items||[]
 } catch(e){error.value=errorText(e)} finally{ready.value=true} }
function changeEvent(id:string){void router.push(roles.value.includes('ORGANIZER')?'/manage/events/'+id+'/statistics':roles.value.includes('CHECKER')?'/check/events/'+id+'/scan':'/read/events/'+id+'/statistics')}
onMounted(load)
watch(()=>identity.staff?.accountId,async(id)=>{if(id&&roles.value.some(r=>['ORGANIZER','CHECKER','READER'].includes(r))){try{events.value=(await call('EventList',{page:1,pageSize:100})).items||[]}catch(e){error.value=errorText(e)}}else events.value=[]})
</script>
<template>
  <div v-if="!ready" class="loading" role="status">正在连接活动服务…</div>
  <template v-else>
    <template v-if="publicPage"><RouterView :key="route.fullPath" /></template>
    <div v-else-if="!page&&!isHome" class="center-card"><h1>页面不存在</h1><RouterLink to="/">返回首页</RouterLink></div>
    <div v-else-if="page&&!page.roles.some((r:string)=>roles.includes(r))" class="center-card"><h1>此页面暂不可访问</h1><RouterLink to="/account/access">查看我的授权</RouterLink></div>
    <div v-else class="app-shell">
      <aside class="sidebar"><a class="brand" href="/"><img v-if="branding.logoUrl" class="brand-logo" :src="branding.logoUrl" :alt="branding.name"><template v-else>{{branding.name}}</template><span>活动服务</span></a><label v-if="events.length" class="event-choice">当前活动<M3Select :model-value="eventId" :options="events.map(e=>({value:e.eventId,label:e.title}))" aria-label="当前活动" @update:model-value="changeEvent"/></label><nav aria-label="工作区导航"><template v-for="g in navGroups" :key="g.label"><p class="nav-group">{{g.label}}</p><RouterLink v-for="it in g.items.filter(i=>!i.page||!i.page.route.includes(':eventId')||eventId)" :key="it.id" :to="href(it)" :class="{active:it.id===page?.id||(isHome&&it.id==='home')}"><Icon :name="it.icon"/>{{it.label}}</RouterLink></template></nav></aside>
      <main class="workspace"><header class="workspace-header"><h1>{{pageTitle}}</h1><span>{{identity.staff?.displayName}}</span></header><p v-if="error" role="alert" class="alert">{{error}}</p><div class="page-view" :key="route.fullPath"><RouterView /></div></main>
    </div>
    <ConfirmDialog/>
  </template>
</template>
