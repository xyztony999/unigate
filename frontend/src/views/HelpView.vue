<script setup lang="ts">
import { computed,nextTick,ref,watch } from 'vue'
import { useRoute,useRouter } from 'vue-router'
import { branding } from '../lib/branding'
import { findHelpDoc,helpDocs,helpGroups,helpNeighbors,searchHelp } from '../lib/help'
import Icon from '../components/Icon.vue'
import ThemeToggle from '../components/ThemeToggle.vue'
import '../help.css'
// 帮助中心 /help/<分组>/<slug>（S06，ADR-050）：匿名可读，不受「显示项目介绍」开关影响。
const route=useRoute(),router=useRouter(),query=ref(''),menuOpen=ref(false),copied=ref(false)
const doc=computed(()=>findHelpDoc(route.params.pathMatch))
const neighbors=computed(()=>doc.value?helpNeighbors(doc.value):{prev:undefined,next:undefined})
const matched=computed(()=>query.value.trim()?new Set(searchHelp(query.value).map(d=>d.slug)):null)
const groups=computed(()=>helpGroups.map(g=>({...g,docs:g.docs.filter(d=>!matched.value||matched.value.has(d.slug))})).filter(g=>g.docs.length))
const go=(slug:string)=>router.push('/help/'+slug)
// 文档里的站内链接走前端路由；指向功能页的链接未登录时由应用壳守卫跳登录并回原页。
function onArticleClick(e:MouseEvent){
 const a=(e.target as Element).closest('a')
 if(!a)return
 const href=a.getAttribute('href')||''
 if(href.startsWith('/help')){e.preventDefault();router.push(href)}
}
async function copyLink(){try{await navigator.clipboard.writeText(location.href);copied.value=true;setTimeout(()=>copied.value=false,2000)}catch{/* 剪贴板不可用时不动声色，地址栏可手动复制 */}}
watch(()=>route.fullPath,async()=>{await nextTick();window.scrollTo({top:0});menuOpen.value=false})
// 只带分组或空地址：地址栏换成实际落到的文档，方便分享。
if(route.path==='/help'&&doc.value)void router.replace('/help/'+doc.value.slug)
</script>
<template>
  <div class="help">
    <header class="help-header"><div class="help-header-in">
      <RouterLink class="site-brand" to="/" aria-label="返回首页"><img v-if="branding.logoUrl" class="brand-logo" :src="branding.logoUrl" :alt="branding.name"><template v-else>{{branding.name}}</template></RouterLink>
      <button type="button" class="secondary help-menu" :aria-expanded="menuOpen" @click="menuOpen=!menuOpen">{{menuOpen?'收起目录':'目录'}}</button>
      <RouterLink class="button secondary" to="/">返回首页</RouterLink>
      <ThemeToggle/>
    </div></header>
    <div class="help-body">
      <aside id="help-toc" class="help-side" :class="{open:menuOpen}" aria-label="帮助目录">
        <label class="help-search"><Icon name="search" :size="18"/><input type="search" v-model="query" placeholder="搜索文档" aria-label="搜索文档"></label>
        <nav>
          <template v-for="g in groups" :key="g.id"><p class="nav-group">{{g.title}}</p><a v-for="d in g.docs" :key="d.slug" :href="'/help/'+d.slug" :class="{active:d.slug===doc?.slug}" @click.prevent="go(d.slug);menuOpen=false">{{d.title}}</a></template>
          <p v-if="!groups.length" class="muted">没有匹配的文档</p>
        </nav>
      </aside>
      <main id="main" class="help-main">
        <article v-if="doc" class="help-article" @click="onArticleClick"><h1>{{doc.title}}</h1><div class="help-prose" v-html="doc.html"/></article>
        <section v-else class="card help-missing"><h1>没有这篇文档</h1><p class="muted">地址可能写错了，或者这篇文档已经换了位置。</p><button type="button" class="button" @click="go(helpDocs[0].slug)">返回帮助中心</button></section>
        <div v-if="doc" class="help-pager">
          <RouterLink v-if="neighbors.prev" class="pager-link" :to="'/help/'+neighbors.prev.slug"><span>上一篇</span><strong>{{neighbors.prev.title}}</strong></RouterLink><span v-else/>
          <RouterLink v-if="neighbors.next" class="pager-link next" :to="'/help/'+neighbors.next.slug"><span>下一篇</span><strong>{{neighbors.next.title}}</strong></RouterLink>
        </div>
        <button v-if="doc" type="button" class="quiet help-copy" @click="copyLink"><Icon :name="copied?'check':'copy'" :size="16"/>{{copied?'已复制':'复制页面地址'}}</button>
      </main>
      <aside v-if="doc&&doc.toc.length" class="help-toc" aria-label="页内目录"><p class="nav-group">本页目录</p><a v-for="h in doc.toc" :key="h.id" :href="'#'+h.id" :class="'depth-'+h.depth">{{h.text}}</a></aside>
    </div>
  </div>
</template>
