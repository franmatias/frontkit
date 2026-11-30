<script setup lang="ts">
import { computed, ref } from 'vue'

const props = defineProps<{
  time?: number
  timing: string
  points?: {x1:number;y1:number;x2:number;y2:number}
}>()
const emit = defineEmits<{point:[point:1|2,x:number,y:number]}>()
const selected = ref<1|2>()
const cursor = ref(50)
const input = computed(() => props.time ?? cursor.value)
const coordinates = (x:number,y:number) => [48 + x * 260, 157 - y * 94]
const handles = computed(() => props.points
  ? [coordinates(props.points.x1,props.points.y1), coordinates(props.points.x2,props.points.y2)]
  : [])
// Let the browser evaluate every easing, including steps() and sampled springs.
const samples = computed(() => {
  const effect = new KeyframeEffect(null, [], {duration:1000,easing:props.timing,fill:'both'})
  const animation = new Animation(effect)
  return Array.from({length:101},(_,i)=>{
    animation.currentTime=i*10
    return effect.getComputedTiming().progress ?? 0
  })
})
const output = computed(()=>samples.value[Math.round(input.value)])
const marker = computed(()=>coordinates(input.value/100,output.value))
const path = computed(() => {
  if (handles.value.length) return 'M48 157 C' + handles.value.map(pt=>pt.join(' ')).join(' ') + ' 308 63'
  return samples.value.map((y,i)=>(i?'L':'M')+coordinates(i/100,y).join(' ')).join(' ')
})
function drag(event:PointerEvent){
  if(!selected.value)return
  const svg=event.currentTarget as SVGSVGElement
  const matrix=svg.getScreenCTM()
  if(!matrix)return
  const local=new DOMPoint(event.clientX,event.clientY).matrixTransform(matrix.inverse())
  const x=Math.max(0,Math.min(1,(local.x-48)/260))
  const y=Math.max(-.5,Math.min(1.5,(157-local.y)/94))
  emit('point',selected.value,Math.round(x*100)/100,Math.round(y*100)/100)
}
</script>

<template>
  <figure class="curve">
    <div class="heading"><strong>Curva de ritmo</strong><span>{{Math.round(output*100)}} % de avance</span></div>
    <svg viewBox="0 0 328 230" role="img" aria-label="Curva de temporización"
      @pointermove="drag" @lostpointercapture="selected=undefined">
      <rect x="48" y="16" width="260" height="188" rx="4" fill="var(--sidebar)" />
      <rect x="48" y="63" width="260" height="94" fill="var(--surface)" />
      <g stroke="var(--line)" stroke-width="1">
        <path v-for="i in 5" :key="'x'+i" :d="'M'+(48+(i-1)*65)+' 16v188'" />
        <path v-for="i in 5" :key="'y'+i" :d="'M48 '+(16+(i-1)*47)+'h260'" />
      </g>
      <g fill="var(--muted)" font-size="11" font-family="system-ui">
        <text v-for="(tick,i) in [150,100,50,0,-50]" :key="tick" x="41" :y="20+i*47" text-anchor="end">{{tick}} %</text>
        <text v-for="(tick,i) in [0,25,50,75,100]" :key="tick" :x="48+i*65" y="222" text-anchor="middle">{{tick}} %</text>
      </g>
      <path d="M48 157 L308 63" stroke="var(--muted)" stroke-dasharray="5 5" />
      <path :d="path" stroke="var(--accent)" stroke-width="3" fill="none" />
      <path :d="'M'+marker[0]+' 204V'+marker[1]+'H48'" fill="none" stroke="var(--muted)" stroke-dasharray="2 3" />
      <circle :cx="marker[0]" :cy="marker[1]" r="4.5" fill="var(--accent)" stroke="var(--surface)" stroke-width="2" />
      <g v-for="(point,index) in handles" :key="index">
        <path :d="'M'+(index?'308 63':'48 157')+' L'+point.join(' ')" stroke="var(--danger)" />
        <circle class="handle" :cx="point[0]" :cy="point[1]" r="6" fill="var(--danger)" stroke="var(--surface)" stroke-width="2"
          @pointerdown="selected=index===0?1:2; ($event.currentTarget as SVGCircleElement).ownerSVGElement?.setPointerCapture($event.pointerId)" />
      </g>
    </svg>
    <label v-if="time===undefined">Tiempo transcurrido · {{cursor}} %
      <input v-model.number="cursor" aria-label="Inspeccionar la curva" type="range" min="0" max="100" />
    </label>
    <small v-else>Recorrido del intervalo activo · {{input}} %</small>
    <figcaption><code>{{timing}}</code></figcaption>
  </figure>
</template>
<style scoped>
.curve{margin:0;min-width:0;padding:.75rem;border:1px solid var(--line);border-radius:.7rem;background:var(--surface);color:var(--text)}
.curve svg{display:block;width:100%;max-height:19rem;touch-action:pan-y}
.handle{cursor:grab;touch-action:none}.heading{display:flex;align-items:center;justify-content:space-between;gap:.4rem;flex-wrap:wrap}
.heading span,.curve small,.curve label{color:var(--muted);font-size:.8rem;font-variant-numeric:tabular-nums}
.curve label{display:grid;gap:.2rem}.curve input{width:100%;accent-color:var(--accent)}
.curve figcaption{padding-top:.45rem;color:var(--accent);font-size:.8rem;overflow-wrap:anywhere}
</style>
