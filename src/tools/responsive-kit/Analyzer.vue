<script setup lang="ts">
import {onBeforeUnmount,ref,watch} from 'vue'
import {verify} from './verify'
import type {analyze} from './analyze'
import {download} from '../../lib/download'
const input=ref('.grid { display: grid; grid-template-columns: repeat(3, 1fr); }\n@media (max-width: 48rem) { .grid { grid-template-columns: 1fr; } }'),action=ref('mobile'),busy=ref(false),error=ref('')
const result=ref<ReturnType<typeof analyze>>()
const markup=ref(''),report=ref(''),verifying=ref(false)
let controller:AbortController|undefined
async function compare(){
 if(!result.value)return
 controller?.abort();const session=new AbortController();controller=session;verifying.value=true
 try{const diffs=await verify(input.value,result.value.output,result.value.classes,result.value.limits,markup.value,session.signal,n=>{report.value='Verificando '+n+' %'})
 if(!session.signal.aborted)report.value=diffs.length?'Diferencias: '+diffs.join(' · '):'Estilos equivalentes en los elementos y anchos comprobados.'}
 catch(e){if(!session.signal.aborted)report.value=String(e)}finally{if(controller===session)verifying.value=false}
}
let worker:Worker|undefined
function cancel(){worker?.terminate();busy.value=false}
watch([input,action],()=>{controller?.abort();report.value='';cancel();result.value=undefined;error.value=''})
function run(){cancel();busy.value=true;error.value='';worker=new Worker(new URL('./analyze.worker.ts',import.meta.url),{type:'module'});worker.onmessage=({data})=>{if(data.error)error.value=data.error;else result.value=data;cancel()};worker.onerror=()=>{error.value='No se pudo analizar el CSS.';cancel()};worker.postMessage({input:input.value,action:action.value})}
async function load(file?:File){if(!file)return;if(file.size>1048576){error.value='Máximo 1 MB de CSS.';return}input.value=await file.text()}
onBeforeUnmount(()=>{controller?.abort();cancel()})
</script><template><section class="panel kit-stack"><h2>Analizar y convertir CSS</h2><label>Hoja de estilos<textarea v-model="input" rows="8" spellcheck="false"/></label><label>Cargar CSS<input type="file" accept=".css" @change="load(($event.target as HTMLInputElement).files?.[0])"/></label><label>Operación<select v-model="action"><option value="inspect">Inventario</option><option value="mobile">Convertir a mobile-first</option><option value="range">Usar sintaxis de rango</option><option value="rem">Normalizar a rem</option></select></label><button class="btn primary" @click="run" :disabled="busy">Analizar CSS</button><button v-if="busy" class="btn" @click="cancel">Cancelar</button><p v-if="error" role="alert">{{error}}</p><template v-if="result"><h3>Consultas encontradas · {{result.inventory.length}}</h3><ul><li v-for="(q,i) in result.inventory" :key="i"><code>{{q.condition}}</code> · {{q.rules}} reglas · {{q.declarations}} declaraciones</li></ul><p v-for="w in result.warnings" :key="w" class="notice">{{w}}</p><details><summary>HTML de muestra para la comparación</summary><textarea v-model="markup" maxlength="25000" aria-label="HTML de muestra"/></details><button class="btn" :disabled="verifying" @click="compare">Verificar equivalencia en navegador</button><span role="status">{{report}}</span><label>Resultado<textarea readonly :value="result.output" rows="7"/></label><button class="btn" @click="download('responsive.css',result.output,'text/css')">Descargar resultado</button></template></section></template>
