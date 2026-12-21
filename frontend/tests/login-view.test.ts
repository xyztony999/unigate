import { beforeEach,afterEach,describe,it,expect,vi } from 'vitest'
import { defineComponent } from 'vue'
import { mount,flushPromises } from '@vue/test-utils'
import { createMemoryHistory,createRouter } from 'vue-router'
import LoginView from '../src/views/LoginView.vue'
import { identity } from '../src/lib/api'
beforeEach(()=>{sessionStorage.clear();localStorage.clear();Object.assign(identity,{staff:null,anonCsrf:'anon-csrf',clientContextId:'context'})})
afterEach(()=>vi.unstubAllGlobals())
async function login(start='/login'){const blank=defineComponent({template:'<p>目标页面</p>'});const router=createRouter({history:createMemoryHistory(),routes:[{path:'/login',component:LoginView},{path:'/settings',component:blank},{path:'/admin/accounts',component:blank},{path:'/account/access',component:blank},{path:'/manage/events',component:blank},{path:'/home',component:blank}]});await router.push(start);await router.isReady();const wrapper=mount(defineComponent({template:'<RouterView />'}),{global:{plugins:[router]}});await wrapper.find('input[autocomplete=username]').setValue('operator');await wrapper.find('input[type=password]').setValue('private-password');return{wrapper,router}}
const staffData=(roles:string[],mustChangePassword=false)=>new Response(JSON.stringify({code:'OK',data:{accountId:'a',displayName:'工作人员',username:'operator',roles:roles.map(code=>({code,label:'角色'})),csrfToken:'staff-csrf',mustChangePassword}}),{status:200})
describe('工作人员登录页面',()=>{
 it('初始密码账号只能进入设置页改密，登录请求不把密码放URL',async()=>{
  const fetch=vi.fn(async()=>staffData(['ADMIN'],true));vi.stubGlobal('fetch',fetch);const{wrapper,router}=await login();await wrapper.find('form').trigger('submit');await flushPromises();expect(router.currentRoute.value.path).toBe('/settings');const [url,init]=fetch.mock.calls[0] as unknown as[string,RequestInit];expect(url).not.toContain('private-password');expect(JSON.parse(String(init.body))).toMatchObject({username:'operator',password:'private-password'});expect(sessionStorage.length).toBe(0);wrapper.unmount()
 })
 it('认证拒绝停留登录页并显示服务端可读消息',async()=>{
  vi.stubGlobal('fetch',vi.fn(async()=>new Response(JSON.stringify({code:'AUTH_FAILED',message:'账号或密码错误'}),{status:401})));const{wrapper,router}=await login();await wrapper.find('form').trigger('submit');await flushPromises();expect(wrapper.text()).toContain('账号或密码错误');expect(router.currentRoute.value.path).toBe('/login');expect(identity.staff).toBeNull();wrapper.unmount()
 })
 it('携带合法站内 redirect 时登录后回原页',async()=>{
  vi.stubGlobal('fetch',vi.fn(async()=>staffData(['ORGANIZER'])));const{wrapper,router}=await login('/login?redirect=%2Faccount%2Faccess');await wrapper.find('form').trigger('submit');await flushPromises();expect(router.currentRoute.value.path).toBe('/account/access');wrapper.unmount()
 })
 it('非法 redirect（站外协议）回退角色默认落地',async()=>{
  vi.stubGlobal('fetch',vi.fn(async()=>staffData(['ORGANIZER'])));const{wrapper,router}=await login('/login?redirect=http%3A%2F%2Fevil.example%2Fphish');await wrapper.find('form').trigger('submit');await flushPromises();expect(router.currentRoute.value.path).toBe('/home');wrapper.unmount()
 })
})
