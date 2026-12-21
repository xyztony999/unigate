// 呈现层导航规则（navigation-ia.md §2.2）：redirect 防开放重定向 + 角色默认落地。
export function safeRedirect(v:unknown):string|null {
  if(typeof v!=='string')return null
  let value=v
  const hash=value.indexOf('#')
  if(hash>=0)value=value.slice(0,hash) // 只保留 path+query
  if(!value.startsWith('/'))return null // 仅站内路径
  if(value.startsWith('//')||value.includes('\\'))return null
  if(/[\s\0-\x1f]/.test(value))return null
  if(value.includes('://'))return null // 拒绝携带协议
  if(value==='/login'||value.startsWith('/login?')||value.startsWith('/login#'))return null
  return value||null
}
// navigation-ia.md §2.2（v1.2）：mustChangePassword→设置页；其余统一落 /home 员工主页（按角色聚合入口）。
export function defaultLanding(roles:string[],mustChangePassword=false):string {
  if(mustChangePassword)return '/settings'
  return '/home'
}
