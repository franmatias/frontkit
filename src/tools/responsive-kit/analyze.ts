import postcss,{type Rule,type Root} from 'postcss'
const legacy=/^\(\s*(min|max)-width\s*:\s*([\d.]+)(px|em|rem)\s*\)$/i
const modern=/^\(\s*width\s*(>=|<=|>|<)\s*([\d.]+)(px|em|rem)\s*\)$/i
function boundary(condition:string){
 const m=legacy.exec(condition)??modern.exec(condition)
 if(!m)return
 return {op:m[1]==='min'?'>=':m[1]==='max'?'<=':m[1],px:Number(m[2])*(m[3]==='px'?1:16)}
}
const matches=(width:number,b:NonNullable<ReturnType<typeof boundary>>)=>b.op==='>'?width>b.px:b.op==='<'?width<b.px:b.op==='>='?width>=b.px:width<=b.px
function declarations(rule:Rule){const result:Record<string,string>={};rule.walkDecls(d=>{result[d.prop]=d.value});return result}
function evaluate(root:Root,width:number){
 const result:Record<string,string>={}
 root.each(n=>{if(n.type==='rule')Object.assign(result,declarations(n));else if(n.type==='atrule'&&boundary(n.params)&&matches(width,boundary(n.params)!))n.walkRules(r=>{Object.assign(result,declarations(r))})})
 return result
}
function desktop(root:Root){
 const entries=root.nodes.filter(n=>n.type!=='comment')
 const base=entries[0]
 if(!base||base.type!=='rule'||!/^\.[\w-]+$/.test(base.selector)||entries.length<2)return
 const values=declarations(base),bounds:number[]=[]
 for(const node of entries.slice(1)){
  if(node.type!=='atrule'||node.name!=='media'||!node.nodes||node.nodes.length!==1)return
  const b=boundary(node.params),r=node.nodes[0]
  if(!b||b.op!=='<='||r.type!=='rule'||r.selector!==base.selector)return
  bounds.push(b.px)
 }
 let safe=true
 root.walkRules(r=>{if(r.nodes.some(d=>d.type!=='decl'||d.important||!Object.hasOwn(values,d.prop)||!['display','width','font-size','grid-template-columns','flex-direction','text-align','opacity','order'].includes(d.prop)))safe=false})
 if(!safe)return
 const limits=[...new Set(bounds)].sort((a,b)=>a-b)
 const render=(w:number)=>base.selector+' { '+Object.entries(evaluate(root,w)).map(([k,v])=>k+': '+v+';').join(' ')+' }'
 const output=postcss.parse([render(0),...limits.map((w,i)=>'@media (width > '+w+'px) { '+render((w+(limits[i+1]??w+2))/2)+' }')].join('\n'))
 const samples=[0,...limits.flatMap(x=>[Math.max(0,x-.01),x,x+.01]),1920]
 if(samples.some(w=>JSON.stringify(evaluate(root,w))!==JSON.stringify(evaluate(output,w))))return
 return output.toString()
}
export function analyze(input:string,action:string){
 if(new Blob([input]).size>1048576)throw Error('Máximo 1 MB de CSS.')
 const root=postcss.parse(input,{from:undefined}),inventory:{condition:string;rules:number;declarations:number}[]=[],warnings:string[]=[]
 const seen=new Set<string>()
 root.walkAtRules('media',node=>{
  let rules=0,declarations=0;node.walkRules(()=>{rules++});node.walkDecls(d=>{declarations++;if(d.important)warnings.push('!important en '+node.params)})
  inventory.push({condition:node.params,rules,declarations})
  const b=boundary(node.params)
  if(/var\(/.test(node.params))warnings.push('Las variables CSS no se pueden usar en condiciones @media.')
  if(/device-width|device-height|only screen/.test(node.params))warnings.push('Sintaxis heredada: '+node.params)
  if(!b)return
  const key=b.op+b.px;if(seen.has(key))warnings.push('Condición equivalente repetida: '+node.params);seen.add(key)
  if(action==='range')node.params='(width '+b.op+' '+b.px+'px)'
  if(action==='rem')node.params='(width '+b.op+' '+b.px/16+'rem)'
 })
 let output=root.toString()
 if(action==='mobile'){const converted=desktop(root);if(converted)output=converted;else warnings.push('Revisión manual: no se pudo demostrar la equivalencia para esta cascada.')}
 const classes=new Set<string>()
 root.walkRules(rule=>{for(const m of rule.selector.matchAll(/\.([a-z][a-z0-9_-]*)/gi))classes.add(m[1])})
 const limits=inventory.flatMap(q=>{const b=boundary(q.condition);return b?[b.px]:[]})
 return {classes:[...classes],limits,inventory,warnings:[...new Set(warnings)],output}
}
