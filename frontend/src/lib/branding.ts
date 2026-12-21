import { ref } from 'vue'
import { call } from './api'
// 品牌呈现（ADR-049，契约 v0.4.0）：公开 BrandingGet 一次加载，未配置回退默认
// 「UniGate」；浏览器标题/favicon 随之更新。加载失败静默回退，不阻塞页面。
export const branding = ref({name:'UniGate',logoUrl:'',faviconUrl:'',tagline:''})
let boot:Promise<void>|undefined
export function applyDocumentBranding(){document.title=branding.value.name;const link=document.querySelector('link[rel="icon"]') as HTMLLinkElement|null;if(link&&branding.value.faviconUrl)link.href=branding.value.faviconUrl}
export function loadBranding():Promise<void>{return boot ||= call('BrandingGet').then(b=>{branding.value={name:b.name||'UniGate',logoUrl:b.logoUrl||'',faviconUrl:b.faviconUrl||'',tagline:b.tagline||''}}).catch(()=>{applyDocumentBranding()})}
