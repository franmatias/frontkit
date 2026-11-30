import * as v from 'valibot'
import { computed, ref } from 'vue'
import { onExternalChange, modifyDesignProject, remove, snapshot, write } from './storage/db'
import {layers,sourceLayers,localCss,makeContribution} from './contributions'
export {layers,sourceLayers,localCss} from './contributions'
export const pointSchema=v.object({name:v.pipe(v.string(),v.regex(/^[a-z0-9][a-z0-9-]{0,19}$/)),min:v.pipe(v.number(),v.minValue(1),v.maxValue(10000)),unit:v.picklist(['px','em','rem'])})
export type Point=v.InferOutput<typeof pointSchema>
const contribution=v.object({tool:v.pipe(v.string(),v.regex(/^[a-z-]+$/)),layer:v.picklist(layers),css:v.pipe(v.string(),v.maxLength(200000),v.check(localCss)),state:v.unknown(),id:v.optional(v.string()),kind:v.optional(v.string()),provides:v.optional(v.array(v.string())),requires:v.optional(v.array(v.string())),source:v.optional(v.object({tool:v.string(),stateHash:v.string(),at:v.number()}))})
const schema=v.object({id:v.pipe(v.string(),v.uuid()),name:v.pipe(v.string(),v.minLength(1),v.maxLength(80)),schemaVersion:v.literal(1),points:v.pipe(v.array(pointSchema),v.maxLength(8)),contributions:v.array(contribution),starter:v.optional(v.unknown()),responsive:v.optional(v.unknown())})
export type Project=v.InferOutput<typeof schema>
export const projects=ref<Project[]>([])
const selected=ref('')
export const active=computed(()=>projects.value.find(p=>p.id===selected.value))
export async function refresh(){
 const data=await snapshot()
 projects.value=Object.values(data.designProjects).flatMap(e=>{const r=v.safeParse(schema,e.state);return r.success?[r.output]:[]})
 selected.value=String(data.kv['active-design-project']?.state??'')
}
onExternalChange(()=>{void refresh()})
export async function choose(id:string){await write('kv','active-design-project',id);selected.value=id}
export function validate(raw:unknown){const p=v.parse(schema,raw);if(new Blob([JSON.stringify(p)]).size>2000000)throw Error('El proyecto supera los 2 MB.');return p}
export async function save(raw:Project){const p=validate(JSON.parse(JSON.stringify(raw)));await write('designProjects',p.id,p);projects.value=[...projects.value.filter(x=>x.id!==p.id),p]}
export async function create(name:string,from?:Project){const id=crypto.randomUUID();await save({...from,id,name:name.trim(),schemaVersion:1,points:from?.points??[],contributions:from?.contributions??[]});await choose(id)}
export async function discard(id:string){await remove('designProjects',id);await refresh();if(selected.value===id)await choose(projects.value[0]?.id??'')}
export async function contribute(tool:string,css:string,state:unknown){
 if(!active.value)throw Error('Selecciona un proyecto.')
 const layer=sourceLayers[tool]
 if(!layer||!localCss(css))throw Error('Solo se admiten estilos locales sin recursos externos.')
 const entry=makeContribution(tool,css,state)
 await changeProject(active.value.id,p=>({...p,contributions:[...p.contributions.filter(c=>c.tool!==tool),entry]}))
}
export async function changeProject(id:string,apply:(p:Project)=>Project){
 await modifyDesignProject(id,current=>validate(JSON.parse(JSON.stringify(apply(validate(current))))))
 await refresh()
}
