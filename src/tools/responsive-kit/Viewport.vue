<script setup lang="ts">
import {computed,onMounted,onBeforeUnmount,ref,watch} from 'vue'
import {baseCsp} from '../../lib/html-sandbox'
import {css,html,px,condition,features,type State} from './logic'
const props=defineProps<{state:State;width:number}>()
const emit=defineEmits<{resize:[number]}>()
const host=ref<HTMLElement>(),frame=ref<HTMLIFrameElement>(),available=ref(300),height=ref(620),queries=ref<string[]>([])
let observer:ResizeObserver|undefined,timer:ReturnType<typeof setTimeout>|undefined
const nonce=crypto.randomUUID(),zoom=computed(()=>Math.min(1,available.value/props.width))
const doc=`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="${baseCsp};script-src 'nonce-${nonce}'"><title>Regiones de la página</title><style>*{box-sizing:border-box}body{margin:0;font:16px system-ui;background:#eff5f1;color:#19382e}main{padding:16px}main>*{margin-bottom:12px;padding:16px;border-radius:12px;background:white;border:1px solid #bfd3c6}main>:first-child{background:#d6eae1}h2{font-size:1.25em;margin:0}.sample{min-height:30px;background:repeating-linear-gradient(115deg,#739c87 0 2px,#d1e3da 2px 12px);border-radius:4px}</style><style id="rules"></style><body><script nonce="${nonce}">let previous='',queries=[];function report(){parent.postMessage({nonce:'${nonce}',active:queries.filter(q=>q.force||matchMedia(q.query).matches).map(q=>q.name)},'*')}addEventListener('message',e=>{if(e.source!==parent||e.data?.nonce!=='${nonce}')return;const d=e.data;if(d.html!==previous){previous=d.html;document.querySelector('main')?.remove();document.body.insertAdjacentHTML('beforeend',d.html)}document.querySelector('#rules').textContent=d.css;queries=d.queries;report()});addEventListener('resize',report);<\/script></body></html>`
function sync(){frame.value?.contentWindow?.postMessage({nonce,css:css(props.state,true),html:html(props.state),queries:[...props.state.points.map(p=>({name:p.name,query:condition(p,props.state)})),...Object.entries(features).filter(([k])=>props.state.regions.some(r=>r.rules[k])).map(([name,query])=>({name,query,force:props.state.simulated.includes(name)}))]},'*')}
watch(()=>props.state,()=>{clearTimeout(timer);timer=setTimeout(sync,100)})
function receive(e:MessageEvent){if(e.source===frame.value?.contentWindow&&e.data?.nonce===nonce&&Array.isArray(e.data.active))queries.value=e.data.active}
onMounted(()=>{window.addEventListener('message',receive);observer=new ResizeObserver(entries=>{available.value=entries[0].contentRect.width});if(host.value)observer.observe(host.value)})
onBeforeUnmount(()=>{observer?.disconnect();clearTimeout(timer);window.removeEventListener('message',receive)})
const resize=(n:number)=>emit('resize',Math.max(280,Math.min(1920,Math.round(n))))
let drag:{x:number;width:number;zoom:number}|undefined
function start(e:PointerEvent){drag={x:e.clientX,width:props.width,zoom:zoom.value};(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)}
function rotate(){const w=props.width;resize(height.value);height.value=w}
</script>
<template><figure ref="host"><figcaption><strong>{{width}} × {{height}} px</strong><button class="btn" @click="rotate">Rotar</button></figcaption><div class="frame-window" :style="{height:Math.min(310,height*zoom)+'px'}"><iframe ref="frame" sandbox="allow-scripts" :title="'Vista a '+width+' px'" :srcdoc="doc" @load="sync" :style="{width:width+'px',height:height+'px',transform:'scale('+zoom+')'}"/></div>
<div role="separator" aria-orientation="vertical" aria-label="Redimensionar vista" :aria-valuenow="width" :aria-valuemin="280" :aria-valuemax="1920" tabindex="0" class="handle" @pointerdown="start" @pointermove="drag&&resize(drag.width+($event.clientX-drag.x)/drag.zoom)" @lostpointercapture="drag=undefined" @keydown.left.prevent="resize(width-($event.shiftKey?10:1))" @keydown.right.prevent="resize(width+($event.shiftKey?10:1))">↔ Ancho</div><small aria-live="polite">Consultas activas · {{queries.join(', ')||'Base'}}</small>
<div class="actions"><button class="btn" v-for="p in state.points.filter(p=>px(p)>=280&&px(p)<=1920)" :key="p.name" @click="resize(px(p))">{{p.name}}</button></div></figure></template>
<style scoped>figure{margin:0;min-width:0;border:1px solid var(--line);border-radius:.7rem;overflow:hidden}figcaption{display:flex;align-items:center;justify-content:space-between;background:var(--sidebar);padding:.4rem .7rem}.frame-window{overflow:auto}iframe{border:0;max-width:none;transform-origin:top left;display:block}.handle{background:var(--accent-soft);color:var(--text);padding:.25rem;text-align:center;cursor:ew-resize;touch-action:none}small,.actions{display:block;padding:.3rem .6rem}.actions .btn{margin:.2rem}</style>
