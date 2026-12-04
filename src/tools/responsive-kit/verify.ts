import {baseCsp,htmlText,styleText,previewFragment} from '../../lib/html-sandbox'
export async function verify(before:string,after:string,classes:string[],limits:number[],markup:string,signal:AbortSignal,progress:(n:number)=>void){
 if(!classes.length&&!markup.trim())throw Error('Añade HTML de muestra para verificar selectores complejos.')
 const sample=markup.trim()?previewFragment(markup):classes.map(c=>'<div class="'+htmlText(c)+'">Muestra</div>').join('')
 const hosts:HTMLIFrameElement[]=[]
 const widths=[...new Set([...Array.from({length:101},(_,i)=>320+16*i),...limits.flatMap(n=>[n-1,n,n+1]).filter(n=>n>0&&n<10000)])].sort((a,b)=>a-b)
 try{
 await Promise.all([before,after].map(css=>new Promise<void>(resolve=>{
  const frame=document.createElement('iframe');hosts.push(frame);frame.title='Comprobación de cascada';frame.setAttribute('sandbox','allow-same-origin');frame.tabIndex=-1;frame.setAttribute('aria-hidden','true')
  Object.assign(frame.style,{position:'fixed',left:'-20000px',height:'400px',visibility:'hidden',maxWidth:'none',border:'none'})
  frame.onload=()=>resolve()
  frame.srcdoc='<meta http-equiv="Content-Security-Policy" content="'+baseCsp+'"><style>'+styleText(css)+'</style><main>'+sample+'</main>';document.body.append(frame)
 })))
 const elements=hosts.map(f=>Array.from(f.contentDocument!.querySelectorAll('main,main *')))
 if(elements[0].length>100)throw Error('Reduce la muestra a un máximo de 100 elementos.')
 const differences:string[]=[]
 for(const [i,w] of widths.entries()){
  signal.throwIfAborted()
  hosts.forEach(f=>{f.style.width=w+'px'})
  for(let j=0;j<elements[0].length;j++){
   const a=getComputedStyle(elements[0][j]),b=getComputedStyle(elements[1][j])
   for(const k of Array.from(a))if(a.getPropertyValue(k)!==b.getPropertyValue(k)){differences.push(w+' px · '+elements[0][j].tagName.toLowerCase()+' · '+k);break}
   if(differences.length>=20)return differences
  }
  if(i%4===0){progress(Math.round(i*100/widths.length));await new Promise(requestAnimationFrame)}
 }
 progress(100);return differences
 }finally{hosts.forEach(f=>{f.remove()})}
}
