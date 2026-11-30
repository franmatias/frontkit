<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import MotionCurve from './MotionCurve.vue'
import { css, type State } from './logic'

const props=defineProps<{state:State}>()
const frame=ref<HTMLIFrameElement>()
const position=ref(0)
const interval=ref(0)
const playing=ref(false)
let playbackFrame=0
function pause(){
  cancelAnimationFrame(playbackFrame)
  playing.value=false
}
function play(){
  if(playing.value){pause();return}
  const start=performance.now()
  const from=position.value>=100?0:position.value
  playing.value=true
  function advance(now:number){
    const next=Math.min(100,from+(now-start)/65)
    seek(next)
    if(next<100)playbackFrame=requestAnimationFrame(advance)
    else pause()
  }
  playbackFrame=requestAnimationFrame(advance)
}
const palette=['--surface','--text','--muted','--accent','--accent-soft','--accent-ink','--line','--sidebar']
let observer:MutationObserver|undefined
function syncTheme(){
  const root=frame.value?.contentDocument?.documentElement
  if(!root || !frame.value)return
  const style=getComputedStyle(frame.value)
  for(const key of palette)root.style.setProperty(key,style.getPropertyValue(key))
  root.style.colorScheme=style.colorScheme
}
onMounted(()=>{
  observer=new MutationObserver(syncTheme)
  observer.observe(document.documentElement,{attributes:true,attributeFilter:['class','data-accent']})
})

const ready=ref(false)
const native=computed(()=>CSS.supports('animation-timeline',props.state.timeline+'()'))
const simulate=ref(false)
const usesSimulation=computed(()=>simulate.value || !native.value)
let scroller:HTMLElement|undefined
let effect:HTMLElement|undefined
let animation:CSSAnimation|undefined
const progress=(value:number)=>Math.max(0,Math.min(1,value))
const names={progress:'Progreso de lectura',reveal:'Aparición del elemento',parallax:'Desplazamiento en profundidad',
  scale:'Zoom progresivo',rotate:'Rotación 3D',clip:'Revelado por recorte'}
const source=computed(()=>{
  const state=props.state
  const generated=css(state).replace(/<\/style/gi,'<\\/style')
  const animationName=state.customName || 'frontkit-scroll'
  const animationCss=usesSimulation.value
    ? generated.replace(/@supports \(animation-timeline: (?:scroll|view)\(\)\) \{/, '@media all {')+
      '.scroll-effect{animation:'+animationName+' 1000ms '+state.scrollTiming+' both paused;animation-timeline:auto;animation-range:normal}'
    : generated
  const sample=state.demo==='progress'
    ? '<div class="scroll-effect bar" aria-label="Progreso de lectura"></div>'
    : '<div class="scroll-effect tile"><div class="disc"></div><strong>'+names[state.demo]+'</strong></div>'
  const sticky=state.timeline==='scroll'
  const stage='<div class="stage">'+sample+'</div>'
  return `<!doctype html><html lang="es"><meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy" content="default-src &apos;none&apos;; style-src &apos;unsafe-inline&apos;">
    <title>Atlas del movimiento</title><style>${animationCss}
    *{box-sizing:border-box}body{margin:0;color:var(--text);background:var(--surface);font:1rem system-ui}
    .sheet{height:100vh;overflow:auto;overscroll-behavior:contain}
    .stage{position:relative;padding:1rem;${sticky?'position:sticky;top:0;z-index:1;':''}}
    .stage:has(.bar){padding:0;background:var(--line)}.bar{height:.65rem;background:var(--accent);transform-origin:left}
    .tile{position:relative;isolation:isolate;overflow:hidden;padding:2rem 1.4rem;border-radius:1rem;border:1px solid var(--line);background:linear-gradient(115deg,var(--accent-soft),var(--surface));font-size:1.35rem}
    .tile strong{background:var(--surface);padding:.2em .4em;border-radius:.25em}.disc{position:absolute;right:-1rem;top:-2rem;width:9rem;height:9rem;border-radius:100%;z-index:-1;background:repeating-radial-gradient(circle,var(--accent) 0 2px,transparent 3px 10px)}
    .scene{min-height:74vh;display:grid;align-content:center;gap:.75rem;padding:clamp(1rem,6vw,3.4rem);border-bottom:1px solid var(--line)}
    .cover{background:radial-gradient(ellipse at 115% 0%,var(--accent-soft) 0%,transparent 52%),linear-gradient(130deg,var(--surface),var(--sidebar))}
    .cover{position:relative;isolation:isolate;overflow:hidden}.planet{position:absolute;z-index:-1;top:12%;right:-8%;width:min(50%,18rem);aspect-ratio:1;border-radius:50%;background:repeating-radial-gradient(ellipse at 30% 30%,transparent 0 8px,var(--accent) 9px 10px);opacity:.26;transform:rotate(-25deg) scaleY(.8)}
    .scene h2{font:700 clamp(2rem,8vw,4rem)/1 system-ui;letter-spacing:-.05em;margin:0;max-width:10em}
    .scene p{margin:0;max-width:34em;line-height:1.55;color:var(--muted)}.scene small{font:.8rem monospace;letter-spacing:.1em;color:var(--accent)}
    .scene:last-child{min-height:100vh;background:var(--accent-soft)}
    @media(prefers-reduced-motion:reduce){.scroll-effect{animation:none!important}}</style>
    <main class="sheet" tabindex="0" aria-label="Área de desplazamiento">
      ${sticky?stage:''}
      <section class="scene cover"><div class="planet" aria-hidden="true"></div><small>ATLAS DEL MOVIMIENTO</small><h2>Ritmos de órbita</h2><p>Desplaza el artículo para recorrer la animación.</p></section>
      ${sticky?'':stage}
      <section class="scene"><small>EN TRÁNSITO</small><h2>El punto de cruce</h2><p>Retrocede despacio para ver cómo se invierte el efecto.</p></section>
      <section class="scene"><h2>Fin del recorrido</h2></section>
    </main></html>`

})

function update(){
  if(!scroller)return
  const scrollFraction=progress(scroller.scrollTop/Math.max(1,scroller.scrollHeight-scroller.clientHeight))
  position.value=Math.round(scrollFraction*100)
  if(!effect?.parentElement)return
  const {timeline,start,end}=props.state
  let fraction=progress((scrollFraction*100-start)/Math.max(1,end-start))
  if(timeline==='view'){
    const stage=effect.parentElement.getBoundingClientRect()
    const viewport=scroller.getBoundingClientRect()
    const height=effect.offsetHeight
    const top=stage.top+effect.offsetTop
    const first=Math.min(height,viewport.height)*start/100
    const last=(height+viewport.height)*end/100
    fraction=progress((viewport.bottom-top-first)/Math.max(1,last-first))
  }
  interval.value=Math.round(fraction*100)
  if(!usesSimulation.value)return
  animation ??= effect.getAnimations().find((entry):entry is CSSAnimation=>'animationName' in entry)
  if(animation)animation.currentTime=1000*fraction
}
const manualEvents=['wheel','touchstart','pointerdown','keydown']
function unbind(){
  scroller?.removeEventListener('scroll',update)
  for(const event of manualEvents)scroller?.removeEventListener(event,pause)
}
function connect(){
  syncTheme()
  unbind()
  const document=frame.value?.contentDocument
  scroller=document?.querySelector<HTMLElement>('.sheet') ?? undefined
  effect=document?.querySelector<HTMLElement>('.scroll-effect') ?? undefined
  animation=undefined
  scroller?.addEventListener('scroll',update,{passive:true})
  for(const event of manualEvents)scroller?.addEventListener(event,pause,{passive:true})
  ready.value=Boolean(scroller)
  seek(restore)
}
function seek(percent:number){
  if(!scroller)return
  scroller.scrollTop=(scroller.scrollHeight-scroller.clientHeight)*percent/100
  update()
}
let restore=0
watch(source,()=>{pause();if(ready.value)restore=position.value;ready.value=false})
watch(()=>props.state.demo,()=>{restore=0})
onBeforeUnmount(()=>{observer?.disconnect();pause();unbind()})
</script>

<template>
  <div class="scroll-lab">
    <div class="actions">
      <label class="check"><input :checked="usesSimulation" type="checkbox" @change="simulate=($event.target as HTMLInputElement).checked" :disabled="!native" />Simular animación</label>
      <small v-if="!native">Este navegador usa la simulación para la vista previa.</small>
    </div>
    <iframe ref="frame" title="Animación al desplazar" sandbox="allow-same-origin" :srcdoc="source" @load="connect" />
    <label>Recorrido · {{position}} %
      <input type="range" min="0" max="100" :disabled="!ready" :value="position" aria-label="Recorrido de scroll" @input="pause();seek(Number(($event.target as HTMLInputElement).value))" />
    </label>
    <div class="actions"><button class="btn primary" type="button" :disabled="!ready" @click="play">{{playing?'Pausar recorrido':'Reproducir recorrido'}}</button><button class="btn" type="button" :disabled="!ready" @click="pause();seek(0)">Ir al inicio</button><button class="btn" type="button" :disabled="!ready" @click="pause();seek(100)">Ir al final</button></div>
    <MotionCurve :timing="state.scrollTiming" :time="interval" />
  </div>
</template>
<style scoped>
.scroll-lab{display:grid;gap:.6rem;min-width:0}
.scroll-lab iframe{width:100%;height:clamp(18rem,48vh,32rem);border:1px solid var(--line);border-radius:.7rem}
.scroll-lab label:has(input[type=range]){display:grid;gap:.3rem}
.scroll-lab input[type=range]{width:100%}
</style>
