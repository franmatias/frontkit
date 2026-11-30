<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import RangeField from '../../components/shared/RangeField.vue'
import ToolWorkspace from '../../components/shared/ToolWorkspace.vue'
import { receiveAnimation } from '../../core/storage/animation-handoff'
import { jumps, presets as easings, timingFunction } from '../animation/logic'
import MotionCurve from './MotionCurve.vue'
import ScrollStage from './ScrollStage.vue'
import { demos, finalTransform, logic, newRow, properties, transitionLists, triggers, type State } from './logic'

const route=useRoute(),router=useRouter()
const incoming=ref<Awaited<ReturnType<typeof receiveAnimation>>>()
const active=ref(false)
const track=ref<HTMLElement>()
watch(()=>route.query.handoff, async(id,_,cleanup)=>{
  let current=true
  cleanup(()=>{current=false})
  incoming.value=undefined
  const result=await receiveAnimation(id).catch(()=>undefined)
  if(current)incoming.value=result
},{immediate:true})
function accept(state:State){
  if(!incoming.value)return
  state.custom=incoming.value.css;state.customName=incoming.value.name;state.mode='scroll'
  const query={...route.query};delete query.handoff
  void router.replace({query})
}
const value=(e:Event)=>(e.target as HTMLInputElement).value
const selectFields={axis:['x','y'],enforce:['mandatory','proximity'],align:['start','center','end'],stop:['normal','always']} as const
const numeric={padding:'Relleno de scroll',margin:'Margen de ítem',gap:'Separación',count:'Número de tarjetas'}
const propertyLabel={axis:'Eje',enforce:'Ajuste',align:'Alineación',stop:'Parada'}
const kindLabels={preset:'Curva CSS',bezier:'Bézier editable',steps:'Escalones',linear:'Muelle'}
const easingKinds=['preset','bezier','steps','linear'] as const
const bezier={x1:[0,1],y1:[-.5,1.5],x2:[0,1],y2:[-.5,1.5]} as const
const currentCard=ref(0)
const labels: Record<string,string> = {
  x:'Horizontal',y:'Vertical',mandatory:'Siempre',proximity:'Al acercarse',start:'Inicio',center:'Centro',end:'Final',
  normal:'Normal',always:'Detenerse en cada tarjeta',hover:'Al pasar el puntero',focus:'Al recibir el foco',
  click:'Al pulsar',class:'Al alternar la clase',progress:'Barra de progreso',reveal:'Aparición del elemento',parallax:'Desplazamiento en profundidad',scale:'Zoom progresivo',rotate:'Rotación 3D',clip:'Revelado por recorte',
}
function updateCard(){
  const el=track.value
  if(!el)return
  const horizontal=el.dataset.axis==='x'
  const rect=el.getBoundingClientRect()
  const center=horizontal?rect.left+el.clientWidth/2:rect.top+el.clientHeight/2
  if((horizontal?el.scrollLeft:el.scrollTop)<=1){currentCard.value=0;return}
  const end=horizontal?el.scrollWidth-el.clientWidth:el.scrollHeight-el.clientHeight
  if((horizontal?el.scrollLeft:el.scrollTop)>=end-1){currentCard.value=el.children.length-1;return}
  let best=Infinity
  Array.from(el.children).forEach((card,index)=>{
    const bounds=card.getBoundingClientRect()
    const distance=Math.abs(center-(horizontal?bounds.left+bounds.width/2:bounds.top+bounds.height/2))
    if(distance<best){best=distance;currentCard.value=index}
  })
}
watch(track,()=>{currentCard.value=0})
function scroll(state:State,direction:number){
  const el=track.value
  if(!el)return
  updateCard()
  const next=currentCard.value+direction
  const card=el.children[next]
  if(!card)return
  const rect=card.getBoundingClientRect(),bounds=el.getBoundingClientRect()
  const horizontal=state.axis==='x'
  const space=horizontal?el.clientWidth-rect.width:el.clientHeight-rect.height
  const inset=state.padding+state.margin
  const alignment=state.align==='start'?inset:state.align==='end'?space-inset:space/2
  el.scrollBy({left:horizontal?rect.left-bounds.left-alignment:0,top:horizontal?0:rect.top-bounds.top-alignment,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  updateCard()
}
const guides=ref(true)
const race=ref(false)
const edited=ref(0)
const target=ref('Tarjeta UI')
const hovered=ref(false)
const focused=ref(false)
const isActive=computed(()=>active.value || hovered.value || focused.value)
const curves=[
  {name:'Material',x1:.2,y1:0,x2:0,y2:1},
  {name:'Rebote',x1:.34,y1:1.48,x2:.64,y2:1},
  {name:'Anticipación',x1:.68,y1:-.45,x2:.27,y2:1.45},
]
const targetControls={shift:{label:'Traslación X (px)',min:-90,max:90,step:1},rotation:{label:'Rotación (°)',min:-180,max:180,step:1},scale:{label:'Escala',min:.5,max:1.45,step:.01}}
const palettes=['#5551be','#186e84','#934166','#445882','#4f7160']
const titles=['Órbita','Marea','Prisma','Eclipse','Aurora']
function rowIndex(state:State){return Math.min(edited.value,state.rows.length-1)}

const modes=[
  {id:'transition', label:'Transiciones'},
  {id:'snap', label:'Scroll Snap'},
  {id:'scroll', label:'Animación por scroll'},
] as const
</script>
<template>
  <div class="studio">
  <ToolWorkspace :logic="logic" :preview-background="false">
    <template #toolbar="{state,update}">
      <div class="motion-modes" role="group" aria-label="Modo">
        <button v-for="mode in modes" :key="mode.id" class="btn" type="button" :aria-pressed="state.mode===mode.id"
          @click="update(d=>{d.mode=mode.id}); active=false; race=false; hovered=false; focused=false">{{mode.label}}</button>
      </div>
    </template>
    <template #controls="{state,update}">
      <button v-if="incoming" type="button" class="btn" @click="update(accept)">Importar fotogramas desde Animaciones</button>
      <template v-if="state.mode==='transition'">
        <label>Transición en edición<select :value="rowIndex(state)" @change="edited=Number(value($event));race=false">
          <option v-for="(row,i) in state.rows" :key="i" :value="i">{{row.prop}}</option>
        </select></label>
        <template v-for="(row,index) in state.rows" :key="index"><div v-if="index===rowIndex(state)" class="edit-panel">
          <MotionCurve :timing="timingFunction(row)" :points="row.timing.kind==='bezier' ? row.timing : undefined"
            @point="(point,x,y)=>update(d=>{d.rows[index].timing['x'+point as 'x1'|'x2']=x;d.rows[index].timing['y'+point as 'y1'|'y2']=y},'curve'+index)" />
          <div class="curve-presets" aria-label="Curvas predefinidas">
            <button v-for="curve in curves" :key="curve.name" class="btn" @click="update(d=>{const {x1,y1,x2,y2}=curve;Object.assign(d.rows[index].timing,{kind:'bezier',x1,y1,x2,y2})})">{{curve.name}}</button>
          </div>
          <label>Propiedad<select :value="row.prop" @change="update(d=>{d.rows[index].prop=value($event) as typeof row.prop})"><option v-for="item in properties" :key="item" :value="item">{{labels[item] ?? item}}</option></select></label>
          <RangeField label="Duración (ms)" :min="0" :max="5000" :model-value="row.duration" @update:model-value="update(d=>{d.rows[index].duration=$event},'duration'+index)" />
          <RangeField label="Retardo (ms)" :min="-1000" :max="5000" :model-value="row.delay" @update:model-value="update(d=>{d.rows[index].delay=$event},'delay'+index)" />
          <label>Función de ritmo<select :value="row.timing.kind" @change="update(d=>{d.rows[index].timing.kind=value($event) as typeof row.timing.kind})"><option v-for="kind in easingKinds" :key="kind" :value="kind">{{kindLabels[kind]}}</option></select></label>
          <label v-if="row.timing.kind==='preset'">Preajuste<select :value="row.timing.preset" @change="update(d=>{d.rows[index].timing.preset=value($event) as typeof row.timing.preset})"><option v-for="preset in easings" :key="preset">{{preset}}</option></select></label>
          <details v-if="row.timing.kind==='bezier'"><summary>Coordenadas de los puntos</summary>
          <template v-if="row.timing.kind==='bezier'"><RangeField v-for="(range,id) in bezier" :key="id" :label="id" :min="range[0]" :max="range[1]" :step=".01" :model-value="row.timing[id]" @update:model-value="update(d=>{d.rows[index].timing[id]=$event},id+index)" /></template>
          </details>
          <label v-if="row.timing.kind==='steps'">Salto<select :value="row.timing.jump"
            @change="update(d=>{d.rows[index].timing.jump=value($event) as typeof row.timing.jump})">
            <option v-for="jump in jumps" :key="jump">{{jump}}</option>
          </select></label>
          <RangeField v-if="row.timing.kind==='steps'" label="Pasos" :min="1" :max="24" :model-value="row.timing.steps" @update:model-value="update(d=>{d.rows[index].timing.steps=$event},'steps'+index)" />
          <RangeField v-if="row.timing.kind==='linear'" label="Amortiguación" :min="1" :max="45" :model-value="row.timing.damping" @update:model-value="update(d=>{d.rows[index].timing.damping=$event},'linear'+index)" />
          <button type="button" class="btn" :disabled="state.rows.length<=1" @click="update(d=>{d.rows.splice(index,1)})">Eliminar transición</button>
        </div></template>
        <button type="button" class="btn" :disabled="state.rows.length>=5" @click="update(d=>{d.rows.push(newRow(properties.find(prop=>!d.rows.some(row=>row.prop===prop))));edited=d.rows.length-1})">Añadir transición</button>
        <details class="final-controls" open><summary>Estado final</summary>
        <div class="color-pair">
          <label v-for="(label,key) in {fromColor:'Color inicial',toColor:'Color final'}" :key="key">{{label}}
            <input type="color" :aria-label="label" :value="state[key]" @input="update(d=>{d[key]=value($event)},key)" /><code>{{state[key]}}</code>
          </label>
        </div>
          <RangeField v-for="(control,key) in targetControls" :key="key" v-bind="control" :model-value="state[key]" @update:model-value="update(d=>{d[key]=$event},key)" />
        </details>
        <label>Disparador<select :value="state.trigger" @change="update(d=>{d.trigger=value($event) as State['trigger']})"><option v-for="item in triggers" :key="item" :value="item">{{labels[item] ?? item}}</option></select></label>
        <label class="check"><input type="checkbox" :checked="state.discrete" @change="update(d=>{d.discrete=($event.target as HTMLInputElement).checked})" />Permitir propiedades discretas</label>
      </template>
      <template v-else-if="state.mode==='snap'">
        <label v-for="(choices,field) in selectFields" :key="field">{{propertyLabel[field]}}<select :aria-label="propertyLabel[field]" :value="state[field]" @change="update(d=>Object.assign(d,{[field]:value($event)}))"><option v-for="item in choices" :key="item" :value="item">{{labels[item] ?? item}}</option></select></label>
        <RangeField v-for="(label,field) in numeric" :key="field" :label="label" :min="field==='count'?2:0" :max="field==='count'?10:field==='gap'?48:64" :model-value="state[field]"
          @update:model-value="update(d=>{d[field]=$event},field)" />
        <RangeField label="Tamaño de tarjeta (%)" :min="50" :max="100" :model-value="state.itemSize"
          @update:model-value="update(d=>{d.itemSize=$event},'item-size')" />
        <label class="check"><input v-model="guides" type="checkbox" />Mostrar guías de ajuste</label>
      </template>
      <template v-else>
        <label>Ejemplo<select aria-label="Ejemplo" :value="state.demo" @change="update(d=>{d.demo=value($event) as State['demo']; d.timeline=['progress','parallax'].includes(d.demo)?'scroll':'view'})"><option v-for="item in demos" :key="item" :value="item">{{labels[item] ?? item}}</option></select></label>
        <label>Línea de tiempo<select :value="state.timeline" @change="update(d=>{d.timeline=value($event) as State['timeline']})"><option value="view">Visibilidad del elemento (view)</option><option value="scroll">Recorrido del contenedor (scroll)</option></select></label>
        <label>Ritmo de la animación<select :value="state.scrollTiming"
          @change="update(d=>{d.scrollTiming=value($event) as State['scrollTiming']})">
          <option v-for="easing in easings" :key="easing">{{easing}}</option>
        </select></label>
        <div class="range-meter" aria-hidden="true"><i :style="{left:state.start+'%',width:Math.max(0,state.end-state.start)+'%'}"></i></div>
        <RangeField label="Inicio del rango (%)" :min="0" :max="100" :model-value="state.start" @update:model-value="update(d=>{d.start=Math.min($event,99);d.end=Math.max(d.end,d.start+1)},'range-start')" />
        <RangeField label="Fin del rango (%)" :min="0" :max="100" :model-value="state.end" @update:model-value="update(d=>{d.end=Math.max(1,$event);d.start=Math.min(d.start,d.end-1)},'range-end')" />
        <button v-if="state.customName" type="button" class="btn" @click="update(d=>{d.custom='';d.customName=''})">Volver a los fotogramas del ejemplo</button>
      </template>
    </template>
    <template #preview="{state}">
      <div class="work">
        <template v-if="state.mode==='transition'">
          <div class="stage-toolbar">
            <div class="target-picks" aria-label="Elemento de prueba"><button v-for="shape in ['Tarjeta UI','Botón CTA','Caja']" :key="shape" :aria-pressed="target===shape" @click="target=shape">{{shape}}</button></div>
            <button class="play" @click="active=!active">{{active?'Restablecer estado':'▶ Probar transición'}}</button>
          </div>
          <div class="motion-stage">
            <span class="stage-state">{{isActive?'Estado final':'En reposo'}}</span>
            <div class="hit-area" @pointerenter="hovered=state.trigger==='hover'" @pointerleave="hovered=false">
              <button type="button" class="motion" :data-shape="target" :aria-label="'Muestra: '+target" :class="{on:isActive}"
                :style="{backgroundColor:isActive?state.toColor:state.fromColor,transform:isActive?finalTransform(state):'none',opacity:isActive&&state.rows.some(r=>r.prop==='opacity')?.5:1,transitionProperty:transitionLists(state).props,transitionDuration:transitionLists(state).duration,transitionDelay:transitionLists(state).delay,transitionTimingFunction:transitionLists(state).timing,transitionBehavior:state.discrete?'allow-discrete':'normal'}"
                @focus="focused=state.trigger==='focus'" @blur="focused=false" @click="(state.trigger==='class'||state.trigger==='click') && (active=!active)">
                <span class="orbit" aria-hidden="true"></span><strong v-if="target!=='Caja'">{{target==='Tarjeta UI'?'Órbita':'Explorar →'}}</strong>
              </button>
            </div>
          </div>
          <section class="race" :class="{running:race}" :style="{ '--pace':timingFunction(state.rows[rowIndex(state)]), '--time':state.rows[rowIndex(state)].duration+'ms','--delay':state.rows[rowIndex(state)].delay+'ms' }">
            <header><h3>Comparativa de curvas</h3><button type="button" class="play" @click="race=!race">{{race?'Volver al inicio':'Comparar curvas'}}</button></header>
            <div class="lane"><span>Tu curva · {{timingFunction(state.rows[rowIndex(state)])}}</span><div class="rail"><i>A</i></div></div>
            <div class="lane linear"><span>Referencia lineal</span><div class="rail"><i>B</i></div></div>
          </section>
        </template>
        <template v-else-if="state.mode==='snap'">
          <div class="actions"><button class="btn" type="button" :disabled="currentCard===0" @click="scroll(state,-1)">Anterior</button><button class="btn" type="button" :disabled="currentCard>=state.count-1" @click="scroll(state,1)">Siguiente</button><span role="status">Tarjeta {{currentCard+1}} de {{state.count}}</span></div>
          <div class="snap-stage" :data-axis="state.axis" :style="{'--anchor':state.align==='center'?'50%':state.align==='start'?state.padding+'px':'calc(100% - '+state.padding+'px)','--inset':state.padding+'px'}">
          <div :key="state.axis+state.count" ref="track" :data-axis="state.axis" @scroll="updateCard" tabindex="0" aria-label="Carrusel" class="track" :style="{scrollSnapType:state.axis+' '+state.enforce,gridAutoFlow:state.axis==='x'?'column':'row','--item-size':state.itemSize+'%',gap:state.gap+'px',scrollPadding:state.padding+'px'}">
            <div v-for="i in state.count" :key="i" :style="{scrollSnapAlign:state.align,scrollSnapStop:state.stop,scrollMargin:state.margin+'px',backgroundColor:palettes[(i-1)%palettes.length]}"><span>{{String(i).padStart(2,'0')}}</span><strong>{{titles[(i-1)%titles.length]}}</strong></div>
          </div>

            <div v-if="guides" class="snap-guides" aria-hidden="true"><i></i></div>
          </div>
          <div class="actions card-jumps" role="group" aria-label="Ir a tarjeta">
            <button v-for="i in state.count" :key="i" type="button" class="btn" :aria-label="'Ir a tarjeta '+i"
              :aria-pressed="currentCard===i-1" @click="scroll(state,i-1-currentCard)">{{i}}</button>
          </div>
        </template>
        <ScrollStage v-else :state="state" />
      </div>
    </template>
  </ToolWorkspace>
  </div>
</template>
<style scoped>
.work,.edit-panel,.final-controls[open]{display:grid;gap:.7rem;min-width:0}
.work{width:100%}.work h3{font-size:1rem;margin:0;color:inherit}
.color-pair,.target-picks,.stage-toolbar,.curve-presets,.race header,.motion-modes{display:flex;align-items:center;flex-wrap:wrap;gap:.45rem}
.color-pair{justify-content:space-between}.color-pair label{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:.25rem;font-size:.85rem}
.color-pair code{grid-column:1/-1}.color-pair input{width:2.6rem;height:1.85rem;cursor:pointer;padding:.1rem}
.motion-modes{border-bottom:1px solid var(--line);padding-bottom:.55rem}
.motion-modes [aria-pressed=true],.card-jumps [aria-pressed=true]{background:var(--accent);color:var(--accent-ink)}
.edit-panel,.final-controls{padding:.75rem;background:var(--sidebar);border:1px solid var(--line);border-radius:.75rem}
.curve-presets .btn{min-height:2rem;padding:.25rem .45rem;font-size:.8rem}
.stage-toolbar,.race{background:var(--sidebar);color:var(--text);border-radius:.75rem;padding:.75rem}
.stage-toolbar,.race header{justify-content:space-between}.target-picks{padding:.18rem;background:var(--surface);border-radius:.55rem;gap:.15rem}
.target-picks button,.play{border:0;border-radius:.45rem;padding:.5rem .65rem;cursor:pointer;font:inherit;font-size:.82rem;font-weight:650}
.target-picks button{color:var(--muted);background:transparent}.target-picks [aria-pressed=true]{color:var(--accent-ink);background:var(--accent)}
.play{color:var(--accent-ink);background:var(--accent)}
.motion-stage{position:relative;min-height:16rem;display:grid;place-items:center;overflow:hidden;border:1px solid var(--line);border-radius:.8rem;background-color:var(--preview);background-image:radial-gradient(var(--line) 1px,transparent 1.2px);background-size:16px 16px;color:#fff}
.stage-state{position:absolute;top:.7rem;right:.75rem;font: .75rem monospace;color:var(--text);background:var(--surface);padding:.35rem .55rem;border-radius:.4rem}
.hit-area{position:relative;display:grid;place-items:center;padding:.65rem}
.hit-area::before{content:"";position:absolute;inset:.65rem;border:2px dashed var(--muted);border-radius:.7rem;pointer-events:none}.motion{position:relative;width:9.5rem;height:6rem;display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;color:white;padding:.8rem 1rem;border:1px solid #ffffff65;border-radius:.7rem;box-shadow:0 12px 26px #0006;cursor:pointer}
.motion[data-shape="Tarjeta UI"]{position:relative;overflow:hidden;background-image:radial-gradient(ellipse at top right,#ffffff38,transparent 68%)}
.motion[data-shape="Tarjeta UI"]:after{content:'';position:absolute;right:-2.5rem;top:-2.5rem;width:8rem;height:8rem;transform:rotate(-32deg);background:repeating-radial-gradient(ellipse at center,transparent 0 9px,#ffffff20 10px 11px);pointer-events:none}
.motion.on{border-radius:1rem}.motion strong{font-size:1.25rem;color:inherit}.orbit{width:2.3rem;height:1.4rem;border:2px solid currentColor;border-radius:50%;transform:rotate(-30deg);display:grid;place-items:center}.orbit:after{content:'';width:.7rem;height:.7rem;border-radius:50%;background:currentColor}
.motion[data-shape="Botón CTA"]{width:auto;height:auto;flex-direction:row;align-items:center;gap:.65rem;border-radius:2rem}.motion[data-shape="Caja"]{width:4.8rem;height:4.8rem;align-items:center;justify-content:center}
.race{display:grid;gap:.7rem;padding:1rem}.race header{display:flex;align-items:center;gap:.45rem}.lane{display:grid;gap:.3rem}.lane span{font:.78rem monospace;color:var(--text);overflow-wrap:anywhere}
.rail{position:relative;padding:.22rem .35rem;border:1px solid var(--line);border-radius:.5rem;background:var(--surface)}.rail:before{content:'';position:absolute;inset:50% .7rem auto;border-top:1px dashed var(--muted)}
.lane i{display:grid;place-items:center;font:700 .75rem monospace;width:1.55rem;height:1.55rem;border-radius:50%;border:2px solid #fff;background:#ae3279;color:white;position:relative;left:0;transition:left var(--time) var(--pace) var(--delay)}
.lane.linear i{background:#087486;transition-timing-function:linear}.race.running i{left:calc(100% - 1.55rem)}
.track{display:grid;min-width:0;width:100%;height:14rem;grid-auto-columns:var(--item-size);overflow:auto;overscroll-behavior:contain}.track[data-axis=y]{grid-auto-rows:var(--item-size)}
.track>div{border-radius:.8rem;padding:1.3rem;display:grid;align-content:space-between;color:white;background-image:repeating-radial-gradient(circle at 100% 0,transparent 0 23px,#fff2 24px 25px)}
.track strong{font-size:2rem;color:inherit}.track span{font:1.1rem monospace;color:inherit}
@media(prefers-reduced-motion:reduce){.motion,.lane i{transition:none!important}}
.snap-stage{position:relative;min-width:0}.snap-guides{position:absolute;inset:0;pointer-events:none;background:linear-gradient(to right,color-mix(in srgb,var(--accent) 20%,transparent) var(--inset),transparent var(--inset) calc(100% - var(--inset)),color-mix(in srgb,var(--accent) 20%,transparent) calc(100% - var(--inset)))}
.snap-guides i{position:absolute;inset-block:0;left:var(--anchor);border-left:2px dashed var(--accent)}
.snap-stage[data-axis=y] .snap-guides{background:linear-gradient(to bottom,color-mix(in srgb,var(--accent) 20%,transparent) var(--inset),transparent var(--inset) calc(100% - var(--inset)),color-mix(in srgb,var(--accent) 20%,transparent) calc(100% - var(--inset)))}
.snap-stage[data-axis=y] .snap-guides i{inset-inline:0;top:var(--anchor);border-left:0;border-top:2px dashed var(--accent)}
@media(prefers-reduced-motion:reduce){.lane i{transition:none}}
.range-meter{height:.45rem;border-radius:1rem;background:var(--sidebar);position:relative;overflow:hidden}.range-meter i{height:100%;position:absolute;background:var(--accent)}
</style>

<style>
.studio{container-type:inline-size}
.studio .workspace-grid{grid-template-columns:minmax(16rem,1fr) minmax(0,1.45fr)}
.studio .tool-controls{align-content:start;min-width:0}

.studio .range-field{grid-template-columns:minmax(0,1fr) 4.6rem}
.studio .range-field label{grid-column:1/-1}
.studio .preview-panel{padding:.7rem;gap:.55rem}
@container (max-width:47rem){
  .studio .workspace-grid{grid-template-columns:minmax(0,1fr)}
  .studio .preview-column{display:contents}
  .studio .preview-panel{grid-row:1}
  .studio .tool-controls{grid-row:2}
}
</style>
