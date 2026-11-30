import * as v from 'valibot'
import {parse} from 'postcss'
import DOMPurify from 'dompurify'
import {wcagContrast} from '../../lib/color'
import {hexColor} from '../../lib/schema'
import {htmlText} from '../../lib/html-sandbox'
import {defineTool} from '../../core/tool'
import {layers,localCss,type Project} from '../../core/design-project'
import {processCss} from '../css-minifier/processor'
import {recipes,type Recipe} from './recipes'
const keys=Object.keys(recipes) as [Recipe,...Recipe[]]
const schema=v.object({name:v.pipe(v.string(),v.minLength(1),v.maxLength(80)),prefix:v.pipe(v.string(),v.regex(/^(?:[a-z][a-z0-9-]{0,17})?$/)),architecture:v.picklist(['capas','smacss','mínima']),target:v.picklist(['css','scss','tailwind4']),dark:v.picklist(['manual','sistema','desactivado']),primary:hexColor,font:v.picklist(['system-ui','Georgia','monospace']),size:v.pipe(v.number(),v.minValue(12),v.maxValue(24)),width:v.pipe(v.number(),v.minValue(480),v.maxValue(1920)),enabled:v.array(v.picklist(keys)),utilities:v.boolean(),motion:v.boolean(),excluded:v.array(v.string()),step:v.pipe(v.number(),v.integer(),v.minValue(0),v.maxValue(7)),budget:v.pipe(v.number(),v.minValue(1),v.maxValue(500))})
export type State=v.InferOutput<typeof schema>
export const logic=defineTool<State>({id:'starter-kit',schema,defaultState:()=>({name:'Mi sistema de diseño',prefix:'',architecture:'capas',target:'css',dark:'manual',primary:'#205b48',font:'system-ui',size:16,width:1120,enabled:[...keys],utilities:true,motion:true,excluded:[],step:0,budget:30}),outputs:{},presets:[]})
export function assemble(raw:State,project?:Project){
 const s=v.parse(schema,raw),files:Record<string,string>={},errors:string[]=[],warnings:string[]=[]
 const lightText=wcagContrast(s.primary,'#fff')>=wcagContrast(s.primary,'#101010')?'#ffffff':'#101010'
 const light={primary:s.primary,'on-primary':lightText,bg:'#ffffff',text:'#17251e',line:'#718379',tint:'#edf4ee',danger:'#8d2740'}
 const dark={primary:'#a8e8be','on-primary':'#10261a',bg:'#17241c',text:'#edf5ee',line:'#80998a',tint:'#263d2d',danger:'#a43149'}
 const spacing={'space-xs':'.25rem','space-sm':'.5rem','space-md':'1rem','space-lg':'1.5rem',radius:'.65rem',shadow:'0 4px 16px #0002',touch:'44px',small:'.875rem'}
 const tokens=(pairs:Record<string,string>)=>Object.entries(pairs).map(([k,value])=>'  --'+k+': '+value+';').join('\n')
 const names={capas:[...layers],smacss:['base','theme-tokens','typography','layout','module','state','theme'],mínima:['foundation','foundation','foundation','layout','ui','ui','theme']}[s.architecture]
 const modules:{name:string;layer:string;body:string}[]=[]
 const ns=(source:string)=>s.prefix?source.replace(/--(primary|on-primary|bg|text|line|tint|danger|space-xs|space-sm|space-md|space-lg|radius|shadow|touch|small)\b/g,'--'+s.prefix+'-$1').replace(/\.([a-z][\w-]*)/g,'.'+s.prefix+'-$1'):source
 function add(i:number,name:string,body:string){modules.push({name:'css/'+name+'.css',layer:names[i],body})}
 add(0,'00-reset','*,*::before,*::after {box-sizing:border-box} body {margin:0} img {max-width:100%;height:auto} button,input,select {font:inherit}')
 add(1,'01-tokens',ns(':root {\n'+tokens({...light,...spacing})+'\n}'))
 add(2,'02-base',ns('body{background:var(--bg);color:var(--text);font:'+s.size+'px/1.6 '+s.font+'} a{color:var(--primary)} :focus-visible{outline:3px solid var(--primary);outline-offset:3px} @media(forced-colors:active){:focus-visible{outline-color:Highlight}}'))
 const points=project?.points.length?project.points:[{name:'md',min:48,unit:'rem'}]
 add(3,'03-layout',ns('.container{max-width:'+s.width+'px;margin-inline:auto;padding:var(--space-md)} .demo-grid{display:grid;gap:var(--space-md)} @media(min-width:'+points[0].min+points[0].unit+'){.demo-grid{grid-template-columns:repeat(2,minmax(0,1fr))}} .demo-grid>section{padding:var(--space-md);border:1px solid var(--line);border-radius:var(--radius)}'))
 for(const k of keys.filter(k=>s.enabled.includes(k)))add(4,'04-components/'+k,ns(recipes[k].css))
 if(s.utilities&&s.target!=='tailwind4')add(5,'05-utilities',ns('.u-stack{display:grid;gap:var(--space-md)}.u-cluster{display:flex;align-items:center;flex-wrap:wrap;gap:var(--space-sm)}.u-hidden{display:none}.u-text-center{text-align:center}'))
 if(s.motion)add(5,'05-motion',ns('.btn {transition:background-color .2s ease,box-shadow .2s ease}@media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto;transition-duration:0s;animation-duration:0s}}'))
 if(s.dark!=='desactivado')add(6,'06-themes',ns((s.dark==='manual'?'[data-theme=dark]{'+tokens(dark)+'}':'')+'@media(prefers-color-scheme:dark){:root:not([data-theme=light]){'+tokens(dark)+'}}'))
 const sources=[...(project?.contributions??[])].filter(c=>!s.excluded.includes(c.tool)).sort((a,b)=>a.tool.localeCompare(b.tool,'en'))
 for(const c of sources){if(!localCss(c.css)){errors.push('Recurso externo en '+c.tool);continue}add(layers.indexOf(c.layer),'sources/'+c.tool,c.css)}
 const order='@layer '+[...new Set(names)].join(', ')+';'
 for(const m of modules)files[m.name]=m.body+'\n'
 files['css/main.css']=order+'\n'+modules.map(m=>'@import "'+m.name.slice(4)+'" layer('+m.layer+');').join('\n')
 const bundle=order+'\n'+modules.map(m=>'@layer '+m.layer+' {\n'+m.body+'\n}').join('\n')
 files['css/styles.css']=bundle
 const seen=new Map<string,string>(),required=new Set<string>(),provided=new Set<string>()
 for(const m of modules){
  try{const root=parse(m.body);root.walkDecls(d=>{if(d.prop.startsWith('--')){provided.add(d.prop);const old=seen.get(d.prop);if(old&&old!==m.name&&m.name.includes('/sources/'))warnings.push(d.prop+' definida en '+old+' y '+m.name);seen.set(d.prop,m.name)}
  for(const match of d.value.matchAll(/var\(\s*(--[\w-]+)\s*\)/g))required.add(match[1])})}catch{errors.push('CSS no válido en '+m.name)}
 }
 for(const key of required)if(!provided.has(key))errors.push('Falta '+key)
 if(!errors.length)files['css/styles.min.css']=processCss(bundle,{mode:'minify',indentSize:2,removeEmptyRules:true,removeComments:true,restructure:false})
 const fmt=(markup:string)=>s.prefix?markup.replace(/class="([^"]+)"/g,(_,classes:string)=>'class="'+classes.split(' ').map(c=>s.prefix+'-'+c).join(' ')+'"'):markup
 const body=fmt('<main id="contenido" class="container"><h1>'+htmlText(s.name)+'</h1><section id="paleta"><h2>Fundamentos</h2><p>Color primario · '+s.primary+' · Tipografía '+s.font+' · '+s.size+' px</p></section><div class="demo-grid">'+keys.filter(k=>s.enabled.includes(k)).map(k=>'<section><h2>'+recipes[k].name+'</h2>'+recipes[k].html+'</section>').join('')+'</div></main>')
 const switcher=s.dark==='manual'?`<button id="theme" type="button">Cambiar tema</button><script>const root=document.documentElement;try{const t=localStorage.getItem('frontkit-demo-theme');if(t)root.dataset.theme=t}catch{};document.querySelector('#theme').onclick=()=>{root.dataset.theme=(root.dataset.theme|| (matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'))==='dark'?'light':'dark';try{localStorage.setItem('frontkit-demo-theme',root.dataset.theme)}catch{}};<\/script>`:''
 files['index.html']='<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+htmlText(s.name)+'</title><link rel="stylesheet" href="css/styles.css"><body>'+switcher+body+'</body></html>'
 let metadata=''
 for(const c of sources){
  const payload=c.state as Record<string,unknown>|null
  if(!payload)continue
  if(c.tool==='meta-tags'){
    for(const [key,name] of [['description','description'],['author','author'],['siteName','og:site_name'],['title','og:title']])if(typeof payload[key]==='string')metadata+='<meta '+(name.startsWith('og:')?'property':'name')+'="'+name+'" content="'+htmlText(payload[key] as string)+'">'
  }
  if(c.tool==='favicon'&&typeof payload.png==='string'&&/^iVBORw0KGgo[A-Za-z0-9+/=]+$/.test(payload.png))metadata+='<link rel="icon" href="data:image/png;base64,'+payload.png+'">'
  if(c.tool==='svg-sprite'&&typeof payload.svg==='string'){
    files['assets/sprite.svg']=DOMPurify.sanitize(payload.svg,{ALLOWED_TAGS:['svg','symbol','g','path','circle','ellipse','rect','line','polygon','polyline','title','desc'],ALLOWED_ATTR:['xmlns','viewBox','id','d','points','x','y','x1','x2','y1','y2','r','rx','ry','cx','cy','width','height','fill','stroke','stroke-width','transform']}).replace(/(?:fill|stroke)="[^"]*url[^"]*"/gi,'fill="currentColor"')
  }
 }
 files['index.html']=files['index.html'].replace('<body>',metadata+'<body>')
 files['tokens.json']=JSON.stringify(Object.fromEntries(Object.entries(light).map(([name,value])=>[name,{$type:'color',$value:value}])),null,2)
 if(s.target==='scss'){files['scss/_tokens.scss']=Object.entries(light).map(([k,val])=>'$'+k+': '+val+';').join('\n');files['scss/_mixins.scss']=points.map(p=>'@mixin mq-'+p.name+' { @media (min-width: '+p.min+p.unit+') { @content; } }').join('\n');files['scss/main.scss']='@use "tokens";\n@use "mixins";\n'+bundle}
 if(s.target==='tailwind4')files['tailwind/theme.css']='@import "tailwindcss";\n@theme {\n'+Object.entries(light).map(([k,val])=>'  --color-'+k+': '+val+';').join('\n')+'\n'+points.map(p=>'  --breakpoint-'+p.name+': '+p.min+p.unit+';').join('\n')+'\n}\n'+bundle
 files['README.md']='# '+s.name+'\n\nAbre index.html para explorar la guía. Usa css/styles.css o css/styles.min.css en producción y css/main.css para editar módulos.\n\nArquitectura: '+s.architecture+'. Objetivo: '+s.target+'.\n\nContribuciones: '+(sources.map(c=>c.tool).join(', ')||'preajustes FrontKit')+'.\n'
 const contrasts=[wcagContrast(light.text,light.bg),wcagContrast(light.primary,light['on-primary'])]
 if(s.dark!=='desactivado')contrasts.push(wcagContrast(dark.text,dark.bg),wcagContrast(dark.primary,dark['on-primary']))
 if(Math.min(...contrasts)<4.5)errors.push('Contraste de texto inferior a 4,5:1.')
 return {files,errors,warnings:[...new Set(warnings)],contrast:Math.min(...contrasts),preview:body,css:bundle}
}
