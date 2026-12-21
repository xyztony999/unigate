<script setup lang="ts">
import { computed,nextTick,onBeforeUnmount,onMounted,ref } from 'vue'
// M3 菜单式下拉（shared 规格 v1.6）：原生 select 的弹出层无法按 Material 规范定制，
// 统一换成自绘组件——外描边触发器 + surface 菜单（4dp 圆角、状态层、选中项勾选标记），
// 支持键盘（Enter/Space/↑↓/Esc）与点外关闭，贴近视口底部时向上展开。
type Opt={value:string;label:string}
const props=withDefaults(defineProps<{modelValue:string;options:Opt[];disabled?:boolean;ariaLabel?:string;placeholder?:string}>(),{disabled:false,ariaLabel:'',placeholder:'请选择'})
const emit=defineEmits<{ 'update:modelValue':[string] }>()
const open=ref(false),up=ref(false),activeIdx=ref(-1),root=ref<HTMLElement>(),menu=ref<HTMLElement>()
const label=computed(()=>props.options.find(o=>o.value===props.modelValue)?.label||'')
function openMenu(){if(props.disabled)return;const rect=root.value?.getBoundingClientRect();up.value=!!rect&&window.innerHeight-rect.bottom<280&&rect.top>280;open.value=true;activeIdx.value=Math.max(0,props.options.findIndex(o=>o.value===props.modelValue));void nextTick(()=>{menu.value?.focus();const el=menu.value?.children[activeIdx.value] as HTMLElement|undefined;el?.scrollIntoView?.({block:'nearest'})})}
function pick(v:string){open.value=false;emit('update:modelValue',v)}
function onKey(e:KeyboardEvent){const go=(d:number)=>{e.preventDefault();activeIdx.value=Math.min(props.options.length-1,Math.max(0,activeIdx.value+d))}
 if(!open.value){if(['Enter',' ','ArrowDown'].includes(e.key)){e.preventDefault();openMenu()}return}
 if(e.key==='Escape'){e.preventDefault();open.value=false}
 else if(e.key==='ArrowDown')go(1)
 else if(e.key==='ArrowUp')go(-1)
 else if(e.key==='Enter'){e.preventDefault();const o=props.options[activeIdx.value];if(o)pick(o.value)}}
function docClick(e:Event){if(open.value&&root.value&&!root.value.contains(e.target as Node))open.value=false}
onMounted(()=>document.addEventListener('click',docClick,true))
onBeforeUnmount(()=>document.removeEventListener('click',docClick,true))
</script>
<template>
 <div ref="root" class="m3-select" :class="{open,disabled}">
  <button type="button" class="m3-field" :disabled="disabled" :aria-label="ariaLabel||placeholder" aria-haspopup="listbox" :aria-expanded="open" @click="open?open=false:openMenu()" @keydown="onKey"><span class="m3-field-text" :class="{placeholder:!label}">{{ label||placeholder }}</span><svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
  <ul v-if="open" ref="menu" class="m3-menu" :class="{up}" role="listbox" tabindex="-1" :aria-label="ariaLabel||placeholder" @keydown="onKey">
   <li v-for="(o,i) in options" :key="o.value" role="option" :aria-selected="o.value===modelValue" class="m3-item" :class="{selected:o.value===modelValue,active:i===activeIdx}" @click="pick(o.value)" @mousemove="activeIdx=i"><svg v-if="o.value===modelValue" class="check" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg><span class="m3-item-text">{{ o.label }}</span></li>
  </ul>
 </div>
</template>
