import data from '../generated/help.json'
// 帮助中心数据（S06，ADR-050）：构建时由 scripts/build_help.mjs 编译 docs/help 的 Markdown。
// 目录、页内目录与关键词过滤都在前端完成，不为文档请求服务端。
export type HelpToc={id:string;text:string;depth:number}
export type HelpDoc={slug:string;group:string;title:string;summary:string;html:string;text:string;toc:HelpToc[]}
export type HelpGroup={id:string;title:string;docs:HelpDoc[]}
export const helpGroups=data.groups as HelpGroup[]
export const helpDocs=helpGroups.flatMap(g=>g.docs)
const bySlug=new Map(helpDocs.map(d=>[d.slug,d]))
// 地址 /help/<分组>/<slug>；只给分组时落到该组第一篇；空地址落到目录第一篇。
export function findHelpDoc(parts:unknown):HelpDoc|undefined{
 const key=(Array.isArray(parts)?parts.join('/'):String(parts||'')).replace(/^\/+|\/+$/g,'')
 if(!key)return helpDocs[0]
 return bySlug.get(key)||helpGroups.find(g=>g.id===key)?.docs[0]
}
export function helpNeighbors(doc:HelpDoc):{prev?:HelpDoc;next?:HelpDoc}{
 const i=helpDocs.indexOf(doc)
 return {prev:i>0?helpDocs[i-1]:undefined,next:helpDocs[i+1]}
}
// 关键词过滤：按空格拆词，全部命中标题、摘要或正文才留下。
export function searchHelp(query:string):HelpDoc[]{
 const q=query.trim().toLowerCase()
 if(!q)return helpDocs
 return helpDocs.filter(d=>q.split(/\s+/).every(t=>`${d.title} ${d.summary} ${d.text}`.toLowerCase().includes(t)))
}
