<script setup lang="ts">
import {useRouter} from 'vue-router'
import {type Destination,sendDesign} from '../../core/design-handoff'
const props=defineProps<{css:string;html:string}>()
const router=useRouter()
function send(to:Destination){sendDesign(to,props.css,props.html);void router.push({name:to})}
</script><template><div class="actions" aria-label="Procesar el resultado"><button v-for="(title,id) in {bem:'BEM',smacss:'SMACSS','css-minifier':'Minificador'}" :key="id" class="btn" @click="send(id)">Enviar a {{title}}</button></div></template>
