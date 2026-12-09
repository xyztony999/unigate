<script setup lang="ts">
import { ICON_PATHS } from '../lib/icons'
defineProps<{ name:string; size?:number }>()
</script>
<template>
  <svg :width="size||16" :height="size||16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path :d="ICON_PATHS[name]||''" />
  </svg>
</template>
