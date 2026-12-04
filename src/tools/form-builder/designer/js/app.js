/**
 * FormForge — Controlador principal de la aplicación (js/app.js)
 * Conecta eventos de UI, arrastrar y soltar, inspector, atajos de teclado y modales.
 */
(function (global) {
  'use strict';

  global.FormForge ||= {};
  const FF = global.FormForge;

  let lastGenerated = { html: '', css: '', js: '', single: '' };
  let lastIssues = [];
  let dragPayload = null; // { kind: 'palette'|'canvas', type?, uid? }

  /** Notificación toast discreta */
  function toast(message, variant) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast' + (variant ? ' ' + variant : '');
    el.textContent = message;
    container.appendChild(el);
    setTimeout(function () {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s';
      setTimeout(function () { el.remove(); }, 260);
    }, 2600);
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('hidden');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
  }

  function closeAllModals() {
    document.querySelectorAll('.modal-overlay').forEach(function (m) { m.classList.add('hidden'); });
  }

  function closeDrawers() {
    for (const side of ['left', 'right']) {
      document.getElementById('panel-' + side).classList.remove('open');
      document.getElementById('btn-toggle-' + side).setAttribute('aria-expanded','false');
    }
    document.getElementById('drawer-backdrop').classList.add('hidden');
  }

  /** Actualización reactiva sincronizada con el store */
  function syncUI(state, info) {
    const type = (info && info.type) || 'all';

    // 1. UI Theme & Viewport
    const vpEl = document.getElementById('canvas-viewport');
    vpEl.className = 'canvas-viewport viewport-' + state.viewport;
    document.querySelectorAll('[data-viewport]').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-viewport') === state.viewport);
    });

    // 2. Topbar metadata & undo/redo
    const nameInput = document.getElementById('project-name-input');
    if (document.activeElement !== nameInput) {
      nameInput.value = state.project.projectName || '';
    }
    document.getElementById('btn-undo').disabled = !FF.store.canUndo();
    document.getElementById('btn-redo').disabled = !FF.store.canRedo();

    // Tabs activos
    document.querySelectorAll('[data-right-tab]').forEach(function (t) {
      t.classList.toggle('active', t.getAttribute('data-right-tab') === state.rightTab);
    });
    document.querySelectorAll('[data-code-tab]').forEach(function (t) {
      t.classList.toggle('active', t.getAttribute('data-code-tab') === state.codeTab);
    });

    if (type === 'ui' || type === 'meta') return;

    // 3. Validación y generación de código
    lastIssues = FF.validation.validateProjectConfig(state.project);
    lastGenerated = FF.codeGenerator.generateAll(state.project, state.minifyCode);

    if (type === 'all' || type === 'canvas_and_code' || type === 'selection') {
      FF.renderer.renderCanvas(state, lastIssues);
    }
    if (type === 'all' || type === 'selection') {
      const searchVal = document.getElementById('inspector-search').value;
      FF.renderer.renderInspector(state, searchVal);
    }
    FF.renderer.renderCodePanel(state, lastGenerated, lastIssues);

    const saveInd = document.getElementById('save-indicator');
    if (saveInd) saveInd.textContent = 'Autoguardado';
  }

  /** Vincula interacciones del panel izquierdo */
  function bindLeftPanel() {
    document.querySelectorAll('[data-left-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const tab = btn.getAttribute('data-left-tab');
        document.querySelectorAll('[data-left-tab]').forEach(function (b) {
          b.classList.toggle('active', b === btn);
          b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
        });
        document.getElementById('left-panel-fields').classList.toggle('hidden', tab !== 'fields');
        document.getElementById('left-panel-templates').classList.toggle('hidden', tab !== 'templates');
      });
    });

    document.getElementById('palette-search').addEventListener('input', function (e) {
      FF.renderer.renderLeftPanels(e.target.value);
    });

    const leftFields = document.getElementById('left-panel-fields');
    leftFields.addEventListener('click', function (e) {
      const item = e.target.closest('[data-add-type]');
      if (!item) return;
      const type = item.getAttribute('data-add-type');
      const created = FF.store.addField(type);
      toast('Campo añadido: ' + created.label, 'success');
      if (window.innerWidth <= 960) closeDrawers();
    });

    leftFields.addEventListener('dragstart', function (e) {
      const item = e.target.closest('[data-add-type]');
      if (!item) return;
      const type = item.getAttribute('data-add-type');
      dragPayload = { kind: 'palette', type: type };
      e.dataTransfer.effectAllowed = 'copy';
      e.dataTransfer.setData('text/plain', 'palette:' + type);
    });

    document.getElementById('left-panel-templates').addEventListener('click', function (e) {
      const btn = e.target.closest('[data-load-template]');
      if (!btn) return;
      const tplId = btn.getAttribute('data-load-template');
      FF.store.loadTemplate(tplId);
      toast('Plantilla cargada correctamente', 'success');
      closeDrawers();
    });
  }

  /** Vincula interacciones del lienzo central y arrastrar y soltar */
  function bindCanvas() {
    const dropzone = document.getElementById('canvas-dropzone');

    dropzone.addEventListener('click', function (e) {
      // Botones del estado vacío
      const quickAdd = e.target.closest('[data-quick-add]');
      if (quickAdd) {
        FF.store.addField(quickAdd.getAttribute('data-quick-add'));
        return;
      }
      const tplBtn = e.target.closest('[data-load-template]');
      if (tplBtn) {
        FF.store.loadTemplate(tplBtn.getAttribute('data-load-template'));
        toast('Plantilla cargada', 'success');
        return;
      }

      // Acciones rápidas de campo
      const actionBtn = e.target.closest('[data-action]');
      if (actionBtn) {
        e.stopPropagation();
        const act = actionBtn.getAttribute('data-action');
        const uid = actionBtn.getAttribute('data-uid');
        const fields = FF.store.getState().project.fields;
        const index = fields.findIndex(f => f.uid === uid);
        const siblings = fields.filter(f => (f.parentUid || '') === (fields[index].parentUid || '') && f.step === fields[index].step);
        const idx = siblings.findIndex(f => f.uid === uid);

        if (act === 'up' && idx > 0) FF.store.moveField(uid, fields.indexOf(siblings[idx - 1]));
        else if (act === 'down' && idx < siblings.length - 1) FF.store.moveField(uid, fields.indexOf(siblings[idx + 1]));
        else if (act === 'duplicate') { FF.store.duplicateField(uid); toast('Campo duplicado'); }
        else if (act === 'hide') { FF.store.toggleHideField(uid); toast('Visibilidad actualizada'); }
        else if (act === 'delete') { FF.store.deleteField(uid); toast('Campo eliminado'); }
        return;
      }

      // Selección de campo
      const wrapper = e.target.closest('[data-field-uid]');
      if (wrapper) {
        FF.store.selectField(wrapper.getAttribute('data-field-uid'), true);
      }
    });

    // Arrastrar campos existentes dentro del lienzo
    dropzone.addEventListener('dragstart', function (e) {
      const wrapper = e.target.closest('[data-field-uid]');
      if (!wrapper) return;
      const uid = wrapper.getAttribute('data-field-uid');
      dragPayload = { kind: 'canvas', uid: uid };
      wrapper.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', 'canvas:' + uid);
    });

    dropzone.addEventListener('dragend', function () {
      dragPayload = null;
      dropzone.classList.remove('drag-over-canvas');
      dropzone.querySelectorAll('.dragging, .drag-over-top, .drag-over-bottom').forEach(function (el) {
        el.classList.remove('dragging', 'drag-over-top', 'drag-over-bottom');
      });
    });

    dropzone.addEventListener('dragover', function (e) {
      e.preventDefault();
      dropzone.classList.add('drag-over-canvas');
      dropzone.querySelectorAll('.drag-over-top, .drag-over-bottom').forEach(function (el) {
        el.classList.remove('drag-over-top', 'drag-over-bottom');
      });
      const target = e.target.closest('[data-field-uid]');
      if (target && (!dragPayload || dragPayload.uid !== target.getAttribute('data-field-uid'))) {
        const rect = target.getBoundingClientRect();
        const isAfter = (e.clientY - rect.top) > (rect.height / 2);
        target.classList.add(isAfter ? 'drag-over-bottom' : 'drag-over-top');
      }
    });

    dropzone.addEventListener('dragleave', function (e) {
      if (!dropzone.contains(e.relatedTarget)) {
        dropzone.classList.remove('drag-over-canvas');
      }
    });

    dropzone.addEventListener('drop', function (e) {
      e.preventDefault();
      dropzone.classList.remove('drag-over-canvas');
      const target = e.target.closest('[data-field-uid]');
      const payload = dragPayload;
      dragPayload = null;
      if (!payload) return;

      let isAfter = true;
      if (target) {
        const rect = target.getBoundingClientRect();
        isAfter = (e.clientY - rect.top) > (rect.height / 2);
      }

      const zone = e.target.closest('[data-group-target]');
      if (zone) {
        if (payload.kind === 'palette') FF.store.addField(payload.type, undefined, zone.dataset.groupTarget);
        else FF.store.assignGroup(payload.uid, zone.dataset.groupTarget);
        return;
      }
      if (payload.kind === 'palette') {
        if (target) {
          const targetUid = target.getAttribute('data-field-uid');
          const fields = FF.store.getState().project.fields;
          let idx = fields.findIndex(function (f) { return f.uid === targetUid; });
          if (idx !== -1 && isAfter) idx += 1;
          FF.store.addField(payload.type, idx === -1 ? undefined : idx, fields.find(f => f.uid === targetUid)?.parentUid || '');
        } else {
          FF.store.addField(payload.type, undefined, '');
        }
        toast('Campo añadido al formulario', 'success');
      } else if (payload.kind === 'canvas' && target) {
        const targetUid = target.getAttribute('data-field-uid');
        FF.store.reorderFieldRelative(payload.uid, targetUid, isAfter ? 'after' : 'before');
      } else if (payload.kind === 'canvas') {
        FF.store.assignGroup(payload.uid, '');
      }
    });

    // Barra de pasos y herramientas del lienzo
    document.getElementById('btn-toggle-multistep').addEventListener('click', function () {
      FF.store.updateFormConfig(function (fc) { fc.multiStep = !fc.multiStep; });
      toast(FF.store.getState().project.formConfig.multiStep ? 'Modo multipaso activado' : 'Modo multipaso desactivado');
    });

    document.getElementById('btn-clear-canvas').addEventListener('click', async function () {
      if (!FF.store.getState().project.fields.length) return;
      if (await FF.confirmClear()) {
        FF.store.clearFields();
        toast('Lienzo limpiado');
      }
    });

    document.getElementById('btn-add-step').addEventListener('click', function () {
      FF.store.addStep();
      toast('Nuevo paso añadido', 'success');
    });

    document.getElementById('steps-list').addEventListener('click', function (e) {
      const rem = e.target.closest('[data-remove-step]');
      if (rem) {
        e.stopPropagation();
        FF.store.removeStep(Number(rem.getAttribute('data-remove-step')));
        toast('Paso eliminado');
        return;
      }
      const pill = e.target.closest('[data-select-step]');
      if (pill) {
        FF.store.setActiveStep(Number(pill.getAttribute('data-select-step')));
      }
    });
  }

  /** Vincula el inspector derecho (Campo, Form, Diseño, Envío) sin perder foco al escribir */
  function bindInspector() {
    document.querySelectorAll('[data-right-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        FF.store.setRightTab(btn.getAttribute('data-right-tab'));
      });
    });

    document.getElementById('inspector-search').addEventListener('input', function (e) {
      FF.renderer.renderInspector(FF.store.getState(), e.target.value);
    });

    const body = document.getElementById('inspector-body');

    body.addEventListener('click', function (e) {
      const field = FF.store.getSelectedField();

      // Ancho de columna
      const widthBtn = e.target.closest('[data-field-width]');
      if (widthBtn && field) {
        const w = widthBtn.getAttribute('data-field-width');
        FF.store.updateField(field.uid, function (f) { f.width = w; });
        return;
      }

      // Opciones: añadir, mover, eliminar
      if (e.target.id === 'btn-add-option' && field) {
        FF.store.updateField(field.uid, function (f) {
          const n = (f.options || []).length + 1;
          f.options.push({ label: 'Opción ' + n, value: 'opcion_' + n, group: f.type === 'select-grouped' ? 'General' : '', checked: false });
        });
        return;
      }
      const optDel = e.target.closest('[data-opt-del]');
      if (optDel && field) {
        const idx = Number(optDel.getAttribute('data-opt-del'));
        FF.store.updateField(field.uid, function (f) { f.options.splice(idx, 1); });
        return;
      }
      const optMove = e.target.closest('[data-opt-move]');
      if (optMove && field) {
        const idx = Number(optMove.getAttribute('data-opt-idx'));
        const dir = optMove.getAttribute('data-opt-move') === 'up' ? -1 : 1;
        const nextIdx = idx + dir;
        if (nextIdx >= 0 && nextIdx < field.options.length) {
          FF.store.updateField(field.uid, function (f) {
            const tmp = f.options[idx];
            f.options[idx] = f.options[nextIdx];
            f.options[nextIdx] = tmp;
          });
        }
        return;
      }

      // Atributos data-* y aria-*
      const attrAdd = e.target.closest('[data-attr-add]');
      if (attrAdd && field) {
        const bucket = attrAdd.getAttribute('data-attr-add');
        FF.store.updateField(field.uid, function (f) {
          f[bucket] = f[bucket] || [];
          f[bucket].push({ key: '', value: '' });
        });
        return;
      }
      const attrDel = e.target.closest('[data-attr-del]');
      if (attrDel && field) {
        const bucket = attrDel.getAttribute('data-attr-del');
        const idx = Number(attrDel.getAttribute('data-attr-idx'));
        FF.store.updateField(field.uid, function (f) { f[bucket].splice(idx, 1); });
        return;
      }

      // Pasos desde el inspector de formulario
      if (e.target.id === 'btn-inspector-add-step') {
        FF.store.addStep();
        return;
      }
      const remStep = e.target.closest('[data-remove-step]');
      if (remStep) {
        FF.store.removeStep(Number(remStep.getAttribute('data-remove-step')));
        return;
      }

      // Selector de tema visual
      const themeBtn = e.target.closest('[data-apply-theme]');
      if (themeBtn) {
        const themeId = themeBtn.getAttribute('data-apply-theme');
        FF.store.applyThemePreset(themeId);
        toast('Tema aplicado: ' + FF.THEME_PRESETS[themeId].name);
      }
    });

    // Cambios de inputs en tiempo real
    function handleInspectorInput(e, isChangeEvent) {
      const el = e.target;
      const field = FF.store.getSelectedField();

      if (field && el.hasAttribute('data-parent-group')) {
        if (isChangeEvent) FF.store.assignGroup(field.uid, el.value);
        return;
      }
      // Propiedad directa de campo
      if (el.hasAttribute('data-fprop') && field) {
        const prop = el.getAttribute('data-fprop');
        const val = el.type === 'checkbox' ? el.checked : el.value;
        const needsRebuild = (prop === 'type');
        FF.store.updateField(field.uid, function (f) {
          if (prop === 'type') {
            f.type = val;
            if (FF.hasOptions(val) && (!f.options || !f.options.length)) {
              f.options = FF.createField(val).options;
            }
            if (FF.isInputField(val) && !f.name) {
              f.name = FF.slugify(f.label || val);
            }
          } else if (prop === 'step') {
            f.step = Number(val);
          } else {
            f[prop] = val;
          }
        }, { keepInspector: !needsRebuild, recordHistory: isChangeEvent || needsRebuild });
        return;
      }

      // Validación del campo
      if (el.hasAttribute('data-vprop') && field) {
        const prop = el.getAttribute('data-vprop');
        const val = el.type === 'checkbox' ? el.checked : el.value;
        FF.store.updateField(field.uid, function (f) { f.validation[prop] = val; }, { keepInspector: true, recordHistory: isChangeEvent });
        return;
      }

      // Lógica condicional
      if (el.hasAttribute('data-cprop') && field) {
        const prop = el.getAttribute('data-cprop');
        const val = el.type === 'checkbox' ? el.checked : el.value;
        FF.store.updateField(field.uid, function (f) { f.condition[prop] = val; }, { keepInspector: true, recordHistory: isChangeEvent });
        return;
      }

      // Opciones de select/radio/checkbox-group
      if (el.hasAttribute('data-opt-key') && field) {
        const idx = Number(el.getAttribute('data-opt-idx'));
        const key = el.getAttribute('data-opt-key');
        const val = el.type === 'checkbox' ? el.checked : el.value;
        FF.store.updateField(field.uid, function (f) {
          if (f.options[idx]) f.options[idx][key] = val;
        }, { keepInspector: true, recordHistory: isChangeEvent });
        return;
      }

      // Atributos data-* y aria-*
      if (el.hasAttribute('data-attr-key') && field) {
        const bucket = el.getAttribute('data-attr-type');
        const idx = Number(el.getAttribute('data-attr-idx'));
        const key = el.getAttribute('data-attr-key');
        FF.store.updateField(field.uid, function (f) {
          if (f[bucket] && f[bucket][idx]) f[bucket][idx][key] = el.value;
        }, { keepInspector: true, recordHistory: isChangeEvent });
        return;
      }

      // Configuración global del formulario
      if (el.hasAttribute('data-formprop')) {
        const prop = el.getAttribute('data-formprop');
        const val = el.type === 'checkbox' ? el.checked : el.value;
        FF.store.updateFormConfig(function (fc) { fc[prop] = val; }, { keepInspector: prop !== 'multiStep', recordHistory: isChangeEvent });
        return;
      }

      if (el.hasAttribute('data-step-rename')) {
        FF.store.renameStep(Number(el.getAttribute('data-step-rename')), el.value);
        return;
      }

      // Diseño: colores, tipografía, geometría y breakpoints
      if (el.hasAttribute('data-dcolor') || el.hasAttribute('data-dcolor-text')) {
        const key = el.getAttribute('data-dcolor') || el.getAttribute('data-dcolor-text');
        const val = el.value;
        // Sincronizar el par color/texto
        const peerSel = el.hasAttribute('data-dcolor') ? '[data-dcolor-text="' + key + '"]' : '[data-dcolor="' + key + '"]';
        const peer = body.querySelector(peerSel);
        if (peer && /^#[0-9a-fA-F]{6}$/.test(val)) peer.value = val;

        FF.store.updateDesign(function (d) { d.colors[key] = val; }, { keepInspector: true, recordHistory: isChangeEvent });
        // Actualizar medidor de contraste en vivo
        const ratio = FF.validation.getContrastRatio(FF.store.getState().project.design.colors.bg, FF.store.getState().project.design.colors.text);
        const meter = body.querySelector('.contrast-meter strong');
        if (meter && ratio !== null) {
          meter.textContent = ratio + ':1 (' + (ratio >= 7 ? 'AAA ✓' : (ratio >= 4.5 ? 'AA ✓' : 'Bajo ⚠')) + ')';
          meter.style.color = ratio >= 4.5 ? 'var(--ui-success)' : 'var(--ui-danger)';
        }
        return;
      }

      if (el.hasAttribute('data-dtypo')) {
        const key = el.getAttribute('data-dtypo');
        FF.store.updateDesign(function (d) { d.typography[key] = el.value; }, { keepInspector: true, recordHistory: isChangeEvent });
        return;
      }

      if (el.hasAttribute('data-dprop')) {
        const key = el.getAttribute('data-dprop');
        FF.store.updateDesign(function (d) { d[key] = el.type === 'number' ? Number(el.value) : el.value; }, { keepInspector: true, recordHistory: isChangeEvent });
        return;
      }

      if (el.hasAttribute('data-dbp')) {
        const key = el.getAttribute('data-dbp');
        FF.store.updateDesign(function (d) { d.breakpoints[key] = Number(el.value) || 576; }, { keepInspector: true, recordHistory: isChangeEvent });
        return;
      }

      // Envío
      if (el.hasAttribute('data-sprop')) {
        const key = el.getAttribute('data-sprop');
        FF.store.updateSubmitConfig(function (sc) { sc[key] = el.value; }, { keepInspector: key !== 'actionType', recordHistory: isChangeEvent });
      }
    }

    body.addEventListener('input', function (e) { handleInspectorInput(e, false); });
    body.addEventListener('change', function (e) { handleInspectorInput(e, true); });
  }

  const panels = {
    tools: ['designer-tools', 'switch-tools'],
    fields: ['panel-left', 'switch-fields'],
    inspector: ['panel-right', 'switch-inspector'],
    code: ['code-drawer', 'btn-toggle-code']
  };
  const layout = { tools: true, fields: true, inspector: true, code: true };
  let focused = false;

  function renderLayout() {
    const shell = document.getElementById('app-shell');
    shell.classList.toggle('canvas-only', focused);
    for (const [name, [panelId, buttonId]] of Object.entries(panels)) {
      const expanded = layout[name] && !focused;
      shell.classList.toggle('fold-' + name, !expanded);
      const button = document.getElementById(buttonId);
      button.setAttribute('aria-expanded', String(expanded));
      button.title = (expanded ? 'Plegar ' : 'Desplegar ') + document.getElementById(panelId).getAttribute('aria-label');
    }
    document.getElementById('focus-canvas').setAttribute('aria-pressed', String(focused));
    document.getElementById('code-toggle-chevron').textContent = layout.code && !focused ? '▾' : '▴';
  }

  function setPanel(name, expanded) {
    if (focused) {
      for (const key of Object.keys(layout)) layout[key] = false;
      focused = false;
    }
    if (name === 'tools' && !expanded) closeDrawers();
    layout[name] = expanded;
    renderLayout();
  }

  function bindWorkspace() {
    for (const [name, [, buttonId]] of Object.entries(panels)) {
      document.getElementById(buttonId).addEventListener('click', () => setPanel(name, focused || !layout[name]));
    }
    document.getElementById('focus-canvas').addEventListener('click', () => {
      closeDrawers();
      focused = !focused;
      renderLayout();
    });
    for (const side of ['left','right']) {
      const grip = document.getElementById('resize-' + side);
      const panel = document.getElementById('panel-' + side);
      const factor = side === 'left' ? 1 : -1;
      const property = side === 'left' ? '--ui-left-w' : '--ui-right-w';
      function resize(width) {
        const next = Math.round(Math.max(192, Math.min(innerWidth * 0.32, width)));
        document.getElementById('workspace').style.setProperty(property, next + 'px');
      }
      new ResizeObserver(() => {
        grip.setAttribute('aria-valuenow', String(panel.clientWidth));
        grip.setAttribute('aria-valuemax', String(Math.round(innerWidth * 0.32)));
      }).observe(panel);
      grip.addEventListener('keydown', e => {
        if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
        e.preventDefault();
        resize(panel.offsetWidth + (e.key === 'ArrowRight' ? 16 : -16) * factor);
      });
      grip.addEventListener('pointerdown', e => {
        if (e.button !== 0) return;
        e.preventDefault();
        grip.setPointerCapture(e.pointerId);
        const start = e.clientX, width = panel.offsetWidth;
        grip.onpointermove = event => resize(width + (event.clientX - start) * factor);
        grip.onlostpointercapture = () => { grip.onpointermove = null; };
      });
    }
    matchMedia('(max-width: 960px)').addEventListener('change', closeDrawers);
    renderLayout();
  }

  /** Vincula panel inferior de código y diagnóstico */
  function bindCodePanel() {
    document.querySelectorAll('[data-code-tab]').forEach(function (tab) {
      tab.addEventListener('click', function () {
        setPanel('code', true);
        FF.store.setCodeTab(tab.getAttribute('data-code-tab'));
      });
    });

    document.getElementById('chk-minify').addEventListener('change', function (e) {
      FF.store.setMinifyCode(e.target.checked);
    });

    document.getElementById('btn-copy-code').addEventListener('click', async function () {
      const tab = FF.store.getState().codeTab;
      if (tab === 'diagnostics') return;
      const ok = await FF.exporter.copyToClipboard(lastGenerated[tab] || '');
      toast(ok ? 'Código copiado al portapapeles' : 'No se pudo copiar automáticamente', ok ? 'success' : 'error');
    });

    document.getElementById('btn-download-current').addEventListener('click', function () {
      const st = FF.store.getState();
      if (st.codeTab === 'diagnostics') return;
      FF.exporter.exportFileByTab(st.project, st.codeTab, st.minifyCode);
      toast('Archivo descargado', 'success');
    });

    document.getElementById('btn-download-zip').addEventListener('click', async function () {
      const st = FF.store.getState();
      await FF.exporter.exportZip(st.project, st.minifyCode);
      toast('Paquete ZIP descargado', 'success');
    });

    // Saltar desde el panel de diagnóstico al campo con error
    document.getElementById('diagnostics-panel').addEventListener('click', function (e) {
      const btn = e.target.closest('[data-jump-field]');
      if (!btn) return;
      FF.store.selectField(btn.getAttribute('data-jump-field'), true);
      if (window.innerWidth <= 960) {
        document.getElementById('panel-right').classList.add('open');
        document.getElementById('drawer-backdrop').classList.remove('hidden');
      }
    });

    // Redimensionar panel de código arrastrando la barra superior
    const resizer = document.getElementById('code-resizer');
    const drawer = document.getElementById('code-drawer');
    resizer.addEventListener('mousedown', function (e) {
      e.preventDefault();
      const startY = e.clientY;
      const startH = drawer.getBoundingClientRect().height;
      function onMove(ev) {
        const nextH = Math.max(90, Math.min(window.innerHeight * 0.65, startH + (startY - ev.clientY)));
        drawer.style.height = nextH + 'px';
      }
      function onUp() {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
      }
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
    });
  }

  /** Renderiza y controla el modal de proyectos guardados */
  function renderProjectsModal() {
    const list = FF.store.getSavedProjects();
    const container = document.getElementById('projects-list');
    if (!list.length) {
      container.innerHTML = '<div class="inspector-empty">Aún no has guardado proyectos en tu biblioteca local.<br>Pulsa <strong>Guardar</strong> en la barra superior para añadir el proyecto actual.</div>';
      return;
    }
    container.innerHTML = list.map(function (p) {
      const dateStr = p.updatedAt ? new Date(p.updatedAt).toLocaleString('es-ES') : '';
      const count = (p.fields && p.fields.length) || 0;
      return '<div class="project-item">'
        + '<div><strong>' + (p.projectName || 'Sin título').replace(/</g, '&lt;') + '</strong>'
        + '<div class="project-item-meta">' + count + ' campos · Actualizado: ' + dateStr + '</div></div>'
        + '<div style="display:flex;gap:6px;">'
        + '<button type="button" class="btn-secondary" style="padding:5px 10px;font-size:12px;" data-load-proj="' + p.projectId + '">Abrir</button>'
        + '<button type="button" class="btn-ghost-xs" style="color:var(--ui-danger);" data-del-proj="' + p.projectId + '">Eliminar</button>'
        + '</div></div>';
    }).join('');
  }

  /** Abre la vista previa interactiva */
  function openInteractivePreview() {
    const logEl = document.getElementById('preview-console-log');
    logEl.innerHTML = '<div class="log-entry info">Vista previa lista. Interactúa con el formulario.</div>';
    function appendLog(msg, kind) {
      const div = document.createElement('div');
      div.className = 'log-entry ' + (kind || 'info');
      div.textContent = '[' + new Date().toLocaleTimeString('es-ES') + '] ' + msg;
      logEl.prepend(div);
    }
    FF.renderer.renderInteractivePreview(FF.store.getState().project, appendLog);
    openModal('modal-preview');
  }

  /** Vincula barra superior, modales, drawers responsive y atajos de teclado */
  function bindTopbarAndModals() {
    document.getElementById('project-name-input').addEventListener('input', function (e) {
      FF.store.setProjectName(e.target.value);
    });

    document.getElementById('btn-undo').addEventListener('click', function () {
      if (FF.store.undo()) toast('Cambio deshecho');
    });
    document.getElementById('btn-redo').addEventListener('click', function () {
      if (FF.store.redo()) toast('Cambio rehecho');
    });

    document.querySelectorAll('[data-viewport]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        FF.store.setViewport(btn.getAttribute('data-viewport'));
      });
    });

    document.getElementById('btn-validation-status').addEventListener('click', function () {
      setPanel('code', true);
      FF.store.setCodeTab('diagnostics');
    });

    document.getElementById('btn-save').addEventListener('click', function () {
      const ok = FF.store.saveProjectToLibrary(false);
      toast(ok ? 'Formulario guardado' : 'Error al guardar el formulario', ok ? 'success' : 'error');
    });

    document.getElementById('btn-projects').addEventListener('click', function () {
      renderProjectsModal();
      openModal('modal-projects');
    });

    document.getElementById('btn-new-project').addEventListener('click', function () {
      FF.store.resetBlank();
      closeModal('modal-projects');
      toast('Proyecto en blanco creado');
    });

    document.getElementById('btn-save-as-copy').addEventListener('click', function () {
      FF.store.saveProjectToLibrary(true);
      renderProjectsModal();
      toast('Copia guardada en proyectos', 'success');
    });

    document.getElementById('projects-list').addEventListener('click', function (e) {
      const loadBtn = e.target.closest('[data-load-proj]');
      if (loadBtn) {
        FF.store.loadProjectFromLibrary(loadBtn.getAttribute('data-load-proj'));
        closeModal('modal-projects');
        toast('Proyecto cargado', 'success');
        return;
      }
      const delBtn = e.target.closest('[data-del-proj]');
      if (delBtn) {
        FF.store.deleteProjectFromLibrary(delBtn.getAttribute('data-del-proj'));
        renderProjectsModal();
        toast('Proyecto eliminado');
      }
    });

    // Importar JSON
    const importInput = document.getElementById('import-json-input');
    document.getElementById('btn-import').addEventListener('click', function () { importInput.click(); });
    importInput.addEventListener('change', function () {
      const file = importInput.files && importInput.files[0];
      FF.exporter.importProjectJson(file, function (proj) {
        FF.store.importProject(proj);
        toast('Proyecto JSON importado correctamente', 'success');
      }, function (err) {
        toast(err, 'error');
      });
      importInput.value = '';
    });

    // Vista previa interactiva
    document.getElementById('btn-preview').addEventListener('click', openInteractivePreview);
    document.getElementById('btn-clear-preview-log').addEventListener('click', function () {
      document.getElementById('preview-console-log').innerHTML = '';
    });
    document.querySelectorAll('[data-preview-size]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const size = btn.getAttribute('data-preview-size');
        document.querySelectorAll('[data-preview-size]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        document.getElementById('interactive-preview-container').className = 'preview-frame-wrap size-' + size;
      });
    });

    // Modal Exportar
    document.getElementById('btn-export-modal').addEventListener('click', function () { openModal('modal-export'); });
    document.getElementById('exp-zip').addEventListener('click', async function () {
      const st = FF.store.getState();
      await FF.exporter.exportZip(st.project, st.minifyCode);
      toast('ZIP descargado con index.html, styles.css y script.js', 'success');
    });
    document.getElementById('exp-single').addEventListener('click', function () {
      const st = FF.store.getState();
      FF.exporter.exportSingleHtml(st.project, st.minifyCode);
      toast('HTML autocontenido descargado', 'success');
    });
    document.getElementById('exp-html').addEventListener('click', function () {
      const st = FF.store.getState();
      FF.exporter.exportFileByTab(st.project, 'html', st.minifyCode);
    });
    document.getElementById('exp-css').addEventListener('click', function () {
      const st = FF.store.getState();
      FF.exporter.exportFileByTab(st.project, 'css', st.minifyCode);
    });
    document.getElementById('exp-js').addEventListener('click', function () {
      const st = FF.store.getState();
      FF.exporter.exportFileByTab(st.project, 'js', st.minifyCode);
    });
    document.getElementById('exp-component').addEventListener('click', function () {
      const filename = document.getElementById('component-format').value;
      const files = FF.componentFiles(FF.store.getState().project);
      FF.exporter.downloadText(filename, files[filename]);
    });
    document.getElementById('exp-schema').addEventListener('click', function () {
      const filename = document.getElementById('schema-format').value;
      const files = FF.contractFiles(FF.store.getState().project);
      FF.exporter.downloadText(filename, files[filename], filename.endsWith('.json') ? 'application/json' : 'text/plain');
    });
    document.getElementById('exp-json').addEventListener('click', function () {
      FF.exporter.exportProjectJson(FF.store.getState().project);
      toast('Proyecto JSON exportado', 'success');
    });

    // Atajos de teclado modal
    document.getElementById('btn-shortcuts').addEventListener('click', function () { openModal('modal-shortcuts'); });

    // Cierre de modales
    document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () { closeModal(btn.getAttribute('data-close-modal')); });
    });
    document.querySelectorAll('.modal-overlay').forEach(function (overlay) {
      overlay.addEventListener('click', function (e) {
        if (e.target === overlay) overlay.classList.add('hidden');
      });
    });

    // Drawers móvil/tablet
    const backdrop = document.getElementById('drawer-backdrop');
    for (const side of ['left', 'right']) {
      const button = document.getElementById('btn-toggle-' + side);
      const panel = document.getElementById('panel-' + side);
      button.addEventListener('click', () => {
        const expand = !panel.classList.contains('open');
        closeDrawers();
        panel.classList.toggle('open', expand);
        button.setAttribute('aria-expanded', String(expand));
        backdrop.classList.toggle('hidden', !expand);
      });
    }
    backdrop.addEventListener('click', closeDrawers);

    // Atajos globales de teclado
    document.addEventListener('keydown', function (e) {
      const mod = e.ctrlKey || e.metaKey;
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag);

      if (e.key === 'Escape') {
        closeAllModals();
        closeDrawers();
        return;
      }

      if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault();
        FF.store.saveProjectToLibrary(false);
        toast('Proyecto guardado', 'success');
        return;
      }

      if (mod && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        openInteractivePreview();
        return;
      }

      if (typing) return;

      if (mod && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        if (FF.store.undo()) toast('Deshecho');
      } else if (mod && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
        e.preventDefault();
        if (FF.store.redo()) toast('Rehecho');
      } else if (mod && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        const sel = FF.store.getSelectedField();
        if (sel) { FF.store.duplicateField(sel.uid); toast('Campo duplicado'); }
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        const sel = FF.store.getSelectedField();
        if (sel) {
          e.preventDefault();
          FF.store.deleteField(sel.uid);
          toast('Campo eliminado');
        }
      }
    });
  }

  /** Arranque de FormForge */
  function init() {
    FF.store.subscribe(syncUI);
    FF.store.init();
    FF.renderer.renderLeftPanels('');
    bindLeftPanel();
    bindCanvas();
    bindInspector();
    bindWorkspace();
    bindCodePanel();
    bindTopbarAndModals();
    syncUI(FF.store.getState(), { type: 'all' });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
