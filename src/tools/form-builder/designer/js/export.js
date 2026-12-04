/**
 * FormForge — Módulo de exportación, portapapeles, JSON y empaquetado ZIP (js/export.js)
 * Usa JSZip vía CDN si está disponible e incluye un generador ZIP nativo sin dependencias como fallback.
 */
(function (global) {
  'use strict';

  global.FormForge ||= {};
  const FF = global.FormForge;

  function sanitizeFilename(name) {
    return String(name || 'formforge')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'formforge';
  }

  /** Copiar texto al portapapeles con fallback para entornos file:// */
  async function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (e) {}
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
    return ok;
  }

  function downloadBlob(filename, blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function downloadText(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType || 'text/plain;charset=utf-8' });
    downloadBlob(filename, blob);
  }

  /* =========================================================================
     Fallback nativo de creación ZIP (STORE sin compresión + CRC-32 estándar)
     Garantiza descarga ZIP funcional incluso sin conexión al CDN de JSZip
     ========================================================================= */
  const CRC_TABLE = (function () {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let k = 0; k < 8; k++) {
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      }
      table[i] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function createNativeZipBlob(files) {
    const encoder = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    files.forEach(function (file) {
      const nameBytes = encoder.encode(file.name);
      const dataBytes = encoder.encode(file.content);
      const crc = crc32(dataBytes);
      const size = dataBytes.length;

      // Local File Header (30 bytes + name)
      const localHeader = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(localHeader.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true); // UTF-8
      lv.setUint16(8, 0, true);      // STORE
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      localHeader.set(nameBytes, 30);

      localParts.push(localHeader, dataBytes);

      // Central Directory Header (46 bytes + name)
      const centralHeader = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(centralHeader.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      centralHeader.set(nameBytes, 46);

      centralParts.push(centralHeader);
      offset += localHeader.length + dataBytes.length;
    });

    const centralSize = centralParts.reduce(function (acc, p) { return acc + p.length; }, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob(localParts.concat(centralParts, [eocd]), { type: 'application/zip' });
  }

  /** Exporta index.html, styles.css y script.js empaquetados en un ZIP */
  async function exportZip(project, minify) {
    const generated = FF.codeGenerator.generateAll(project, minify);
    const baseName = sanitizeFilename(project.projectName || project.formConfig.formId);
    const files = [
      { name: 'index.html', content: generated.html },
      { name: 'styles.css', content: generated.css },
      { name: 'script.js', content: generated.js },
      ...Object.entries({ ...FF.contractFiles(project), ...FF.componentFiles(project) }).map(([name, content]) => ({ name, content })),
      { name: 'README.md', content: [
        '# Formulario', '',
        'Abre index.html para probar el formulario. Configura el destino y valida los datos en tu servidor antes de publicar.',
        'Copia el componente React, Vue o Svelte junto con styles.css para integrarlo en tu aplicación. Lee los valores con FormData.',
        'schema.json usa JSON Schema 2020-12. Activa la validación de formatos en tu validador.',
        'Puedes usar schema.valibot.ts con Valibot 1 o schema.zod.ts con Zod 4. form-values.ts describe los valores normalizados.',
        'Antes de validar FormData convierte números y booleanos, agrupa selecciones múltiples y omite los campos opcionales vacíos.',
        'Los archivos se representan por listas de nombres. Valida su contenido, tamaño y permisos por separado.',
        'Comprueba también las condiciones entre campos y las reglas de negocio en el servidor.', ''
      ].join('\n') }
    ];

    if (typeof global.JSZip === 'function') {
      const zip = new global.JSZip();
      files.forEach(function (f) { zip.file(f.name, f.content); });
      const blob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(baseName + '.zip', blob);
    } else {
      const blob = createNativeZipBlob(files);
      downloadBlob(baseName + '.zip', blob);
    }
  }

  function exportSingleHtml(project, minify) {
    const generated = FF.codeGenerator.generateAll(project, minify);
    const baseName = sanitizeFilename(project.projectName || 'formulario');
    downloadText(baseName + '-standalone.html', generated.single, 'text/html;charset=utf-8');
  }

  function exportFileByTab(project, tab, minify) {
    const generated = FF.codeGenerator.generateAll(project, minify);
    if (tab === 'html') downloadText('index.html', generated.html, 'text/html;charset=utf-8');
    else if (tab === 'css') downloadText('styles.css', generated.css, 'text/css;charset=utf-8');
    else if (tab === 'js') downloadText('script.js', generated.js, 'application/javascript;charset=utf-8');
    else if (tab === 'single') exportSingleHtml(project, minify);
  }

  function exportProjectJson(project) {
    const baseName = sanitizeFilename(project.projectName || 'proyecto');
    const payload = JSON.stringify({
      format: 'formforge-project',
      version: 1,
      exportedAt: new Date().toISOString(),
      project: project
    }, null, 2);
    downloadText(baseName + '.frontkit-form.json', payload, 'application/json;charset=utf-8');
  }

  function importProjectJson(file, onSuccess, onError) {
    if (!file) return;
    if(file.size>1048576){onError('El archivo supera 1 MB.');return}
    const reader = new FileReader();
    reader.onload = function () {
      try {
        const parsed = JSON.parse(String(reader.result || ''), (key, value) => {
          if (['__proto__', 'prototype', 'constructor'].includes(key)) throw Error('Propiedad JSON no válida.');
          return value;
        });
        const candidate = parsed && parsed.project ? parsed.project : parsed;
        if (!candidate || !Array.isArray(candidate.fields)) {
          throw new Error('El archivo no contiene una estructura válida de proyecto FormForge.');
        }
        onSuccess(candidate);
      } catch (err) {
        onError(err.message || 'Error leyendo el archivo JSON.');
      }
    };
    reader.onerror = function () { onError('No se pudo leer el archivo seleccionado.'); };
    reader.readAsText(file);
  }

  FF.exporter = {
    copyToClipboard: copyToClipboard,
    downloadText: downloadText,
    exportZip: exportZip,
    exportSingleHtml: exportSingleHtml,
    exportFileByTab: exportFileByTab,
    exportProjectJson: exportProjectJson,
    importProjectJson: importProjectJson
  };
})(window);

