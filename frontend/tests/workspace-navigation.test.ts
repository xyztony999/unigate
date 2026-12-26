import { beforeEach,afterEach,describe,it,expect,vi } from 'vitest'
import { defineComponent } from 'vue'
import { mount,flushPromises } from '@vue/test-utils'
import { createMemoryHistory,createRouter } from 'vue-router'
import WorkspaceView from '../src/views/WorkspaceView.vue'
import SettingsView from '../src/views/SettingsView.vue'
import { contract,operations } from '../src/lib/contract'
import { identity,getPending } from '../src/lib/api'
vi.mock('../src/lib/confirm',()=>({askConfirm:vi.fn(async()=>true)}))
let finish:(response:Response)=>void=()=>{}
let mutationOp=''
const ok=(data:any)=>new Response(JSON.stringify({code:'OK',data,requestId:'r'}),{status:200,headers:{'Content-Type':'application/json'}})
beforeEach(()=>{
 sessionStorage.clear();identity.staff={accountId:'staff',username:'operator',displayName:'工作人员',roles:[{code:'ORGANIZER',label:'负责人'}],csrfToken:'csrf',expiresAt:'2026-12-01T00:00:00Z',mustChangePassword:false};identity.staffCsrf='csrf'
 vi.stubGlobal('fetch',vi.fn(async(url:string)=>{
  if(url.startsWith(operations.EventDetail.path))return ok({eventId:'event',title:'家长见面会',status:{code:'READY',label:'已发布'},version:1})
  if(url.startsWith(operations.PolicyGet.path))return ok({fields:{name:{enabled:true,required:true}},approvalMode:{code:'REVIEW',label:'审核'},version:1,retentionDays:30})
  if(url===operations.EventList.path)return ok({items:[],total:0,page:1,pageSize:20})
  if(url===operations[mutationOp].path)return new Promise<Response>(resolve=>{finish=resolve})
  throw new Error('unexpected request '+url)
 }))
})
afterEach(()=>{vi.unstubAllGlobals()})
async function workspace(pageId:string,path?:string){const page=contract.pages.find(p=>p.id===pageId)!;const blank=defineComponent({template:'<p>目标页面</p>'});const router=createRouter({history:createMemoryHistory(),routes:[{path:page.route,name:page.id,component:pageId==='S02'?SettingsView:WorkspaceView,meta:{page}},{path:'/login',component:blank},{path:'/manage/events/:eventId/settings',component:blank},{path:'/other',component:blank}]});await router.push(path||page.route);await router.isReady();const wrapper=mount(defineComponent({template:'<RouterView />'}),{global:{plugins:[router],stubs:{teleport:true}}});await flushPromises();return{wrapper,router}}
describe('已知成功后的工作区导航',()=>{
 it('改密响应前阻止离开；成功后清会话并跳到重新登录',async()=>{
  mutationOp='PasswordChange';const{wrapper,router}=await workspace('S02');const fields=wrapper.findAll('input[type=password]');expect(fields).toHaveLength(2)
  await fields[0].setValue('old-password-long');await wrapper.findAll('input[type=password]')[1].setValue('new-password-long');await wrapper.find('form').trigger('submit');await flushPromises()
  expect(getPending()?.action).toBe('PasswordChange');await router.push('/other');expect(router.currentRoute.value.path).toBe('/account/password')
  finish(ok({}));await flushPromises();expect(router.currentRoute.value.path).toBe('/login');expect(router.currentRoute.value.query.passwordChanged).toBe('1');expect(identity.staff).toBeNull();expect(getPending()).toBeNull();wrapper.unmount()
 })
 it('创建活动响应前不能离开；成功后跳转新活动规则页',async()=>{
  mutationOp='EventCreate';const{wrapper,router}=await workspace('O01');const create=wrapper.findAll('button').find(b=>b.text()==='创建活动草稿')!;await create.trigger('click');await flushPromises()
  const fill=async(label:string,value:string)=>{const field=wrapper.findAll('label.field').find(f=>f.text().startsWith(label));expect(field).toBeDefined();await field!.find('input').setValue(value)}
  await fill('活动名称','家长见面会');await fill('开始时间','2026-11-01T10:00');await fill('结束时间','2026-11-01T12:00');await fill('报名开始','2026-10-22T10:00');await fill('报名截止','2026-10-31T12:00');await fill('人数容量','100');await wrapper.find('form').trigger('submit');await flushPromises()
  expect(getPending()?.action).toBe('EventCreate');await router.push('/other');expect(router.currentRoute.value.path).toBe('/manage/events')
  finish(ok({eventId:'created-event',title:'家长见面会',status:{code:'DRAFT',label:'草稿'},version:0}));await flushPromises();expect(router.currentRoute.value.path).toBe('/manage/events/created-event/settings');expect(getPending()).toBeNull();wrapper.unmount()
 })
 it('报名规则初始加载和刷新只发送正式字段，不给非列表接口附加分页',async()=>{
  mutationOp='PolicyUpdate';const{wrapper}=await workspace('O02','/manage/events/event/settings');expect(wrapper.findAll('.alert')).toHaveLength(0)
  const readUrls=()=>((fetch as any).mock.calls as [string,RequestInit][]).map(([url])=>url).filter(url=>url.startsWith(operations.PolicyGet.path)||url.startsWith(operations.EventDetail.path))
  expect(readUrls().length).toBeGreaterThan(1)
  for(const url of readUrls())expect([...new URL(url,'http://localhost').searchParams.keys()]).toEqual(['eventId'])
  await wrapper.findAll('button').find(b=>b.text()==='刷新')!.trigger('click');await flushPromises()
  for(const url of readUrls())expect([...new URL(url,'http://localhost').searchParams.keys()]).toEqual(['eventId'])
  wrapper.unmount()
 })
 it('名单导入无批次时从上传开始，不请求批次UUID或未定义分页参数',async()=>{
  mutationOp='BatchUpload';const{wrapper}=await workspace('O07','/manage/events/event/imports');expect(wrapper.find('[role=dialog]').exists()).toBe(false)
  expect(wrapper.text()).toContain('上传名单后');expect(wrapper.findAll('.alert')).toHaveLength(0)
  expect(((fetch as any).mock.calls as [string,RequestInit][]).some(([url])=>url.startsWith(operations.BatchRows.path))).toBe(false)
  await wrapper.findAll('button').find(b=>b.text()==='上传名单')!.trigger('click');await flushPromises();expect(wrapper.find('input[type=file]').exists()).toBe(true)
  expect(wrapper.findAll('label.field').some(f=>f.text().includes('批次'))).toBe(false);wrapper.unmount()
 })
 it('未知响应继续阻止离开，不能套用成功导航例外',async()=>{
  mutationOp='PasswordChange';const{wrapper,router}=await workspace('S02');const fields=wrapper.findAll('input[type=password]');await fields[0].setValue('old-password-long');await wrapper.findAll('input[type=password]')[1].setValue('new-password-long');await wrapper.find('form').trigger('submit');await flushPromises()
  finish(new Response(JSON.stringify({code:'SERVER_ERROR',message:'结果待确认'}),{status:503}));await flushPromises();await router.push('/other');expect(router.currentRoute.value.path).toBe('/account/password');expect(getPending()?.action).toBe('PasswordChange');expect(wrapper.findAll('button').some(b=>b.text()==='查询原操作结果')).toBe(false)
  const anchor=wrapper.find('a[target=_blank]');expect(anchor.attributes('href')).toBe('/login');expect(anchor.attributes('rel')).toContain('noopener')
  const originalId=getPending()!.operationId;await wrapper.findAll('button').find(b=>b.text()==='重试原操作')!.trigger('click');await flushPromises()
  finish(new Response(JSON.stringify({code:'AUTH_REQUIRED',message:'请重新登录'}),{status:401}));await flushPromises();expect(getPending()?.operationId).toBe(originalId);expect(wrapper.text()).toContain('结果待确认');wrapper.unmount()
 })
 it('站点与品牌页内编辑：读取预填并保存（ADR-049 / ADR-050）',async()=>{
  let saved:Record<string,unknown>|undefined
  vi.stubGlobal('fetch',vi.fn(async(url:string,init?:RequestInit)=>{
   if(url===operations.SessionBootstrap.path)return ok({csrfToken:'anon-csrf',clientContextId:'ctx',expiresAt:'2026-12-01T00:00:00Z'})
   if(url.startsWith(operations.BrandingGet.path))return ok({name:'UniGate',logoUrl:null,faviconUrl:null,tagline:null,siteEnabled:true,version:0})
   if(url===operations.BrandingSave.path){saved=JSON.parse(String(init?.body||'{}'));return ok({name:'城东大学',version:1})}
   if(url===operations.BrandingUpload.path)return ok({url:'/api/v1/public/branding/asset?file=abc.png'})
   throw new Error('unexpected request '+url)
  }))
  const{wrapper}=await workspace('A04','/admin/branding')
  expect(wrapper.text()).toContain('站点与品牌');expect(wrapper.text()).toContain('显示项目介绍');expect(wrapper.text()).toContain('完整官网');expect(wrapper.text()).toContain('UniGate')
  const nameInput=wrapper.findAll('input').find(i=>(i.element as HTMLInputElement).value==='UniGate')!
  await nameInput.setValue('城东大学')
  const fileInput=wrapper.find('input[type=file]')
  const file=new File([new Uint8Array([0x89,0x50,0x4e,0x47])],'logo.png',{type:'image/png'})
  Object.defineProperty(fileInput.element,'files',{value:[file]})
  await fileInput.trigger('change');await flushPromises()
  expect(wrapper.text()).toContain('图片已上传，保存站点与品牌设置后生效。')
  await wrapper.find('.site-settings input[type=checkbox]').setValue(false)
  await wrapper.find('.site-settings input[type=url]').setValue('https://unigate.example.com')
  expect(wrapper.text()).toContain('品牌门户')
  await wrapper.find('form').trigger('submit');await flushPromises()
  expect(saved).toBeDefined();expect(saved!.version).toBe(0);expect(saved!.name).toBe('城东大学')
  expect(saved!.logoUrl).toBe('/api/v1/public/branding/asset?file=abc.png')
  expect(saved!.siteEnabled).toBe(false);expect(saved!.publicUrl).toBe('https://unigate.example.com')
  expect((saved as Record<string,unknown>).tagline).toBeUndefined()
  expect(wrapper.text()).toContain('站点与品牌设置已保存。');wrapper.unmount()
 })
 it('站点对外地址不合规时就地提示且不提交（ADR-050）',async()=>{
  let saved=false
  vi.stubGlobal('fetch',vi.fn(async(url:string,init?:RequestInit)=>{
   if(url===operations.SessionBootstrap.path)return ok({csrfToken:'anon-csrf',clientContextId:'ctx',expiresAt:'2026-12-01T00:00:00Z'})
   if(url.startsWith(operations.BrandingGet.path))return ok({name:'UniGate',logoUrl:null,faviconUrl:null,tagline:null,siteEnabled:true,version:0})
   if(url===operations.BrandingSave.path){saved=true;return ok({name:'UniGate',siteEnabled:true,version:1})}
   throw new Error('unexpected request '+url)
  }))
  const{wrapper}=await workspace('A04','/admin/branding')
  await wrapper.find('.site-settings input[type=url]').setValue('unigate.example.com/path')
  await wrapper.find('form').trigger('submit');await flushPromises()
  expect(saved).toBe(false);expect(wrapper.text()).toContain('站点对外地址需为含协议的源');wrapper.unmount()
 })
 it('报名截止后引导卡给出时间与改期入口',async()=>{
  vi.stubGlobal('fetch',vi.fn(async(url:string)=>{
   if(url===operations.EventList.path)return ok({items:[],total:0,page:1,pageSize:20})
   if(url.startsWith(operations.EventDetail.path))return ok({eventId:'event',title:'家长见面会',status:{code:'READY',label:'已发布'},version:2,registrationStartsAt:'2026-12-01T10:00:00+08:00',registrationEndsAt:'2026-12-10T20:00:00+08:00',timeZone:'Asia/Shanghai'})
   throw new Error('unexpected request '+url)
  }))
  const{wrapper}=await workspace('O02','/manage/events/event/settings')
  expect(wrapper.text()).toContain('报名已于');expect(wrapper.text()).toContain('2026/12/10 20:00:00')
  expect(wrapper.findAll('a').some(a=>a.text()==='去更新活动')).toBe(true);wrapper.unmount()
 })
 it('更新活动选定活动即带出当前值与版本，提交不再缺版本',async()=>{
  let saved:Record<string,unknown>|undefined
  vi.stubGlobal('fetch',vi.fn(async(url:string,init?:RequestInit)=>{
   if(url===operations.EventList.path)return ok({items:[{eventId:'event',title:'旧名',capacity:10,status:{code:'DRAFT',label:'草稿'},version:3,createdAt:'2026-12-01T10:00:00+08:00'}],total:1,page:1,pageSize:20})
   if(url===operations.EventOptions.path)return ok({items:[{eventId:'event',title:'旧名'}]})
   if(url.startsWith(operations.EventDetail.path))return ok({eventId:'event',title:'家长见面会',venue:'大礼堂',startsAt:'2027-01-02T10:00:00+08:00',endsAt:'2027-01-02T12:00:00+08:00',timeZone:'Asia/Shanghai',registrationStartsAt:'2026-12-25T10:00:00+08:00',registrationEndsAt:'2026-12-31T12:00:00+08:00',capacity:100,status:{code:'READY',label:'已发布'},version:7})
   if(url===operations.EventUpdate.path){saved=JSON.parse(String(init?.body||'{}'));return ok({eventId:'event',title:'家长见面会',capacity:100,status:{code:'READY',label:'已发布'},version:8})}
   throw new Error('unexpected request '+url)
  }))
  mutationOp='EventUpdate';const{wrapper}=await workspace('O01')
  await wrapper.findAll('button').find(b=>b.text()==='更新活动信息')!.trigger('click');await flushPromises()
  const dialog=wrapper.find('[role=dialog]');expect(dialog.exists()).toBe(true)
  await dialog.find('.m3-field').trigger('click');await flushPromises()
  await dialog.findAll('.m3-item').find(x=>x.text()==='旧名')!.trigger('click');await flushPromises()
  expect(((fetch as any).mock.calls as [string][]).some(([u])=>u.startsWith(operations.EventDetail.path))).toBe(true)
  const inputs=()=>wrapper.find('[role=dialog]').findAll('input')
  expect(inputs().some(i=>(i.element as HTMLInputElement).value==='家长见面会')).toBe(true)
  expect(wrapper.find('[role=dialog]').text()).not.toContain('旧名')
  await wrapper.find('[role=dialog] form').trigger('submit');await flushPromises()
  expect(saved).toBeDefined();expect(saved!.version).toBe(7);expect(saved!.eventId).toBe('event');expect(saved!.title).toBe('家长见面会')
  expect(wrapper.text()).not.toContain('请先选择对应记录并刷新后操作');wrapper.unmount()
 })
})
