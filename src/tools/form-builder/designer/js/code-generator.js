/**
 * FormForge — Generador de código limpio HTML, CSS y JavaScript vanilla (js/code-generator.js)
 * Genera index.html, styles.css, script.js y versión HTML autocontenida con soporte de minificación.
 */
(function (global) {
  'use strict';

  global.FormForge ||= {};
  const FF = global.FormForge;

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function hexToRgba(hex, alpha) {
    if (!hex) return 'rgba(79, 70, 229, ' + alpha + ')';
    let clean = hex.replace('#', '');
    if (clean.length === 3) clean = clean.split('').map(function (c) { return c + c; }).join('');
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return 'rgba(79, 70, 229, ' + alpha + ')';
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + alpha + ')';
  }

  function shadowValue(level) {
    switch (level) {
      case 'none': return 'none';
      case 'sm': return '0 2px 8px rgba(15, 23, 42, 0.06)';
      case 'lg': return '0 18px 40px rgba(15, 23, 42, 0.16)';
      default: return '0 8px 28px rgba(15, 23, 42, 0.09)';
    }
  }

  /** Serializa atributos extra data-* y aria-* */
  function buildExtraAttrs(field) {
    const parts = [];
    (field.dataAttrs || []).forEach(function (item) {
      if (item.key && item.key.trim()) {
        const cleanKey = item.key.trim().replace(/^data-/, '').replace(/[^a-zA-Z0-9_-]/g, '');
        if (cleanKey) parts.push('data-' + cleanKey + '="' + escHtml(item.value || '') + '"');
      }
    });
    (field.ariaAttrs || []).forEach(function (item) {
      if (item.key && item.key.trim()) {
        const cleanKey = item.key.trim().replace(/^aria-/, '').replace(/[^a-zA-Z0-9_-]/g, '');
        if (cleanKey) parts.push('aria-' + cleanKey + '="' + escHtml(item.value || '') + '"');
      }
    });
    return parts.length ? ' ' + parts.join(' ') : '';
  }

  function buildConditionAttrs(field) {
    if (!field.condition || !field.condition.enabled || !field.condition.fieldName) return '';
    return ' data-cond-field="' + escHtml(field.condition.fieldName) + '"'
      + ' data-cond-op="' + escHtml(field.condition.operator || 'equals') + '"'
      + ' data-cond-val="' + escHtml(field.condition.value || '') + '"';
  }

  /** Genera el bloque HTML semántico de un campo individual */
  function renderFieldHtml(field, p, design, contents = '') {
    if (field.hiddenInForm) return '';

    const colClass = p + '-col-' + (field.width || '100');
    const customClass = field.customClass ? ' ' + escHtml(field.customClass.trim()) : '';
    const condAttrs = buildConditionAttrs(field);
    const extraAttrs = buildExtraAttrs(field);
    const id = escHtml(field.id || field.uid);
    const name = escHtml(field.name || '');
    const errId = id + '-error';
    const helpId = id + '-help';
    const describedBy = [field.helpText ? helpId : '', errId].filter(Boolean).join(' ');

    if (field.type === 'hidden') {
      return '      <input type="hidden" id="' + id + '" name="' + name + '" value="' + escHtml(field.defaultValue) + '"' + extraAttrs + '>';
    }

    // Elementos estructurales
    if (field.type === 'divider') {
      return '      <div class="' + colClass + customClass + '"' + condAttrs + '>\n        <hr class="' + p + '-divider">\n      </div>';
    }
    if (field.type === 'heading') {
      const tag = ['h2', 'h3', 'h4'].includes(field.headingLevel) ? field.headingLevel : 'h3';
      return '      <div class="' + colClass + customClass + '"' + condAttrs + '>\n        <' + tag + ' id="' + id + '" class="' + p + '-heading">' + escHtml(field.label) + '</' + tag + '>\n      </div>';
    }
    if (field.type === 'paragraph') {
      return '      <div class="' + colClass + customClass + '"' + condAttrs + '>\n        <p id="' + id + '" class="' + p + '-paragraph">' + escHtml(field.content || field.label) + '</p>\n      </div>';
    }
    if (field.type === 'info') {
      const variant = field.infoVariant || 'info';
      return '      <div class="' + colClass + customClass + '"' + condAttrs + '>\n        <div id="' + id + '" class="' + p + '-info-box ' + p + '-info-' + escHtml(variant) + '" role="note">' + escHtml(field.content || field.label) + '</div>\n      </div>';
    }
    if (field.type === 'fieldset') {
      return '      <fieldset id="' + id + '" class="' + p + '-fieldset ' + colClass + customClass + '"' + condAttrs + extraAttrs + '>\n        <legend>' + escHtml(field.legend || field.label) + '</legend>\n        ' + (field.helpText ? '<p class="' + p + '-help">' + escHtml(field.helpText) + '</p>\n      ' : '') + '<div class="' + p + '-grid">' + contents + '</div></fieldset>';
    }
    if (field.type === 'group') {
      return '      <div id="' + id + '" class="' + p + '-group-box ' + colClass + customClass + '" role="group" aria-label="' + escHtml(field.label) + '"' + condAttrs + extraAttrs + '>\n        <strong>' + escHtml(field.label) + '</strong>' + (field.helpText ? '\n        <p class="' + p + '-help">' + escHtml(field.helpText) + '</p>' : '') + '<div class="' + p + '-grid">' + contents + '</div></div>';
    }

    // Botones
    if (FF.isButton(field.type)) {
      const btnVariant = field.buttonVariant || design.buttonVariant || 'primary';
      const btnSize = field.buttonSize || design.buttonSize || 'md';
      return '      <div class="' + colClass + ' ' + p + '-btn-wrap' + customClass + '"' + condAttrs + '>\n'
        + '        <button type="' + escHtml(field.type) + '" id="' + id + '" class="' + p + '-btn ' + p + '-btn-' + escHtml(btnVariant) + ' ' + p + '-btn-' + escHtml(btnSize) + '"'
        + (field.disabled ? ' disabled' : '') + extraAttrs + '>' + escHtml(field.label) + '</button>\n'
        + '      </div>';
    }

    // Atributos comunes de control
    const v = field.validation || {};
    const commonAttrs = [
      'id="' + id + '"',
      'name="' + name + '"',
      field.placeholder && !['checkbox', 'radio', 'toggle', 'file', 'color', 'range', 'select', 'multiselect', 'select-grouped'].includes(field.type) ? 'placeholder="' + escHtml(field.placeholder) + '"' : '',
      field.required ? 'required aria-required="true"' : '',
      field.disabled ? 'disabled' : '',
      field.readonly ? 'readonly' : '',
      field.autocomplete ? 'autocomplete="' + escHtml(field.autocomplete) + '"' : '',
      v.minLength !== '' ? 'minlength="' + escHtml(v.minLength) + '"' : '',
      v.maxLength !== '' ? 'maxlength="' + escHtml(v.maxLength) + '"' : '',
      v.min !== '' ? 'min="' + escHtml(v.min) + '"' : '',
      v.max !== '' ? 'max="' + escHtml(v.max) + '"' : '',
      v.stepVal !== '' ? 'step="' + escHtml(v.stepVal) + '"' : '',
      v.pattern ? 'pattern="' + escHtml(v.pattern) + '"' : '',
      describedBy ? 'aria-describedby="' + describedBy + '"' : ''
    ].filter(Boolean).join(' ') + extraAttrs;

    const reqMark = field.required ? ' <span class="' + p + '-required" aria-hidden="true">*</span>' : '';
    const tooltipHtml = field.tooltip ? ' <span class="' + p + '-tooltip" title="' + escHtml(field.tooltip) + '" aria-label="' + escHtml(field.tooltip) + '">?</span>' : '';
    const isIconLayout = design.labelLayout === 'icon';
    const labelHtml = '<label class="' + p + '-label" for="' + id + '"><span class="' + p + '-label-text">' + escHtml(field.label) + '</span>' + reqMark + tooltipHtml + '</label>';

    let controlHtml = '';

    if (field.type === 'textarea') {
      controlHtml = '<textarea class="' + p + '-control" rows="' + escHtml(field.rows || 4) + '" ' + commonAttrs + '>' + escHtml(field.defaultValue) + '</textarea>';
    } else if (field.type === 'select' || field.type === 'multiselect' || field.type === 'select-grouped') {
      const mult = field.type === 'multiselect' ? ' multiple' : '';
      let optsHtml = '';
      if (field.type !== 'multiselect' && field.placeholder) {
        optsHtml += '\n            <option value="">' + escHtml(field.placeholder) + '</option>';
      }
      if (field.type === 'select-grouped') {
        const groups = {};
        (field.options || []).forEach(function (o) {
          const g = o.group || 'Otros';
          if (!groups[g]) groups[g] = [];
          groups[g].push(o);
        });
        Object.keys(groups).forEach(function (gName) {
          optsHtml += '\n            <optgroup label="' + escHtml(gName) + '">';
          groups[gName].forEach(function (o) {
            const sel = o.checked || field.defaultValue === o.value ? ' selected' : '';
            optsHtml += '\n              <option value="' + escHtml(o.value) + '"' + sel + '>' + escHtml(o.label) + '</option>';
          });
          optsHtml += '\n            </optgroup>';
        });
      } else {
        (field.options || []).forEach(function (o) {
          const sel = o.checked || field.defaultValue === o.value ? ' selected' : '';
          optsHtml += '\n            <option value="' + escHtml(o.value) + '"' + sel + '>' + escHtml(o.label) + '</option>';
        });
      }
      controlHtml = '<select class="' + p + '-control" ' + commonAttrs + mult + '>' + optsHtml + '\n          </select>';
    } else if (field.type === 'datalist') {
      const listId = id + '-list';
      const opts = (field.options || []).map(function (o) {
        return '\n            <option value="' + escHtml(o.value || o.label) + '"></option>';
      }).join('');
      controlHtml = '<input type="text" class="' + p + '-control" list="' + listId + '" value="' + escHtml(field.defaultValue) + '" ' + commonAttrs + '>\n          <datalist id="' + listId + '">' + opts + '\n          </datalist>';
    } else if (field.type === 'checkbox') {
      const checked = field.defaultValue === 'true' || field.defaultValue === true ? ' checked' : '';
      return '      <div class="' + p + '-field ' + colClass + customClass + '" data-field-name="' + name + '"' + condAttrs + '>\n'
        + '        <label class="' + p + '-choice-item" for="' + id + '">\n'
        + '          <input type="checkbox" ' + commonAttrs + checked + '>\n'
        + '          <span>' + escHtml(field.label) + reqMark + '</span>\n'
        + '        </label>\n'
        + (field.helpText ? '        <small id="' + helpId + '" class="' + p + '-help">' + escHtml(field.helpText) + '</small>\n' : '')
        + '        <div id="' + errId + '" class="' + p + '-error" role="alert" aria-live="polite"></div>\n'
        + '      </div>';
    } else if (field.type === 'toggle') {
      const checked = field.defaultValue === 'true' || field.defaultValue === true ? ' checked' : '';
      return '      <div class="' + p + '-field ' + colClass + customClass + '" data-field-name="' + name + '"' + condAttrs + '>\n'
        + '        <label class="' + p + '-toggle" for="' + id + '">\n'
        + '          <input type="checkbox" role="switch" ' + commonAttrs + checked + '>\n'
        + '          <span class="' + p + '-toggle-track" aria-hidden="true"></span>\n'
        + '          <span>' + escHtml(field.label) + reqMark + '</span>\n'
        + '        </label>\n'
        + (field.helpText ? '        <small id="' + helpId + '" class="' + p + '-help">' + escHtml(field.helpText) + '</small>\n' : '')
        + '        <div id="' + errId + '" class="' + p + '-error" role="alert" aria-live="polite"></div>\n'
        + '      </div>';
    } else if (field.type === 'radio' || field.type === 'checkbox-group') {
      const inputType = field.type === 'radio' ? 'radio' : 'checkbox';
      const items = (field.options || []).map(function (o, idx) {
        const optId = id + '_' + idx;
        const chk = o.checked ? ' checked' : '';
        return '            <label class="' + p + '-choice-item" for="' + optId + '"><input type="' + inputType + '" id="' + optId + '" name="' + name + '" value="' + escHtml(o.value) + '"' + (field.required && idx === 0 && inputType === 'radio' ? ' required' : '') + (field.disabled ? ' disabled' : '') + chk + '><span>' + escHtml(o.label) + '</span></label>';
      }).join('\n');
      return '      <fieldset class="' + p + '-field ' + p + '-choice-fieldset ' + colClass + customClass + '" data-field-name="' + name + '"' + condAttrs + extraAttrs + '>\n'
        + '        <legend class="' + p + '-label">' + escHtml(field.label) + reqMark + tooltipHtml + '</legend>\n'
        + '        <div class="' + p + '-choice-group">\n' + items + '\n        </div>\n'
        + (field.helpText ? '        <small id="' + helpId + '" class="' + p + '-help">' + escHtml(field.helpText) + '</small>\n' : '')
        + '        <div id="' + errId + '" class="' + p + '-error" role="alert" aria-live="polite"></div>\n'
        + '      </fieldset>';
    } else if (field.type === 'range') {
      controlHtml = '<div class="' + p + '-range-wrap"><input type="range" class="' + p + '-range" value="' + escHtml(field.defaultValue || '50') + '" ' + commonAttrs + '><output class="' + p + '-range-val" for="' + id + '">' + escHtml(field.defaultValue || '50') + '</output></div>';
    } else if (field.type === 'file') {
      const acceptAttr = field.accept ? ' accept="' + escHtml(field.accept) + '"' : '';
      const multAttr = field.multipleFiles ? ' multiple' : '';
      controlHtml = '<input type="file" class="' + p + '-control" ' + commonAttrs + acceptAttr + multAttr + '>';
    } else {
      const valAttr = field.defaultValue ? ' value="' + escHtml(field.defaultValue) + '"' : '';
      const iconWrapOpen = isIconLayout ? '<div class="' + p + '-input-icon-wrap"><span class="' + p + '-input-icon" aria-hidden="true">' + escHtml(field.icon || '•') + '</span>' : '';
      const iconWrapClose = isIconLayout ? '</div>' : '';
      const iconClass = isIconLayout ? ' ' + p + '-has-icon' : '';
      controlHtml = iconWrapOpen + '<input type="' + escHtml(field.type) + '" class="' + p + '-control' + iconClass + '"' + valAttr + ' ' + commonAttrs + '>' + iconWrapClose;
    }

    const wrapFloating = design.labelLayout === 'floating';
    const innerControl = wrapFloating
      ? '        <div class="' + p + '-floating-wrap">\n          ' + labelHtml + '\n          ' + controlHtml + '\n        </div>'
      : '        <div class="' + p + '-field-row">\n          ' + labelHtml + '\n          ' + controlHtml + '\n        </div>';

    return '      <div class="' + p + '-field ' + colClass + customClass + '" data-field-name="' + name + '"' + condAttrs + '>\n'
      + innerControl + '\n'
      + (field.helpText ? '        <small id="' + helpId + '" class="' + p + '-help">' + escHtml(field.helpText) + '</small>\n' : '')
      + '        <div id="' + errId + '" class="' + p + '-error" role="alert" aria-live="polite"></div>\n'
      + '      </div>';
  }

  /** Genera el HTML completo (index.html) */
  function generateHtml(project, embedAssets) {
    const fc = project.formConfig;
    const design = project.design;
    const p = /^[a-z][a-z0-9_-]*$/i.test(fc.classPrefix) ? fc.classPrefix : 'ff';
    const fields = (project.fields || []).filter(function (f) { return !f.hiddenInForm; });
    const steps = project.steps || [{ id: 'step_1', title: 'Paso 1' }];

    const formClasses = [
      p + '-form',
      p + '-theme-' + design.theme,
      p + '-input-' + design.inputStyle,
      p + '-labels-' + design.labelLayout
    ].join(' ');

    let bodyFieldsHtml = '';

    if (fc.multiStep && steps.length > 1) {
      // Indicador de progreso multipaso
      const stepHeaders = steps.map(function (st, idx) {
        return '        <li class="' + p + '-step-item' + (idx === 0 ? ' is-active' : '') + '" data-step-indicator="' + idx + '"><span class="' + p + '-step-num">' + (idx + 1) + '</span><span>' + escHtml(st.title) + '</span></li>';
      }).join('\n');

      bodyFieldsHtml += '    <!-- Indicador de progreso multipaso -->\n'
        + '    <div class="' + p + '-stepper" hidden data-step-ui aria-label="Progreso del formulario">\n'
        + '      <ol class="' + p + '-stepper-list">\n' + stepHeaders + '\n      </ol>\n'
        + '      <div class="' + p + '-progress-track" role="progressbar" aria-valuemin="1" aria-valuemax="' + steps.length + '" aria-valuenow="1">\n'
        + '        <div class="' + p + '-progress-fill" style="width: ' + Math.round(100 / steps.length) + '%"></div>\n'
        + '      </div>\n'
        + '    </div>\n\n';

      steps.forEach(function (st, stepIdx) {
        const stepFields = fields.filter(function (f) { return (f.step || 0) === stepIdx; });
        const rendered = FF.renderGrouped(stepFields, (f, contents) => renderFieldHtml(f, p, design, contents));
        bodyFieldsHtml += '    <!-- Paso ' + (stepIdx + 1) + ': ' + escHtml(st.title) + ' -->\n'
          + '    <fieldset class="' + p + '-step-panel' + (stepIdx === 0 ? ' is-active' : '') + '" data-step-panel="' + stepIdx + '">\n' + '      <legend tabindex="-1">' + escHtml(st.title) + '</legend>\n'
          + '      <div class="' + p + '-grid">\n' + rendered + '\n      </div>\n'
          + '    </fieldset>\n\n';
      });

      bodyFieldsHtml += '    <!-- Navegación entre pasos -->\n'
        + '    <div class="' + p + '-step-nav" hidden data-step-ui>\n'
        + '      <button type="button" class="' + p + '-btn ' + p + '-btn-ghost ' + p + '-btn-' + design.buttonSize + '" data-step-prev hidden>Anterior</button>\n'
        + '      <button type="button" class="' + p + '-btn ' + p + '-btn-primary ' + p + '-btn-' + design.buttonSize + '" data-step-next>Siguiente</button>\n'
        + '    </div>\n';
    } else {
      const rendered = FF.renderGrouped(fields, (f, contents) => renderFieldHtml(f, p, design, contents));
      bodyFieldsHtml = '    <div class="' + p + '-grid">\n' + rendered + '\n    </div>\n';
    }

    const headAssets = embedAssets
      ? '  <style>\n' + embedAssets.css.replace(/<\/style/gi, '<\\/style') + '\n  </style>'
      : '  <link rel="stylesheet" href="styles.css">';

    const bodyScript = embedAssets
      ? '  <script type="module">\n' + embedAssets.js.replace(/<\/script/gi, '<\\/script') + '\n  </script>'
      : '  <script src="script.js" defer></script>';

    return '<!DOCTYPE html>\n'
      + '<html lang="es">\n'
      + '<head>\n'
      + '  <meta charset="UTF-8">\n'
      + '  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n'
      + '  <title>' + escHtml(fc.title || project.projectName || 'Formulario') + '</title>\n'
      + headAssets + '\n'
      + '</head>\n'
      + '<body>\n'
      + '  <!-- Formulario generado con FormForge -->\n'
      + '  <main class="' + p + '-page">\n'
      + '    <form id="' + escHtml(fc.formId || 'formforge-form') + '" name="' + escHtml(fc.formName || 'formforgeForm') + '"'
      + (fc.action && /^(?:https:\/\/[^\s]+|(?!\/\/)[a-z\d_./?#-][^:\\\s]*)$/i.test(fc.action) ? ' action="' + escHtml(fc.action) + '"' : '')
      + ' method="' + escHtml(fc.method || 'POST') + '" class="' + formClasses + '">\n'
      + (fc.title || fc.description ? '      <header class="' + p + '-header">\n'
        + (fc.title ? '        <h1 class="' + p + '-title">' + escHtml(fc.title) + '</h1>\n' : '')
        + (fc.description ? '        <p class="' + p + '-desc">' + escHtml(fc.description) + '</p>\n' : '')
        + '      </header>\n\n' : '')
      + bodyFieldsHtml
      + '\n      <!-- Mensaje global de estado al enviar -->\n'
      + '      <div class="' + p + '-status" role="status" aria-live="polite" hidden></div>\n'
      + '    </form>\n'
      + '  </main>\n'
      + bodyScript + '\n'
      + '</body>\n'
      + '</html>\n';
  }

  /** Genera la hoja de estilos completa y moderna (styles.css) */
  function generateCss(project) {
    const fc = project.formConfig;
    const d = project.design;
    const c = d.colors;
    const t = d.typography;
    const p = /^[a-z][a-z0-9_-]*$/i.test(fc.classPrefix) ? fc.classPrefix : 'ff';
    const bpTablet = (d.breakpoints && d.breakpoints.tablet) || 768;
    const bpMobile = (d.breakpoints && d.breakpoints.mobile) || 576;

    let themeOverrides = '';
    if (d.theme === 'minimalist') {
      themeOverrides = '\n/* Tema Minimalista */\n.' + p + '-theme-minimalist { box-shadow: none; border-color: transparent; }\n';
    } else if (d.theme === 'material') {
      themeOverrides = '\n/* Tema Material */\n.' + p + '-theme-material .' + p + '-control { border-top: none; border-left: none; border-right: none; border-radius: 4px 4px 0 0; border-bottom-width: 2px; background: rgba(15, 23, 42, 0.04); }\n';
    } else if (d.theme === 'neomorphic') {
      themeOverrides = '\n/* Tema Neomórfico */\n.' + p + '-theme-neomorphic { border-color: transparent; box-shadow: 9px 9px 18px rgba(163, 177, 198, 0.55), -9px -9px 18px rgba(255, 255, 255, 0.85); }\n'
        + '.' + p + '-theme-neomorphic .' + p + '-control { border-color: transparent; box-shadow: inset 4px 4px 8px rgba(163, 177, 198, 0.45), inset -4px -4px 8px rgba(255, 255, 255, 0.8); }\n';
    } else if (d.theme === 'brutalist') {
      themeOverrides = '\n/* Tema Brutalista */\n.' + p + '-theme-brutalist { border-radius: 0; border: 3px solid #111; box-shadow: 7px 7px 0 #111; }\n'
        + '.' + p + '-theme-brutalist .' + p + '-control, .' + p + '-theme-brutalist .' + p + '-btn { border-radius: 0; border: 2px solid #111; }\n'
        + '.' + p + '-theme-brutalist .' + p + '-btn { box-shadow: 4px 4px 0 #111; text-transform: uppercase; }\n';
    } else if (d.theme === 'corporate') {
      themeOverrides = '\n/* Tema Corporativo */\n.' + p + '-theme-corporate .' + p + '-header { padding-bottom: 14px; border-bottom: 2px solid var(--' + p + '-primary); }\n';
    } else if (d.theme === 'dark') {
      themeOverrides = '\n/* Tema Oscuro */\n.' + p + '-theme-dark .' + p + '-control { color-scheme: dark; }\n';
    }

    const pageBg = d.theme === 'dark' ? '#0b1120' : (d.theme === 'neomorphic' ? '#e6ebf2' : '#f1f5f9');

    return '/* ==========================================================================\n'
      + '   Estilos generados por FormForge — Tema: ' + d.theme + '\n'
      + '   CSS moderno con variables, Flexbox, Grid y accesibilidad\n'
      + '   ========================================================================== */\n\n'
      + ':root {\n'
      + '  --' + p + '-primary: ' + c.primary + ';\n'
      + '  --' + p + '-secondary: ' + c.secondary + ';\n'
      + '  --' + p + '-bg: ' + c.bg + ';\n'
      + '  --' + p + '-input-bg: ' + (c.inputBg || c.bg) + ';\n'
      + '  --' + p + '-text: ' + c.text + ';\n'
      + '  --' + p + '-muted: ' + (c.muted || '#64748b') + ';\n'
      + '  --' + p + '-border: ' + c.border + ';\n'
      + '  --' + p + '-error: ' + c.error + ';\n'
      + '  --' + p + '-success: ' + c.success + ';\n'
      + '  --' + p + '-focus: ' + hexToRgba(c.focus || c.primary, 0.28) + ';\n'
      + '  --' + p + '-font: ' + t.fontFamily + ';\n'
      + '  --' + p + '-font-size: ' + t.baseSize + 'px;\n'
      + '  --' + p + '-font-weight: ' + t.fontWeight + ';\n'
      + '  --' + p + '-line-height: ' + t.lineHeight + ';\n'
      + '  --' + p + '-letter-spacing: ' + t.letterSpacing + 'em;\n'
      + '  --' + p + '-radius: ' + d.radius + 'px;\n'
      + '  --' + p + '-border-width: ' + d.borderWidth + 'px;\n'
      + '  --' + p + '-gap: ' + d.gap + 'px;\n'
      + '  --' + p + '-shadow: ' + shadowValue(d.shadow) + ';\n'
      + '}\n\n'
      + '*, *::before, *::after { box-sizing: border-box; }\n\n'
      + 'body {\n'
      + '  margin: 0;\n'
      + '  min-height: 100vh;\n'
      + '  background: ' + pageBg + ';\n'
      + '  font-family: var(--' + p + '-font);\n'
      + '  font-size: var(--' + p + '-font-size);\n'
      + '  font-weight: var(--' + p + '-font-weight);\n'
      + '  line-height: var(--' + p + '-line-height);\n'
      + '  letter-spacing: var(--' + p + '-letter-spacing);\n'
      + '  color: var(--' + p + '-text);\n'
      + '}\n\n'
      + '.' + p + '-page {\n'
      + '  max-width: 780px;\n'
      + '  margin: 0 auto;\n'
      + '  padding: 32px 16px;\n'
      + '}\n\n'
      + '.' + p + '-form {\n'
      + '  background: var(--' + p + '-bg);\n'
      + '  border: var(--' + p + '-border-width) solid var(--' + p + '-border);\n'
      + '  border-radius: calc(var(--' + p + '-radius) + 4px);\n'
      + '  box-shadow: var(--' + p + '-shadow);\n'
      + '  padding: 28px;\n'
      + '}\n\n'
      + '.' + p + '-header { margin-bottom: 22px; }\n'
      + '.' + p + '-title { margin: 0 0 6px; font-size: 1.55em; line-height: 1.25; }\n'
      + '.' + p + '-desc { margin: 0; color: var(--' + p + '-muted); font-size: 0.94em; }\n\n'
      + '/* Rejilla responsive de 12 columnas */\n'
      + '.' + p + '-grid {\n'
      + '  display: grid;\n'
      + '  grid-template-columns: repeat(12, minmax(0, 1fr));\n'
      + '  gap: var(--' + p + '-gap);\n'
      + '  align-items: start;\n'
      + '}\n\n'
      + '.' + p + '-col-25 { grid-column: span 3; }\n'
      + '.' + p + '-col-33 { grid-column: span 4; }\n'
      + '.' + p + '-col-50 { grid-column: span 6; }\n'
      + '.' + p + '-col-66 { grid-column: span 8; }\n'
      + '.' + p + '-col-75 { grid-column: span 9; }\n'
      + '.' + p + '-col-100 { grid-column: span 12; }\n\n'
      + '/* Campos y etiquetas */\n'
      + '.' + p + '-field { display: flex; flex-direction: column; gap: 6px; }\n'
      + '.' + p + '-form [hidden] { display: none !important; }\n'
      + '.' + p + '-field[hidden] { display: none !important; }\n'
      + '.' + p + '-field-row { display: flex; flex-direction: column; gap: 6px; }\n'
      + '.' + p + '-label { display: inline-flex; align-items: center; gap: 5px; font-size: 0.9em; font-weight: 600; }\n'
      + '.' + p + '-required { color: var(--' + p + '-error); }\n'
      + '.' + p + '-tooltip { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; border-radius: 50%; background: var(--' + p + '-border); font-size: 11px; cursor: help; }\n\n'
      + '/* Diseños de etiqueta */\n'
      + '.' + p + '-labels-left .' + p + '-field-row { display: grid; grid-template-columns: 150px minmax(0, 1fr); align-items: center; gap: 10px; }\n'
      + '.' + p + '-labels-floating .' + p + '-floating-wrap { position: relative; }\n'
      + '.' + p + '-labels-floating .' + p + '-floating-wrap .' + p + '-label { position: absolute; top: -9px; left: 10px; background: var(--' + p + '-bg); padding: 0 5px; font-size: 0.78em; }\n'
      + '.' + p + '-labels-icon .' + p + '-label-text { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0, 0, 0, 0); }\n'
      + '.' + p + '-input-icon-wrap { position: relative; display: flex; align-items: center; }\n'
      + '.' + p + '-input-icon { position: absolute; left: 11px; opacity: 0.65; pointer-events: none; }\n'
      + '.' + p + '-has-icon { padding-left: 34px !important; }\n\n'
      + '/* Controles de entrada */\n'
      + '.' + p + '-control {\n'
      + '  width: 100%;\n'
      + '  font: inherit;\n'
      + '  color: var(--' + p + '-text);\n'
      + '  background: var(--' + p + '-input-bg);\n'
      + '  border: var(--' + p + '-border-width) solid var(--' + p + '-border);\n'
      + '  border-radius: var(--' + p + '-radius);\n'
      + '  padding: 10px 12px;\n'
      + '  transition: border-color 0.16s, box-shadow 0.16s;\n'
      + '}\n\n'
      + '.' + p + '-control:focus { outline: none; border-color: var(--' + p + '-primary); box-shadow: 0 0 0 3px var(--' + p + '-focus); }\n'
      + '.' + p + '-control[aria-invalid="true"] { border-color: var(--' + p + '-error); box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.15); }\n'
      + '.' + p + '-control:disabled { opacity: 0.55; cursor: not-allowed; }\n'
      + 'textarea.' + p + '-control { resize: vertical; min-height: 92px; }\n'
      + 'input[type="color"].' + p + '-control { height: 42px; padding: 4px; }\n\n'
      + '/* Estilos alternativos de input */\n'
      + '.' + p + '-input-filled .' + p + '-control { background: rgba(148, 163, 184, 0.14); border-color: transparent; }\n'
      + '.' + p + '-input-filled .' + p + '-control:focus { background: var(--' + p + '-input-bg); border-color: var(--' + p + '-primary); }\n'
      + '.' + p + '-input-underlined .' + p + '-control { border-top: none; border-left: none; border-right: none; border-radius: 0; padding-inline: 2px; background: transparent; }\n'
      + '.' + p + '-input-pill .' + p + '-control { border-radius: 999px; padding-inline: 16px; }\n\n'
      + '/* Rango, opciones e interruptor */\n'
      + '.' + p + '-range-wrap { display: flex; align-items: center; gap: 10px; }\n'
      + '.' + p + '-range { width: 100%; accent-color: var(--' + p + '-primary); }\n'
      + '.' + p + '-range-val { min-width: 32px; text-align: right; font-weight: 600; color: var(--' + p + '-primary); }\n'
      + '.' + p + '-choice-fieldset { border: none; padding: 0; margin: 0; }\n'
      + '.' + p + '-choice-group { display: flex; flex-direction: column; gap: 8px; margin-top: 4px; }\n'
      + '.' + p + '-choice-item { display: inline-flex; align-items: center; gap: 8px; cursor: pointer; }\n'
      + '.' + p + '-choice-item input { width: 16px; height: 16px; accent-color: var(--' + p + '-primary); }\n'
      + '.' + p + '-toggle { display: inline-flex; align-items: center; gap: 10px; cursor: pointer; position: relative; }\n'
      + '.' + p + '-toggle input { position: absolute; opacity: 0; width: 1px; height: 1px; }\n'
      + '.' + p + '-toggle-track { width: 42px; height: 24px; border-radius: 999px; background: var(--' + p + '-border); position: relative; transition: background 0.18s; flex-shrink: 0; }\n'
      + '.' + p + '-toggle-track::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: transform 0.18s; }\n'
      + '.' + p + '-toggle input:checked + .' + p + '-toggle-track { background: var(--' + p + '-primary); }\n'
      + '.' + p + '-toggle input:checked + .' + p + '-toggle-track::after { transform: translateX(18px); }\n'
      + '.' + p + '-toggle input:focus-visible + .' + p + '-toggle-track { box-shadow: 0 0 0 3px var(--' + p + '-focus); }\n\n'
      + '/* Estructura, ayuda y errores */\n'
      + '.' + p + '-fieldset { border: var(--' + p + '-border-width) solid var(--' + p + '-border); border-radius: var(--' + p + '-radius); padding: 14px 16px; margin: 0; }\n'
      + '.' + p + '-fieldset legend { font-weight: 700; padding: 0 6px; }\n'
      + '.' + p + '-group-box { border: 1px dashed var(--' + p + '-border); border-radius: var(--' + p + '-radius); padding: 12px 14px; }\n'
      + '.' + p + '-divider { border: none; border-top: var(--' + p + '-border-width) solid var(--' + p + '-border); margin: 4px 0; }\n'
      + '.' + p + '-heading { margin: 4px 0 0; line-height: 1.3; }\n'
      + '.' + p + '-paragraph { margin: 0; color: var(--' + p + '-muted); }\n'
      + '.' + p + '-info-box { padding: 11px 14px; border-radius: var(--' + p + '-radius); border-left: 4px solid var(--' + p + '-primary); background: rgba(79, 70, 229, 0.08); font-size: 0.9em; }\n'
      + '.' + p + '-info-warning { border-left-color: #d97706; background: rgba(217, 119, 6, 0.1); }\n'
      + '.' + p + '-info-success { border-left-color: var(--' + p + '-success); background: rgba(22, 163, 74, 0.1); }\n'
      + '.' + p + '-help { font-size: 0.8em; color: var(--' + p + '-muted); }\n'
      + '.' + p + '-error { font-size: 0.8em; color: var(--' + p + '-error); font-weight: 500; min-height: 1em; }\n\n'
      + '/* Botones */\n'
      + '.' + p + '-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; font: inherit; font-weight: 600; border-radius: var(--' + p + '-radius); border: var(--' + p + '-border-width) solid transparent; cursor: pointer; transition: filter 0.15s, transform 0.1s; }\n'
      + '.' + p + '-btn:focus-visible { outline: 2px solid var(--' + p + '-primary); outline-offset: 2px; }\n'
      + '.' + p + '-btn:active { transform: translateY(1px); }\n'
      + '.' + p + '-btn-sm { padding: 7px 14px; font-size: 0.85em; }\n'
      + '.' + p + '-btn-md { padding: 10px 20px; font-size: 0.95em; }\n'
      + '.' + p + '-btn-lg { padding: 13px 26px; font-size: 1.05em; }\n'
      + '.' + p + '-btn-primary { background: var(--' + p + '-primary); color: #fff; }\n'
      + '.' + p + '-btn-secondary { background: var(--' + p + '-secondary); color: #fff; }\n'
      + '.' + p + '-btn-ghost { background: transparent; border-color: var(--' + p + '-border); color: var(--' + p + '-text); }\n'
      + '.' + p + '-btn-destructive { background: var(--' + p + '-error); color: #fff; }\n'
      + '.' + p + '-btn:hover { filter: brightness(1.06); }\n\n'
      + '/* Multipaso y estado global */\n'
      + '.' + p + '-stepper { margin-bottom: 22px; }\n'
      + '.' + p + '-stepper-list { list-style: none; margin: 0 0 10px; padding: 0; display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap; }\n'
      + '.' + p + '-step-item { display: inline-flex; align-items: center; gap: 6px; font-size: 0.85em; color: var(--' + p + '-muted); font-weight: 600; }\n'
      + '.' + p + '-step-num { width: 24px; height: 24px; border-radius: 50%; border: 2px solid var(--' + p + '-border); display: inline-flex; align-items: center; justify-content: center; }\n'
      + '.' + p + '-step-item.is-active { color: var(--' + p + '-primary); }\n'
      + '.' + p + '-step-item.is-active .' + p + '-step-num { border-color: var(--' + p + '-primary); background: var(--' + p + '-primary); color: #fff; }\n'
      + '.' + p + '-step-item.is-done { color: var(--' + p + '-success); }\n'
      + '.' + p + '-step-item.is-done .' + p + '-step-num { border-color: var(--' + p + '-success); background: var(--' + p + '-success); color: #fff; }\n'
      + '.' + p + '-progress-track { height: 6px; border-radius: 99px; background: var(--' + p + '-border); overflow: hidden; }\n'
      + '.' + p + '-progress-fill { height: 100%; background: var(--' + p + '-primary); transition: width 0.25s ease; }\n'
      + '.' + p + '-step-nav { display: flex; justify-content: space-between; gap: 10px; margin-top: 22px; padding-top: 16px; border-top: 1px solid var(--' + p + '-border); }\n'
      + '.' + p + '-status { margin-top: 16px; padding: 12px 14px; border-radius: var(--' + p + '-radius); font-weight: 600; }\n'
      + '.' + p + '-status.is-success { background: rgba(22, 163, 74, 0.12); border: 1px solid var(--' + p + '-success); color: var(--' + p + '-success); }\n'
      + '.' + p + '-status.is-error { background: rgba(220, 38, 38, 0.12); border: 1px solid var(--' + p + '-error); color: var(--' + p + '-error); }\n'
      + themeOverrides
      + '\n/* Breakpoints responsive configurables */\n'
      + '@media (max-width: ' + bpTablet + 'px) {\n'
      + '  .' + p + '-col-25, .' + p + '-col-33 { grid-column: span 6; }\n'
      + '  .' + p + '-col-66, .' + p + '-col-75 { grid-column: span 12; }\n'
      + '}\n\n'
      + '@media (max-width: ' + bpMobile + 'px) {\n'
      + '  .' + p + '-form { padding: 18px; }\n'
      + '  .' + p + '-col-25, .' + p + '-col-33, .' + p + '-col-50, .' + p + '-col-66, .' + p + '-col-75 { grid-column: span 12; }\n'
      + '  .' + p + '-labels-left .' + p + '-field-row { grid-template-columns: 1fr; }\n'
      + '}\n';
  }

  /** Genera JavaScript vanilla modular sin dependencias externas (script.js) */
  function generateJs(project) {
    const fc = project.formConfig;
    const sc = project.submitConfig;
    const p = /^[a-z][a-z0-9_-]*$/i.test(fc.classPrefix) ? fc.classPrefix : 'ff';
    const fields = (project.fields || []).filter(function (f) { return !f.hiddenInForm && FF.isInputField(f.type); });

    // Reglas serializadas de validación por campo
    const rulesObj = {};
    fields.forEach(function (f) {
      if (!f.name) return;
      rulesObj[f.name] = {
        type: f.type,
        required: Boolean(f.required),
        errorMessage: f.errorMessage || '',
        minLength: f.validation.minLength !== '' ? Number(f.validation.minLength) : null,
        maxLength: f.validation.maxLength !== '' ? Number(f.validation.maxLength) : null,
        min: f.validation.min !== '' ? Number(f.validation.min) : null,
        max: f.validation.max !== '' ? Number(f.validation.max) : null,
        pattern: f.validation.pattern || '',
        emailStrict: Boolean(f.validation.emailStrict),
        matchField: f.validation.matchField || ''
      };
    });

    // Validadores personalizados JS
    const customValidators = fields
      .filter(function (f) { return f.name && f.validation && f.validation.customJs && f.validation.customJs.trim(); })
      .map(function (f) {
        return '    ' + JSON.stringify(f.name) + ': function (value, data) {\n      ' + f.validation.customJs.trim().replace(/\n/g, '\n      ') + '\n    }';
      }).join(',\n');

    // Bloque de acción al enviar
    let submitActionCode = '';
    if (sc.actionType === 'redirect') {
      submitActionCode = '      showStatus("Redirigiendo...", "success");\n'
        + '      window.location.href = ' + JSON.stringify(sc.redirectUrl || '/') + ';';
    } else if (sc.actionType === 'fetch') {
      let headersLiteral = '{"Content-Type": "application/json"}';
      try {
        JSON.parse(sc.fetchHeaders || '{}');
        headersLiteral = sc.fetchHeaders.trim() || headersLiteral;
      } catch (e) {}
      submitActionCode = '      showStatus("Enviando datos...", "success");\n'
        + '      fetch(' + JSON.stringify(sc.fetchUrl || '/api/submit') + ', {\n'
        + '        method: ' + JSON.stringify(sc.fetchMethod || 'POST') + ',\n'
        + '        headers: ' + headersLiteral + ',\n'
        + '        body: JSON.stringify(data)\n'
        + '      })\n'
        + '        .then(function (res) {\n'
        + '          if (!res.ok) throw new Error("Error HTTP " + res.status);\n'
        + '          showStatus(' + JSON.stringify(sc.successMessage || 'Enviado correctamente.') + ', "success");\n'
        + '        })\n'
        + '        .catch(function (err) {\n'
        + '          showStatus("Error al enviar: " + err.message, "error");\n'
        + '        });';
    } else if (sc.actionType === 'download_json') {
      submitActionCode = '      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });\n'
        + '      const url = URL.createObjectURL(blob);\n'
        + '      const a = document.createElement("a");\n'
        + '      a.href = url;\n'
        + '      a.download = ' + JSON.stringify((fc.formId || 'formulario') + '-datos.json') + ';\n'
        + '      a.click();\n'
        + '      URL.revokeObjectURL(url);\n'
        + '      showStatus(' + JSON.stringify(sc.successMessage || 'Archivo JSON descargado.') + ', "success");';
    } else if (sc.actionType === 'custom_fn') {
      const fnName = (sc.customFnName || 'onFormForgeSubmit').replace(/[^a-zA-Z0-9_$]/g, '') || 'onFormForgeSubmit';
      submitActionCode = '      if (typeof window.' + fnName + ' === "function") {\n'
        + '        window.' + fnName + '(data, form);\n'
        + '      } else {\n'
        + '        ' + (sc.customFnBody || 'console.log(data);').trim().replace(/\n/g, '\n        ') + '\n'
        + '      }\n'
        + '      showStatus(' + JSON.stringify(sc.successMessage || 'Acción ejecutada correctamente.') + ', "success");';
    } else {
      submitActionCode = '      showStatus(' + JSON.stringify(sc.successMessage || '¡Formulario enviado con éxito!') + ', "success");';
    }

    return '/**\n'
      + ' * Script vanilla generado por FormForge\n'
      + ' * Incluye validación accesible, lógica condicional, soporte multipaso y envío.\n'
      + ' */\n'
      + '(function () {\n'
      + '  "use strict";\n\n'
      + '  const form = document.getElementById(' + JSON.stringify(fc.formId || 'formforge-form') + ');\n'
      + '  if (!form) return;\n\n'
      + '  if(form) form.noValidate = true;\n'
      + '  const RULES = ' + JSON.stringify(rulesObj, null, 2).replace(/\n/g, '\n  ') + ';\n'
      + '  const CUSTOM_VALIDATORS = {\n' + customValidators + '\n  };\n'
      + '  const statusBox = form.querySelector(".' + p + '-status");\n\n'
      + '  /* Recopila todos los valores actuales del formulario */\n'
      + '  function collectFormData() {\n'
      + '    const data = {};\n'
      + '    const elements = form.querySelectorAll("input, select, textarea");\n'
      + '    elements.forEach(function (el) {\n'
      + '      if (!el.name || el.disabled) return;\n'
      + '      if (el.type === "checkbox") {\n'
      + '        const group = form.querySelectorAll(\'input[type="checkbox"][name="\' + CSS.escape(el.name) + \'"]\');\n'
      + '        if (group.length > 1) {\n'
      + '          if (!Array.isArray(data[el.name])) data[el.name] = [];\n'
      + '          if (el.checked) data[el.name].push(el.value);\n'
      + '        } else {\n'
      + '          data[el.name] = el.checked;\n'
      + '        }\n'
      + '      } else if (el.type === "radio") {\n'
      + '        if (el.checked) data[el.name] = el.value;\n'
      + '        else if (!(el.name in data)) data[el.name] = "";\n'
      + '      } else if (el.tagName === "SELECT" && el.multiple) {\n'
      + '        data[el.name] = Array.from(el.selectedOptions).map(function (o) { return o.value; });\n'
      + '      } else if (el.type === "file") {\n'
      + '        data[el.name] = el.files ? Array.from(el.files).map(function (f) { return f.name; }) : [];\n'
      + '      } else {\n'
      + '        data[el.name] = el.value;\n'
      + '      }\n'
      + '    });\n'
      + '    return data;\n'
      + '  }\n\n'
      + '  function showStatus(message, type) {\n'
      + '    if (!statusBox) return;\n'
      + '    statusBox.textContent = message;\n'
      + '    statusBox.className = "' + p + '-status " + (type === "error" ? "is-error" : "is-success");\n'
      + '    statusBox.hidden = false;\n'
      + '  }\n\n'
      + '  const disabledByDesign = new Set(form.querySelectorAll(":disabled"));\n'
      + '  /* Evalúa y aplica la lógica condicional */\n'
      + '  function updateConditionalFields() {\n'
      + '    const data = collectFormData();\n'
      + '    form.querySelectorAll("[data-cond-field]").forEach(function (wrapper) {\n'
      + '      const src = wrapper.getAttribute("data-cond-field");\n'
      + '      const op = wrapper.getAttribute("data-cond-op") || "equals";\n'
      + '      const expected = wrapper.getAttribute("data-cond-val") || "";\n'
      + '      const raw = data[src];\n'
      + '      const current = Array.isArray(raw) ? raw.join(",") : (raw == null ? "" : String(raw));\n'
      + '      let visible = true;\n'
      + '      if (op === "equals") visible = Array.isArray(raw) ? raw.includes(expected) : current === expected;\n'
      + '      else if (op === "not_equals") visible = Array.isArray(raw) ? !raw.includes(expected) : current !== expected;\n'
      + '      else if (op === "contains") visible = current.toLowerCase().includes(expected.toLowerCase());\n'
      + '      else if (op === "empty") visible = current.trim() === "";\n'
      + '      else if (op === "not_empty") visible = current.trim() !== "";\n\n'
      + '      wrapper.hidden = !visible;\n'
      + '      wrapper.querySelectorAll("input, select, textarea, button").forEach(function (ctrl) {\n'
      + '        ctrl.disabled = disabledByDesign.has(ctrl) || Boolean(ctrl.closest("[data-cond-field][hidden]"));\n'
      + '      });\n'
      + '    });\n'
      + '  }\n\n'
      + '  /* Validación individual de campo */\n'
      + '  function validateFieldWrapper(wrapper, data) {\n'
      + '    if (wrapper.closest("[data-cond-field][hidden]") || wrapper.hidden) return true;\n'
      + '    const name = wrapper.getAttribute("data-field-name");\n'
      + '    if (!name || !RULES[name]) return true;\n'
      + '    const rule = RULES[name];\n'
      + '    const value = data[name];\n'
      + '    const isArr = Array.isArray(value);\n'
      + '    const isEmpty = isArr ? value.length === 0 : (typeof value === "boolean" ? !value : String(value == null ? "" : value).trim() === "");\n'
      + '    let error = "";\n\n'
      + '    if (rule.required && isEmpty) {\n'
      + '      error = rule.errorMessage || "Este campo es obligatorio.";\n'
      + '    } else if (!isEmpty) {\n'
      + '      const str = isArr ? value.join(",") : String(value);\n'
      + '      if ((rule.type === "email" || rule.emailStrict) && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(str)) {\n'
      + '        error = rule.errorMessage || "Introduce un correo electrónico válido.";\n'
      + '      } else if (rule.minLength !== null && str.length < rule.minLength) {\n'
      + '        error = rule.errorMessage || ("Mínimo " + rule.minLength + " caracteres.");\n'
      + '      } else if (rule.maxLength !== null && str.length > rule.maxLength) {\n'
      + '        error = rule.errorMessage || ("Máximo " + rule.maxLength + " caracteres.");\n'
      + '      } else if ((rule.type === "number" || rule.type === "range") && rule.min !== null && Number(str) < rule.min) {\n'
      + '        error = rule.errorMessage || ("Valor mínimo: " + rule.min + ".");\n'
      + '      } else if ((rule.type === "number" || rule.type === "range") && rule.max !== null && Number(str) > rule.max) {\n'
      + '        error = rule.errorMessage || ("Valor máximo: " + rule.max + ".");\n'
      + '      } else if (rule.pattern && !(new RegExp(rule.pattern)).test(str)) {\n'
      + '        error = rule.errorMessage || "El formato no es válido.";\n'
      + '      } else if (rule.matchField && str !== String(data[rule.matchField] || "")) {\n'
      + '        error = rule.errorMessage || "Los valores no coinciden.";\n'
      + '      } else if (CUSTOM_VALIDATORS[name]) {\n'
      + '        const customRes = CUSTOM_VALIDATORS[name](value, data);\n'
      + '        if (customRes === false) error = rule.errorMessage || "Valor no válido.";\n'
      + '        else if (typeof customRes === "string" && customRes) error = customRes;\n'
      + '      }\n'
      + '    }\n\n'
      + '    const errEl = wrapper.querySelector(".' + p + '-error");\n'
      + '    const ctrl = wrapper.querySelector(".' + p + '-control, input, select, textarea");\n'
      + '    if (errEl) errEl.textContent = error;\n'
      + '    if (ctrl) ctrl.setAttribute("aria-invalid", error ? "true" : "false");\n'
      + '    return !error;\n'
      + '  }\n\n'
      + '  function validateScope(container) {\n'
      + '    const data = collectFormData();\n'
      + '    let firstInvalid = null;\n'
      + '    let valid = true;\n'
      + '    container.querySelectorAll("[data-field-name]").forEach(function (w) {\n'
      + '      const ok = validateFieldWrapper(w, data);\n'
      + '      if (!ok) {\n'
      + '        valid = false;\n'
      + '        if (!firstInvalid) firstInvalid = w.querySelector("input, select, textarea");\n'
      + '      }\n'
      + '    });\n'
      + '    if (firstInvalid) firstInvalid.focus();\n'
      + '    return valid;\n'
      + '  }\n\n'
      + '  /* Sincronizar salida visual de inputs tipo range */\n'
      + '  form.querySelectorAll(\'input[type="range"]\').forEach(function (range) {\n'
      + '    const out = range.parentElement && range.parentElement.querySelector("output");\n'
      + '    if (out) range.addEventListener("input", function () { out.textContent = range.value; });\n'
      + '  });\n\n'
      + '  /* Soporte de formularios multipaso */\n'
      + '  const stepPanels = Array.from(form.querySelectorAll("[data-step-panel]"));\n'
      + '  if (stepPanels.length > 1) {\n'
      + '    form.querySelectorAll("[data-step-ui]").forEach(function (el) { el.hidden = false; });\n'
      + '    let currentStep = 0;\n'
      + '    const prevBtn = form.querySelector("[data-step-prev]");\n'
      + '    const nextBtn = form.querySelector("[data-step-next]");\n'
      + '    const indicators = Array.from(form.querySelectorAll("[data-step-indicator]"));\n'
      + '    const progressFill = form.querySelector(".' + p + '-progress-fill");\n'
      + '    const progressTrack = form.querySelector(".' + p + '-progress-track");\n\n'
      + '    function showStep(idx, focus) {\n'
      + '      currentStep = idx;\n'
      + '      stepPanels.forEach(function (panel, i) {\n'
      + '        panel.hidden = i !== idx;\n'
      + '        panel.classList.toggle("is-active", i === idx);\n'
      + '      });\n'
      + '      if (focus) stepPanels[idx].querySelector("legend")?.focus();\n'
      + '      indicators.forEach(function (ind, i) {\n'
      + '        if (i === idx) ind.setAttribute("aria-current", "step"); else ind.removeAttribute("aria-current");\n'
      + '        ind.classList.toggle("is-active", i === idx);\n'
      + '        ind.classList.toggle("is-done", i < idx);\n'
      + '      });\n'
      + '      if (progressFill) progressFill.style.width = Math.round(((idx + 1) / stepPanels.length) * 100) + "%";\n'
      + '      if (progressTrack) progressTrack.setAttribute("aria-valuenow", String(idx + 1));\n'
      + '      if (prevBtn) prevBtn.hidden = idx === 0;\n'
      + '      if (nextBtn) nextBtn.hidden = idx === stepPanels.length - 1;\n'
      + '    }\n\n'
      + '    if (prevBtn) prevBtn.addEventListener("click", function () { if (currentStep > 0) showStep(currentStep - 1, true); });\n'
      + '    if (nextBtn) nextBtn.addEventListener("click", function () {\n'
      + '      if (validateScope(stepPanels[currentStep]) && currentStep < stepPanels.length - 1) {\n'
      + '        showStep(currentStep + 1, true);\n'
      + '      }\n'
      + '    });\n'
      + '    showStep(0);\n'
      + '  }\n\n'
      + '  /* Eventos de entrada y envío */\n'
      + '  form.addEventListener("input", function (e) {\n'
      + '    updateConditionalFields();\n'
      + '    const wrapper = e.target.closest("[data-field-name]");\n'
      + '    if (wrapper) validateFieldWrapper(wrapper, collectFormData());\n'
      + '  });\n'
      + '  form.addEventListener("change", updateConditionalFields);\n\n'
      + '  form.addEventListener("submit", function (e) {\n'
      + '    e.preventDefault();\n'
      + '    updateConditionalFields();\n'
      + '    if (!validateScope(form)) {\n'
      + '      showStatus("Revisa los campos marcados antes de continuar.", "error");\n'
      + '      return;\n'
      + '    }\n'
      + '    const data = collectFormData();\n'
      + submitActionCode + '\n'
      + '  });\n\n'
      + '  updateConditionalFields();\n'
      + '})();\n';
  }

  /** Minificadores ligeros y seguros */
  function minifyHtml(code) {
    return code
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/>\s+</g, '><')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function minifyCss(code) {
    return code
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\s*([{}:;,])\s*/g, '$1')
      .replace(/;}/g, '}')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function minifyJs(code) {
    return code
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .split('\n')
      .map(function (line) { return line.trim(); })
      .filter(function (line) { return line && !line.startsWith('//'); })
      .join('\n');
  }

  function generateAll(project, minify) {
    const rawCss = generateCss(project);
    const rawJs = generateJs(project);
    const rawHtml = generateHtml(project, null);
    const rawSingle = generateHtml(project, { css: rawCss, js: rawJs });

    if (!minify) {
      return { html: rawHtml, css: rawCss, js: rawJs, single: rawSingle };
    }
    const minCss = minifyCss(rawCss);
    const minJs = minifyJs(rawJs);
    return {
      html: minifyHtml(rawHtml),
      css: minCss,
      js: minJs,
      single: minifyHtml(generateHtml(project, { css: minCss, js: minJs }))
    };
  }

  FF.codeGenerator = {
    generateHtml: generateHtml,
    generateCss: generateCss,
    generateJs: generateJs,
    generateAll: generateAll
  };
})(window);
