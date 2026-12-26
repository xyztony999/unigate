import { beforeEach,describe,it,expect,vi } from 'vitest'
import { defineComponent } from 'vue'
import { mount,flushPromises } from '@vue/test-utils'
import { createMemoryHistory,createRouter } from 'vue-router'
import SiteView from '../src/views/SiteView.vue'
import { branding } from '../src/lib/branding'
import { identity } from '../src/lib/api'
import { operations } from '../src/lib/contract'
const ok=(data:any)=>new Response(JSON.stringify({code:'OK',data,requestId:'r'}),{status:200,headers:{'Content-Type':'application/json'}})
const event={eventId:'ev-1',title:'新生见面会',venue:'主楼报告厅',startsAt:'2027-01-10T10:00:00+08:00',endsAt:'2027-01-10T12:00:00+08:00',timeZone:'Asia/Shanghai',registrationAvailable:true,registrationStartsAt:'2026-12-20T00:00:00+08:00',registrationEndsAt:'2027-01-05T20:00:00+08:00'}
let list:(()=>Response)|null
let listCalls=0
const Stub=defineComponent({template:'<p>占位页</p>'})
async function mountSite(){
 const router=createRouter({history:createMemoryHistory(),routes:[
  {path:'/',component:SiteView},{path:'/login',component:Stub},{path:'/home',component:Stub},{path:'/help/:pathMatch(.*)*',component:Stub},{path:'/e/:eventId/register',component:Stub},
 ]})
 await router.push('/');await router.isReady()
 const wrapper=mount(defineComponent({template:'<RouterView />'}),{global:{plugins:[router]}})
 await flushPromises();return {wrapper,router}
}
beforeEach(()=>{
 sessionStorage.clear();history.replaceState(null,'','/')
 Object.assign(identity,{staff:null,anonCsrf:'anon-csrf',staffCsrf:'',partyCsrf:'',deviceCsrf:'',clientContextId:'ctx'})
 branding.value={name:'UniGate',logoUrl:'',faviconUrl:'',tagline:'',siteEnabled:true,publicUrl:''}
 listCalls=0;list=()=>ok({items:[event],total:1,page:1,pageSize:100})
 vi.stubGlobal('fetch',vi.fn(async(url:string)=>{
  if(url.startsWith(operations.SessionBootstrap.path))return ok({csrfToken:'anon-csrf',clientContextId:'ctx',expiresAt:'2026-12-01T00:00:00Z'})
  if(url===operations.PublicEventList.path){listCalls++;return list?list():new Response(JSON.stringify({code:'INTERNAL_ERROR',message:'服务暂不可用'}),{status:500})}
  throw new Error('unexpected request '+url)
 }))
})
describe('官网首页（S05，ADR-050）',()=>{
 it('开启「显示项目介绍」且有开放活动：项目介绍、自己部署、活动卡片与登录入口',async()=>{
  const {wrapper}=await mountSite()
  expect(wrapper.text()).toContain('给活动主办方用的报名与检票系统');expect(wrapper.text()).toContain('项目介绍');expect(wrapper.text()).toContain('自己部署')
  expect(wrapper.text()).toContain('开放报名的活动');expect(wrapper.text()).toContain('新生见面会');expect(wrapper.text()).toContain('报名中');expect(wrapper.text()).toContain('主楼报告厅')
  const card=wrapper.find('a.event-card');expect(card.attributes('href')).toBe('/e/ev-1/register')
  const header=wrapper.find('header').text();expect(header).toContain('工作人员登录');expect(header).not.toContain('进入工作台')
  expect(wrapper.find('header a[href="/login"]').exists()).toBe(true)
  const repo=wrapper.findAll('a').filter(a=>a.attributes('href')==='https://github.com/xyztony999/unigate');expect(repo.length).toBeGreaterThan(0)
  expect(repo[0].attributes('rel')).toContain('noopener');expect(wrapper.text()).toContain('Apache-2.0')
  wrapper.unmount()
 })
 it('关闭「显示项目介绍」：只留品牌门户两入口卡（原文案不变），活动照常列出',async()=>{
  branding.value={...branding.value,siteEnabled:false,tagline:'新生见面会，一站报名'}
  const {wrapper}=await mountSite()
  expect(wrapper.text()).not.toContain('项目介绍');expect(wrapper.text()).not.toContain('自己部署')
  expect(wrapper.text()).toContain('工作人员登录');expect(wrapper.text()).toContain('管理活动、名单与现场检票。')
  expect(wrapper.text()).toContain('活动报名');expect(wrapper.text()).toContain('报名和入场码通过主办方发给你的链接或二维码直接打开；找不到链接时联系活动负责人。')
  expect(wrapper.text()).toContain('/e/活动编号/register');expect(wrapper.text()).toContain('新生见面会')
  expect(wrapper.text()).toContain('UniGate 活动报名与入场服务');expect(wrapper.text()).toContain('新生见面会，一站报名')
  expect(wrapper.find('a.event-card').attributes('href')).toBe('/e/ev-1/register')
  wrapper.unmount()
 })
 it('关闭且没有活动：不显示活动版块也不出空状态',async()=>{
  branding.value={...branding.value,siteEnabled:false}
  list=()=>ok({items:[],total:0,page:1,pageSize:100})
  const {wrapper}=await mountSite()
  expect(wrapper.text()).not.toContain('开放报名的活动');expect(wrapper.text()).not.toContain('活动列表暂时无法加载')
  expect(wrapper.text()).toContain('活动报名')
  wrapper.unmount()
 })
 it('活动列表读取失败：提示可重试，其余版块不受影响',async()=>{
  list=null
  const {wrapper}=await mountSite()
  expect(wrapper.text()).toContain('项目介绍');expect(wrapper.text()).toContain('活动列表暂时无法加载')
  list=()=>ok({items:[event],total:1,page:1,pageSize:100})
  await wrapper.findAll('button').find(b=>b.text()==='重试')!.trigger('click');await flushPromises()
  expect(wrapper.text()).toContain('新生见面会');expect(wrapper.text()).not.toContain('活动列表暂时无法加载')
  expect(listCalls).toBe(2)
  wrapper.unmount()
 })
 it('已登录工作人员页头换成「进入工作台」',async()=>{
  Object.assign(identity,{staff:{accountId:'a',username:'u',displayName:'张老师',roles:[],csrfToken:'s',expiresAt:'2026-12-01T00:00:00Z',mustChangePassword:false}})
  const {wrapper}=await mountSite()
  const header=wrapper.find('header').text();expect(header).toContain('进入工作台');expect(header).not.toContain('工作人员登录')
  expect(wrapper.find('header a[href="/home"]').exists()).toBe(true)
  wrapper.unmount()
 })
 it('活动卡片状态标签：未开始显示开始报名日期，已过截止显示报名已截止',async()=>{
  const pending={...event,eventId:'ev-2',title:'开放日',registrationAvailable:false,registrationStartsAt:'2027-06-01T00:00:00+08:00',registrationEndsAt:'2027-06-20T20:00:00+08:00',startsAt:'2027-07-01T10:00:00+08:00'}
  const closed={...event,eventId:'ev-3',title:'家长会',registrationAvailable:false,registrationStartsAt:'2026-11-01T00:00:00+08:00',registrationEndsAt:'2026-12-01T20:00:00+08:00',startsAt:'2027-07-01T10:00:00+08:00'}
  list=()=>ok({items:[pending,closed],total:2,page:1,pageSize:100})
  const {wrapper}=await mountSite()
  const cards=wrapper.findAll('a.event-card')
  expect(cards[0].text()).toContain('6月1日开始报名');expect(cards[1].text()).toContain('报名已截止')
  wrapper.unmount()
 })
})
