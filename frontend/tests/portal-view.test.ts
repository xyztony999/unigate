import { describe,it,expect } from 'vitest'
import { defineComponent } from 'vue'
import { mount } from '@vue/test-utils'
import { createMemoryHistory,createRouter } from 'vue-router'
import PortalView from '../src/views/PortalView.vue'
import LoginView from '../src/views/LoginView.vue'
describe('公开门户（/，静态呈现页）',()=>{
 it('未登录见工作人员登录与活动报名两入口，报名卡无点击目标',async()=>{
  const router=createRouter({history:createMemoryHistory(),routes:[{path:'/',component:PortalView},{path:'/login',component:LoginView}]});await router.push('/');await router.isReady()
  const wrapper=mount(defineComponent({template:'<RouterView />'}),{global:{plugins:[router]}})
  expect(wrapper.text()).toContain('工作人员登录');expect(wrapper.text()).toContain('管理活动、名单与现场检票。')
  expect(wrapper.text()).toContain('活动报名');expect(wrapper.text()).toContain('报名和入场码通过主办方发给你的链接或二维码直接打开；找不到链接时联系活动负责人。')
  expect(wrapper.text()).toContain('/e/活动编号/register')
  expect(wrapper.text()).toContain('UniGate 活动报名与入场服务')
  const links=wrapper.findAll('a');expect(links).toHaveLength(1);expect(links[0].attributes('href')).toBe('/login');expect(links[0].text()).toBe('登录')
  wrapper.unmount()
 })
})
