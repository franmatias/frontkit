export const layers=['reset','tokens','base','layout','components','utilities','themes'] as const
export const sourceLayers:Record<string,typeof layers[number]>={'svg-sprite':'components','meta-tags':'base',favicon:'base','css-reset':'reset',tokens:'tokens',palette:'tokens','type-scale':'base','fluid-type':'base','font-pairing':'base',layout:'layout','container-queries':'layout',stacking:'layout','responsive-kit':'layout','table-builder':'components',shadow:'utilities',border:'utilities',gradient:'utilities',transform:'utilities',filter:'utilities',blob:'utilities','clip-path':'utilities',backgrounds:'utilities',animation:'utilities',transitions:'utilities'}
export function localCss(css:string){return !/<[a-z!/]|[\\]|@import|@namespace|@font-face|url\s*\(|(?:image-set|image|src)\s*\(/i.test(css.replace(/\/\*[\s\S]*?\*\//g,''))}

export function makeContribution(tool:string,sourceCss:string,state:unknown){
 const layer=sourceLayers[tool]
 if(!layer)throw Error('Herramienta sin contribuciones.')
 let css=sourceCss.trim()
 if(tool==='meta-tags'||tool==='favicon')css='/* Metadatos del documento */'
 if(tool==='font-pairing')css=css.replace(/^@import[^;]+;\s*/,'')
 if(!css||!localCss(css))throw Error('Se requiere una hoja de estilos local.')
 if(!css.startsWith('/* Metadatos')&&!css.includes('{'))css='.u-'+tool+' { '+css+' }'
 const mapped:Record<string,[string,string]>={shadow:['box-shadow','shadow'],border:['border-radius','radius'],gradient:['background','gradient']}
 const mapping=mapped[tool]
 if(mapping){const value=sourceCss.match(new RegExp('(?:^|[;\\s])'+mapping[0]+':\\s*([^;]+)'))?.[1];if(value)css+='\n:root { --'+mapping[1]+': '+value.trim()+'; }'}
 let hash=2166136261;for(const c of JSON.stringify(state))hash=Math.imul(hash^c.charCodeAt(0),16777619)
 const provides=[...new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map(m=>m[1]))].sort()
 const requires=[...new Set([...css.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)].map(m=>m[1]).filter(n=>!provides.includes(n)))].sort()
 const kind=({'svg-sprite':'icons','meta-tags':'head',favicon:'head',palette:'tokens','type-scale':'typography','fluid-type':'typography','font-pairing':'fonts','css-reset':'reset',shadow:'effects',border:'effects',gradient:'effects','responsive-kit':'breakpoints',transitions:'motion',animation:'motion','table-builder':'component'} as Record<string,string>)[tool]??layer
 return {id:tool+':default',kind,tool,layer,css,state,provides,requires,source:{tool,stateHash:(hash>>>0).toString(16),at:Date.now()}}
}
