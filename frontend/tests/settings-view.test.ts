import { beforeEach,afterEach,describe,it,expect,vi } from 'vitest'
import { defineComponent } from 'vue'
import { mount,flushPromises } from '@vue/test-utils'
import { createMemoryHistory,createRouter } from 'vue-router'
import SettingsView from '../src/views/SettingsView.vue'
import { contract,operations } from '../src/lib/contract'
import { identity,getPending,savePending } from '../src/lib/api'
vi.mock('../src/lib/confirm',()=>({askConfirm:vi.fn(async()=>true)}))
const ok=(data:any)=>new Response(JSON.stringify({code:'OK',data,requestId:'r'}),{status:200,headers:{'Content-Type':'application/json'}})
beforeEach(()=>{
 sessionStorage.clear();localStorage.clear()
 Object.assign(identity,{staff:{accountId:'staff',username:'operator',displayName:'工作人员',roles:[{code:'ORGANIZER',label:'负责人'}],csrfToken:'csrf',expiresAt:'2026-12-31T00:00:00Z',mustChangePassword:false},staffCsrf:'csrf'})
 vi.stubGlobal('fetch',vi.fn(async(url:string)=>{if(url===operations.PasswordChange.path||url===operations.Logout.path)return ok({});throw new Error('unexpected request '+url)}))
})
afterEach(()=>vi.unstubAllGlobals())
async function settings(){const page=contract.pages.find(p=>p.id==='S02')!;const blank=defineComponent({template:'<p>目标页面</p>'});const router=createRouter({history:createMemoryHistory(),routes:[{path:'/settings',name:'settings',component:SettingsView,meta:{page}},{path:'/login',component:blank}]});await router.push('/settings');await router.isReady();const wrapper=mount(defineComponent({template:'<RouterView />'}),{global:{plugins:[router]}});await flushPromises();return{wrapper,router}}
describe('设置聚合页（/settings，绑定契约页 S02）',()=>{
 it('聚合且仅聚合四块：修改密码、外观、账号信息、退出登录',async()=>{
  const{wrapper}=await settings()
  const headings=wrapper.findAll('h2').map(h=>h.text())
  expect(headings).toEqual(['修改密码','外观','账号信息','退出登录'])
  expect(wrapper.findAll('input[type=password]')).toHaveLength(2)
  expect(wrapper.text()).toContain('负责人');expect(wrapper.text()).toContain('工作人员');expect(wrapper.text()).toContain('operator')
  wrapper.unmount()
 })
 it('外观模式切换写入本地偏好，跟随系统时不落盘',async()=>{
  const{wrapper}=await settings()
  await wrapper.findAll('button.theme-option').find(b=>b.text()==='深色')!.trigger('click')
  expect(document.documentElement.dataset.theme).toBe('dark');expect(localStorage.getItem('unigate-theme')).toBe('dark')
  await wrapper.findAll('button.theme-option').find(b=>b.text()==='跟随系统')!.trigger('click')
  expect(localStorage.getItem('unigate-theme')).toBeNull()
  wrapper.unmount()
 })
 it('改密页内表单提交成功后清会话并跳转重新登录',async()=>{
  const{wrapper,router}=await settings()
  const fields=wrapper.findAll('input[type=password]')
  await fields[0].setValue('old-password-long');await fields[1].setValue('new-password-long')
  await wrapper.find('form').trigger('submit');await flushPromises()
  expect(router.currentRoute.value.path).toBe('/login');expect(router.currentRoute.value.query.passwordChanged).toBe('1')
  expect(identity.staff).toBeNull();expect(getPending()).toBeNull();expect(sessionStorage.length).toBe(0)
  wrapper.unmount()
 })
 it('仍有未核对操作结果时退出被阻止并提示先核对',async()=>{
  savePending({operationId:'op-1',action:'PasswordChange'})
  const{wrapper}=await settings();await flushPromises()
  const fetchMock=fetch as any
  await wrapper.findAll('button').find(b=>b.text()==='退出登录')!.trigger('click');await flushPromises()
  expect(wrapper.text()).toContain('仍有结果待确认的操作，请先核对。')
  expect(fetchMock.mock.calls.some(([url]:[string])=>url===operations.Logout.path)).toBe(false)
  wrapper.unmount()
 })
 it('确认后退出登录成功并回登录页',async()=>{
  const{wrapper,router}=await settings()
  await wrapper.findAll('button').find(b=>b.text()==='退出登录')!.trigger('click');await flushPromises()
  expect(router.currentRoute.value.path).toBe('/login');expect(identity.staff).toBeNull();expect(getPending()).toBeNull()
  wrapper.unmount()
 })
})
