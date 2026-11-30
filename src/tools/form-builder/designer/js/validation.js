/**
 * FormForge — Validación de configuración y motor de validación en vivo (js/validation.js)
 */
(function (global) {
  'use strict';

  const FF = (global.FormForge = global.FormForge || {});

  /** Calcula el ratio de contraste WCAG 2.1 entre dos colores hexadecimales */
  function hexToRgb(hex) {
    if (!hex || typeof hex !== 'string') return null;
    let clean = hex.trim().replace(/^#/, '');
    if (clean.length === 3) {
      clean = clean.split('').map(function (c) { return c + c; }).join('');
    }
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16)
    };
  }

  function luminance(rgb) {
    const a = [rgb.r, rgb.g, rgb.b].map(function (v) {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
  }

  function getContrastRatio(hex1, hex2) {
    const rgb1 = hexToRgb(hex1);
    const rgb2 = hexToRgb(hex2);
    if (!rgb1 || !rgb2) return null;
    const l1 = luminance(rgb1);
    const l2 = luminance(rgb2);
    const bright = Math.max(l1, l2);
    const dark = Math.min(l1, l2);
    return Number(((bright + 0.05) / (dark + 0.05)).toFixed(2));
  }

  /** Valida la configuración completa del proyecto FormForge */
  function validateProjectConfig(project) {
    const issues = [];
    if (!project) return issues;

    const fields = project.fields || [];
    const formConfig = project.formConfig || {};
    const submitConfig = project.submitConfig || {};
    const design = project.design || {};

    // 1. Validar prefijo CSS y metadatos globales
    if (!formConfig.classPrefix || !/^[a-zA-Z_-][a-zA-Z0-9_-]*$/.test(formConfig.classPrefix)) {
      issues.push({
        severity: 'error',
        scope: 'form',
        message: 'El prefijo de clases CSS debe comenzar por letra y contener solo letras, números, "-" o "_".'
      });
    }

    if (!formConfig.formId || !/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(formConfig.formId)) {
      issues.push({
        severity: 'warning',
        scope: 'form',
        message: 'El ID del formulario está vacío o contiene caracteres no recomendados.'
      });
    }

    if (fields.length === 0) {
      issues.push({
        severity: 'warning',
        scope: 'form',
        message: 'El formulario todavía no contiene campos.'
      });
    }

    // 2. Validar contraste de accesibilidad
    if (design.colors) {
      const ratio = getContrastRatio(design.colors.bg, design.colors.text);
      if (ratio !== null && ratio < 4.5) {
        issues.push({
          severity: 'warning',
          scope: 'design',
          message: 'Contraste bajo entre texto y fondo (' + ratio + ':1). WCAG AA recomienda al menos 4.5:1.'
        });
      }
    }

    // 3. Validar campos individuales y duplicados
    const seenIds = new Map();
    const seenNames = new Map();
    const allNames = new Set(fields.map(function (f) { return f.name; }).filter(Boolean));

    fields.forEach(function (field, index) {
      const labelRef = field.label || field.name || ('Campo #' + (index + 1));

      if (!field.id || !field.id.trim()) {
        issues.push({
          severity: 'error',
          scope: 'field',
          fieldUid: field.uid,
          message: '"' + labelRef + '": falta el atributo ID obligatorio.'
        });
      } else if (seenIds.has(field.id)) {
        issues.push({
          severity: 'error',
          scope: 'field',
          fieldUid: field.uid,
          message: '"' + labelRef + '": el ID "' + field.id + '" está duplicado.'
        });
      } else {
        seenIds.set(field.id, field.uid);
      }

      if (FF.isInputField(field.type)) {
        if (!field.name || !field.name.trim()) {
          issues.push({
            severity: 'error',
            scope: 'field',
            fieldUid: field.uid,
            message: '"' + labelRef + '": el atributo "name" es obligatorio para enviar datos.'
          });
        } else if (seenNames.has(field.name)) {
          issues.push({
            severity: 'error',
            scope: 'field',
            fieldUid: field.uid,
            message: '"' + labelRef + '": el atributo name "' + field.name + '" está duplicado.'
          });
        } else {
          seenNames.set(field.name, field.uid);
        }

        if (field.type !== 'hidden' && (!field.label || !field.label.trim())) {
          issues.push({
            severity: 'warning',
            scope: 'field',
            fieldUid: field.uid,
            message: 'Campo "' + (field.name || field.id) + '": sin etiqueta visible (afecta a la accesibilidad).'
          });
        }
      }

      if (FF.hasOptions(field.type) && (!field.options || field.options.length === 0)) {
        issues.push({
          severity: 'error',
          scope: 'field',
          fieldUid: field.uid,
          message: '"' + labelRef + '": requiere al menos una opción configurada.'
        });
      }

      // Validaciones de límites y regex
      const v = field.validation || {};
      if (v.minLength !== '' && v.maxLength !== '' && Number(v.minLength) > Number(v.maxLength)) {
        issues.push({
          severity: 'error',
          scope: 'field',
          fieldUid: field.uid,
          message: '"' + labelRef + '": la longitud mínima es mayor que la máxima.'
        });
      }
      if (v.min !== '' && v.max !== '' && !isNaN(Number(v.min)) && !isNaN(Number(v.max)) && Number(v.min) > Number(v.max)) {
        issues.push({
          severity: 'error',
          scope: 'field',
          fieldUid: field.uid,
          message: '"' + labelRef + '": el valor mínimo es mayor que el máximo.'
        });
      }
      if (v.pattern && v.pattern.trim()) {
        try {
          new RegExp(v.pattern);
        } catch (err) {
          issues.push({
            severity: 'error',
            scope: 'field',
            fieldUid: field.uid,
            message: '"' + labelRef + '": expresión regular inválida (' + err.message + ').'
          });
        }
      }
      if (v.matchField && !allNames.has(v.matchField)) {
        issues.push({
          severity: 'error',
          scope: 'field',
          fieldUid: field.uid,
          message: '"' + labelRef + '": el campo de coincidencia "' + v.matchField + '" no existe.'
        });
      }

      // Lógica condicional
      if (field.condition && field.condition.enabled) {
        if (!field.condition.fieldName) {
          issues.push({
            severity: 'error',
            scope: 'field',
            fieldUid: field.uid,
            message: '"' + labelRef + '": la lógica condicional está activa pero no se ha elegido el campo origen.'
          });
        } else if (!allNames.has(field.condition.fieldName)) {
          issues.push({
            severity: 'error',
            scope: 'field',
            fieldUid: field.uid,
            message: '"' + labelRef + '": la condición apunta al campo inexistente "' + field.condition.fieldName + '".'
          });
        } else if (field.condition.fieldName === field.name) {
          issues.push({
            severity: 'error',
            scope: 'field',
            fieldUid: field.uid,
            message: '"' + labelRef + '": un campo no puede depender de sí mismo.'
          });
        }
      }
    });

    // 4. Validar acción al enviar
    if (submitConfig.actionType === 'redirect') {
      if (!submitConfig.redirectUrl || !/^https?:\/\/.+|^\//.test(submitConfig.redirectUrl.trim())) {
        issues.push({
          severity: 'error',
          scope: 'submit',
          message: 'La URL de redirección al enviar debe comenzar por http://, https:// o /.'
        });
      }
    }
    if (submitConfig.actionType === 'fetch') {
      if (!submitConfig.fetchUrl || !/^https?:\/\/.+|^\//.test(submitConfig.fetchUrl.trim())) {
        issues.push({
          severity: 'error',
          scope: 'submit',
          message: 'El endpoint de fetch debe ser una URL válida.'
        });
      }
      if (submitConfig.fetchHeaders && submitConfig.fetchHeaders.trim()) {
        try {
          JSON.parse(submitConfig.fetchHeaders);
        } catch (err) {
          issues.push({
            severity: 'error',
            scope: 'submit',
            message: 'Las cabeceras JSON de fetch contienen un error de sintaxis.'
          });
        }
      }
    }

    return issues;
  }

  /** Evalúa la condición de visibilidad de un campo dado el mapa de valores actuales */
  function evaluateCondition(field, valuesMap) {
    if (!field.condition || !field.condition.enabled || !field.condition.fieldName) {
      return true;
    }
    const raw = valuesMap[field.condition.fieldName];
    const current = Array.isArray(raw) ? raw.join(',') : (raw == null ? '' : String(raw));
    const target = field.condition.value == null ? '' : String(field.condition.value);

    switch (field.condition.operator) {
      case 'equals':
        return Array.isArray(raw) ? raw.includes(target) : current === target;
      case 'not_equals':
        return Array.isArray(raw) ? !raw.includes(target) : current !== target;
      case 'contains':
        return current.toLowerCase().includes(target.toLowerCase());
      case 'empty':
        return current.trim() === '';
      case 'not_empty':
        return current.trim() !== '';
      default:
        return true;
    }
  }

  /** Valida un valor en tiempo de ejecución (usado por la vista previa interactiva) */
  function validateRuntimeField(field, value, allValues) {
    if (!FF.isInputField(field.type) || field.disabled || field.hiddenInForm) {
      return null;
    }
    const customMsg = field.errorMessage && field.errorMessage.trim();
    const isArray = Array.isArray(value);
    const isEmpty = isArray
      ? value.length === 0
      : (typeof value === 'boolean' ? !value : String(value == null ? '' : value).trim() === '');

    if (field.required && isEmpty) {
      return customMsg || 'Este campo es obligatorio.';
    }

    if (isEmpty) return null;

    const strVal = isArray ? value.join(',') : String(value);
    const v = field.validation || {};

    if ((field.type === 'email' || v.emailStrict) && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(strVal)) {
      return customMsg || 'Introduce un correo electrónico válido.';
    }

    if (field.type === 'url') {
      try {
        new URL(strVal);
      } catch (e) {
        return customMsg || 'Introduce una URL válida (ej. https://ejemplo.com).';
      }
    }

    if (v.minLength !== '' && strVal.length < Number(v.minLength)) {
      return customMsg || 'Debe tener al menos ' + v.minLength + ' caracteres.';
    }

    if (v.maxLength !== '' && strVal.length > Number(v.maxLength)) {
      return customMsg || 'No puede superar los ' + v.maxLength + ' caracteres.';
    }

    if (field.type === 'number' || field.type === 'range') {
      const num = Number(strVal);
      if (isNaN(num)) return customMsg || 'Introduce un número válido.';
      if (v.min !== '' && num < Number(v.min)) {
        return customMsg || 'El valor mínimo permitido es ' + v.min + '.';
      }
      if (v.max !== '' && num > Number(v.max)) {
        return customMsg || 'El valor máximo permitido es ' + v.max + '.';
      }
    }

    if (v.pattern && v.pattern.trim()) {
      try {
        const re = new RegExp(v.pattern);
        if (!re.test(strVal)) {
          return customMsg || 'El formato introducido no es válido.';
        }
      } catch (e) {}
    }

    if (v.matchField && allValues) {
      const otherVal = allValues[v.matchField] || '';
      if (strVal !== String(otherVal)) {
        return customMsg || 'El valor no coincide con ' + v.matchField + '.';
      }
    }

    return null;
  }

  FF.validation = {
    getContrastRatio: getContrastRatio,
    validateProjectConfig: validateProjectConfig,
    evaluateCondition: evaluateCondition,
    validateRuntimeField: validateRuntimeField
  };
})(window);

