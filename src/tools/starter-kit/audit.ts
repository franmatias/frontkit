import {documentFor,type Report} from '../a11y-audit/logic'
export async function auditDemo(html:string,css:string,hasDark:boolean,signal:AbortSignal,onProgress:(label:string)=>void){
 const {bundle}=await import('../a11y-audit/audit-engine')
 const issues=new Set<string>()
 for(const dark of hasDark?[false,true]:[false])for(const width of [375,768,1280]){
  signal.throwIfAborted()
  const label=(dark?'Oscuro':'Claro')+' · '+width+' px'
  onProgress(label)
  const token=crypto.randomUUID()
  const frame=document.createElement('iframe')
  frame.setAttribute('sandbox','allow-scripts');frame.title='Revisión '+label;frame.tabIndex=-1
  Object.assign(frame.style,{position:'fixed',left:'-10000px',width:width+'px',height:'800px',border:'0',maxWidth:'none'})
  const source=documentFor({html,css,rules:['wcag2a','wcag2aa','wcag21aa','wcag22aa'],dark},token,bundle)
  const report=await new Promise<Report>((resolve,reject)=>{
    const stop=()=>{clearTimeout(timer);window.removeEventListener('message',message);signal.removeEventListener('abort',abort);frame.remove()}
    const abort=()=>{stop();reject(Error('Auditoría cancelada.'))}
    const timer=setTimeout(()=>{stop();reject(Error('Tiempo de auditoría agotado en '+label))},20000)
    function message(e:MessageEvent){if(e.source!==frame.contentWindow||e.data?.channel!=='frontkit-audit'||e.data.token!==token)return;stop();if(e.data.error)reject(Error(e.data.error));else resolve(e.data.report)}
    signal.addEventListener('abort',abort,{once:true});window.addEventListener('message',message)
    frame.srcdoc=source.replace('<html lang="es">','<html lang="es" data-theme="'+(dark?'dark':'light')+'">')
    document.body.append(frame)
  })
  for(const finding of report.violations)if(['critical','serious'].includes(finding.impact))issues.add(label+' · '+finding.id+' · '+finding.nodes.map(n=>n.selector).join(', '))
 }
 return [...issues]
}
