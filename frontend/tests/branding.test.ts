import { afterEach,beforeEach,describe,it,expect,vi } from 'vitest'
import { operations } from '../src/lib/contract'
const ok=(data:any)=>new Response(JSON.stringify({code:'OK',data,requestId:'r'}),{status:200,headers:{'Content-Type':'application/json'}})
function iconLink(){let l=document.querySelector('link[rel="icon"]') as HTMLLinkElement|null;if(!l){l=document.createElement('link');l.rel='icon';document.head.appendChild(l)}return l}
beforeEach(()=>{vi.resetModules();document.title='旧标题';iconLink().setAttribute('href','/favicon.svg')})
afterEach(()=>{vi.unstubAllGlobals()})
describe('品牌与站点呈现（ADR-049 / ADR-050）',()=>{
 it('读取成功：标题与 favicon 跟随，开关与对外地址进入状态',async()=>{
  vi.stubGlobal('fetch',vi.fn(async(url:string)=>{
   if(url.startsWith(operations.SessionBootstrap.path))return ok({csrfToken:'c',clientContextId:'x',expiresAt:'2026-12-01T00:00:00Z'})
   if(url.startsWith(operations.BrandingGet.path))return ok({name:'城东大学迎新',faviconUrl:'/api/v1/public/branding/asset?file=abc.ico',siteEnabled:false,publicUrl:'https://meet.example.edu',version:2})
   throw new Error('unexpected '+url)
  }))
  const m=await import('../src/lib/branding')
  await m.loadBranding()
  expect(document.title).toBe('城东大学迎新')
  expect(iconLink().getAttribute('href')).toBe('/api/v1/public/branding/asset?file=abc.ico')
  expect(m.branding.value.siteEnabled).toBe(false)
  expect(m.publicOrigin()).toBe('https://meet.example.edu')
  expect(m.publicUrlConfigured()).toBe(true)
 })
 it('读取失败回退默认：官网开、链接用当前访问地址',async()=>{
  vi.stubGlobal('fetch',vi.fn(async(url:string)=>{
   if(url.startsWith(operations.SessionBootstrap.path))return ok({csrfToken:'c',clientContextId:'x',expiresAt:'2026-12-01T00:00:00Z'})
   return new Response(JSON.stringify({code:'INTERNAL_ERROR',message:'服务暂不可用'}),{status:500})
  }))
  const m=await import('../src/lib/branding')
  await m.loadBranding()
  expect(document.title).toBe('UniGate')
  expect(m.branding.value.siteEnabled).toBe(true)
  expect(m.publicOrigin()).toBe(window.location.origin)
  expect(m.publicUrlConfigured()).toBe(false)
 })
})
