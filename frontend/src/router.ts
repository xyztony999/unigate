import { createRouter, createWebHistory } from 'vue-router'
import { contract } from './lib/contract'
const LoginView=()=>import('./views/LoginView.vue')
const ScannerView=()=>import('./views/ScannerView.vue')
const ParticipantView=()=>import('./views/ParticipantView.vue')
const WorkspaceView=()=>import('./views/WorkspaceView.vue')
const SettingsView=()=>import('./views/SettingsView.vue')
const SiteView=()=>import('./views/SiteView.vue')
const HelpView=()=>import('./views/HelpView.vue')
const LandingView=()=>import('./views/LandingView.vue')
const settingsPage=contract.pages.find(page=>page.id==='S02')!
// 契约页路由：S05 官网首页占根路径（ADR-050），S06 帮助中心为 /help/<分组>/<slug>。
const viewOf=(id:string)=>id==='S01'?LoginView:id==='S05'?SiteView:id==='S06'?HelpView:['O09','C01','P04'].includes(id)?ScannerView:['P01','P02','P03','S04'].includes(id)?ParticipantView:WorkspaceView
export const router=createRouter({history:createWebHistory(),routes:[
  {path:'/home',name:'home',component:LandingView},
  ...contract.pages.filter(page=>page.id!=='S02').map(page=>({path:page.route,name:page.id,component:viewOf(page.id),meta:{page}})),
  {path:'/account/password',redirect:{path:'/settings'}},
  {path:'/settings',name:'settings',component:SettingsView,meta:{page:settingsPage}},
  {path:'/:pathMatch(.*)*',redirect:'/'}
]})
