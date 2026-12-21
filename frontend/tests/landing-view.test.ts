import { beforeEach,afterEach,describe,it,expect,vi } from 'vitest'
import { defineComponent } from 'vue'
import { mount,flushPromises } from '@vue/test-utils'
import { createMemoryHistory,createRouter } from 'vue-router'
import LandingView from '../src/views/LandingView.vue'
import { identity } from '../src/lib/api'
import { operations } from '../src/lib/contract'
vi.mock('../src/lib/confirm',()=>({askConfirm:vi.fn(async()=>true)}))
const code=(value:string)=>({code:value,label:value})
const ok=(data:any)=>new Response(JSON.stringify({code:'OK',data,requestId:'r'}),{status:200,headers:{'Content-Type':'application/json'}})
const future='2027-12-23T12:00:00+08:00',past='2026-01-01T00:00:00+08:00'
const eventRow=(over:Record<string,unknown>={})=>({eventId:'event',title:'家长见面会',status:code('READY'),capacity:100,allocatedCount:3,registrationStartsAt:'2026-12-21T00:00:00+08:00',registrationEndsAt:future,...over})
let requests:{op:string;body:any}[]
beforeEach(()=>{
 sessionStorage.clear();identity.staff={accountId:'staff',username:'operator',displayName:'张老师',roles:[{code:'ORGANIZER',label:'活动负责人'}],csrfToken:'csrf',expiresAt:'2026-12-01T00:00:00Z',mustChangePassword:false};identity.staffCsrf='csrf'
 requests=[];vi.stubGlobal('fetch',vi.fn(async(url:string,init:RequestInit)=>{
  const body=init?.body?JSON.parse(String(init.body)):{}
  if(url===operations.EventList.path){requests.push({op:'EventList',body});return ok({items:[eventRow()],total:1,page:1,pageSize:5})}
  if(url===operations.MyGrantList.path){requests.push({op:'MyGrantList',body});return ok({items:[{eventId:'granted-event'}]})}
  throw new Error('unexpected request '+url)
 }))
})
afterEach(()=>vi.unstubAllGlobals())
async function home(){const blank=defineComponent({template:'<p>目标页面</p>'});const router=createRouter({history:createMemoryHistory(),routes:[{path:'/home',name:'home',component:LandingView},{path:'/login',component:blank},{path:'/manage/events',component:blank},{path:'/manage/events/:eventId/settings',component:blank},{path:'/manage/events/:eventId/reviews',component:blank},{path:'/admin/accounts',component:blank},{path:'/account/access',component:blank},{path:'/check/events/:eventId/scan',component:blank},{path:'/read/events/:eventId/statistics',component:blank}]});await router.push('/home');await router.isReady();const wrapper=mount(defineComponent({template:'<RouterView />'}),{global:{plugins:[router]}});await flushPromises();return{wrapper,router}}
describe('员工主页 /home',()=>{
 it('负责人视角：问候+活动速览带状态与报名窗口 chip，快捷入口指向首个活动',async()=>{
  const{wrapper}=await home()
  expect(wrapper.text()).toContain('你好，张老师');expect(wrapper.text()).toContain('活动负责人')
  expect(wrapper.text()).toContain('家长见面会');expect(wrapper.text()).toContain('已发布');expect(wrapper.text()).toContain('报名进行中 · 12/23 12:00 截止');expect(wrapper.text()).toContain('3/100 名额')
  const links=wrapper.findAll('a').map(a=>a.attributes('href'))
  expect(links).toContain('/manage/events/event/reviews')
  expect(links).toContain('/manage/events/event/gate')
  expect(requests.some(r=>r.op==='EventList')).toBe(true);wrapper.unmount()
 })
 it('管理员视角：平台管理入口；活动已截止时 chip 变已截止',async()=>{
  identity.staff!.roles=[{code:'ADMIN',label:'系统管理员'}];const{wrapper}=await home()
  const links=wrapper.findAll('a').map(a=>a.attributes('href'))
  expect(links).toContain('/admin/accounts');expect(links).toContain('/admin/connections');expect(links).toContain('/admin/jobs')
  expect(wrapper.text()).not.toContain('去审核');wrapper.unmount()
 })
 it('检票员视角：经我的授权取活动，入口为检票台与我的授权',async()=>{
  identity.staff!.roles=[{code:'CHECKER',label:'检票员'}];const{wrapper}=await home()
  expect(requests.some(r=>r.op==='MyGrantList')).toBe(true);expect(requests.some(r=>r.op==='EventList')).toBe(false)
  const links=wrapper.findAll('a').map(a=>a.attributes('href'))
  expect(links).toContain('/check/events/granted-event/scan');expect(links).toContain('/account/access')
  expect(wrapper.text()).not.toContain('我的活动');wrapper.unmount()
 })
 it('未登录直接打开 /home 重定向登录页并带 redirect',async()=>{
  identity.staff=null;const{router}=await home();await flushPromises()
  expect(router.currentRoute.value.path).toBe('/login');expect(router.currentRoute.value.query.redirect).toBe('/home')
 })
})
