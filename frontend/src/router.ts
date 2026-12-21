import { createRouter, createWebHistory } from 'vue-router'
import { contract } from './lib/contract'
const LoginView=()=>import('./views/LoginView.vue')
const ScannerView=()=>import('./views/ScannerView.vue')
const ParticipantView=()=>import('./views/ParticipantView.vue')
const WorkspaceView=()=>import('./views/WorkspaceView.vue')
const SettingsView=()=>import('./views/SettingsView.vue')
const PortalView=()=>import('./views/PortalView.vue')
const LandingView=()=>import('./views/LandingView.vue')
const settingsPage=contract.pages.find(page=>page.id==='S02')!
export const router=createRouter({history:createWebHistory(),routes:[
  {path:'/',name:'portal',component:PortalView},
  {path:'/home',name:'home',component:LandingView},
  ...contract.pages.filter(page=>page.id!=='S02').map(page=>({path:page.route,name:page.id,component:page.id==='S01'?LoginView:['O09','C01','P04'].includes(page.id)?ScannerView:['P01','P02','P03','S04'].includes(page.id)?ParticipantView:WorkspaceView,meta:{page}})),
  {path:'/account/password',redirect:{path:'/settings'}},
  {path:'/settings',name:'settings',component:SettingsView,meta:{page:settingsPage}},
  {path:'/:pathMatch(.*)*',redirect:'/'}
]})
