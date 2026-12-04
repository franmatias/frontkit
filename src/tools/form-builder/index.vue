<script setup lang="ts">
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
import { onMounted, onBeforeUnmount, ref, toRaw } from 'vue'
import { useRouter } from 'vue-router'
import { Maximize2, ClipboardCheck } from 'lucide-vue-next'
import { read, readForms, write, remove } from '../../core/storage/db'
import { sendAudit } from '../../core/storage/audit-handoff'
import { designerDocument } from './document'
const host = ref<HTMLElement>(),
  frame = ref<HTMLIFrameElement>(),
  doc = ref(''),
  error = ref('')
const router = useRouter(),
  token = crypto.randomUUID()
let observer: MutationObserver | undefined
const importDialog = ref<HTMLDialogElement>(),
  input = ref(''),
  problem = ref(''),
  candidate = ref<ReturnType<(typeof import('./import-html'))['importHtml']>>()
async function inspect() {
  try {
    problem.value = ''
    const { importHtml } = await import('./import-html')
    candidate.value = importHtml(input.value)
  } catch (e) {
    candidate.value = undefined
    problem.value = String(e)
  }
}
function openImportedForm() {
  if (!candidate.value) return
  send('import', candidate.value.project)
  importDialog.value?.close()
}
async function loadHtml(file?: File) {
  if (!file) return
  if (file.size > 1048576) {
    problem.value = 'Máximo 1 MB.'
    return
  }
  input.value = await file.text()
  await inspect()
}
function appearance() {
  const root = document.documentElement
  const style = getComputedStyle(root)
  const tokens = ['page','surface','sidebar','text','muted','line','accent','accent-ink','accent-soft','focus','danger','preview']
  return {
    mode: root.classList.contains('dark') ? 'dark' : 'light',
    colors: Object.fromEntries(tokens.map(key => [key, style.getPropertyValue('--' + key).trim()])),
  }
}
const send = (type: string, value?: unknown) =>
  frame.value?.contentWindow?.postMessage(
    { token, type, value: toRaw(value) },
    '*',
  )
function key(id: unknown) {
  if (typeof id !== 'string' || !/^[-\w]{1,80}$/.test(id))
    throw Error('Identificador de formulario no válido.')
  return 'form:' + id.toLowerCase().replaceAll('_', '-')
}
function validate(p: unknown) {
  if (
    !p ||
    typeof p !== 'object' ||
    !('fields' in p) ||
    !Array.isArray(p.fields) ||
    !('projectId' in p) ||
    new Blob([JSON.stringify(p)]).size > 1048576
  )
    throw Error('Formulario no válido o superior a 1 MB.')
  key(p.projectId)
  return p
}
async function listen(event: MessageEvent) {
  if (
    event.source !== frame.value?.contentWindow ||
    event.data?.kit !== 'form-builder' ||
    event.data.token !== token
  )
    return
  const { type, detail } = event.data
  try {
    if (type === 'error') {
      error.value = String(detail)
      return
    }
    if (type === 'draft') await write('forms', 'draft', validate(detail))
    if (type === 'library') {
      for (const p of detail.updates)
        await write('forms', key(p.projectId), validate(p))
      for (const id of detail.removed) await remove('forms', key(id))
    }
    if (type === 'audit') {
      const id = await sendAudit('form-builder', detail.html, detail.css)
      await router.push({ name: 'a11y-audit', query: { handoff: id } })
    }
  } catch (e) {
    error.value =
      e instanceof Error ? e.message : 'No se pudo guardar el formulario.'
  }
}
async function expand() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await host.value?.requestFullscreen()
  } catch {
    error.value = 'El navegador no permite la pantalla completa.'
  }
}
onMounted(async () => {
  window.addEventListener('message', listen)
  observer = new MutationObserver(() => send('appearance', appearance()))
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'data-accent'],
  })
  try {
    const data = await readForms(),
      draft = await read('forms', 'draft')
    const values: Record<string, string> = {
      formforge_saved_projects_v1: JSON.stringify(data.map((v) => v.state)),
    }
    if (draft) values.formforge_current_project_v1 = JSON.stringify(draft.state)
    doc.value = designerDocument(token, values, appearance())
  } catch (e) {
    error.value = String(e)
  }
})
onBeforeUnmount(() => {
  window.removeEventListener('message', listen)
  observer?.disconnect()
})
</script>
<template>
  <section ref="host" class="form-studio">
    <header>
      <h1>Generador de formularios</h1>
      <div class="actions">
        <button class="btn" @click="importDialog?.showModal()">
          Importar HTML</button
        ><button class="btn" :disabled="!doc" @click="send('audit')">
          <ClipboardCheck :size="16" />Auditar HTML</button
        ><button class="btn" @click="expand">
          <Maximize2 :size="16" />Pantalla completa
        </button>
      </div>
    </header>
    <p v-if="error" class="notice" role="alert">{{ error }}</p>
    <iframe
      v-if="doc"
      ref="frame"
      title="FormForge · Constructor visual de formularios"
      sandbox="allow-scripts allow-downloads"
      :srcdoc="doc" @load="send('appearance', appearance())"
    />
    <small>{{ t('detail.form-builder.privacy') }}</small>
    <dialog
      ref="importDialog"
      class="dialog-card"
      aria-label="Importar formulario HTML"
    >
      <h2>{{ t('detail.form-builder.importTitle') }}</h2>
      <label
        >Código del formulario<textarea
          v-model="input"
          rows="7"
          @input="candidate = undefined"
        /></label
      ><label
        >Archivo HTML<input
          type="file"
          accept=".html,.htm"
          @change="loadHtml(($event.target as HTMLInputElement).files?.[0])"
      /></label>
      <p v-if="problem" role="alert">{{ problem }}</p>
      <div v-if="candidate">
        <strong
          >{{ candidate.project.projectName }} ·
          {{ candidate.project.fields.length }} campos</strong
        >
        <p v-for="note in candidate.notes" :key="note">{{ note }}</p>
      </div>
      <div class="actions">
        <button class="btn" @click="importDialog?.close()">Cerrar</button
        ><button class="btn" @click="inspect">Revisar HTML</button
        ><button
          class="btn primary"
          :disabled="!candidate"
          @click="openImportedForm"
        >
          Abrir en el diseñador
        </button>
      </div>
    </dialog>
  </section>
</template>
<style scoped>
.form-studio {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  background: var(--page);
  min-width: 0;
}
.form-studio header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.form-studio h1 {
  margin: 0;
  font-size: clamp(1.3rem, 2vw, 2rem);
}
.form-studio iframe {
  width: 100%;
  height: max(34rem, calc(100dvh - 9rem));
  border: 1px solid var(--line);
  border-radius: 0.75rem;
  background: var(--surface);
}
.form-studio:fullscreen {
  padding: 0.5rem;
}
.form-studio:fullscreen iframe {
  flex: 1;
  min-height: 0;
}
.dialog-card[open] {
  display: grid;
  gap: 0.7rem;
}
.dialog-card textarea {
  width: 100%;
  font-family: monospace;
}
</style>

