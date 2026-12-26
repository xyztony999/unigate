import { beforeEach,describe,it,expect,vi } from 'vitest'
import { defineComponent } from 'vue'
import { mount,flushPromises } from '@vue/test-utils'
import { createMemoryHistory,createRouter } from 'vue-router'
import HelpView from '../src/views/HelpView.vue'
import { branding } from '../src/lib/branding'
import { helpDocs,searchHelp } from '../src/lib/help'
const Stub=defineComponent({template:'<p>占位页</p>'})
async function mountHelp(path:string){
 const router=createRouter({history:createMemoryHistory(),routes:[
  {path:'/help/:pathMatch(.*)*',component:HelpView},{path:'/',component:Stub},{path:'/home',component:Stub},
 ]})
 await router.push(path);await router.isReady()
 const wrapper=mount(defineComponent({template:'<RouterView />'}),{global:{plugins:[router]}})
 await flushPromises();return {wrapper,router}
}
beforeEach(()=>{branding.value={name:'UniGate',logoUrl:'',faviconUrl:'',tagline:'',siteEnabled:false,publicUrl:''}})
describe('帮助中心（S06，ADR-050）',()=>{
 it('/help 落到目录第一篇，带页内目录和下一篇',async()=>{
  const {wrapper,router}=await mountHelp('/help')
  expect(router.currentRoute.value.path).toBe('/help/'+helpDocs[0].slug)
  expect(wrapper.text()).toContain('UniGate 是什么');expect(wrapper.text()).toContain('它解决什么问题')
  expect(wrapper.find('.help-toc').text()).toContain('一场活动的流程')
  expect(wrapper.text()).toContain('下一篇');expect(wrapper.text()).toContain('办第一场活动')
  expect(wrapper.find('.help-pager a').attributes('href')).toBe('/help/getting-started/first-event')
  wrapper.unmount()
 })
 it('找不到的文档地址给出提示并可回目录',async()=>{
  const {wrapper,router}=await mountHelp('/help/faq/no-such-doc')
  expect(wrapper.text()).toContain('没有这篇文档')
  await wrapper.findAll('button').find(b=>b.text()==='返回帮助中心')!.trigger('click');await flushPromises()
  expect(router.currentRoute.value.path).toBe('/help/'+helpDocs[0].slug);expect(wrapper.text()).toContain('UniGate 是什么')
  wrapper.unmount()
 })
 it('关键词过滤目录，当前阅读不被清空；没有结果时说明',async()=>{
  const {wrapper}=await mountHelp('/help/getting-started/overview')
  await wrapper.find('input[type=search]').setValue('隔离')
  const expectHits=searchHelp('隔离').map(d=>d.title)
  expect(expectHits.length).toBeGreaterThan(0);expect(expectHits.length).toBeLessThan(helpDocs.length)
  expect(wrapper.findAll('.help-side nav a').map(a=>a.text())).toEqual(expectHits)
  expect(wrapper.text()).toContain('它解决什么问题')
  await wrapper.find('input[type=search]').setValue('不存在的关键词xyz');await flushPromises()
  expect(wrapper.text()).toContain('没有匹配的文档')
  await wrapper.find('input[type=search]').setValue('');await flushPromises()
  expect(wrapper.findAll('.help-side nav a').length).toBe(helpDocs.length)
  wrapper.unmount()
 })
})
