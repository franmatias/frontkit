import DOMPurify from 'dompurify'
const controls = [
  'text',
  'textarea',
  'email',
  'password',
  'number',
  'tel',
  'url',
  'search',
  'date',
  'time',
  'datetime-local',
  'month',
  'week',
  'range',
  'color',
  'file',
  'hidden',
  'checkbox',
  'radio',
  'submit',
  'reset',
  'button',
]
export function importHtml(source: string) {
  if (new Blob([source]).size > 1048576) throw Error('El HTML supera 1 MB.')
  const fragment = DOMPurify.sanitize(source, {
    RETURN_DOM_FRAGMENT: true,
    ALLOWED_TAGS: [
      'form',
      'input',
      'select',
      'textarea',
      'option',
      'optgroup',
      'fieldset',
      'legend',
      'button',
      'label',
      'div',
      'span',
      'p',
      'h1',
      'h2',
      'h3',
      'datalist',
      'small',
    ],
    ALLOWED_ATTR: [
      'role',
      'class',
      'list',
      'aria-describedby',
      'accept',
      'aria-label',
      'name',
      'id',
      'type',
      'for',
      'multiple',
      'checked',
      'selected',
      'required',
      'placeholder',
      'autocomplete',
      'readonly',
      'disabled',
      'value',
      'label',
      'min',
      'max',
      'step',
      'pattern',
      'minlength',
      'maxlength',
      'rows',
      'method',
      'action',
    ],
  })
  const form = fragment.querySelector('form')
  if (!form) throw Error('No se ha encontrado ningún elemento <form>.')
  const fields: Record<string, unknown>[] = [],
    groups = new Map<string, Record<string, unknown>[]>(),
    ids = new Set<string>()
  const notes = new Set<string>()
  const labelFor = (el: Element) =>
    Array.from(form.querySelectorAll('label'))
      .find((l) => el.id && l.htmlFor === el.id)
      ?.textContent?.trim() || el.closest('label')?.textContent?.trim()
  const parents = new Map<Element, string>()
  const elementsById = new Map(Array.from(fragment.querySelectorAll('[id]'), el => [el.id, el]))
  const containerSelector = 'fieldset,div[role="group"]'
  for (const el of form.querySelectorAll<HTMLInputElement>(
    `${containerSelector},input,select,textarea,button`,
  )) {
    if (el.matches(containerSelector)) {
      const uid = crypto.randomUUID()
      const label = el.querySelector(':scope > legend')?.textContent || el.getAttribute('aria-label') || 'Grupo de campos'
      parents.set(el, uid)
      const owner = el.parentElement?.closest(containerSelector)
      if (owner) notes.add('Los grupos anidados se importan como grupos independientes.')
      fields.push({ uid, type: el.matches('fieldset') ? 'fieldset' : 'group', label, legend: label })
      continue
    }
    const owner = el.closest(containerSelector)
    const parentUid = owner ? parents.get(owner) : undefined
    let type =
      el.tagName === 'INPUT'
        ? el.type
        : el.tagName === 'BUTTON'
          ? el.type
          : el.tagName.toLowerCase()
    if (type !== 'select' && !controls.includes(type)) {
      notes.add('Control aproximado a texto: ' + type)
      type = 'text'
    }
    const name = el.name || 'campo_' + (fields.length + 1)
    let label = labelFor(el) || el.textContent?.trim() || name
    let options: Record<string, unknown>[] = []
    const list = elementsById.get(el.getAttribute('list') || '')
    if (type === 'text' && list?.tagName === 'DATALIST') {
      type = 'datalist'
      options = Array.from(list.querySelectorAll('option'), option => ({
        label: option.label || option.value, value: option.value, checked: false, group: '',
      }))
    }
    if (el.tagName === 'SELECT') {
      type = el.multiple
        ? 'multiselect'
        : el.querySelector('optgroup')
          ? 'select-grouped'
          : 'select'
      options = Array.from(el.querySelectorAll('option')).map((o) => ({
        label: o.textContent || o.value,
        value: o.value,
        checked: o.selected,
        group: o.closest('optgroup')?.label ?? '',
      }))
      label = labelFor(el) || name
    }
    if (
      type === 'radio' ||
      (type === 'checkbox' &&
        Array.from(form.querySelectorAll('input')).filter(
          (i) => i.type === 'checkbox' && i.name === name,
        ).length > 1)
    ) {
      const key = (parentUid || '') + ':' + type + ':' + name,
        option = { label, value: el.value, checked: el.checked, group: '' }
      if (groups.has(key)) {
        groups.get(key)!.push(option)
        continue
      }
      options = [option]
      groups.set(key, options)
      label =
        el.closest('fieldset')?.querySelector('legend')?.textContent || name
      if (type === 'checkbox') type = 'checkbox-group'
    }
    let id = (el.id || name).replace(/[^a-zA-Z0-9_-]/g, '-') || 'campo'
    while (ids.has(id)) id += '-2'
    ids.add(id)
    fields.push({
      parentUid,
      type,
      id,
      name,
      label,
      required: el.required,
      disabled: el.disabled,
      readonly: el.readOnly,
      customClass: el.className,
      multipleFiles: type === 'file' && el.multiple,
      accept: type === 'file' ? el.accept : '',
      helpText: (el.getAttribute('aria-describedby') || '').split(/\s+/)
        .map(ref => elementsById.get(ref)?.textContent?.trim()).filter(Boolean).join(' '),
      autocomplete: el.autocomplete || '',
      placeholder: el.placeholder || '',
      defaultValue:
        type === 'checkbox' ? String(el.checked) : type === 'password' || type === 'file' ? '' : el.value || '',
      options,
      validation: {
        min: el.min || '',
        max: el.max || '',
        stepVal: el.step || '',
        pattern: el.pattern || '',
        minLength: el.getAttribute('minlength') || '',
        maxLength: el.getAttribute('maxlength') || '',
      },
    })
  }
  if (!fields.length)
    throw Error('El formulario no contiene controles compatibles.')
  const name =
    form.querySelector('h1,h2,h3')?.textContent?.trim() ||
    form.getAttribute('name') ||
    'Formulario importado'
  return {
    project: {
      projectName: name,
      formConfig: {
        title: name,
        method:
          form.method.toUpperCase() === 'POST' ? 'POST' : 'GET',
      },
      fields,
    },
    notes: [
      ...notes,
      'Se importan los controles del primer formulario. El diseño y los scripts se omiten.',
    ],
  }
}

