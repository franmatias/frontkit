<script setup lang="ts">
import {onMounted,ref} from 'vue'
import {FolderOpen} from 'lucide-vue-next'
import {active,choose,create,discard,projects,refresh,validate} from '../../core/design-project'
import {download} from '../../lib/download'
const dialog=ref<HTMLDialogElement>(),picker=ref<HTMLInputElement>(),name=ref(''),error=ref('')
onMounted(refresh)
async function run(fn:()=>Promise<void>){try{error.value='';await fn()}catch(e){error.value=e instanceof Error?e.message:'No se pudo guardar.'}}
async function load(file?:File){if(!file)return;if(file.size>2000000)throw Error('El proyecto supera los 2 MB.');const p=validate(JSON.parse(await file.text()));await create(p.name,p)}
function erase(){const p=active.value;if(p && confirm('¿Eliminar '+p.name+'?'))void run(()=>discard(p.id))}
</script>
<template><button class="btn chip" aria-label="Proyectos de diseño" @click="dialog?.showModal()"><FolderOpen :size="17"/><span>{{active?.name??'Proyecto'}}</span></button>
<dialog ref="dialog" class="dialog-card" aria-label="Proyectos de diseño"><div class="panel-top"><h2>Proyectos de diseño</h2><button class="btn" @click="dialog?.close()">Cerrar</button></div>
<label>Proyecto activo<select :value="active?.id??''" @change="run(()=>choose(($event.target as HTMLSelectElement).value))"><option value="">Sin proyecto</option><option v-for="p in projects" :value="p.id" :key="p.id">{{p.name}}</option></select></label>
<form class="actions" @submit.prevent="run(async()=>{await create(name);name=''})"><label>Nombre del nuevo proyecto<input v-model="name" required maxlength="80"/></label><button class="btn primary">Crear proyecto</button></form>
<div class="actions"><button class="btn" @click="picker?.click()">Importar JSON</button><input hidden ref="picker" type="file" accept=".json" @change="run(()=>load(picker?.files?.[0]))"/>
<template v-if="active"><button class="btn" @click="run(()=>create((active!.name+' copia').slice(0,80),active))">Duplicar</button><button class="btn" @click="download('design.frontkit-project.json',JSON.stringify(active,null,2),'application/json')">Exportar JSON</button><button class="btn" @click="erase">Eliminar</button></template></div><p v-if="error" role="alert">{{error}}</p></dialog></template>
<style scoped>.dialog-card[open]{display:grid;gap:1rem}.chip span{max-width:8rem;overflow:hidden;text-overflow:ellipsis}@media(max-width:700px){.chip span{display:none}}</style>
