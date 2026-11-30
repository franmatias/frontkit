import * as v from 'valibot'
import {defineTool} from '../../core/tool'
import {type Point,pointSchema} from '../../core/design-project'
import {htmlText} from '../../lib/html-sandbox'
export const systems:Record<string,Point[]> = Object.fromEntries(Object.entries({
  'Mínimo':[36,60,80], 'Tailwind 4':[40,48,64,80,96], 'Bootstrap 5':[576,768,992,1200,1400],Material:[600,840,1200,1600],
}).map(([name,values])=>[name,values.map((min,i)=>({name:['sm','md','lg','xl','2xl'][i],min,unit:min>100?'px':'rem'}))]))
export const px=(p:Point)=>p.min*(p.unit==='px'?1:16)
export function issues(points:Point[]){
 const result:string[]=[]
 points.forEach((p,i)=>{if(!v.safeParse(pointSchema,p).success)result.push('Revisa el nombre, la unidad y el valor del punto '+(i+1)+'.')
 if(points.slice(0,i).some(q=>q.name===p.name))result.push('Nombre duplicado: '+p.name)
 if(px(p)-(i?px(points[i-1]):0)<120)result.push('Separa '+p.name+' al menos 120 px del punto anterior.')})
 return result
}
export const templates:Record<string,string[]>={Landing:['Portada','Servicios','Contacto'],Artículo:['Titular','Artículo','Relacionados'],Panel:['Resumen','Actividad','Indicadores'],Catálogo:['Colección','Productos','Filtros'],Formulario:['Datos personales','Dirección','Confirmación']}
const id=v.pipe(v.string(),v.regex(/^[a-z0-9-]{1,50}$/))
export const features:Record<string,string>={
 dark:'(prefers-color-scheme: dark)', motion:'(prefers-reduced-motion: reduce)',landscape:'(orientation: landscape)',hover:'(hover: hover) and (pointer: fine)',coarse:'(pointer: coarse)',contrast:'(prefers-contrast: more)',forced:'(forced-colors: active)',resolution:'(min-resolution: 2dppx)',standalone:'(display-mode: standalone)',print:'print'
}
const length=v.pipe(v.string(),v.regex(/^(?:auto|none|0|[0-9]{1,4}(?:\.[0-9]{1,3})?(?:px|rem|em|%|vw)|var\(--[a-z][a-z0-9-]*\))$/))
const rule=v.partial(v.object({
 columns:v.pipe(v.number(),v.integer(),v.minValue(1),v.maxValue(6)),gap:v.pipe(v.number(),v.minValue(0),v.maxValue(96)),hidden:v.boolean(),
 display:v.picklist(['grid','flex','block']),direction:v.picklist(['row','column','row-reverse','column-reverse']),wrap:v.picklist(['wrap','nowrap']),
 justify:v.picklist(['normal','center','space-between','start','end']),align:v.picklist(['normal','center','stretch','start','end']),
 order:v.pipe(v.number(),v.integer(),v.minValue(-24),v.maxValue(24)),width:length,maxWidth:length,padding:length,margin:length,fontSize:length,
 textAlign:v.picklist(['start','center','end']),aspectRatio:v.picklist(['auto','1','16/9','4/3'])
}))
const region=v.object({id,title:v.pipe(v.string(),v.maxLength(100)),tag:v.picklist(['section','aside','article','header','footer','nav']),rules:v.record(id,rule)})
const schema=v.object({tab:v.picklist(['breakpoints','design','analyze']),points:v.pipe(v.array(pointSchema),v.maxLength(8)),strategy:v.picklist(['mobile-first','desktop-first']),syntax:v.picklist(['legacy','range']),simulated:v.array(v.string()),regions:v.pipe(v.array(region),v.minLength(1),v.maxLength(24)),frames:v.pipe(v.array(v.pipe(v.number(),v.minValue(280),v.maxValue(1920))),v.minLength(1),v.maxLength(4))})
export type State=v.InferOutput<typeof schema>
export type Region=State['regions'][number]
export const baseRule={columns:1,gap:16,hidden:false}
export function template(name:string):Region[]{return templates[name].map((title,i)=>({id:'region-'+(i+1),title,tag:'section',rules:{base:{...baseRule},md:{...baseRule,columns:i===0?2:3}}}))}
export type Props=v.InferOutput<typeof rule>
export function resolve(r:Region,points:Point[],at:string){
 let source='base';const values={display:'grid' as NonNullable<Props['display']>,direction:'row' as NonNullable<Props['direction']>,wrap:'nowrap' as NonNullable<Props['wrap']>,justify:'normal' as NonNullable<Props['justify']>,align:'normal' as NonNullable<Props['align']>,order:0,width:'auto',maxWidth:'none',padding:'1rem',margin:'0',fontSize:'1rem',textAlign:'start' as NonNullable<Props['textAlign']>,aspectRatio:'auto' as NonNullable<Props['aspectRatio']>,...baseRule,...r.rules.base}
 if(at in features)return {source:r.rules[at]?at:'base',rule:{...values,...r.rules[at]}}
 for(const p of points){if(at==='base')break;if(r.rules[p.name]){source=p.name;Object.assign(values,r.rules[p.name])}if(p.name===at)break}
 return {source,rule:values}
}
export function condition(p:Point,s:Pick<State,'strategy'|'syntax'>){
 const up=s.strategy==='mobile-first'
 if(s.syntax==='range')return '(width '+(up?'>=':'<')+' '+p.min+p.unit+')'
 const n=up?p.min:Number((p.min-.02/(p.unit==='px'?1:16)).toFixed(6))
 return '('+(up?'min':'max')+'-width: '+n+p.unit+')'
}
function declarations(rule:Props){
 const props:Record<string,string|number|undefined>={display:rule.hidden?'none':rule.display??(rule.hidden===false?'grid':undefined),'grid-template-columns':rule.columns?'repeat('+rule.columns+', minmax(0, 1fr))':undefined,gap:rule.gap===undefined?undefined:rule.gap+'px','flex-direction':rule.direction,'flex-wrap':rule.wrap,'justify-content':rule.justify,'align-items':rule.align,order:rule.order,width:rule.width,'max-width':rule.maxWidth,padding:rule.padding,margin:rule.margin,'font-size':rule.fontSize,'text-align':rule.textAlign,'aspect-ratio':rule.aspectRatio}
 return Object.entries(props).filter(([,v])=>v!==undefined).map(([k,v])=>k+': '+v+';').join(' ')
}
function block(s:State,at:string){return s.regions.map(r=>'.rk-'+r.id+' { '+declarations(resolve(r,s.points,at).rule)+' }').join('\n')}
export function css(s:State,simulate=false){
 if(issues(s.points).length)return ''
 const mobile=s.strategy==='mobile-first'
 const blocks=s.points.map((p,i)=>'@media '+condition(p,s)+' {\n'+block(s,mobile?p.name:s.points[i-1]?.name??'base')+'\n}')
 const conditions=Object.entries(features).flatMap(([key,query])=>{
  const rules=s.regions.filter(r=>r.rules[key]).map(r=>'.rk-'+r.id+' { '+declarations(r.rules[key])+' }')
  return rules.length?['@media '+(simulate&&s.simulated.includes(key)?'all':query)+' {\n'+rules.join('\n')+'\n}']:[]
 })
 return [block(s,mobile?'base':s.points.at(-1)?.name??'base'),...(mobile?blocks:blocks.reverse()),...conditions].join('\n\n')
}
export function html(s:State){return '<main>'+s.regions.map(r=>'<'+r.tag+' class="rk-'+r.id+'"><h2>'+htmlText(r.title)+'</h2><div class="sample"></div><div class="sample"></div></'+r.tag+'>').join('\n')+'</main>'}
export const logic=defineTool<State>({id:'responsive-kit',schema,defaultState:()=>({tab:'breakpoints',points:structuredClone(systems['Mínimo']),strategy:'mobile-first',syntax:'legacy',regions:template('Landing'),simulated:[],frames:[375,768,1280]}),presets:[],outputs:{css,html,
 scss:s=>'$breakpoints: ('+s.points.map(p=>'"'+p.name+'": '+p.min+p.unit).join(', ')+');\n@mixin mq($name) {\n'+s.points.map(p=>'  @if $name == "'+p.name+'" { @media '+condition(p,s)+' { @content; } }').join('\n')+'\n}',
 tailwind:s=>'@theme {\n  --breakpoint-*: initial;\n'+s.points.map(p=>'  --breakpoint-'+p.name+': '+px(p)/16+'rem;').join('\n')+'\n}',json:s=>JSON.stringify(Object.fromEntries(s.points.map(p=>[p.name,{$type:'dimension',$value:{value:p.min,unit:p.unit}}])),null,2),
 'custom-media':s=>s.points.map(p=>'@custom-media --'+p.name+' '+condition(p,s)+';').join('\n')}})
