/**
 * FormForge — Motor de renderizado del lienzo, inspector y vista previa (js/renderer.js)
 */
(function (global) {
  'use strict';

  global.FormForge ||= {};
  const FF = global.FormForge;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function hexToRgba(hex, alpha) {
    if (!hex) return 'rgba(79,70,229,' + alpha + ')';
    let clean = hex.replace('#', '');
    if (clean.length === 3) clean = clean.split('').map(function (c) { return c + c; }).join('');
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return 'rgba(79,70,229,' + alpha + ')';
    return 'rgba(' + parseInt(clean.slice(0, 2), 16) + ',' + parseInt(clean.slice(2, 4), 16) + ',' + parseInt(clean.slice(4, 6), 16) + ',' + alpha + ')';
  }

  function shadowCss(level) {
    switch (level) {
      case 'none': return 'none';
      case 'sm': return '0 2px 8px rgba(15, 23, 42, 0.07)';
      case 'lg': return '0 18px 40px rgba(15, 23, 42, 0.16)';
      default: return '0 8px 28px rgba(15, 23, 42, 0.09)';
    }
  }

  function buildDesignInlineVars(design) {
    const c = design.colors;
    const t = design.typography;
    return [
      '--ff-primary:' + c.primary,
      '--ff-secondary:' + c.secondary,
      '--ff-bg:' + c.bg,
      '--ff-input-bg:' + (c.inputBg || c.bg),
      '--ff-text:' + c.text,
      '--ff-muted:' + (c.muted || '#64748b'),
      '--ff-border:' + c.border,
      '--ff-error:' + c.error,
      '--ff-success:' + c.success,
      '--ff-focus:' + hexToRgba(c.focus || c.primary, 0.28),
      '--ff-font:' + t.fontFamily,
      '--ff-font-size:' + t.baseSize + 'px',
      '--ff-font-weight:' + t.fontWeight,
      '--ff-line-height:' + t.lineHeight,
      '--ff-letter-spacing:' + t.letterSpacing + 'em',
      '--ff-radius:' + design.radius + 'px',
      '--ff-border-width:' + design.borderWidth + 'px',
      '--ff-gap:' + design.gap + 'px',
      '--ff-shadow:' + shadowCss(design.shadow)
    ].join(';');
  }

  /** Renderiza la biblioteca izquierda (Campos y Plantillas) */
  function renderLeftPanels(filterText) {
    const query = (filterText || '').trim().toLowerCase();
    const fieldsContainer = document.getElementById('left-panel-fields');
    const templatesContainer = document.getElementById('left-panel-templates');

    let fieldsHtml = '';
    FF.FIELD_CATEGORIES.forEach(function (cat) {
      const matched = cat.items.filter(function (item) {
        return !query || item.label.toLowerCase().includes(query) || item.type.toLowerCase().includes(query);
      });
      if (!matched.length) return;
      fieldsHtml += '<div class="palette-category"><h3 class="palette-category-title">' + esc(cat.label) + '</h3><div class="palette-grid">';
      matched.forEach(function (item) {
        fieldsHtml += '<button type="button" class="palette-item" draggable="true" data-add-type="' + esc(item.type) + '" title="Clic o arrastra para añadir: ' + esc(item.label) + '">'
          + '<span class="palette-icon" aria-hidden="true">' + esc(item.icon) + '</span>'
          + '<span class="palette-label">' + esc(item.label) + '</span>'
          + '</button>';
      });
      fieldsHtml += '</div></div>';
    });
    fieldsContainer.innerHTML = fieldsHtml || '<div class="inspector-empty">No se encontraron campos para "' + esc(filterText) + '".</div>';

    let tplHtml = '';
    FF.TEMPLATES.forEach(function (tpl) {
      if (query && !tpl.name.toLowerCase().includes(query) && !tpl.description.toLowerCase().includes(query)) return;
      tplHtml += '<article class="template-card">'
        + '<div class="template-card-head"><h4>' + esc(tpl.name) + '</h4><span class="template-tag">' + esc(tpl.tag) + '</span></div>'
        + '<p>' + esc(tpl.description) + '</p>'
        + '<button type="button" class="btn-secondary" style="width:100%;padding:6px 10px;font-size:12px;" data-load-template="' + esc(tpl.id) + '">Usar plantilla</button>'
        + '</article>';
    });
    templatesContainer.innerHTML = tplHtml || '<div class="inspector-empty">Sin plantillas coincidentes.</div>';
  }

  /** Renderiza el control visual de un campo (usado tanto en el lienzo como en la vista previa interactiva) */
  function renderFieldVisualInner(field, design, isInteractive, contents = '') {
    const idPrefix = isInteractive ? 'prev_' : 'ed_';
    const id = esc(idPrefix + (field.id || field.uid));
    const name = esc(field.name || '');
    const reqMark = field.required ? ' <span class="ff-required">*</span>' : '';
    const tooltip = field.tooltip ? ' <span class="ff-tooltip-trigger" title="' + esc(field.tooltip) + '">?</span>' : '';
    const disAttr = field.disabled ? ' disabled' : '';
    const roAttr = field.readonly ? ' readonly' : '';
    const isIcon = design.labelLayout === 'icon';

    if (field.type === 'hidden') {
      if (isInteractive) {
        return '<input type="hidden" name="' + name + '" value="' + esc(field.defaultValue) + '">';
      }
      return '<div class="ff-hidden-placeholder">&lt;input type="hidden" name="' + name + '" value="' + esc(field.defaultValue) + '"&gt;</div>';
    }
    if (field.type === 'divider') return '<hr class="ff-divider">';
    if (field.type === 'heading') {
      const tag = ['h2', 'h3', 'h4'].includes(field.headingLevel) ? field.headingLevel : 'h3';
      return '<' + tag + ' class="ff-heading">' + esc(field.label) + '</' + tag + '>';
    }
    if (field.type === 'paragraph') return '<p class="ff-paragraph">' + esc(field.content || field.label) + '</p>';
    if (field.type === 'info') {
      return '<div class="ff-info-box ' + esc(field.infoVariant || 'info') + '">' + esc(field.content || field.label) + '</div>';
    }
    if (FF.isContainer(field)) {
      const inner = '<div class="ff-grid">' + contents + '</div>' + (isInteractive ? '' :
        '<div class="group-target" data-group-target="' + esc(field.uid) + '">Arrastra campos aquí o selecciona el grupo y pulsa un campo de la paleta.</div>');
      const help = field.helpText ? '<small class="ff-help">' + esc(field.helpText) + '</small>' : '';
      if (field.type === 'fieldset') return '<fieldset class="ff-fieldset"><legend>' + esc(field.legend || field.label) + '</legend>' + help + inner + '</fieldset>';
      return '<div class="ff-group-box" role="group" aria-label="' + esc(field.label) + '"><strong>' + esc(field.label) + '</strong>' + help + inner + '</div>';
    }
    if (FF.isButton(field.type)) {
      const v = field.buttonVariant || design.buttonVariant || 'primary';
      const s = field.buttonSize || design.buttonSize || 'md';
      const btnType = isInteractive ? field.type : 'button';
      return '<button type="' + esc(btnType) + '" class="ff-btn ff-btn-' + esc(v) + ' ff-btn-' + esc(s) + '"' + disAttr + '>' + esc(field.label) + '</button>';
    }

    if (field.type === 'checkbox') {
      const chk = field.defaultValue === 'true' || field.defaultValue === true ? ' checked' : '';
      return '<div class="ff-field"><label class="ff-choice-item" for="' + id + '"><input type="checkbox" id="' + id + '" name="' + name + '"' + chk + disAttr + '><span>' + esc(field.label) + reqMark + '</span></label>'
        + (field.helpText ? '<small class="ff-help">' + esc(field.helpText) + '</small>' : '')
        + (isInteractive ? '<div class="ff-error" data-err-for="' + name + '"></div>' : '') + '</div>';
    }

    if (field.type === 'toggle') {
      const chk = field.defaultValue === 'true' || field.defaultValue === true ? ' checked' : '';
      return '<div class="ff-field"><label class="ff-toggle" for="' + id + '"><input type="checkbox" role="switch" id="' + id + '" name="' + name + '"' + chk + disAttr + '><span class="ff-toggle-track"></span><span>' + esc(field.label) + reqMark + '</span></label>'
        + (field.helpText ? '<small class="ff-help">' + esc(field.helpText) + '</small>' : '')
        + (isInteractive ? '<div class="ff-error" data-err-for="' + name + '"></div>' : '') + '</div>';
    }

    if (field.type === 'radio' || field.type === 'checkbox-group') {
      const t = field.type === 'radio' ? 'radio' : 'checkbox';
      const items = (field.options || []).map(function (o, i) {
        const oid = id + '_' + i;
        return '<label class="ff-choice-item" for="' + oid + '"><input type="' + t + '" id="' + oid + '" name="' + name + '" value="' + esc(o.value) + '"' + (o.checked ? ' checked' : '') + disAttr + '><span>' + esc(o.label) + '</span></label>';
      }).join('');
      return '<div class="ff-field"><span class="ff-label">' + esc(field.label) + reqMark + tooltip + '</span><div class="ff-choice-group">' + items + '</div>'
        + (field.helpText ? '<small class="ff-help">' + esc(field.helpText) + '</small>' : '')
        + (isInteractive ? '<div class="ff-error" data-err-for="' + name + '"></div>' : '') + '</div>';
    }

    const labelHtml = '<label class="ff-label" for="' + id + '"><span class="ff-label-text">' + esc(field.label) + '</span>' + reqMark + tooltip + '</label>';
    let control = '';

    if (field.type === 'textarea') {
      control = '<textarea class="ff-control" id="' + id + '" name="' + name + '" rows="' + esc(field.rows || 4) + '" placeholder="' + esc(field.placeholder) + '"' + disAttr + roAttr + '>' + esc(field.defaultValue) + '</textarea>';
    } else if (field.type === 'select' || field.type === 'multiselect' || field.type === 'select-grouped') {
      const mult = field.type === 'multiselect' ? ' multiple' : '';
      let opts = '';
      if (field.type !== 'multiselect' && field.placeholder) {
        opts += '<option value="">' + esc(field.placeholder) + '</option>';
      }
      if (field.type === 'select-grouped') {
        const groups = {};
        (field.options || []).forEach(function (o) {
          const g = o.group || 'Otros';
          if (!groups[g]) groups[g] = [];
          groups[g].push(o);
        });
        Object.keys(groups).forEach(function (gName) {
          opts += '<optgroup label="' + esc(gName) + '">';
          groups[gName].forEach(function (o) {
            opts += '<option value="' + esc(o.value) + '"' + (o.checked || field.defaultValue === o.value ? ' selected' : '') + '>' + esc(o.label) + '</option>';
          });
          opts += '</optgroup>';
        });
      } else {
        (field.options || []).forEach(function (o) {
          opts += '<option value="' + esc(o.value) + '"' + (o.checked || field.defaultValue === o.value ? ' selected' : '') + '>' + esc(o.label) + '</option>';
        });
      }
      control = '<select class="ff-control" id="' + id + '" name="' + name + '"' + mult + disAttr + '>' + opts + '</select>';
    } else if (field.type === 'datalist') {
      const lid = id + '_dl';
      const opts = (field.options || []).map(function (o) { return '<option value="' + esc(o.value || o.label) + '"></option>'; }).join('');
      control = '<input type="text" class="ff-control" id="' + id + '" name="' + name + '" list="' + lid + '" placeholder="' + esc(field.placeholder) + '" value="' + esc(field.defaultValue) + '"' + disAttr + roAttr + '><datalist id="' + lid + '">' + opts + '</datalist>';
    } else if (field.type === 'range') {
      const minA = field.validation.min !== '' ? ' min="' + esc(field.validation.min) + '"' : ' min="0"';
      const maxA = field.validation.max !== '' ? ' max="' + esc(field.validation.max) + '"' : ' max="100"';
      const stepA = field.validation.stepVal !== '' ? ' step="' + esc(field.validation.stepVal) + '"' : '';
      const val = field.defaultValue || '50';
      control = '<div class="ff-range-wrap"><input type="range" class="ff-range" id="' + id + '" name="' + name + '" value="' + esc(val) + '"' + minA + maxA + stepA + disAttr + '><output class="ff-range-val">' + esc(val) + '</output></div>';
    } else if (field.type === 'file') {
      control = '<input type="file" class="ff-control" id="' + id + '" name="' + name + '"' + (field.accept ? ' accept="' + esc(field.accept) + '"' : '') + (field.multipleFiles ? ' multiple' : '') + disAttr + '>';
    } else {
      const iconStart = isIcon ? '<div class="ff-input-icon-wrap"><span class="ff-input-icon-prefix">' + esc(field.icon || '•') + '</span>' : '';
      const iconEnd = isIcon ? '</div>' : '';
      const iconCls = isIcon ? ' ff-has-prefix-icon' : '';
      control = iconStart + '<input type="' + esc(field.type) + '" class="ff-control' + iconCls + '" id="' + id + '" name="' + name + '" placeholder="' + esc(field.placeholder) + '" value="' + esc(field.defaultValue) + '"' + disAttr + roAttr + '>' + iconEnd;
    }

    const body = design.labelLayout === 'floating'
      ? '<div class="ff-floating-wrap">' + labelHtml + control + '</div>'
      : '<div class="ff-field-control-row">' + labelHtml + control + '</div>';

    return '<div class="ff-field">' + body
      + (field.helpText ? '<small class="ff-help">' + esc(field.helpText) + '</small>' : '')
      + (isInteractive ? '<div class="ff-error" data-err-for="' + name + '"></div>' : '')
      + '</div>';
  }

  /** Renderiza el lienzo principal del editor */
  function renderCanvas(state, issues) {
    const project = state.project;
    const fc = project.formConfig;
    const design = project.design;
    const dropzone = document.getElementById('canvas-dropzone');
    const stepsBar = document.getElementById('steps-bar');
    const stepsList = document.getElementById('steps-list');

    // Actualizar contadores y metadatos de la barra del lienzo
    document.getElementById('canvas-field-count').textContent = project.fields.length + (project.fields.length === 1 ? ' campo' : ' campos');
    const themePreset = FF.THEME_PRESETS[design.theme];
    document.getElementById('canvas-theme-label').textContent = 'Tema: ' + (themePreset ? themePreset.name : design.theme);
    document.getElementById('multistep-badge').textContent = fc.multiStep ? 'Sí (' + project.steps.length + ')' : 'No';

    // Barra de pasos multipaso
    if (fc.multiStep) {
      stepsBar.classList.remove('hidden');
      stepsList.innerHTML = project.steps.map(function (st, idx) {
        const count = project.fields.filter(function (f) { return (f.step || 0) === idx; }).length;
        return '<div class="step-pill' + (state.activeStep === idx ? ' active' : '') + '" data-select-step="' + idx + '">'
          + '<span>' + (idx + 1) + '. ' + esc(st.title) + ' (' + count + ')</span>'
          + (project.steps.length > 1 ? '<button type="button" class="step-pill-remove" data-remove-step="' + idx + '" title="Eliminar paso" aria-label="Eliminar paso">&times;</button>' : '')
          + '</div>';
      }).join('');
    } else {
      stepsBar.classList.add('hidden');
    }

    // Estado vacío
    if (!project.fields.length) {
      dropzone.innerHTML = '<div class="canvas-empty">'
        + '<div class="canvas-empty-icon"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="3"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg></div>'
        + '<h3>Tu lienzo está listo</h3>'
        + '<p>Arrastra campos desde el panel izquierdo, haz clic en cualquier tipo de campo o carga una plantilla prediseñada para empezar al instante.</p>'
        + '<div class="canvas-empty-actions">'
        + '<button type="button" class="btn-primary-sm" data-quick-add="text">+ Añadir campo de texto</button>'
        + '<button type="button" class="btn-ghost" data-load-template="contacto">Plantilla Contacto</button>'
        + '<button type="button" class="btn-ghost" data-load-template="multipaso">Plantilla Multipaso</button>'
        + '</div></div>';
      return;
    }

    const fieldErrors = {};
    (issues || []).forEach(function (iss) {
      if (iss.fieldUid && iss.severity === 'error') fieldErrors[iss.fieldUid] = true;
    });

    const visibleFields = fc.multiStep
      ? project.fields.filter(function (f) { return (f.step || 0) === state.activeStep; })
      : project.fields;

    const containerClasses = [
      'ff-form-container',
      'ff-theme-' + design.theme,
      'ff-input-' + design.inputStyle,
      'ff-labels-' + design.labelLayout
    ].join(' ');

    let stepperPreview = '';
    if (fc.multiStep && project.steps.length > 1) {
      const pct = Math.round(((state.activeStep + 1) / project.steps.length) * 100);
      stepperPreview = '<div class="ff-stepper"><div class="ff-stepper-steps">'
        + project.steps.map(function (st, i) {
          const cls = i === state.activeStep ? 'active' : (i < state.activeStep ? 'completed' : '');
          return '<div class="ff-stepper-item ' + cls + '"><span class="ff-stepper-num">' + (i + 1) + '</span><span>' + esc(st.title) + '</span></div>';
        }).join('')
        + '</div><div class="ff-progress-track"><div class="ff-progress-fill" style="width:' + pct + '%"></div></div></div>';
    }

    let gridHtml = '';
    if (!visibleFields.length) {
      gridHtml = '<div class="ff-col-100" style="text-align:center;padding:28px;border:1.5px dashed var(--ff-border);border-radius:8px;color:var(--ff-muted);">'
        + 'Este paso no tiene campos todavía. Haz clic o arrastra campos desde la izquierda para añadirlos aquí.'
        + '</div>';
    } else {
      gridHtml = FF.renderGrouped(visibleFields, function (field, contents) {
        const isSel = field.uid === state.selectedFieldUid;
        const badges = [];
        if (field.hiddenInForm) badges.push('<span class="mini-badge warn">Oculto</span>');
        if (field.condition && field.condition.enabled) badges.push('<span class="mini-badge">Condicional</span>');
        if (fieldErrors[field.uid]) badges.push('<span class="mini-badge err">Revisar config</span>');

        return '<div class="canvas-field-wrapper ff-col-' + esc(field.width || '100')
          + (isSel ? ' selected' : '')
          + (field.hiddenInForm ? ' is-hidden-field' : '')
          + '" draggable="true" data-field-uid="' + esc(field.uid) + '">'
          + '<div class="field-quick-bar" role="toolbar" aria-label="Acciones del campo">'
          + '<button type="button" class="quick-btn" data-action="up" data-uid="' + esc(field.uid) + '" title="Subir">↑</button>'
          + '<button type="button" class="quick-btn" data-action="down" data-uid="' + esc(field.uid) + '" title="Bajar">↓</button>'
          + '<button type="button" class="quick-btn" data-action="duplicate" data-uid="' + esc(field.uid) + '" title="Duplicar (Ctrl+D)">⧉</button>'
          + '<button type="button" class="quick-btn" data-action="hide" data-uid="' + esc(field.uid) + '" title="' + (field.hiddenInForm ? 'Mostrar en formulario' : 'Ocultar en formulario') + '">' + (field.hiddenInForm ? '👁' : '◌') + '</button>'
          + '<button type="button" class="quick-btn danger" data-action="delete" data-uid="' + esc(field.uid) + '" title="Eliminar">✕</button>'
          + '</div>'
          + (badges.length ? '<div class="field-badges-row">' + badges.join('') + '</div>' : '')
          + renderFieldVisualInner(field, design, false, contents)
          + '</div>';
      });
    }

    dropzone.innerHTML = '<div class="' + containerClasses + '" style="' + buildDesignInlineVars(design) + '">'
      + ((fc.title || fc.description) ? '<div class="ff-form-header">'
        + (fc.title ? '<h2 class="ff-form-title">' + esc(fc.title) + '</h2>' : '')
        + (fc.description ? '<p class="ff-form-desc">' + esc(fc.description) + '</p>' : '')
        + '</div>' : '')
      + stepperPreview
      + '<div class="ff-grid" id="canvas-grid">' + gridHtml + '</div>'
      + '</div>';
  }

  /** Renderiza el panel derecho (Inspector de Campo, Form, Diseño o Envío) */
  function renderInspector(state, filterText) {
    const container = document.getElementById('inspector-body');
    const tab = state.rightTab;
    const project = state.project;

    if (tab === 'field') {
      const field = FF.store.getSelectedField();
      if (!field) {
        container.innerHTML = '<div class="inspector-empty"><strong>Ningún campo seleccionado</strong><br><br>Haz clic en cualquier campo del lienzo para editar sus propiedades, validación, atributos ARIA y lógica condicional.</div>';
        return;
      }
      container.innerHTML = buildFieldInspectorHtml(field, project);
    } else if (tab === 'form') {
      container.innerHTML = buildFormInspectorHtml(project);
    } else if (tab === 'design') {
      container.innerHTML = buildDesignInspectorHtml(project.design);
    } else if (tab === 'submit') {
      container.innerHTML = buildSubmitInspectorHtml(project.submitConfig);
    }

    // Aplicar filtro de búsqueda dentro del inspector
    const q = (filterText || '').trim().toLowerCase();
    if (q) {
      container.querySelectorAll('.inspector-section').forEach(function (sec) {
        const match = sec.textContent.toLowerCase().includes(q);
        sec.style.display = match ? '' : 'none';
        if (match) sec.open = true;
      });
    }
  }

  function buildFieldInspectorHtml(field, project) {
    const isInput = FF.isInputField(field.type);
    const hasOpts = FF.hasOptions(field.type);
    const isBtn = FF.isButton(field.type);
    const otherFields = project.fields.filter(function (f) { return f.uid !== field.uid && f.name && FF.isInputField(f.type); });

    const allTypesOptions = FF.FIELD_CATEGORIES.map(function (cat) {
      return '<optgroup label="' + esc(cat.label) + '">'
        + cat.items.map(function (it) {
          return '<option value="' + esc(it.type) + '"' + (it.type === field.type ? ' selected' : '') + '>' + esc(it.label) + '</option>';
        }).join('')
        + '</optgroup>';
    }).join('');

    const widths = ['25', '33', '50', '66', '75', '100'];
    const widthPills = widths.map(function (w) {
      return '<button type="button" class="width-pill' + (String(field.width) === w ? ' active' : '') + '" data-field-width="' + w + '">' + w + '%</button>';
    }).join('');

    let html = '';

    // 1. Propiedades básicas
    html += '<details class="inspector-section" open><summary>Propiedades generales</summary><div class="inspector-section-body">'
      + '<div class="prop-row"><label>Tipo de campo</label><select class="prop-select" data-fprop="type">' + allTypesOptions + '</select></div>'
      + '<div class="prop-row"><label>Etiqueta / Texto</label><input type="text" class="prop-input" data-fprop="label" value="' + esc(field.label) + '"></div>'
      + '<div class="prop-row-2">'
      + (isInput ? '<div class="prop-row"><label>Atributo name *</label><input type="text" class="prop-input" data-fprop="name" value="' + esc(field.name) + '"></div>' : '<div></div>')
      + '<div class="prop-row"><label>Atributo ID *</label><input type="text" class="prop-input" data-fprop="id" value="' + esc(field.id) + '"></div>'
      + '</div>';

    if (!FF.isContainer(field)) {
      const groups = project.fields.filter(f => FF.isContainer(f) && f.step === field.step);
      if (groups.length) html += '<label class="prop-row">Grupo contenedor<select class="prop-select" data-parent-group><option value="">Fuera de un grupo</option>'
        + groups.map(g => '<option value="' + esc(g.uid) + '"' + (g.uid === field.parentUid ? ' selected' : '') + '>' + esc(g.type === 'fieldset' ? g.legend || g.label : g.label) + '</option>').join('')
        + '</select></label>';
    }
    if (field.type === 'paragraph' || field.type === 'info') {
      html += '<div class="prop-row"><label>Contenido del bloque</label><textarea class="prop-textarea" data-fprop="content">' + esc(field.content || field.label) + '</textarea></div>';
    }
    if (field.type === 'info') {
      html += '<div class="prop-row"><label>Estilo de aviso</label><select class="prop-select" data-fprop="infoVariant">'
        + '<option value="info"' + (field.infoVariant === 'info' ? ' selected' : '') + '>Informativo</option>'
        + '<option value="warning"' + (field.infoVariant === 'warning' ? ' selected' : '') + '>Advertencia</option>'
        + '<option value="success"' + (field.infoVariant === 'success' ? ' selected' : '') + '>Éxito</option>'
        + '</select></div>';
    }
    if (field.type === 'heading') {
      html += '<div class="prop-row"><label>Nivel de encabezado</label><select class="prop-select" data-fprop="headingLevel">'
        + '<option value="h2"' + (field.headingLevel === 'h2' ? ' selected' : '') + '>H2</option>'
        + '<option value="h3"' + (field.headingLevel === 'h3' ? ' selected' : '') + '>H3</option>'
        + '<option value="h4"' + (field.headingLevel === 'h4' ? ' selected' : '') + '>H4</option>'
        + '</select></div>';
    }
    if (field.type === 'fieldset') {
      html += '<div class="prop-row"><label>Leyenda (&lt;legend&gt;)</label><input type="text" class="prop-input" data-fprop="legend" value="' + esc(field.legend) + '"></div>';
    }
    if (isBtn) {
      html += '<div class="prop-row-2">'
        + '<div class="prop-row"><label>Variante</label><select class="prop-select" data-fprop="buttonVariant">'
        + '<option value="primary"' + (field.buttonVariant === 'primary' ? ' selected' : '') + '>Primario</option>'
        + '<option value="secondary"' + (field.buttonVariant === 'secondary' ? ' selected' : '') + '>Secundario</option>'
        + '<option value="ghost"' + (field.buttonVariant === 'ghost' ? ' selected' : '') + '>Fantasma</option>'
        + '<option value="destructive"' + (field.buttonVariant === 'destructive' ? ' selected' : '') + '>Destructivo</option>'
        + '</select></div>'
        + '<div class="prop-row"><label>Tamaño</label><select class="prop-select" data-fprop="buttonSize">'
        + '<option value="sm"' + (field.buttonSize === 'sm' ? ' selected' : '') + '>Pequeño</option>'
        + '<option value="md"' + (field.buttonSize === 'md' ? ' selected' : '') + '>Mediano</option>'
        + '<option value="lg"' + (field.buttonSize === 'lg' ? ' selected' : '') + '>Grande</option>'
        + '</select></div></div>';
    }
    if (isInput) {
      html += '<div class="prop-row"><label>Placeholder</label><input type="text" class="prop-input" data-fprop="placeholder" value="' + esc(field.placeholder) + '"></div>'
        + '<div class="prop-row"><label>Valor inicial por defecto</label><input type="text" class="prop-input" data-fprop="defaultValue" value="' + esc(field.defaultValue) + '"></div>'
        + '<div class="prop-row"><label>Texto de ayuda</label><input type="text" class="prop-input" data-fprop="helpText" value="' + esc(field.helpText) + '"></div>'
        + '<div class="prop-row"><label>Tooltip (?)</label><input type="text" class="prop-input" data-fprop="tooltip" value="' + esc(field.tooltip) + '"></div>'
        + '<div class="prop-row"><label>Mensaje de error personalizado</label><input type="text" class="prop-input" data-fprop="errorMessage" value="' + esc(field.errorMessage) + '"></div>';
      if (field.type === 'textarea') {
        html += '<div class="prop-row"><label>Filas visibles</label><input type="number" min="2" max="20" class="prop-input" data-fprop="rows" value="' + esc(field.rows || 4) + '"></div>';
      }
      if (field.type === 'file') {
        html += '<div class="prop-row"><label>Extensiones aceptadas (accept)</label><input type="text" class="prop-input" data-fprop="accept" placeholder=".pdf,.png,image/*" value="' + esc(field.accept) + '"></div>'
          + '<label class="prop-check"><input type="checkbox" data-fprop="multipleFiles"' + (field.multipleFiles ? ' checked' : '') + '> Permitir múltiples archivos</label>';
      }
    }
    html += '</div></details>';

    // 2. Disposición y estado
    html += '<details class="inspector-section" open><summary>Rejilla y comportamiento</summary><div class="inspector-section-body">'
      + '<div class="prop-row"><label>Ancho en rejilla</label><div class="width-pills">' + widthPills + '</div></div>';
    if (project.formConfig.multiStep) {
      html += '<div class="prop-row"><label>Paso asignado</label><select class="prop-select" data-fprop="step">'
        + project.steps.map(function (s, idx) {
          return '<option value="' + idx + '"' + ((field.step || 0) === idx ? ' selected' : '') + '>Paso ' + (idx + 1) + ': ' + esc(s.title) + '</option>';
        }).join('') + '</select></div>';
    }
    if (isInput) {
      html += '<label class="prop-check"><input type="checkbox" data-fprop="required"' + (field.required ? ' checked' : '') + '> Campo obligatorio (required)</label>'
        + '<label class="prop-check"><input type="checkbox" data-fprop="readonly"' + (field.readonly ? ' checked' : '') + '> Solo lectura (readonly)</label>';
    }
    html += '<label class="prop-check"><input type="checkbox" data-fprop="disabled"' + (field.disabled ? ' checked' : '') + '> Deshabilitado (disabled)</label>'
      + '<label class="prop-check"><input type="checkbox" data-fprop="hiddenInForm"' + (field.hiddenInForm ? ' checked' : '') + '> Ocultar este campo en el formulario</label>';
    if (isInput) {
      html += '<div class="prop-row"><label>Autocompletado (autocomplete)</label><input type="text" class="prop-input" data-fprop="autocomplete" placeholder="on, off, email, name, tel..." value="' + esc(field.autocomplete) + '"></div>';
    }
    html += '</div></details>';

    // 3. Editor de opciones (selects, radios, checkboxes, datalist)
    if (hasOpts) {
      const showGroup = field.type === 'select-grouped';
      const optsHtml = (field.options || []).map(function (opt, idx) {
        return '<div class="option-card">'
          + '<div class="option-card-row">'
          + '<input type="text" placeholder="Etiqueta" data-opt-idx="' + idx + '" data-opt-key="label" value="' + esc(opt.label) + '">'
          + '<input type="text" placeholder="Valor" data-opt-idx="' + idx + '" data-opt-key="value" value="' + esc(opt.value) + '">'
          + '<button type="button" class="quick-btn" data-opt-move="up" data-opt-idx="' + idx + '" title="Subir">↑</button>'
          + '<button type="button" class="quick-btn" data-opt-move="down" data-opt-idx="' + idx + '" title="Bajar">↓</button>'
          + '<button type="button" class="quick-btn danger" data-opt-del="' + idx + '" title="Eliminar">✕</button>'
          + '</div>'
          + (showGroup ? '<div class="option-card-row"><input type="text" placeholder="Grupo (optgroup)" data-opt-idx="' + idx + '" data-opt-key="group" value="' + esc(opt.group) + '"></div>' : '')
          + '<label class="prop-check" style="font-size:11px;"><input type="checkbox" data-opt-idx="' + idx + '" data-opt-key="checked"' + (opt.checked ? ' checked' : '') + '> Seleccionada por defecto</label>'
          + '</div>';
      }).join('');
      html += '<details class="inspector-section" open><summary>Opciones (' + (field.options || []).length + ')</summary><div class="inspector-section-body">'
        + '<div class="kv-list">' + optsHtml + '</div>'
        + '<button type="button" class="btn-ghost-xs" id="btn-add-option">+ Añadir opción</button>'
        + '</div></details>';
    }

    // 4. Validación
    if (isInput) {
      const v = field.validation || {};
      const matchOpts = '<option value="">Ninguno</option>' + otherFields.map(function (of) {
        return '<option value="' + esc(of.name) + '"' + (v.matchField === of.name ? ' selected' : '') + '>' + esc(of.label) + ' (' + esc(of.name) + ')</option>';
      }).join('');
      html += '<details class="inspector-section"><summary>Validación</summary><div class="inspector-section-body">'
        + '<div class="prop-row-2">'
        + '<div class="prop-row"><label>Longitud mín.</label><input type="number" min="0" class="prop-input" data-vprop="minLength" value="' + esc(v.minLength) + '"></div>'
        + '<div class="prop-row"><label>Longitud máx.</label><input type="number" min="0" class="prop-input" data-vprop="maxLength" value="' + esc(v.maxLength) + '"></div>'
        + '</div>'
        + '<div class="prop-row-2">'
        + '<div class="prop-row"><label>Valor mín.</label><input type="text" class="prop-input" data-vprop="min" value="' + esc(v.min) + '"></div>'
        + '<div class="prop-row"><label>Valor máx.</label><input type="text" class="prop-input" data-vprop="max" value="' + esc(v.max) + '"></div>'
        + '</div>'
        + '<div class="prop-row"><label>Paso (step)</label><input type="text" class="prop-input" data-vprop="stepVal" value="' + esc(v.stepVal) + '"></div>'
        + '<div class="prop-row"><label>Patrón Regex</label><input type="text" class="prop-input" data-vprop="pattern" placeholder="Ej: ^[A-Z0-9]{4,8}$" value="' + esc(v.pattern) + '"></div>'
        + '<label class="prop-check"><input type="checkbox" data-vprop="emailStrict"' + (v.emailStrict ? ' checked' : '') + '> Validar formato de correo electrónico</label>'
        + '<div class="prop-row"><label>Debe coincidir con campo</label><select class="prop-select" data-vprop="matchField">' + matchOpts + '</select></div>'
        + '<div class="prop-row"><label>Validación JS personalizada</label><textarea class="prop-textarea" data-vprop="customJs" placeholder="Ej: if (value === \'admin\') return \'No permitido\'; return true;">' + esc(v.customJs) + '</textarea><span class="prop-hint">Se ejecuta al usar el formulario exportado. Variables disponibles: <code>value</code> y <code>data</code>. Devuelve <code>true</code> o un mensaje de error.</span></div>'
        + '</div></details>';
    }

    // 5. Lógica condicional
    const cond = field.condition || {};
    const condFieldOpts = '<option value="">Selecciona campo...</option>' + otherFields.map(function (of) {
      return '<option value="' + esc(of.name) + '"' + (cond.fieldName === of.name ? ' selected' : '') + '>' + esc(of.label) + ' (' + esc(of.name) + ')</option>';
    }).join('');
    html += '<details class="inspector-section"' + (cond.enabled ? ' open' : '') + '><summary>Lógica condicional</summary><div class="inspector-section-body">'
      + '<label class="prop-check"><input type="checkbox" data-cprop="enabled"' + (cond.enabled ? ' checked' : '') + '> Mostrar este campo condicionalmente</label>'
      + '<div class="prop-row"><label>Si el campo</label><select class="prop-select" data-cprop="fieldName">' + condFieldOpts + '</select></div>'
      + '<div class="prop-row"><label>Operador</label><select class="prop-select" data-cprop="operator">'
      + '<option value="equals"' + (cond.operator === 'equals' ? ' selected' : '') + '>Es igual a</option>'
      + '<option value="not_equals"' + (cond.operator === 'not_equals' ? ' selected' : '') + '>No es igual a</option>'
      + '<option value="contains"' + (cond.operator === 'contains' ? ' selected' : '') + '>Contiene</option>'
      + '<option value="empty"' + (cond.operator === 'empty' ? ' selected' : '') + '>Está vacío</option>'
      + '<option value="not_empty"' + (cond.operator === 'not_empty' ? ' selected' : '') + '>No está vacío</option>'
      + '</select></div>'
      + '<div class="prop-row"><label>Valor esperado</label><input type="text" class="prop-input" data-cprop="value" value="' + esc(cond.value) + '"></div>'
      + '</div></details>';

    // 6. Clases CSS, data-* y ARIA
    const dataRows = (field.dataAttrs || []).map(function (a, i) {
      return '<div class="kv-row"><input type="text" placeholder="clave" data-attr-type="dataAttrs" data-attr-idx="' + i + '" data-attr-key="key" value="' + esc(a.key) + '">'
        + '<input type="text" placeholder="valor" data-attr-type="dataAttrs" data-attr-idx="' + i + '" data-attr-key="value" value="' + esc(a.value) + '">'
        + '<button type="button" class="quick-btn danger" data-attr-del="dataAttrs" data-attr-idx="' + i + '">✕</button></div>';
    }).join('');

    const ariaRows = (field.ariaAttrs || []).map(function (a, i) {
      return '<div class="kv-row"><input type="text" placeholder="label, live..." data-attr-type="ariaAttrs" data-attr-idx="' + i + '" data-attr-key="key" value="' + esc(a.key) + '">'
        + '<input type="text" placeholder="valor" data-attr-type="ariaAttrs" data-attr-idx="' + i + '" data-attr-key="value" value="' + esc(a.value) + '">'
        + '<button type="button" class="quick-btn danger" data-attr-del="ariaAttrs" data-attr-idx="' + i + '">✕</button></div>';
    }).join('');

    html += '<details class="inspector-section"><summary>CSS, data-* y ARIA</summary><div class="inspector-section-body">'
      + '<div class="prop-row"><label>Clases CSS personalizadas</label><input type="text" class="prop-input" data-fprop="customClass" placeholder="mi-clase otra-clase" value="' + esc(field.customClass) + '"></div>'
      + '<div class="prop-row"><label>Atributos data-*</label><div class="kv-list">' + dataRows + '</div><button type="button" class="btn-ghost-xs" data-attr-add="dataAttrs">+ Añadir data-*</button></div>'
      + '<div class="prop-row"><label>Atributos ARIA (aria-*)</label><div class="kv-list">' + ariaRows + '</div><button type="button" class="btn-ghost-xs" data-attr-add="ariaAttrs">+ Añadir aria-*</button></div>'
      + '</div></details>';

    return html;
  }

  function buildFormInspectorHtml(project) {
    const fc = project.formConfig;
    const stepsEditor = project.steps.map(function (st, idx) {
      return '<div class="kv-row"><input type="text" data-step-rename="' + idx + '" value="' + esc(st.title) + '">'
        + (project.steps.length > 1 ? '<button type="button" class="quick-btn danger" data-remove-step="' + idx + '">✕</button>' : '')
        + '</div>';
    }).join('');

    return '<details class="inspector-section" open><summary>Ajustes del formulario</summary><div class="inspector-section-body">'
      + '<div class="prop-row"><label>Título del formulario</label><input type="text" class="prop-input" data-formprop="title" value="' + esc(fc.title) + '"></div>'
      + '<div class="prop-row"><label>Descripción / Subtítulo</label><textarea class="prop-textarea" style="font-family:inherit;" data-formprop="description">' + esc(fc.description) + '</textarea></div>'
      + '<div class="prop-row-2">'
      + '<div class="prop-row"><label>ID del &lt;form&gt;</label><input type="text" class="prop-input" data-formprop="formId" value="' + esc(fc.formId) + '"></div>'
      + '<div class="prop-row"><label>Atributo name</label><input type="text" class="prop-input" data-formprop="formName" value="' + esc(fc.formName) + '"></div>'
      + '</div>'
      + '<div class="prop-row-2">'
      + '<div class="prop-row"><label>Método HTTP</label><select class="prop-select" data-formprop="method"><option value="POST"' + (fc.method === 'POST' ? ' selected' : '') + '>POST</option><option value="GET"' + (fc.method === 'GET' ? ' selected' : '') + '>GET</option></select></div>'
      + '<div class="prop-row"><label>Prefijo clases CSS</label><input type="text" class="prop-input" data-formprop="classPrefix" value="' + esc(fc.classPrefix) + '"></div>'
      + '</div>'
      + '<div class="prop-row"><label>Atributo action (opcional)</label><input type="text" class="prop-input" data-formprop="action" placeholder="/api/contacto" value="' + esc(fc.action) + '"></div>'
      + '</div></details>'
      + '<details class="inspector-section" open><summary>Formulario multipaso</summary><div class="inspector-section-body">'
      + '<label class="prop-check"><input type="checkbox" data-formprop="multiStep"' + (fc.multiStep ? ' checked' : '') + '> Activar navegación por pasos</label>'
      + (fc.multiStep ? '<div class="prop-row"><label>Pasos configurados</label><div class="kv-list">' + stepsEditor + '</div><button type="button" class="btn-ghost-xs" id="btn-inspector-add-step">+ Añadir paso</button></div>' : '')
      + '</div></details>';
  }

  function colorRow(label, key, val) {
    return '<div class="prop-row"><label>' + label + '</label><div class="color-input-wrap">'
      + '<input type="color" data-dcolor="' + key + '" value="' + esc(val) + '">'
      + '<input type="text" class="prop-input" data-dcolor-text="' + key + '" value="' + esc(val) + '">'
      + '</div></div>';
  }

  function buildDesignInspectorHtml(design) {
    const c = design.colors;
    const t = design.typography;
    const ratio = FF.validation.getContrastRatio(c.bg, c.text);
    const wcagBadge = ratio >= 7 ? 'AAA ✓' : (ratio >= 4.5 ? 'AA ✓' : 'Bajo ⚠');
    const wcagColor = ratio >= 4.5 ? 'var(--ui-success)' : 'var(--ui-danger)';

    const themeCards = Object.keys(FF.THEME_PRESETS).map(function (key) {
      const tp = FF.THEME_PRESETS[key];
      return '<button type="button" class="theme-card-btn' + (design.theme === key ? ' active' : '') + '" data-apply-theme="' + key + '">'
        + '<div class="theme-swatches">'
        + '<span class="theme-swatch" style="background:' + tp.colors.bg + '"></span>'
        + '<span class="theme-swatch" style="background:' + tp.colors.primary + '"></span>'
        + '<span class="theme-swatch" style="background:' + tp.colors.text + '"></span>'
        + '</div><span class="theme-card-name">' + esc(tp.name) + '</span></button>';
    }).join('');

    const fonts = [
      { label: 'Inter / Sistema', val: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' },
      { label: 'Roboto', val: 'Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' },
      { label: 'System UI', val: 'system-ui, -apple-system, "Segoe UI", sans-serif' },
      { label: 'Georgia (Serif)', val: 'Georgia, "Times New Roman", serif' },
      { label: 'Monospace', val: '"JetBrains Mono", ui-monospace, monospace' }
    ];
    const fontOpts = fonts.map(function (f) {
      return '<option value="' + esc(f.val) + '"' + (t.fontFamily === f.val ? ' selected' : '') + '>' + f.label + '</option>';
    }).join('');

    return '<details class="inspector-section" open><summary>Temas predefinidos</summary><div class="inspector-section-body">'
      + '<div class="theme-grid">' + themeCards + '</div>'
      + '<div class="contrast-meter"><span>Contraste texto / fondo</span><strong style="color:' + wcagColor + '">' + (ratio || '?') + ':1 (' + wcagBadge + ')</strong></div>'
      + '</div></details>'

      + '<details class="inspector-section" open><summary>Paleta de colores</summary><div class="inspector-section-body">'
      + '<div class="prop-row-2">' + colorRow('Primario', 'primary', c.primary) + colorRow('Secundario', 'secondary', c.secondary) + '</div>'
      + '<div class="prop-row-2">' + colorRow('Fondo form', 'bg', c.bg) + colorRow('Fondo input', 'inputBg', c.inputBg || c.bg) + '</div>'
      + '<div class="prop-row-2">' + colorRow('Texto', 'text', c.text) + colorRow('Borde', 'border', c.border) + '</div>'
      + '<div class="prop-row-2">' + colorRow('Error', 'error', c.error) + colorRow('Éxito', 'success', c.success) + '</div>'
      + colorRow('Anillo de foco', 'focus', c.focus || c.primary)
      + '</div></details>'

      + '<details class="inspector-section"><summary>Tipografía</summary><div class="inspector-section-body">'
      + '<div class="prop-row"><label>Familia tipográfica</label><select class="prop-select" data-dtypo="fontFamily">' + fontOpts + '</select></div>'
      + '<div class="prop-row-2">'
      + '<div class="prop-row"><label>Tamaño base (px)</label><input type="number" min="12" max="22" class="prop-input" data-dtypo="baseSize" value="' + esc(t.baseSize) + '"></div>'
      + '<div class="prop-row"><label>Peso</label><select class="prop-select" data-dtypo="fontWeight">'
      + '<option value="400"' + (String(t.fontWeight) === '400' ? ' selected' : '') + '>400 Regular</option>'
      + '<option value="500"' + (String(t.fontWeight) === '500' ? ' selected' : '') + '>500 Medium</option>'
      + '<option value="600"' + (String(t.fontWeight) === '600' ? ' selected' : '') + '>600 SemiBold</option>'
      + '</select></div></div>'
      + '<div class="prop-row-2">'
      + '<div class="prop-row"><label>Interlineado</label><input type="number" step="0.1" min="1.1" max="2.2" class="prop-input" data-dtypo="lineHeight" value="' + esc(t.lineHeight) + '"></div>'
      + '<div class="prop-row"><label>Espaciado letras (em)</label><input type="number" step="0.01" min="-0.05" max="0.2" class="prop-input" data-dtypo="letterSpacing" value="' + esc(t.letterSpacing) + '"></div>'
      + '</div></div></details>'

      + '<details class="inspector-section"><summary>Bordes, inputs y etiquetas</summary><div class="inspector-section-body">'
      + '<div class="prop-row-2">'
      + '<div class="prop-row"><label>Radio bordes (px)</label><input type="number" min="0" max="28" class="prop-input" data-dprop="radius" value="' + esc(design.radius) + '"></div>'
      + '<div class="prop-row"><label>Grosor borde (px)</label><input type="number" min="0" max="5" class="prop-input" data-dprop="borderWidth" value="' + esc(design.borderWidth) + '"></div>'
      + '</div>'
      + '<div class="prop-row-2">'
      + '<div class="prop-row"><label>Espaciado campos (px)</label><input type="number" min="6" max="36" class="prop-input" data-dprop="gap" value="' + esc(design.gap) + '"></div>'
      + '<div class="prop-row"><label>Sombra</label><select class="prop-select" data-dprop="shadow">'
      + '<option value="none"' + (design.shadow === 'none' ? ' selected' : '') + '>Sin sombra</option>'
      + '<option value="sm"' + (design.shadow === 'sm' ? ' selected' : '') + '>Suave</option>'
      + '<option value="md"' + (design.shadow === 'md' ? ' selected' : '') + '>Media</option>'
      + '<option value="lg"' + (design.shadow === 'lg' ? ' selected' : '') + '>Elevada</option>'
      + '</select></div></div>'
      + '<div class="prop-row-2">'
      + '<div class="prop-row"><label>Estilo de inputs</label><select class="prop-select" data-dprop="inputStyle">'
      + '<option value="default"' + (design.inputStyle === 'default' ? ' selected' : '') + '>Contorno</option>'
      + '<option value="filled"' + (design.inputStyle === 'filled' ? ' selected' : '') + '>Relleno</option>'
      + '<option value="underlined"' + (design.inputStyle === 'underlined' ? ' selected' : '') + '>Subrayado</option>'
      + '<option value="pill"' + (design.inputStyle === 'pill' ? ' selected' : '') + '>Píldora</option>'
      + '</select></div>'
      + '<div class="prop-row"><label>Diseño de etiquetas</label><select class="prop-select" data-dprop="labelLayout">'
      + '<option value="top"' + (design.labelLayout === 'top' ? ' selected' : '') + '>Arriba</option>'
      + '<option value="left"' + (design.labelLayout === 'left' ? ' selected' : '') + '>Izquierda</option>'
      + '<option value="floating"' + (design.labelLayout === 'floating' ? ' selected' : '') + '>Flotante</option>'
      + '<option value="icon"' + (design.labelLayout === 'icon' ? ' selected' : '') + '>Solo icono</option>'
      + '</select></div></div>'
      + '<div class="prop-row-2">'
      + '<div class="prop-row"><label>Botón por defecto</label><select class="prop-select" data-dprop="buttonVariant">'
      + '<option value="primary"' + (design.buttonVariant === 'primary' ? ' selected' : '') + '>Primario</option>'
      + '<option value="secondary"' + (design.buttonVariant === 'secondary' ? ' selected' : '') + '>Secundario</option>'
      + '<option value="ghost"' + (design.buttonVariant === 'ghost' ? ' selected' : '') + '>Fantasma</option>'
      + '<option value="destructive"' + (design.buttonVariant === 'destructive' ? ' selected' : '') + '>Destructivo</option>'
      + '</select></div>'
      + '<div class="prop-row"><label>Tamaño botón</label><select class="prop-select" data-dprop="buttonSize">'
      + '<option value="sm"' + (design.buttonSize === 'sm' ? ' selected' : '') + '>Pequeño</option>'
      + '<option value="md"' + (design.buttonSize === 'md' ? ' selected' : '') + '>Mediano</option>'
      + '<option value="lg"' + (design.buttonSize === 'lg' ? ' selected' : '') + '>Grande</option>'
      + '</select></div></div>'
      + '</div></details>'

      + '<details class="inspector-section"><summary>Breakpoints responsive</summary><div class="inspector-section-body">'
      + '<div class="prop-row-2">'
      + '<div class="prop-row"><label>Tablet (px)</label><input type="number" min="480" max="1200" class="prop-input" data-dbp="tablet" value="' + esc((design.breakpoints && design.breakpoints.tablet) || 768) + '"></div>'
      + '<div class="prop-row"><label>Móvil (px)</label><input type="number" min="320" max="768" class="prop-input" data-dbp="mobile" value="' + esc((design.breakpoints && design.breakpoints.mobile) || 576) + '"></div>'
      + '</div></div></details>';
  }

  function buildSubmitInspectorHtml(sc) {
    let extra = '';
    if (sc.actionType === 'redirect') {
      extra = '<div class="prop-row"><label>URL de redirección</label><input type="url" class="prop-input" data-sprop="redirectUrl" placeholder="https://tusitio.com/gracias" value="' + esc(sc.redirectUrl) + '"></div>';
    } else if (sc.actionType === 'fetch') {
      extra = '<div class="prop-row"><label>Endpoint URL</label><input type="url" class="prop-input" data-sprop="fetchUrl" placeholder="https://api.tusitio.com/forms" value="' + esc(sc.fetchUrl) + '"></div>'
        + '<div class="prop-row"><label>Método HTTP</label><select class="prop-select" data-sprop="fetchMethod">'
        + '<option value="POST"' + (sc.fetchMethod === 'POST' ? ' selected' : '') + '>POST</option>'
        + '<option value="PUT"' + (sc.fetchMethod === 'PUT' ? ' selected' : '') + '>PUT</option>'
        + '<option value="PATCH"' + (sc.fetchMethod === 'PATCH' ? ' selected' : '') + '>PATCH</option>'
        + '</select></div>'
        + '<div class="prop-row"><label>Cabeceras JSON</label><textarea class="prop-textarea" data-sprop="fetchHeaders">' + esc(sc.fetchHeaders) + '</textarea></div>';
    } else if (sc.actionType === 'custom_fn') {
      extra = '<div class="prop-row"><label>Nombre de función global</label><input type="text" class="prop-input" data-sprop="customFnName" value="' + esc(sc.customFnName) + '"></div>'
        + '<div class="prop-row"><label>Cuerpo alternativo (si no existe global)</label><textarea class="prop-textarea" data-sprop="customFnBody">' + esc(sc.customFnBody) + '</textarea></div>';
    }

    return '<details class="inspector-section" open><summary>Acción al enviar</summary><div class="inspector-section-body">'
      + '<div class="prop-row"><label>Tipo de acción</label><select class="prop-select" data-sprop="actionType">'
      + '<option value="message"' + (sc.actionType === 'message' ? ' selected' : '') + '>Mostrar mensaje de éxito</option>'
      + '<option value="redirect"' + (sc.actionType === 'redirect' ? ' selected' : '') + '>Redirigir a una URL</option>'
      + '<option value="fetch"' + (sc.actionType === 'fetch' ? ' selected' : '') + '>Enviar por fetch() a endpoint</option>'
      + '<option value="download_json"' + (sc.actionType === 'download_json' ? ' selected' : '') + '>Descargar respuestas como JSON</option>'
      + '<option value="custom_fn"' + (sc.actionType === 'custom_fn' ? ' selected' : '') + '>Ejecutar función JS personalizada</option>'
      + '</select></div>'
      + '<div class="prop-row"><label>Mensaje de éxito</label><input type="text" class="prop-input" data-sprop="successMessage" value="' + esc(sc.successMessage) + '"></div>'
      + extra
      + '</div></details>';
  }

  /** Renderiza el panel de código con resaltado ligero y estadísticas */
  function highlightSyntax(code, lang) {
    let safe = esc(code);
    if (lang === 'html' || lang === 'single') {
      safe = safe
        .replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="tok-comm">$1</span>')
        .replace(/(&lt;\/?[a-zA-Z0-9-]+)/g, '<span class="tok-tag">$1</span>')
        .replace(/([a-zA-Z0-9-:]+)(=)(&quot;[^&]*?&quot;)/g, '<span class="tok-attr">$1</span>$2<span class="tok-str">$3</span>');
    } else if (lang === 'css') {
      safe = safe
        .replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="tok-comm">$1</span>')
        .replace(/(--[a-zA-Z0-9-]+|[a-z-]+)(?=\s*:)/g, '<span class="tok-prop">$1</span>');
    } else if (lang === 'js') {
      safe = safe
        .replace(/(\/\*[\s\S]*?\*\/|\/\/.*$)/gm, '<span class="tok-comm">$1</span>')
        .replace(/\b(const|let|var|function|return|if|else|forEach|new|try|catch|true|false|null)\b/g, '<span class="tok-kw">$1</span>');
    }
    return safe;
  }

  function renderCodePanel(state, generated, issues) {
    const codeViewer = document.getElementById('code-viewer');
    const codeOutput = document.getElementById('code-output');
    const diagPanel = document.getElementById('diagnostics-panel');
    const statsEl = document.getElementById('code-stats');
    const diagBadge = document.getElementById('diagnostics-badge');
    const pillDot = document.querySelector('#btn-validation-status .status-dot');
    const pillText = document.getElementById('validation-status-text');

    const errors = issues.filter(function (i) { return i.severity === 'error'; });
    const warnings = issues.filter(function (i) { return i.severity === 'warning'; });

    if (errors.length) {
      diagBadge.textContent = String(errors.length);
      diagBadge.classList.remove('hidden');
      pillDot.className = 'status-dot err';
      pillText.textContent = errors.length + (errors.length === 1 ? ' error de config.' : ' errores de config.');
    } else if (warnings.length) {
      diagBadge.textContent = String(warnings.length);
      diagBadge.classList.remove('hidden');
      pillDot.className = 'status-dot warn';
      pillText.textContent = warnings.length + (warnings.length === 1 ? ' aviso' : ' avisos');
    } else {
      diagBadge.classList.add('hidden');
      pillDot.className = 'status-dot ok';
      pillText.textContent = 'Configuración válida';
    }

    if (state.codeTab === 'diagnostics') {
      codeOutput.classList.add('hidden');
      diagPanel.classList.remove('hidden');
      if (!issues.length) {
        diagPanel.innerHTML = '<div class="diag-ok">Todo correcto: no se detectaron errores ni advertencias de configuración o accesibilidad.</div>';
      } else {
        diagPanel.innerHTML = issues.map(function (iss) {
          return '<div class="diag-item ' + esc(iss.severity) + '"><div><strong>' + (iss.severity === 'error' ? 'Error' : 'Aviso') + ':</strong> ' + esc(iss.message) + '</div>'
            + (iss.fieldUid ? '<button type="button" class="btn-ghost-xs" data-jump-field="' + esc(iss.fieldUid) + '">Ir al campo</button>' : '')
            + '</div>';
        }).join('');
      }
      statsEl.textContent = issues.length + ' hallazgos';
      return;
    }

    codeOutput.classList.remove('hidden');
    diagPanel.classList.add('hidden');

    const activeCode = generated[state.codeTab] || '';
    const lines = activeCode ? activeCode.split('\n').length : 0;
    const kb = (new Blob([activeCode]).size / 1024).toFixed(1);
    statsEl.textContent = lines + ' líneas · ' + kb + ' KB';

    // Para archivos muy grandes en modo minificado, evitar regex pesadas
    if (activeCode.length > 60000) {
      codeViewer.textContent = activeCode;
    } else {
      codeViewer.innerHTML = highlightSyntax(activeCode, state.codeTab);
    }
  }

  /** Monta la vista previa 100% interactiva dentro del modal */
  function renderInteractivePreview(project, logFn) {
    const container = document.getElementById('interactive-preview-container');
    const fc = project.formConfig;
    const design = project.design;
    const steps = project.steps || [{ id: 'step_1', title: 'Paso 1' }];
    const activeFields = project.fields.filter(function (f) { return !f.hiddenInForm; });
    const isMulti = fc.multiStep && steps.length > 1;
    let currentStep = 0;

    const formCls = 'ff-form-container ff-theme-' + design.theme + ' ff-input-' + design.inputStyle + ' ff-labels-' + design.labelLayout;

    let bodyHtml = '';
    if (isMulti) {
      bodyHtml += '<div class="ff-stepper"><div class="ff-stepper-steps">'
        + steps.map(function (s, i) {
          return '<div class="ff-stepper-item' + (i === 0 ? ' active' : '') + '" data-pstep-ind="' + i + '"><span class="ff-stepper-num">' + (i + 1) + '</span><span>' + esc(s.title) + '</span></div>';
        }).join('')
        + '</div><div class="ff-progress-track"><div class="ff-progress-fill" id="prev-prog-fill" style="width:' + Math.round(100 / steps.length) + '%"></div></div></div>';

      steps.forEach(function (s, idx) {
        const sFields = activeFields.filter(function (f) { return (f.step || 0) === idx; });
        bodyHtml += '<div class="ff-grid" data-pstep-panel="' + idx + '"' + (idx > 0 ? ' hidden' : '') + '>'
          + FF.renderGrouped(sFields, function (f, contents) {
            return '<div class="ff-col-' + esc(f.width || '100') + '" data-pfield-uid="' + esc(f.uid) + '">' + renderFieldVisualInner(f, design, true, contents) + '</div>';
          })
          + '</div>';
      });
      bodyHtml += '<div class="ff-step-nav"><button type="button" class="ff-btn ff-btn-ghost ff-btn-md" id="prev-step-back" hidden>Anterior</button>'
        + '<button type="button" class="ff-btn ff-btn-primary ff-btn-md" id="prev-step-next">Siguiente</button></div>';
    } else {
      bodyHtml = '<div class="ff-grid">'
        + FF.renderGrouped(activeFields, function (f, contents) {
          return '<div class="ff-col-' + esc(f.width || '100') + '" data-pfield-uid="' + esc(f.uid) + '">' + renderFieldVisualInner(f, design, true, contents) + '</div>';
        })
        + '</div>';
    }

    container.innerHTML = '<form id="ff-live-preview-form" class="' + formCls + '" style="' + buildDesignInlineVars(design) + '" novalidate>'
      + ((fc.title || fc.description) ? '<div class="ff-form-header">'
        + (fc.title ? '<h2 class="ff-form-title">' + esc(fc.title) + '</h2>' : '')
        + (fc.description ? '<p class="ff-form-desc">' + esc(fc.description) + '</p>' : '')
        + '</div>' : '')
      + bodyHtml
      + '<div class="ff-submit-banner hidden" id="prev-submit-banner" role="status"></div>'
      + '</form>';

    const formEl = document.getElementById('ff-live-preview-form');
    const bannerEl = document.getElementById('prev-submit-banner');

    function collectValues() {
      const vals = {};
      activeFields.forEach(function (f) {
        if (!f.name || !FF.isInputField(f.type)) return;
        const wrap = formEl.querySelector('[data-pfield-uid="' + f.uid + '"]');
        if (!wrap || wrap.closest('[data-pfield-uid][hidden]')) return;
        if (f.type === 'checkbox' || f.type === 'toggle') {
          const inp = wrap.querySelector('input[type="checkbox"]');
          vals[f.name] = inp ? inp.checked : false;
        } else if (f.type === 'checkbox-group') {
          vals[f.name] = Array.from(wrap.querySelectorAll('input[type="checkbox"]:checked')).map(function (i) { return i.value; });
        } else if (f.type === 'radio') {
          const chk = wrap.querySelector('input[type="radio"]:checked');
          vals[f.name] = chk ? chk.value : '';
        } else if (f.type === 'multiselect') {
          const sel = wrap.querySelector('select');
          vals[f.name] = sel ? Array.from(sel.selectedOptions).map(function (o) { return o.value; }) : [];
        } else if (f.type === 'file') {
          const inp = wrap.querySelector('input[type="file"]');
          vals[f.name] = inp && inp.files ? Array.from(inp.files).map(function (x) { return x.name; }) : [];
        } else {
          const inp = wrap.querySelector('input, select, textarea');
          vals[f.name] = inp ? inp.value : '';
        }
      });
      return vals;
    }

    function applyConditions() {
      const vals = collectValues();
      activeFields.forEach(function (f) {
        const wrap = formEl.querySelector('[data-pfield-uid="' + f.uid + '"]');
        if (!wrap) return;
        const visible = FF.validation.evaluateCondition(f, vals);
        wrap.hidden = !visible;
      });
    }

    function validateStepOrAll(stepFilter) {
      const vals = collectValues();
      let valid = true;
      activeFields.forEach(function (f) {
        if (typeof stepFilter === 'number' && (f.step || 0) !== stepFilter) return;
        const wrap = formEl.querySelector('[data-pfield-uid="' + f.uid + '"]');
        if (!wrap || wrap.closest('[data-pfield-uid][hidden]') || !FF.isInputField(f.type)) return;
        const err = FF.validation.validateRuntimeField(f, vals[f.name], vals);
        const errBox = wrap.querySelector('.ff-error');
        const ctrl = wrap.querySelector('.ff-control');
        if (errBox) errBox.textContent = err || '';
        if (ctrl) ctrl.classList.toggle('ff-invalid', Boolean(err));
        if (err) valid = false;
      });
      return valid;
    }

    formEl.querySelectorAll('input[type="range"]').forEach(function (r) {
      const out = r.parentElement && r.parentElement.querySelector('output');
      if (out) r.addEventListener('input', function () { out.textContent = r.value; });
    });

    if (isMulti) {
      const backBtn = document.getElementById('prev-step-back');
      const nextBtn = document.getElementById('prev-step-next');
      const progFill = document.getElementById('prev-prog-fill');
      const panels = Array.from(formEl.querySelectorAll('[data-pstep-panel]'));
      const inds = Array.from(formEl.querySelectorAll('[data-pstep-ind]'));

      function goStep(n) {
        currentStep = n;
        panels.forEach(function (p, i) { p.hidden = i !== n; });
        inds.forEach(function (el, i) {
          el.classList.toggle('active', i === n);
          el.classList.toggle('completed', i < n);
        });
        progFill.style.width = Math.round(((n + 1) / steps.length) * 100) + '%';
        backBtn.hidden = n === 0;
        nextBtn.hidden = n === steps.length - 1;
        logFn('Paso activo: ' + (n + 1) + ' (' + steps[n].title + ')', 'info');
      }

      backBtn.addEventListener('click', function () { if (currentStep > 0) goStep(currentStep - 1); });
      nextBtn.addEventListener('click', function () {
        if (validateStepOrAll(currentStep) && currentStep < steps.length - 1) goStep(currentStep + 1);
        else logFn('Corrige los errores del paso ' + (currentStep + 1) + ' antes de avanzar.', 'error');
      });
    }

    formEl.addEventListener('input', applyConditions);
    formEl.addEventListener('change', applyConditions);

    formEl.addEventListener('submit', function (e) {
      e.preventDefault();
      applyConditions();
      if (!validateStepOrAll(null)) {
        bannerEl.textContent = 'Por favor, revisa los errores marcados.';
        bannerEl.className = 'ff-submit-banner error';
        logFn('Validación fallida al intentar enviar.', 'error');
        return;
      }
      const data = collectValues();
      const sc = project.submitConfig;
      logFn('Envío válido (' + sc.actionType + '):\n' + JSON.stringify(data, null, 2), 'success');

      if (sc.actionType === 'download_json') {
        FF.exporter.downloadText((fc.formId || 'formulario') + '-datos.json', JSON.stringify(data, null, 2), 'application/json');
      }
      bannerEl.textContent = sc.actionType === 'redirect'
        ? '[Simulación] Redirigiría a: ' + sc.redirectUrl
        : sc.actionType === 'fetch'
          ? '[Simulación] Enviaría ' + sc.fetchMethod + ' a: ' + sc.fetchUrl
          : (sc.successMessage || '¡Enviado con éxito!');
      bannerEl.className = 'ff-submit-banner success';
    });

    applyConditions();
  }

  FF.renderer = {
    renderLeftPanels: renderLeftPanels,
    renderCanvas: renderCanvas,
    renderInspector: renderInspector,
    renderCodePanel: renderCodePanel,
    renderInteractivePreview: renderInteractivePreview
  };
})(window);

