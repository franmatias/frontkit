<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Maximize2 } from 'lucide-vue-next'
import workspace from './workspace.html?raw'
import style from './studio.css?raw'
import studio from './studio.js?raw'

const { t } = useI18n()
const container = ref<HTMLElement>()
const frame = ref<HTMLIFrameElement>()
const error = ref('')
const nonce = crypto.randomUUID()
const policy = `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'`

const syncScript = `
  function applyAppearance(data) {
    const root = document.documentElement
    root.dataset.theme = data.dark ? 'dark' : 'light'
    root.style.colorScheme = root.dataset.theme
    for (const [name, value] of Object.entries(data.tokens)) {
      if (CSS.supports('color', value)) root.style.setProperty('--fk-' + name, value)
    }
    window.dispatchEvent(new Event('studio-appearance'))
  }
  applyAppearance(${JSON.stringify(readAppearance()).replaceAll('<', '\\u003c')})
  window.addEventListener('message', ({source, data}) => {
    if (source === parent && data?.type === 'frontkit-appearance') applyAppearance(data)
  })
  const toolbar = document.querySelector('.topbar')
  new ResizeObserver(() => {
    document.documentElement.style.setProperty('--toolbar-height', toolbar.offsetHeight + 'px')
  }).observe(toolbar)
`
const doc = `<!doctype html><html lang="es"><head><meta charset="UTF-8">
  <meta http-equiv="Content-Security-Policy" content="${policy}">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>LayoutStudio</title><style>${style}</style></head>
  <body>${workspace}<script nonce="${nonce}">${syncScript}\n;${studio.replace(/<\/script/gi,'<\\/script')}<\/script></body></html>`

function readAppearance() {
  const root = document.documentElement
  const css = getComputedStyle(root)
  const names = ['page','surface','sidebar','text','muted','line','accent','accent-ink','accent-soft','focus','danger','preview']
  const tokens = Object.fromEntries(names.map(name => [name, css.getPropertyValue('--' + name).trim()]))
  return {type:'frontkit-appearance', dark:root.classList.contains('dark'), tokens}
}
function syncAppearance() {
  frame.value?.contentWindow?.postMessage(readAppearance(), '*')
}
let observer: MutationObserver
onMounted(() => {
  observer = new MutationObserver(syncAppearance)
  observer.observe(document.documentElement, { attributes:true, attributeFilter:['class','data-accent'] })
})
onBeforeUnmount(() => observer?.disconnect())
async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await container.value?.requestFullscreen()
  } catch { error.value = t('detail.layout-studio.fullscreenError') }
}
</script>
<template>
  <section ref="container" class="layout-studio">
    <header><h1>{{ t('tools.layout-studio.name') }}</h1><button class="btn" @click="fullscreen"><Maximize2 :size="16" /> {{ t('detail.layout-studio.fullscreen') }}</button></header>
    <p v-if="error" role="alert">{{ error }}</p>
    <iframe ref="frame" :title="t('detail.layout-studio.editor')"  sandbox="allow-scripts allow-downloads" :srcdoc="doc" @load="syncAppearance" />
  </section>
</template>
<style scoped>
.layout-studio { display:flex; flex-direction:column; gap:.6rem; min-width:0; background:var(--page); }
header { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:.5rem; }
h1 { margin:0; font-size:clamp(1.35rem,2vw,2rem); }
iframe { width:100%; height:max(38rem,calc(100dvh - 9rem)); border:1px solid var(--line); border-radius:.75rem; background:var(--surface); }
.layout-studio:fullscreen { padding:.5rem; }
.layout-studio:fullscreen iframe { flex:1; min-height:0; }
</style>
