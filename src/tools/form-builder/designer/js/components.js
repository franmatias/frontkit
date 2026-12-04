// Serialize generated form elements as static framework markup. Text and
// attribute values are data, including braces or quotes typed into the editor.
(function (kit) {
  const reactNames = {
    class: 'className', for: 'htmlFor', readonly: 'readOnly', maxlength: 'maxLength',
    minlength: 'minLength', autocomplete: 'autoComplete', tabindex: 'tabIndex', inputmode: 'inputMode',
  }
  const booleans = new Set(['multiple', 'required', 'disabled', 'readonly', 'checked', 'hidden', 'novalidate'])
  function literal(value) {
    return JSON.stringify(value).replaceAll('<', '\\u003c')
  }
  function element(node, level) {
    if (node.nodeType === 3) return node.textContent.trim() ? '{' + literal(node.textContent) + '}' : ''
    if (node.nodeType !== 1) return ''
    const tag = node.localName
    const attrs = []
    for (const { name, value } of node.attributes) {
      if (name === 'style' || name === 'selected') continue
      let key = Object.hasOwn(reactNames, name) ? reactNames[name] : name
      if (name === 'checked') key = 'defaultChecked'
      if (name === 'value' && tag === 'input') key = 'defaultValue'
      if (name === 'novalidate') key = 'noValidate'
      attrs.push(key + '={' + (booleans.has(name) ? 'true' : literal(value)) + '}')
    }
    if (tag === 'select') {
      const selected = Array.from(node.selectedOptions, option => option.value)
      attrs.push('defaultValue={' + literal(node.multiple ? selected : selected[0] || '') + '}')
    }
    if (tag === 'textarea') attrs.push('defaultValue={' + literal(node.value) + '}')
    if (tag === 'form') attrs.push('onSubmit={handleSubmit}')
    const open = '<' + [tag, ...attrs].join(' ')
    const children = tag === 'textarea' ? [] : Array.from(node.childNodes, child => element(child, level + 1)).filter(Boolean)
    if (!children.length) return open + ' />'
    const indent = '  '.repeat(level)
    return open + '>\n' + children.map(child => indent + '  ' + child).join('\n') + '\n' + indent + '</' + tag + '>'
  }
  function files(project) {
    const html = kit.codeGenerator.generateHtml(project)
    const form = new DOMParser().parseFromString(html, 'text/html').querySelector('form')
    const fragment = form.outerHTML
    // Framework components expose a native, uncontrolled form, with all steps visible.
    for (const ui of form.querySelectorAll('[data-step-ui]')) ui.remove()
    const markup = form.outerHTML
    const handler = [
      '  event.preventDefault()',
      '  const data = new FormData(event.target as HTMLFormElement)',
      '  // Conecta aquí tu servicio de envío y valida los datos en el servidor.',
      '  void data',
    ].join('\n')
    const vue = '<script setup lang="ts">\nimport "./styles.css"\nfunction handleSubmit(event: SubmitEvent) {\n' +
      handler + '\n}\n</script>\n\n<template>\n  <div @submit="handleSubmit">\n' +
      // v-pre prevents interpolation of user strings, also inside attributes.
      markup.replace('<form ', '<form v-pre ') + '\n  </div>\n</template>\n'
    const svelte = '<script lang="ts">\n  import "./styles.css"\n  function handleSubmit(event: SubmitEvent) {\n' +
      handler + '\n  }\n</script>\n\n' + markup.replaceAll('{', '&#123;').replaceAll('}', '&#125;')
        .replace('<form ', '<form onsubmit={handleSubmit} ') + '\n'
    const react = 'import type { FormEvent } from "react"\nimport "./styles.css"\n\n' +
      'function handleSubmit(event: FormEvent<HTMLFormElement>) {\n' + handler + '\n}\n\n' +
      'export default function Formulario() {\n  return (\n    ' + element(form, 2) + '\n  )\n}\n'
    return { 'form.html': fragment, 'Formulario.tsx': react, 'Formulario.vue': vue, 'Formulario.svelte': svelte }
  }
  kit.componentFiles = files
})(window.FormForge)
