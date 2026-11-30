/**
 * FormForge — Gestión de estado, historial Undo/Redo y persistencia localStorage (js/state.js)
 */
(function (global) {
  'use strict';

  const FF = (global.FormForge = global.FormForge || {});

  const STORAGE_CURRENT_KEY = 'formforge_current_project_v1';
  const STORAGE_PROJECTS_KEY = 'formforge_saved_projects_v1';
  const MAX_HISTORY = 50;

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function createDefaultDesign(themeId) {
    const preset = FF.THEME_PRESETS[themeId] || FF.THEME_PRESETS.modern;
    return {
      theme: preset.id,
      colors: deepClone(preset.colors),
      typography: deepClone(preset.typography),
      radius: preset.radius,
      shadow: preset.shadow,
      gap: preset.gap,
      borderWidth: preset.borderWidth,
      inputStyle: preset.inputStyle,
      labelLayout: preset.labelLayout,
      buttonVariant: preset.buttonVariant,
      buttonSize: preset.buttonSize,
      breakpoints: {
        tablet: 768,
        mobile: 576
      }
    };
  }

  function createDefaultSubmitConfig() {
    return {
      actionType: 'message', // 'message' | 'redirect' | 'fetch' | 'download_json' | 'custom_fn'
      successMessage: '¡Gracias! Tu formulario ha sido enviado correctamente.',
      redirectUrl: 'https://ejemplo.com/gracias',
      fetchUrl: '',
      fetchMethod: 'POST',
      fetchHeaders: '{"Content-Type": "application/json"}',
      customFnName: 'onFormForgeSubmit',
      customFnBody: 'console.log("Datos recibidos:", data);\nalert("Formulario enviado por " + (data.nombre || data.email || "usuario"));'
    };
  }

  function createBlankProject() {
    return {
      projectId: 'proj_' + Date.now().toString(36),
      projectName: 'Nuevo Formulario',
      updatedAt: new Date().toISOString(),
      formConfig: {
        title: 'Mi Formulario',
        description: 'Completa los siguientes campos.',
        formId: 'formforge-form',
        formName: 'formforgeForm',
        action: '',
        method: 'POST',
        classPrefix: 'ff',
        multiStep: false,
        progressStyle: 'bar'
      },
      design: createDefaultDesign('modern'),
      submitConfig: createDefaultSubmitConfig(),
      steps: [{ id: 'step_1', title: 'Paso 1' }],
      fields: []
    };
  }

  const state = {
    project: createBlankProject(),
    selectedFieldUid: null,
    activeStep: 0,
    viewport: 'desktop',
    rightTab: 'field',
    leftTab: 'fields',
    codeTab: 'html',
    minifyCode: false,
    dirty: false
  };

  const history = {
    past: [],
    future: []
  };

  const listeners = [];

  function subscribe(fn) {
    listeners.push(fn);
    return function unsubscribe() {
      const idx = listeners.indexOf(fn);
      if (idx !== -1) listeners.splice(idx, 1);
    };
  }

  function notify(meta) {
    const info = meta || { type: 'all' };
    listeners.forEach(function (fn) {
      try { fn(state, info); } catch (err) { console.error('[FormForge State]', err); }
    });
  }

  function snapshotProject() {
    return deepClone(state.project);
  }

  function pushHistory() {
    history.past.push(snapshotProject());
    if (history.past.length > MAX_HISTORY) {
      history.past.shift();
    }
    history.future = [];
  }

  function persistCurrent() {
    try {
      state.project.updatedAt = new Date().toISOString();
      FF.storage.setItem(STORAGE_CURRENT_KEY, JSON.stringify(state.project));
    } catch (e) {
      console.warn('No se pudo guardar en localStorage:', e);
    }
  }

  function loadInitialProject() {
    try {
      const raw = FF.storage.getItem(STORAGE_CURRENT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.fields)) {
          state.project = normalizeProject(parsed);
          return;
        }
      }
    } catch (e) {
      console.warn('Error cargando estado previo, usando plantilla inicial:', e);
    }
    // Primera visita: cargar plantilla de contacto para experiencia inmediata
    const tpl = FF.getTemplateById('contacto');
    if (tpl) {
      applyTemplateData(tpl, false);
    }
  }

  function normalizeProject(raw) {
    const base = createBlankProject();
    const merged = Object.assign({}, base, raw);
    merged.formConfig = Object.assign({}, base.formConfig, raw.formConfig || {});
    merged.design = Object.assign({}, base.design, raw.design || {});
    merged.design.colors = Object.assign({}, base.design.colors, (raw.design && raw.design.colors) || {});
    merged.design.typography = Object.assign({}, base.design.typography, (raw.design && raw.design.typography) || {});
    merged.design.breakpoints = Object.assign({}, base.design.breakpoints, (raw.design && raw.design.breakpoints) || {});
    merged.submitConfig = Object.assign({}, base.submitConfig, raw.submitConfig || {});
    merged.steps = Array.isArray(raw.steps) && raw.steps.length ? raw.steps : base.steps;
    merged.fields = Array.isArray(raw.fields)
      ? raw.fields.map(function (f) { return FF.createField(f.type || 'text', f); })
      : [];
    const groups = new Map(merged.fields.filter(FF.isContainer).map(group => [group.uid, group]));
    for (const field of merged.fields) {
      const group = groups.get(field.parentUid);
      if (!group || FF.isContainer(field)) delete field.parentUid;
      else field.step = group.step;
    }
    return merged;
  }

  function applyTemplateData(tpl, recordHistory) {
    if (recordHistory) pushHistory();
    const built = tpl.build();
    const base = createBlankProject();
    state.project = Object.assign({}, base, {
      projectName: built.projectName,
      formConfig: Object.assign({}, base.formConfig, built.formConfig),
      design: createDefaultDesign(tpl.theme || 'modern'),
      submitConfig: createDefaultSubmitConfig(),
      steps: built.steps || [{ id: 'step_1', title: 'Paso 1' }],
      fields: built.fields || []
    });
    state.activeStep = 0;
    state.selectedFieldUid = state.project.fields.length ? state.project.fields[0].uid : null;
    persistCurrent();
    notify({ type: 'all' });
  }

  /** Acciones sobre el proyecto y campos */
  const store = {
    getState: function () { return state; },
    subscribe: subscribe,
    init: loadInitialProject,
    createDefaultDesign: createDefaultDesign,
    normalizeProject: normalizeProject,

    canUndo: function () { return history.past.length > 0; },
    canRedo: function () { return history.future.length > 0; },

    undo: function () {
      if (!history.past.length) return false;
      history.future.push(snapshotProject());
      state.project = history.past.pop();
      if (state.activeStep >= state.project.steps.length) state.activeStep = 0;
      if (state.selectedFieldUid && !state.project.fields.some(function (f) { return f.uid === state.selectedFieldUid; })) {
        state.selectedFieldUid = null;
      }
      persistCurrent();
      notify({ type: 'all' });
      return true;
    },

    redo: function () {
      if (!history.future.length) return false;
      history.past.push(snapshotProject());
      state.project = history.future.pop();
      persistCurrent();
      notify({ type: 'all' });
      return true;
    },

    setProjectName: function (name) {
      state.project.projectName = name;
      persistCurrent();
      notify({ type: 'meta' });
    },

    loadTemplate: function (templateId) {
      const tpl = FF.getTemplateById(templateId);
      if (!tpl) return;
      applyTemplateData(tpl, true);
    },

    resetBlank: function () {
      pushHistory();
      state.project = createBlankProject();
      state.selectedFieldUid = null;
      state.activeStep = 0;
      persistCurrent();
      notify({ type: 'all' });
    },

    importProject: function (rawProject) {
      pushHistory();
      state.project = normalizeProject(rawProject);
      state.activeStep = 0;
      state.selectedFieldUid = state.project.fields.length ? state.project.fields[0].uid : null;
      persistCurrent();
      notify({ type: 'all' });
    },

    addField: function (type, insertIndex, parentUid) {
      pushHistory();
      const field = FF.createField(type, {
        step: state.project.formConfig.multiStep ? state.activeStep : 0
      });
      const group = parentUid === undefined ? store.getSelectedField() : state.project.fields.find(f => f.uid === parentUid);
      if (FF.isContainer(group) && !FF.isContainer(field)) {
        field.parentUid = group.uid;
        field.step = group.step;
      }
      if (typeof insertIndex === 'number' && insertIndex >= 0 && insertIndex <= state.project.fields.length) {
        state.project.fields.splice(insertIndex, 0, field);
      } else {
        state.project.fields.push(field);
      }
      state.selectedFieldUid = field.uid;
      state.rightTab = 'field';
      persistCurrent();
      notify({ type: 'all' });
      return field;
    },

    selectField: function (uid, switchToFieldTab) {
      state.selectedFieldUid = uid;
      if (switchToFieldTab && uid) state.rightTab = 'field';
      notify({ type: 'selection' });
    },

    getSelectedField: function () {
      if (!state.selectedFieldUid) return null;
      return state.project.fields.find(function (f) { return f.uid === state.selectedFieldUid; }) || null;
    },

    updateField: function (uid, mutatorFn, options) {
      const opts = options || {};
      const field = state.project.fields.find(function (f) { return f.uid === uid; });
      if (!field) return;
      if (opts.recordHistory !== false) pushHistory();
      const previousStep = field.step;
      mutatorFn(field);
      if (FF.isContainer(field)) {
        delete field.parentUid;
        for (const child of state.project.fields.filter(f => f.parentUid === uid)) child.step = field.step;
      } else {
        if (field.step !== previousStep) delete field.parentUid;
        for (const child of state.project.fields.filter(f => f.parentUid === uid)) delete child.parentUid;
      }
      persistCurrent();
      notify({ type: opts.keepInspector ? 'canvas_and_code' : 'all' });
    },

    duplicateField: function (uid) {
      const idx = state.project.fields.findIndex(function (f) { return f.uid === uid; });
      if (idx === -1) return null;
      pushHistory();
      const clone = deepClone(state.project.fields[idx]);
      clone.uid = FF.generateUid();
      if (clone.name) clone.name = clone.name + '_copia';
      if (clone.id) clone.id = clone.id + '_copia';
      const children = state.project.fields.filter(f => f.parentUid === uid).map(f => {
        const child = deepClone(f);
        child.uid = FF.generateUid();
        child.parentUid = clone.uid;
        if (child.id) child.id += '_copia';
        if (child.name) child.name += '_copia';
        return child;
      });
      state.project.fields.splice(idx + 1, 0, clone, ...children);
      state.selectedFieldUid = clone.uid;
      persistCurrent();
      notify({ type: 'all' });
      return clone;
    },

    deleteField: function (uid) {
      const idx = state.project.fields.findIndex(function (f) { return f.uid === uid; });
      if (idx === -1) return false;
      pushHistory();
      state.project.fields.splice(idx, 1);
      state.project.fields = state.project.fields.filter(f => f.parentUid !== uid);
      if (!store.getSelectedField()) {
        const next = state.project.fields[idx] || state.project.fields[idx - 1] || null;
        state.selectedFieldUid = next ? next.uid : null;
      }
      persistCurrent();
      notify({ type: 'all' });
      return true;
    },

    toggleHideField: function (uid) {
      const field = state.project.fields.find(function (f) { return f.uid === uid; });
      if (!field) return;
      pushHistory();
      field.hiddenInForm = !field.hiddenInForm;
      persistCurrent();
      notify({ type: 'all' });
    },

    moveField: function (uid, targetIndex) {
      const fromIndex = state.project.fields.findIndex(function (f) { return f.uid === uid; });
      if (fromIndex === -1) return;
      let toIndex = Math.max(0, Math.min(state.project.fields.length - 1, targetIndex));
      if (fromIndex === toIndex) return;
      pushHistory();
      const moved = state.project.fields.splice(fromIndex, 1)[0];
      state.project.fields.splice(toIndex, 0, moved);
      persistCurrent();
      notify({ type: 'all' });
    },

    assignGroup: function (uid, parentUid) {
      const fields = state.project.fields;
      const field = fields.find(f => f.uid === uid);
      const group = fields.find(f => f.uid === parentUid);
      if (!field || FF.isContainer(field) || (parentUid && !FF.isContainer(group))) return;
      if ((field.parentUid || '') === (parentUid || '')) return;
      store.updateField(uid, f => { f.parentUid = parentUid || ''; if (group) f.step = group.step; });
    },

    reorderFieldRelative: function (dragUid, targetUid, position) {
      if (dragUid === targetUid) return;
      const fromIdx = state.project.fields.findIndex(function (f) { return f.uid === dragUid; });
      if (fromIdx === -1) return;
      pushHistory();
      const item = state.project.fields.splice(fromIdx, 1)[0];
      let targetIdx = state.project.fields.findIndex(function (f) { return f.uid === targetUid; });
      if (!FF.isContainer(item) && targetIdx !== -1) item.parentUid = state.project.fields[targetIdx].parentUid || '';
      if (targetIdx === -1) {
        state.project.fields.push(item);
      } else {
        if (position === 'after') targetIdx += 1;
        state.project.fields.splice(targetIdx, 0, item);
      }
      persistCurrent();
      notify({ type: 'all' });
    },

    clearFields: function () {
      if (!state.project.fields.length) return;
      pushHistory();
      state.project.fields = [];
      state.selectedFieldUid = null;
      persistCurrent();
      notify({ type: 'all' });
    },

    updateFormConfig: function (mutatorFn, opts) {
      const o = opts || {};
      if (o.recordHistory !== false) pushHistory();
      mutatorFn(state.project.formConfig);
      if (state.project.formConfig.multiStep && state.project.steps.length < 2) {
        state.project.steps.push({ id: 'step_' + (state.project.steps.length + 1), title: 'Paso 2' });
      }
      persistCurrent();
      notify({ type: o.keepInspector ? 'canvas_and_code' : 'all' });
    },

    updateDesign: function (mutatorFn, opts) {
      const o = opts || {};
      if (o.recordHistory !== false) pushHistory();
      mutatorFn(state.project.design);
      persistCurrent();
      notify({ type: o.keepInspector ? 'canvas_and_code' : 'all' });
    },

    applyThemePreset: function (themeId) {
      pushHistory();
      const nextDesign = createDefaultDesign(themeId);
      nextDesign.breakpoints = deepClone(state.project.design.breakpoints);
      state.project.design = nextDesign;
      persistCurrent();
      notify({ type: 'all' });
    },

    updateSubmitConfig: function (mutatorFn, opts) {
      const o = opts || {};
      if (o.recordHistory !== false) pushHistory();
      mutatorFn(state.project.submitConfig);
      persistCurrent();
      notify({ type: o.keepInspector ? 'canvas_and_code' : 'all' });
    },

    /* Multipaso */
    setActiveStep: function (idx) {
      state.activeStep = Math.max(0, Math.min(state.project.steps.length - 1, idx));
      notify({ type: 'canvas_and_code' });
    },

    addStep: function () {
      pushHistory();
      const num = state.project.steps.length + 1;
      state.project.steps.push({ id: 'step_' + Date.now().toString(36), title: 'Paso ' + num });
      state.activeStep = state.project.steps.length - 1;
      persistCurrent();
      notify({ type: 'all' });
    },

    renameStep: function (idx, title) {
      if (!state.project.steps[idx]) return;
      state.project.steps[idx].title = title;
      persistCurrent();
      notify({ type: 'canvas_and_code' });
    },

    removeStep: function (idx) {
      if (state.project.steps.length <= 1) return;
      pushHistory();
      state.project.steps.splice(idx, 1);
      state.project.fields.forEach(function (f) {
        if (f.step === idx) f.step = Math.max(0, idx - 1);
        else if (f.step > idx) f.step -= 1;
      });
      if (state.activeStep >= state.project.steps.length) {
        state.activeStep = state.project.steps.length - 1;
      }
      persistCurrent();
      notify({ type: 'all' });
    },

    /* Preferencias de UI */
    setViewport: function (vp) {
      state.viewport = vp;
      notify({ type: 'ui' });
    },

    setRightTab: function (tab) {
      state.rightTab = tab;
      notify({ type: 'selection' });
    },

    setCodeTab: function (tab) {
      state.codeTab = tab;
      notify({ type: 'code' });
    },

    setMinifyCode: function (flag) {
      state.minifyCode = Boolean(flag);
      notify({ type: 'code' });
    },

    /* Biblioteca de proyectos guardados en localStorage */
    getSavedProjects: function () {
      try {
        const raw = FF.storage.getItem(STORAGE_PROJECTS_KEY);
        const list = raw ? JSON.parse(raw) : [];
        return Array.isArray(list) ? list : [];
      } catch (e) {
        return [];
      }
    },

    saveProjectToLibrary: function (asNewCopy) {
      const list = store.getSavedProjects();
      const copy = snapshotProject();
      if (asNewCopy) {
        copy.projectId = 'proj_' + Date.now().toString(36);
        copy.projectName = (copy.projectName || 'Formulario') + ' (Copia)';
      }
      copy.updatedAt = new Date().toISOString();
      const existingIdx = list.findIndex(function (p) { return p.projectId === copy.projectId; });
      if (existingIdx !== -1 && !asNewCopy) {
        list[existingIdx] = copy;
      } else {
        list.unshift(copy);
      }
      try {
        FF.storage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(list));
        persistCurrent();
        return true;
      } catch (e) {
        console.error('Error guardando proyecto:', e);
        return false;
      }
    },

    loadProjectFromLibrary: function (projectId) {
      const list = store.getSavedProjects();
      const found = list.find(function (p) { return p.projectId === projectId; });
      if (!found) return false;
      store.importProject(found);
      return true;
    },

    deleteProjectFromLibrary: function (projectId) {
      const list = store.getSavedProjects().filter(function (p) { return p.projectId !== projectId; });
      try {
        FF.storage.setItem(STORAGE_PROJECTS_KEY, JSON.stringify(list));
      } catch (e) {}
    }
  };

  FF.store = store;
})(window);
