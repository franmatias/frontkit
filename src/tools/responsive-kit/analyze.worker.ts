import {analyze} from './analyze'
self.onmessage=({data})=>{try{self.postMessage(analyze(data.input,data.action))}catch(e){self.postMessage({error:e instanceof Error?e.message:String(e)})}}
