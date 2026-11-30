import * as v from 'valibot'
import { defineTool } from '../../core/tool'
import { hexColor, numberBetween } from '../../lib/schema'
import { arbitrary, property } from '../../lib/tailwind'
import { logic as animation, presets, timingFunction, timingSchema } from '../animation/logic'

export const properties=['opacity','transform','background-color','border-radius','display'] as const
export const triggers=['hover','focus','click','class'] as const
export const demos=['progress','reveal','parallax','scale','rotate','clip'] as const
const row=v.strictObject({prop:v.picklist(properties),duration:numberBetween(0,5000),delay:numberBetween(-1000,5000),timing:timingSchema})
const schema=v.strictObject({
  mode:v.picklist(['transition','snap','scroll']), rows:v.pipe(v.array(row),v.minLength(1),v.maxLength(5)),
  fromColor:hexColor,toColor:hexColor, shift:numberBetween(-90,90), rotation:numberBetween(-180,180), scale:numberBetween(.5,1.45),
  trigger:v.picklist(triggers),discrete:v.boolean(),axis:v.picklist(['x','y']),enforce:v.picklist(['mandatory','proximity']),
  align:v.picklist(['start','center','end']), stop:v.picklist(['normal','always']),padding:numberBetween(0,64),margin:numberBetween(0,64),
  itemSize:numberBetween(50,100),gap:numberBetween(0,48),count:numberBetween(2,10),demo:v.picklist(demos),timeline:v.picklist(['scroll','view']),scrollTiming:v.picklist(presets),
  start:numberBetween(0,100),end:numberBetween(0,100),custom:v.pipe(v.string(),v.maxLength(4400),v.regex(/^[\w\s@#%.:;{}(),-]*$/)),
  customName:v.pipe(v.string(),v.regex(/^(?:[a-z][a-z0-9-]{0,31})?$/)),
})
export type State=v.InferOutput<typeof schema>
export const newRow=(prop:State['rows'][number]['prop']='opacity')=>({prop,duration:1000,delay:0,timing:{...animation.defaultState().timing,kind:'bezier' as const,x1:.2,y1:0,x2:0,y2:1}})
export const defaults=():State=>({mode:'transition',fromColor:'#6046bc',toColor:'#096e88',shift:48,rotation:12,scale:1.14,rows:[newRow('transform'),newRow('background-color')],trigger:'hover',discrete:false,axis:'x',enforce:'mandatory',
  align:'start',stop:'normal',padding:16,margin:0,itemSize:80,gap:12,count:5,demo:'reveal',timeline:'view',scrollTiming:'linear',start:0,end:85,custom:'',customName:''})
export function transitionLists(s:State) {
  return { props:s.rows.map(row=>row.prop).join(','), duration:s.rows.map(row=>row.duration+'ms').join(','),
    delay:s.rows.map(row=>row.delay+'ms').join(','), timing:s.rows.map(row=>timingFunction(row)).join(', ') }
}
export function finalTransform(s:State) {
  return `translateX(${s.shift}px) rotate(${s.rotation}deg) scale(${s.scale})`
}
export function css(s:State) {
  if(s.mode==='transition'){
    const values=s.rows.map(row=>[row.prop,row.duration+'ms',timingFunction(row),row.delay+'ms',s.discrete?'allow-discrete':''].filter(Boolean).join(' '))
    const trigger=s.trigger==='hover'?':hover':s.trigger==='focus'?':focus-visible':'.is-active'
    return '.motion { background-color: '+s.fromColor+'; transition: '+values.join(', ')+'; }\n.motion'+trigger+' { opacity: '+(s.rows.some(r=>r.prop==='opacity')?'.5':'1')+'; transform: ' + finalTransform(s) + '; background-color: '+s.toColor+'; border-radius: 1rem; }\n@media (prefers-reduced-motion: reduce) { .motion { transition: none; } }'
  }
  if(s.mode==='snap')return '.track { display: grid; grid-auto-flow: '+(s.axis==='x'?'column':'row')+'; '+(s.axis==='x'?'grid-auto-columns: '+s.itemSize+'%;':'height: 12rem; grid-auto-rows: '+s.itemSize+'%;')+' overflow: auto; scroll-snap-type: '+s.axis+' '+s.enforce+'; scroll-padding: '+s.padding+'px; gap: '+s.gap+'px; }\n.track > * { scroll-snap-align: '+s.align+'; scroll-snap-stop: '+s.stop+'; scroll-margin: '+s.margin+'px; }'
  const animationName=s.customName||'frontkit-scroll'
  const frames=s.custom&&s.customName?s.custom:'@keyframes '+animationName+' { from { '+({
    progress:'transform: scaleX(0)',reveal:'opacity: 0; transform: translateY(4rem)',parallax:'transform: translateY(3rem)',scale:'opacity: .25; transform: scale(.65)',rotate:'opacity: .25; transform: perspective(500px) rotateY(-55deg)',clip:'clip-path: inset(0 100% 0 0)',
  })[s.demo]+'; } to { opacity: 1; transform: none; clip-path: inset(0); } }'
  const range=s.timeline==='scroll'?s.start+'% '+s.end+'%':'entry '+s.start+'% cover '+s.end+'%'
  return '.scroll-effect { opacity: 1; transform: none; transform-origin: left; }\n@supports (animation-timeline: '+s.timeline+'()) {\n'+frames+
    '\n.scroll-effect { animation: '+animationName+' auto '+s.scrollTiming+' both; animation-timeline: '+s.timeline+'(); animation-range: '+range+'; }\n}\n@media (prefers-reduced-motion: reduce) { .scroll-effect { animation: none; } }'
}
export function tailwind(s:State) {
  if(s.mode==='scroll') return css(s)
  if(s.mode==='snap') return [
    'Contenedor: '+['grid',s.axis==='x'?'grid-flow-col':'grid-flow-row h-48',arbitrary(s.axis==='x'?'auto-cols':'auto-rows',s.itemSize+'%'),'overflow-auto','snap-'+s.axis,'snap-'+s.enforce,
      arbitrary('scroll-p',s.padding+'px'),arbitrary('gap',s.gap+'px')].join(' '),
    'Ítem: '+['snap-'+s.align,'snap-'+s.stop,arbitrary('scroll-m',s.margin+'px')].join(' '),
  ].join('\n')
  const value=transitionLists(s)
  return [arbitrary('transition',value.props),arbitrary('duration',value.duration),arbitrary('delay',value.delay),arbitrary('ease',value.timing),
    s.discrete?property('transition-behavior','allow-discrete'):'','motion-reduce:transition-none'].filter(Boolean).join(' ')
}
const tool=defineTool<State>({id:'transitions',schema,defaultState:defaults,outputs:{css,tailwind},presets:[]})

export const logic = {
  ...tool,
  migrate(raw: unknown, version: number) {
    const state = raw && typeof raw === 'object'
      ? { fromColor:'#23634e', toColor:'#a33c74', scrollTiming:'linear', itemSize:80, shift:48, rotation:12, scale:1.14, ...raw }
      : raw
    return tool.migrate(state, version)
  },
}
