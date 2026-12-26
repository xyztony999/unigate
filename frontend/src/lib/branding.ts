import { ref } from 'vue'
import { call } from './api'
// 品牌与站点呈现（ADR-049 / ADR-050）：公开 BrandingGet 一次加载，未配置回退默认
// 「UniGate」。siteEnabled 决定首页是否显示「项目介绍」；publicUrl 是站点对外地址，
// 生成对外链接时优先使用。加载失败静默回退，不阻塞页面。
export const branding = ref({name:'UniGate',logoUrl:'',faviconUrl:'',tagline:'',siteEnabled:true,publicUrl:''})
let boot:Promise<void>|undefined
export function applyDocumentBranding(){document.title=branding.value.name;const link=document.querySelector('link[rel="icon"]') as HTMLLinkElement|null;if(link&&branding.value.faviconUrl)link.href=branding.value.faviconUrl}
export function loadBranding():Promise<void>{return boot ||= call('BrandingGet').then(b=>{branding.value={name:b.name||'UniGate',logoUrl:b.logoUrl||'',faviconUrl:b.faviconUrl||'',tagline:b.tagline||'',siteEnabled:b.siteEnabled!==false,publicUrl:b.publicUrl||''};applyDocumentBranding()}).catch(()=>{applyDocumentBranding()})}
// 对外链接的地址前缀：配置了站点对外地址就用它，否则取当前访问地址——
// 管理员从内网地址或 localhost 进入时，后一种情况生成的链接对外可能打不开。
export function publicOrigin():string {return branding.value.publicUrl||location.origin}
export const publicUrlConfigured=()=>!!branding.value.publicUrl
export const PUBLIC_URL_HINT='未配置站点对外地址，链接按当前访问地址生成。'
