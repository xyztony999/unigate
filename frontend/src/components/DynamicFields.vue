<script setup lang="ts">
import { computed } from 'vue'
import { toZonedInput,fromZonedInput } from '../lib/validation'
import { schema, label, contract, type Obj } from '../lib/contract'
import M3Select from './M3Select.vue'
const props=withDefaults(defineProps<{modelValue:Obj;definition:Obj;page?:Obj;operation?:string;prefix?:string;options?:Record<string,Obj[]>;locked?:string[];timeZone?:string}>(),{prefix:'',options:()=>({}),locked:()=>[],timeZone:'Asia/Shanghai'})
const emit=defineEmits<{ 'update:modelValue':[Obj] }>()
const TIMEZONES=['Asia/Shanghai','Asia/Hong_Kong','Asia/Taipei','Asia/Tokyo','Asia/Seoul','Asia/Singapore','Asia/Bangkok','Asia/Kolkata','Asia/Dubai','Europe/London','Europe/Paris','Europe/Berlin','Europe/Moscow','America/New_York','America/Chicago','America/Denver','America/Los_Angeles','America/Sao_Paulo','Australia/Sydney','Pacific/Auckland','UTC']
const fields=computed(()=>Object.entries(schema(props.definition).properties||{}).map(([key,s])=>({key,s:schema(s as Obj),raw:s,path:props.prefix?props.prefix+'.'+key:key})).filter(f=>!['operationId','page','pageSize','expectedPartyVersion','previewVersion','version','scanContextToken','phoneVerificationProof','acceptedNoticeVersion','clientContextId'].includes(f.key) && !props.locked.includes(f.key)))
// FieldRules（报名信息的 启用/必填 × 字段）渲染为紧凑矩阵，不再逐字段嵌套卡片。
function isRulesMatrix(f:Obj){return f.key==='fields'&&!!f.s.properties&&Object.values(f.s.properties).every((p:any)=>String(p?.$ref||'').endsWith('FieldRule'))}
function updateCell(key:string,row:string,cell:string,checked:boolean){const group={...(props.modelValue[key]||{})};group[row]={...(group[row]||{}),[cell]:checked};update(key,group)}
function update(key:string,value:any){ emit('update:modelValue',{...props.modelValue,[key]:value}) }
function title(key:string,path:string){return label(path,props.page,props.operation) || label(key)}
function values(s:Obj):string[] {return schema(s).enum||[]}
function enumText(code:string){for(const dict of Object.values(contract.enums)) if(dict[code]) return dict[code];return code}
function choices(key:string,path:string):Obj[]{return props.options[path]||props.options[key]||[]}
function asOpts(list:Obj[]):{value:string;label:string}[]{return list.map((o:Obj)=>({value:String(o.value),label:String(o.label)}))}
function arrayUpdate(key:string,value:string,checked:boolean){const current=props.modelValue[key]||[];update(key,checked?[...current,value]:current.filter((x:string)=>x!==value))}
function dateUpdate(key:string,v:string){update(key,fromZonedInput(v,props.modelValue.timeZone||props.timeZone))}
function localDate(v:any){return toZonedInput(v,props.modelValue.timeZone||props.timeZone)}
function addRow(key:string){update(key,[...(props.modelValue[key]||[]),{}])}
function setRow(key:string,index:number,value:Obj){const arr=[...(props.modelValue[key]||[])];arr[index]=value;update(key,arr)}
</script>
<template>
  <div class="fields-grid">
    <template v-for="f in fields" :key="f.key">
      <fieldset v-if="f.s.type==='object'&&isRulesMatrix(f)" class="field-group full rules-matrix"><legend>{{title(f.key,f.path)}}</legend><table><thead><tr><th scope="col">报名字段</th><th scope="col">{{label('enabled')}}</th><th scope="col">{{label('required')}}</th></tr></thead><tbody><tr v-for="rk in Object.keys(f.s.properties)" :key="rk"><th scope="row">{{title(rk,f.path+'.'+rk)}}</th><td><input type="checkbox" :aria-label="title(rk,f.path+'.'+rk)+'是否启用'" :checked="modelValue[f.key]?.[rk]?.enabled===true" @change="updateCell(f.key,rk,'enabled',($event.target as HTMLInputElement).checked)"></td><td><input type="checkbox" :aria-label="title(rk,f.path+'.'+rk)+'是否必填'" :checked="modelValue[f.key]?.[rk]?.required===true" @change="updateCell(f.key,rk,'required',($event.target as HTMLInputElement).checked)"></td></tr></tbody></table><p class="muted rules-hint">启用＝报名时填写该字段；必填＝不填不能提交。</p></fieldset>
      <fieldset v-else-if="f.s.type==='object'" class="field-group full"><legend>{{title(f.key,f.path)}}</legend><DynamicFields :model-value="modelValue[f.key]||{}" :definition="f.s" :page="page" :operation="operation" :prefix="f.path" :options="options" :time-zone="modelValue.timeZone||timeZone" @update:model-value="update(f.key,$event)" /></fieldset>
      <fieldset v-else-if="f.s.type==='array' && schema(f.s.items).type==='object'" class="field-group full"><legend>{{title(f.key,f.path)}}</legend><div v-for="(row,index) in modelValue[f.key]||[]" :key="index" class="array-row"><DynamicFields :model-value="row" :definition="f.s.items" :page="page" :operation="operation" :options="options" :prefix="f.path+'[]'" :time-zone="modelValue.timeZone||timeZone" @update:model-value="setRow(f.key,Number(index),$event)"/><button type="button" class="quiet danger" @click="update(f.key,modelValue[f.key].filter((_:unknown,i:number)=>i!==index))">移除</button></div><button type="button" class="secondary" @click="addRow(f.key)">添加一项</button></fieldset>
      <fieldset v-else-if="f.s.type==='array'" class="field-group full"><legend>{{title(f.key,f.path)}}<span v-if="(schema(definition).required||[]).includes(f.key)" class="required"> *</span></legend><label class="check-choice" v-for="value in values(f.s.items)" :key="value"><input type="checkbox" :checked="(modelValue[f.key]||[]).includes(value)" @change="arrayUpdate(f.key,value,($event.target as HTMLInputElement).checked)">{{enumText(value)}}</label><label class="check-choice" v-for="item in choices(f.key,f.path)" :key="item.value"><input type="checkbox" :checked="(modelValue[f.key]||[]).includes(item.value)" @change="arrayUpdate(f.key,item.value,($event.target as HTMLInputElement).checked)">{{item.label}}</label><p v-if="!values(f.s.items).length&&!choices(f.key,f.path).length" class="muted">请先在记录列表中选择适用项。</p></fieldset>
      <label v-else-if="f.s.type==='boolean'" class="toggle-field"><input type="checkbox" :checked="modelValue[f.key]===true" @change="update(f.key,($event.target as HTMLInputElement).checked)"><span>{{title(f.key,f.path)}}</span></label>
      <label v-else class="field" :class="{full:(f.s.maxLength||0)>500}"><span>{{title(f.key,f.path)}}<span v-if="(schema(definition).required||[]).includes(f.key)" class="required"> *</span></span>
        <M3Select v-if="values(f.s).length" :model-value="String(modelValue[f.key]||'')" :options="[{value:'',label:'请选择'},...values(f.s).map((v:string)=>({value:v,label:enumText(v)}))]" :aria-label="title(f.key,f.path)" @update:model-value="update(f.key,$event)" />
        <M3Select v-else-if="choices(f.key,f.path).length" :model-value="String(modelValue[f.key]||'')" :options="[{value:'',label:'请选择'},...asOpts(choices(f.key,f.path))]" :aria-label="title(f.key,f.path)" @update:model-value="update(f.key,$event)" />
        <M3Select v-else-if="f.key==='timeZone'" :model-value="String(modelValue[f.key]||'Asia/Shanghai')" :options="TIMEZONES.map((tz:string)=>({value:tz,label:tz}))" :aria-label="title(f.key,f.path)" @update:model-value="update(f.key,$event)" />
        <input v-else-if="f.s.format==='binary'" type="file" accept=".csv,.xlsx" :required="(schema(definition).required||[]).includes(f.key)" @change="update(f.key,($event.target as HTMLInputElement).files?.[0])">
        <input v-else-if="f.s.format==='date-time'" type="datetime-local" :value="localDate(modelValue[f.key])" :required="(schema(definition).required||[]).includes(f.key)" @input="dateUpdate(f.key,($event.target as HTMLInputElement).value)">
        <textarea v-else-if="(f.s.maxLength||0)>500 && !/token|secret|password|pairing/i.test(f.key)" :value="modelValue[f.key]||''" :maxlength="f.s.maxLength" :required="(schema(definition).required||[]).includes(f.key)" rows="4" @input="update(f.key,($event.target as HTMLTextAreaElement).value)" />
        <input v-else :type="f.s.type==='integer'||f.s.type==='number'?'number':/password|secret|token|pairingCode/i.test(f.key)?'password':/email/i.test(f.key)?'email':/phone/i.test(f.key)?'tel':'text'" :value="modelValue[f.key]??''" :min="f.s.minimum" :max="f.s.maximum" :minlength="f.s.minLength" :maxlength="f.s.maxLength" :required="(schema(definition).required||[]).includes(f.key)" :step="f.s.type==='integer'?1:undefined" :autocomplete="/password/i.test(f.key)?'new-password':'off'" @input="update(f.key,($event.target as HTMLInputElement).type==='number'? (($event.target as HTMLInputElement).value===''?undefined:Number(($event.target as HTMLInputElement).value)):($event.target as HTMLInputElement).value)">
        <small v-if="f.s.format==='date-time'" class="muted">时区：{{modelValue.timeZone||timeZone}}</small>
      </label>
    </template>
  </div>
</template>
