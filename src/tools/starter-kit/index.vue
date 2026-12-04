<script setup lang="ts">
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
import DesignExportLinks from '../../components/shared/DesignExportLinks.vue'
import {computed,onBeforeUnmount,ref,watch} from 'vue'
import {useRouter} from 'vue-router'
import {zipSync,strToU8} from 'fflate'
import {active,changeProject} from '../../core/design-project'
import {useToolState} from '../../composables/useToolState'
import {useClipboard} from '../../composables/useClipboard'
import {download} from '../../lib/download'
import {baseCsp,styleText} from '../../lib/html-sandbox'
import {sendAudit} from '../../core/storage/audit-handoff'
import {assemble,logic,type State} from './logic'
import {recipes,type Recipe} from './recipes'
const {state,ready,update,replace,url,shared,persist,discard}=useToolState(logic)
const router=useRouter(),copy=useClipboard()
const steps=['Proyecto','Fundamentos','Tipografía','Layout','Componentes','Movimiento','Demo y revisión','Exportar']
const file=ref('css/styles.css'),dark=ref(false),message=ref(''),gzip=ref<number>()
const result=computed(()=>{try{return assemble(state.value,active.value)}catch(e){return {files:{} as Record<string,string>,errors:[String(e)],warnings:[],contrast:0,preview:'',css:''}}})
const cssBytes=computed(()=>new Blob([result.value.css]).size)
const documentSource=computed(()=>`<!doctype html><html lang="es" data-theme="${dark.value?'dark':'light'}"><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${baseCsp}"><title>{{ t('detail.starter-kit.styleGuide') }}</title><style>${styleText(result.value.css)}</style>${result.value.preview}</html>`)
watch(()=>result.value.css,async(css,_,cleanup)=>{let stale=false;cleanup(()=>{stale=true});gzip.value=undefined;if(typeof CompressionStream==='undefined')return;const bytes=await new Response(new Blob([css]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();if(!stale)gzip.value=bytes.byteLength},{immediate:true})
const value=(e:Event)=>(e.target as HTMLInputElement).value
function set<K extends keyof State>(k:K,val:State[K]){update(s=>{s[k]=val},k)}
function toggleRecipe(k:Recipe){update(s=>{s.enabled=s.enabled.includes(k)?s.enabled.filter(v=>v!==k):[...s.enabled,k]})}
async function saveSettings(){if(!active.value)return;try{await changeProject(active.value.id,p=>({...p,starter:state.value}));message.value='Configuración guardada en '+active.value.name}catch(e){message.value=String(e)}}
const reviewing=ref(false),reviewText=ref(''),auditIssues=ref<string[]>([])
let reviewSession:AbortController|undefined
let approvedCss='',approvedHtml=''
watch([()=>result.value.css,()=>result.value.preview],()=>{reviewSession?.abort();approvedCss='';approvedHtml='';reviewText.value='';auditIssues.value=[]})
onBeforeUnmount(()=>reviewSession?.abort())
async function review(){
 if(reviewing.value||result.value.errors.length)return false
 if(approvedCss===result.value.css&&approvedHtml===result.value.preview)return true
 const session=new AbortController();reviewSession=session;reviewing.value=true
 try{const {auditDemo}=await import('./audit');const css=result.value.css,html=result.value.preview
 auditIssues.value=await auditDemo(html,css,state.value.dark!=='desactivado',session.signal,label=>{reviewText.value='Auditando '+label})
 if(auditIssues.value.length){reviewText.value='Revisa las incidencias antes de exportar.';return false}
 approvedCss=css;approvedHtml=html;reviewText.value='Auditoría completada sin incidencias graves o críticas.';return true
 }catch(e){if(!session.signal.aborted)reviewText.value=String(e);return false}finally{reviewing.value=false}
}
async function archive(){if(!(await review()))return;const entries=Object.fromEntries(Object.entries(result.value.files).sort(([a],[b])=>a.localeCompare(b,'en')).map(([k,v])=>[k,strToU8(v)]))
 const bytes=zipSync(entries,{level:6,mtime:new Date(2000,0,1)}),link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([new Uint8Array(bytes)],{type:'application/zip'}));link.download=(state.value.prefix||'frontkit-starter')+'.zip';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)}
async function audit(){const id=await sendAudit('starter-kit',result.value.preview,result.value.css);await router.push({name:'a11y-audit',query:{handoff:id}})}
</script><template><div class="starter"><header class="tool-heading"><div><p class="kicker">Kits integradores</p><h1>Starter Kit</h1><p>Ensamblar una plantilla CSS a partir de un proyecto de diseño y comprobarla en una guía de estilo.</p></div></header>
<div v-if="shared" class="notice actions">Configuración compartida <button class="btn" @click="persist">Conservar</button><button class="btn" @click="discard">Descartar</button></div>
<div class="actions"><button v-if="active" class="btn" @click="saveSettings">Guardar en {{active.name}}</button><button v-if="active?.starter" class="btn" @click="replace(logic.migrate(active.starter,1))">Recuperar configuración del proyecto</button><button class="btn" @click="copy(url())">Compartir configuración</button><span role="status">{{message}}</span></div>
<nav aria-label="Pasos del asistente" class="steps"><button v-for="(title,i) in steps" :key="title" class="btn" :aria-current="state.step===i?'step':undefined" @click="set('step',i)">{{i+1}}. {{title}}</button></nav>
<div v-if="ready" class="builder"><section class="panel settings"><h2>{{steps[state.step]}}</h2>
<template v-if="state.step===0"><label>Nombre del sistema<input :value="state.name" maxlength="80" @input="set('name',value($event))"/></label><label>Prefijo CSS<input :value="state.prefix" maxlength="18" placeholder="p. ej. aula" @input="set('prefix',value($event))"/></label><label>Arquitectura<select :value="state.architecture" @change="set('architecture',value($event) as State['architecture'])"><option>capas</option><option>smacss</option><option>mínima</option></select></label><label>Objetivo<select :value="state.target" @change="set('target',value($event) as State['target'])"><option>css</option><option>scss</option><option>tailwind4</option></select></label></template>
<template v-if="state.step===1"><label>Color primario<input type="color" :value="state.primary" @input="set('primary',value($event))"/></label><label>Tema oscuro<select :value="state.dark" @change="set('dark',value($event) as State['dark'])"><option value="manual">Sistema y conmutador</option><option value="sistema">Solo sistema</option><option value="desactivado">Desactivado</option></select></label><p>Contraste mínimo de los pares base · {{result.contrast.toFixed(2)}}:1</p></template>
<template v-if="state.step===2"><label>Familia tipográfica<select :value="state.font" @change="set('font',value($event) as State['font'])"><option>system-ui</option><option>Georgia</option><option>monospace</option></select></label><label>Tamaño base (px)<input type="number" min="12" max="24" :value="state.size" @change="set('size',Number(value($event)))"/></label></template>
<template v-if="state.step===3"><label>Ancho máximo (px)<input type="number" min="480" max="1920" :value="state.width" @change="set('width',Number(value($event)))"/></label><p>{{active?.points.length?'Breakpoints del proyecto':'Preajuste · 48 rem'}}</p><ul><li v-for="p in active?.points" :key="p.name">{{p.name}} · {{p.min}}{{p.unit}}</li></ul><RouterLink to="/tools/responsive-kit">Editar en Responsive Kit</RouterLink></template>
<template v-if="state.step===4"><label v-for="(recipe,k) in recipes" :key="k" class="check"><input type="checkbox" :checked="state.enabled.includes(k)" @change="toggleRecipe(k)"/>{{recipe.name}}</label></template>
<template v-if="state.step===5"><label class="check"><input type="checkbox" :checked="state.motion" @change="set('motion',!state.motion)"/>Transiciones con movimiento reducido</label><label v-if="state.target!=='tailwind4'" class="check"><input type="checkbox" :checked="state.utilities" @change="set('utilities',!state.utilities)"/>Generar utilidades de disposición</label></template>
<template v-if="state.step>=6"><label>Presupuesto gzip (KB)<input type="number" min="1" max="500" :value="state.budget" @change="set('budget',Number(value($event)))"/></label><p>{{Object.keys(result.files).length}} archivos · {{cssBytes}} bytes CSS<span v-if="gzip!==undefined"> · {{gzip}} bytes gzip</span></p><p v-if="gzip && gzip>state.budget*1024" class="notice">El CSS supera el presupuesto gzip.</p><p v-if="!result.errors.length">CSS analizado. Dependencias de tokens resueltas.</p><p v-for="w in result.warnings" :key="w" class="notice">{{w}}</p><button class="btn" :disabled="reviewing" @click="review">Comprobar accesibilidad en tres anchos</button><span role="status">{{reviewText}}</span><p v-for="problem in auditIssues" :key="problem">{{problem}}</p><button class="btn" @click="audit">Abrir en Auditor de accesibilidad</button></template>
<div v-if="active?.contributions.length" class="sources"><h3>Instantáneas del proyecto</h3><label v-for="c in active.contributions" :key="c.tool" class="check"><input type="checkbox" :checked="!state.excluded.includes(c.tool)" @change="set('excluded',state.excluded.includes(c.tool)?state.excluded.filter(v=>v!==c.tool):[...state.excluded,c.tool])"/>{{c.tool}} · {{c.layer}}</label></div>
<p v-for="error in result.errors" :key="error" role="alert">{{error}}</p>
<div class="actions"><button class="btn" :disabled="state.step===0" @click="set('step',state.step-1)">Anterior</button><button v-if="state.step<7" class="btn primary" @click="set('step',state.step+1)">Siguiente</button><button v-else class="btn primary" :disabled="!!result.errors.length||reviewing" @click="archive">Descargar ZIP</button></div></section>
<section class="panel demo"><div class="panel-top"><h2>{{ t('detail.starter-kit.styleGuide') }}</h2><label class="check"><input type="checkbox" v-model="dark" :disabled="state.dark==='desactivado'"/>Vista oscura</label></div><iframe sandbox="" title="Guía de estilo del proyecto" :srcdoc="documentSource"/>
<template v-if="state.step===7"><DesignExportLinks :css="result.css" :html="result.preview"/><label>Archivo<select v-model="file"><option v-for="(_,path) in result.files" :key="path">{{path}}</option></select></label><textarea readonly :value="result.files[file]" aria-label="Contenido del archivo" rows="10"/><div class="actions"><button class="btn" @click="copy(result.files[file])">Copiar archivo</button><button class="btn" @click="download(file.split('/').pop()!,result.files[file],'text/plain')">Descargar archivo</button></div></template></section></div></div></template>
<style scoped>.starter,.settings,.demo,.sources{display:grid;gap:.85rem;min-width:0;align-content:start}.steps{display:flex;gap:.4rem;flex-wrap:wrap}.steps [aria-current]{background:var(--accent);color:var(--accent-ink)}.builder{display:grid;grid-template-columns:minmax(14rem,.8fr) minmax(0,1.5fr);gap:1rem;align-items:start}.demo iframe{width:100%;height:clamp(26rem,60vh,50rem);border:1px solid var(--line);border-radius:.6rem}.demo textarea{width:100%;font-family:monospace}@media(max-width:850px){.builder{grid-template-columns:minmax(0,1fr)}}</style>
