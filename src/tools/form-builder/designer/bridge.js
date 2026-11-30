/* Runs in the isolated designer. Only configuration crosses the frame boundary. */
;(function () {
  const seed = JSON.parse(document.getElementById('frontkit-seed').textContent)
  const cache = new Map(Object.entries(seed.values))
  const notify = (type, detail) =>
    parent.postMessage(
      { kit: 'form-builder', token: seed.token, type, detail },
      '*',
    )
  const library = 'formforge_saved_projects_v1'
  const current = 'formforge_current_project_v1'
  function applyAppearance({mode, colors}) {
    const root = document.documentElement
    root.dataset.uiTheme = mode
    for (const [key, value] of Object.entries(colors)) {
      if (CSS.supports('color',value)) root.style.setProperty('--host-' + key,value)
    }
  }
  applyAppearance(seed.appearance)
  window.FormForge = {
    storage: {
      getItem: (key) => cache.get(key) ?? null,
      setItem(key, value) {
        if (key === current) {
          if (new Blob([value]).size > 1048576) {
            notify('error', 'El formulario supera 1 MB.')
            throw Error('Límite de tamaño')
          }
          notify('draft', JSON.parse(value))
        } else if (key === library) {
          const old = new Map(
            JSON.parse(cache.get(key) || '[]').map((p) => [p.projectId, p]),
          )
          const updates = []
          for (const project of JSON.parse(value)) {
            if (new Blob([JSON.stringify(project)]).size > 1048576)
              throw Error('El formulario supera 1 MB.')
            if (
              JSON.stringify(old.get(project.projectId)) !==
              JSON.stringify(project)
            )
              updates.push(project)
            old.delete(project.projectId)
          }
          notify('library', { updates, removed: Array.from(old.keys()) })
        }
        cache.set(key, value)
      },
    },
    async confirmClear() {
      const dialog = document.getElementById('confirm-clear')
      dialog.showModal()
      return new Promise((resolve) =>
        dialog.addEventListener(
          'close',
          () => resolve(dialog.returnValue === 'clear'),
          { once: true },
        ),
      )
    },
  }
  window.addEventListener('message', (event) => {
    if (event.source !== parent || event.data?.token !== seed.token) return
    const kit = window.FormForge
    if (event.data.type === 'appearance') applyAppearance(event.data.value)
    if (event.data.type === 'import') kit.store.importProject(event.data.value)
    if (event.data.type === 'audit') {
      const project = kit.store.getState().project
      notify('audit', {
        html: kit.codeGenerator.generateHtml(project),
        css: kit.codeGenerator.generateCss(project),
      })
    }
  })
})()
