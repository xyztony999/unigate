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
// navigation-ia.md §2.2：mustChangePassword→设置页；ADMIN→/admin/accounts；ORGANIZER→/manage/events；CHECKER/READER→/account/access。
export function defaultLanding(roles:string[],mustChangePassword=false):string {
  if(mustChangePassword)return '/settings'
  if(roles.includes('ORGANIZER'))return '/manage/events'
  if(roles.includes('ADMIN'))return '/admin/accounts'
  return '/account/access'
}
