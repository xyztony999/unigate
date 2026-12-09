import { describe,it,expect } from 'vitest'
import { safeRedirect,defaultLanding } from '../src/lib/nav'
describe('redirect 防开放重定向（navigation-ia §2.2）',()=>{
 it('仅接受单个 / 开头的站内 path+query',()=>{
  expect(safeRedirect('/account/access')).toBe('/account/access')
  expect(safeRedirect('/manage/events?batchId=abc')).toBe('/manage/events?batchId=abc')
  expect(safeRedirect('/a#fragment')).toBe('/a')// 只保留 path+query
 })
 it('拒绝站外协议、双斜杠、反斜杠、空白与 /login 自身',()=>{
  expect(safeRedirect('http://evil.example/phish')).toBeNull()
  expect(safeRedirect('javascript:alert(1)')).toBeNull()
  expect(safeRedirect('//evil.example')).toBeNull()
  expect(safeRedirect('/a\\b')).toBeNull()
  expect(safeRedirect(' /path')).toBeNull()
  expect(safeRedirect('/a b')).toBeNull()
  expect(safeRedirect('/login')).toBeNull()
  expect(safeRedirect('/login?next=/manage/events')).toBeNull()
  expect(safeRedirect('')).toBeNull()
  expect(safeRedirect(undefined)).toBeNull()
  expect(safeRedirect(['/a','/b'])).toBeNull()
 })
})
describe('角色默认落地（navigation-ia §2.2）',()=>{
 it('mustChangePassword 优先强制进入设置页',()=>{
  expect(defaultLanding(['ORGANIZER','ADMIN'],true)).toBe('/settings')
 })
 it('ORGANIZER→活动管理、ADMIN→账号、CHECKER/READER→我的有效授权',()=>{
  expect(defaultLanding(['ADMIN'])).toBe('/admin/accounts')
  expect(defaultLanding(['ORGANIZER'])).toBe('/manage/events')
  expect(defaultLanding(['CHECKER'])).toBe('/account/access')
  expect(defaultLanding(['READER','ORGANIZER'])).toBe('/manage/events')
  expect(defaultLanding([])).toBe('/account/access')
 })
})
