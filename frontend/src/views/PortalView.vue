<script setup lang="ts">
// 公开门户（/）：静态呈现页，无 API 绑定（shared 规格「公开门户」节）。
// 不提供活动目录、搜索或活动编号输入：活动页由主办方下发的 UUID 链接直达。
import ThemeToggle from '../components/ThemeToggle.vue'
import Icon from '../components/Icon.vue'
import { branding } from '../lib/branding'
</script>
<template>
  <main class="public-shell portal">
    <div class="portal-wrap">
      <div class="public-brand"><img v-if="branding.logoUrl" class="brand-logo" :src="branding.logoUrl" :alt="branding.name"><template v-else>{{branding.name}}</template><ThemeToggle /></div>
      <p v-if="branding.tagline" class="portal-tagline">{{branding.tagline}}</p>
      <div class="portal-grid">
        <section class="center-card portal-card">
          <span class="portal-icon"><Icon name="log-in" :size="20" /></span>
          <h2>工作人员登录</h2>
          <p>管理活动、名单与现场检票。</p>
          <RouterLink class="button" to="/login">登录</RouterLink>
        </section>
        <section class="center-card portal-card">
          <span class="portal-icon"><Icon name="ticket" :size="20" /></span>
          <h2>活动报名</h2>
          <p>报名和入场码通过主办方发给你的链接或二维码直接打开；找不到链接时联系活动负责人。</p>
          <p class="muted">链接形如 <code>/e/活动编号/register</code>，通常在报名通知或二维码里。</p>
        </section>
      </div>
      <footer class="portal-foot">{{branding.name}} 活动报名与入场服务</footer>
    </div>
  </main>
</template>
