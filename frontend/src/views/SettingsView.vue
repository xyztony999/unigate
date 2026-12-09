<script setup lang="ts">
// 设置（/settings，呈现路由，绑定契约页 S02）：聚合且仅聚合四块——
// 修改密码（S02 页内表单）、外观、账号信息、退出登录（shared 规格「设置」节）。
// 字段绑定不变：PasswordChange.oldPassword/newPassword、Logout.operationId、SessionMe 只读输出。
import { computed,ref } from 'vue'
import { useRoute,useRouter,onBeforeRouteLeave } from 'vue-router'
import { contract,label,display,clean,type Obj } from '../lib/contract'
import { call,identity,newId,errorText,ApiError,getPending,savePending,clearPending } from '../lib/api'
import { askConfirm } from '../lib/confirm'
import { validate } from '../lib/validation'
import { themePref,setTheme,type Pref } from '../lib/theme'
const route=useRoute(),router=useRouter(),page=computed(()=>route.meta.page as Obj)
const staff=computed(()=>identity.staff)
const form=ref<Obj>({oldPassword:'',newPassword:''})
const busy=ref(false),error=ref(''),logoutError=ref(''),notice=ref(''),unknown=ref(!!getPending()),pendingOp=ref('')
const successNavigation=ref(false)
const themeOptions:{value:Pref;label:string}[]=[{value:'light',label:'浅色'},{value:'dark',label:'深色'},{value:'system',label:'跟随系统'}]
const L=computed(()=>({old:label('oldPassword',page.value,'PasswordChange'),new:label('newPassword',page.value,'PasswordChange'),
  username:label('username',page.value,'SessionMe'),displayName:label('displayName',page.value,'SessionMe'),
  roles:label('roles',page.value,'SessionMe'),expiresAt:label('expiresAt',page.value,'SessionMe')}))
const roleLabels=computed(()=>(staff.value?.roles||[]).map(r=>display(r)))
const expiresAt=computed(()=>staff.value?.expiresAt?display(staff.value.expiresAt):'—')
async function submit(){
 if(busy.value||unknown.value)return
 const payload=clean({operationId:newId(),oldPassword:form.value.oldPassword,newPassword:form.value.newPassword})
 const invalid=validate(payload,contract.schemas.PasswordChange)
 if(invalid.length){error.value=invalid.join('\n');return}
 if(!(await askConfirm('确认修改登录密码？修改成功后需要使用新密码重新登录。',{title:'修改密码',confirmText:'确认修改'})))return
 savePending({operationId:payload.operationId,action:'PasswordChange'});pendingOp.value=payload.operationId
 const recovering=unknown.value;busy.value=true;error.value='';notice.value=''
 try{await call('PasswordChange',payload);clearPending();unknown.value=false
  identity.staff=null;identity.staffCsrf=''
  successNavigation.value=true;await router.push('/login?passwordChanged=1')
 }catch(e){error.value=errorText(e)
  if(e instanceof ApiError&&!e.uncertain&&!recovering)clearPending();else unknown.value=true
 }finally{busy.value=false}
}
async function retry(){if(!unknown.value||!pendingOp.value)return
 busy.value=true;error.value='';try{await call('PasswordChange',clean({operationId:pendingOp.value,oldPassword:form.value.oldPassword,newPassword:form.value.newPassword}));clearPending();unknown.value=false;notice.value='已查到原操作结果，请重新登录核对。';identity.staff=null;identity.staffCsrf='';successNavigation.value=true;await router.push('/login?passwordChanged=1')}
 catch(e){error.value=errorText(e)}finally{busy.value=false}
}
async function logout(){
 logoutError.value=''
 if(getPending()){logoutError.value='仍有结果待确认的操作，请先核对。';return}
 if(!(await askConfirm('确认退出登录？',{title:'退出登录',confirmText:'退出'})))return
 busy.value=true
 try{await call('Logout',{operationId:newId()});successNavigation.value=true;await router.push('/login')}
 catch(e){logoutError.value=errorText(e)}finally{busy.value=false}
}
onBeforeRouteLeave(()=>!unknown.value&&(!busy.value||successNavigation.value))
</script>
<template>
 <section class="settings">
  <p v-if="staff?.mustChangePassword" class="notice">首次登录请先设置新密码；改密完成前其他页面不可用。</p>
  <p v-if="notice" class="notice" role="status">{{notice}}</p>
  <div v-if="unknown" class="unknown-panel">
   <h2>结果待确认</h2>
   <p>请勿重复提交。此操作需保留原填写内容，使用下方按钮重试同一次操作。若页面已刷新或会话失效，请在独立登录页使用当前有效密码登录，由管理员核对原记录；勿重复创建。</p>
   <p v-if="error" class="alert" role="alert">{{error}}</p>
   <a class="button secondary" href="/login" target="_blank" rel="noopener noreferrer">打开独立登录页核对</a>
   <button v-if="pendingOp" class="secondary" :disabled="busy" @click="retry">重试原操作</button>
  </div>
  <section v-else class="card">
   <h2>修改密码</h2>
   <p class="muted">新密码至少 12 个字符；修改成功后当前登录会话失效，需重新登录。</p>
   <form @submit.prevent="submit">
    <label class="field"><span>{{L.old}}</span><input v-model="form.oldPassword" type="password" required autocomplete="current-password" maxlength="256"></label>
    <label class="field"><span>{{L.new}}</span><input v-model="form.newPassword" type="password" required autocomplete="new-password" minlength="12" maxlength="256"></label>
    <p v-if="error" class="alert" role="alert">{{error}}</p>
    <div class="form-actions"><button :disabled="busy">{{busy?'正在提交…':'修改密码'}}</button></div>
   </form>
  </section>
  <section class="card">
   <h2>外观</h2>
   <p class="muted">选择界面颜色；选择「跟随系统」时随系统深浅色自动切换，手动选择优先。</p>
   <div class="theme-options" role="group" aria-label="外观模式">
    <button v-for="o in themeOptions" :key="o.value" type="button" class="theme-option" :class="{active:themePref===o.value}" :aria-pressed="themePref===o.value" @click="setTheme(o.value)">{{o.label}}</button>
   </div>
  </section>
  <section class="card">
   <h2>账号信息</h2>
   <dl class="details">
    <dt>{{L.displayName}}</dt><dd>{{staff?.displayName||'—'}}</dd>
    <dt>{{L.username}}</dt><dd>{{staff?.username||'—'}}</dd>
    <dt>{{L.roles}}</dt><dd><span v-for="r in roleLabels" :key="r" class="badge">{{r}}</span><span v-if="!roleLabels.length">—</span></dd>
    <dt>{{L.expiresAt}}</dt><dd>{{expiresAt}}</dd>
   </dl>
  </section>
  <section class="card">
   <h2>退出登录</h2>
   <p class="muted">退出后需重新登录才能继续使用工作区。</p>
   <p v-if="logoutError" class="alert" role="alert">{{logoutError}}</p>
   <button class="secondary danger-text" :disabled="busy" @click="logout">{{busy?'正在退出…':'退出登录'}}</button>
  </section>
 </section>
</template>
