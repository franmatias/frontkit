// Contracts describe normalized submission data. All generated source literals
// pass through JSON serialization, including custom field names and patterns.
(function (kit) {
  const formats = { email: 'email', url: 'uri', date: 'date' }
  const choices = ['select', 'select-grouped', 'radio', 'checkbox-group', 'multiselect']

  function bounds(schema, rules, keys) {
    for (const [source, target] of keys) {
      const value = rules[source]
      if (value !== '' && value != null && Number.isFinite(Number(value))) {
        schema[target] = Number(value)
      }
    }
    return schema
  }

  function describe(field) {
    const rules = field.validation || {}
    if (['number', 'range'].includes(field.type)) {
      return bounds({ type: 'number' }, rules, [['min', 'minimum'], ['max', 'maximum']])
    }
    if (['checkbox', 'toggle'].includes(field.type)) {
      return field.required ? { type: 'boolean', const: true } : { type: 'boolean' }
    }
    const item = { type: 'string' }
    if (choices.includes(field.type)) {
      const options = [...new Set((field.options || []).map(option => String(option.value)))]
      if (options.length) item.enum = options
    }
    if (['multiselect', 'checkbox-group', 'file'].includes(field.type)) {
      const array = { type: 'array', items: item }
      if (field.required) array.minItems = 1
      if (field.type === 'file' && !field.multipleFiles) array.maxItems = 1
      return array
    }
    if (Object.hasOwn(formats, field.type)) item.format = formats[field.type]
    if (rules.pattern) item.pattern = '^(?:' + rules.pattern + ')$'
    bounds(item, rules, [['minLength', 'minLength'], ['maxLength', 'maxLength']])
    if (field.required) item.minLength = Math.max(1, item.minLength || 0)
    return item
  }

  function typescript(node) {
    if (node.const === true) return 'true'
    if (node.enum) return node.enum.map(value => JSON.stringify(value)).join(' | ')
    return node.type === 'array' ? 'Array<' + typescript(node.items) + '>' : node.type
  }

  function validator(node, library) {
    const v = library === 'valibot'
    const prefix = v ? 'v.' : 'z.'
    if (node.const === true) return prefix + 'literal(true)'
    let base = prefix + node.type + '(' + (node.items ? validator(node.items, library) : '') + ')'
    if (node.enum && v) base = prefix + (v ? 'picklist' : 'enum') + '(' + JSON.stringify(node.enum) + ')'
    const checks = []
    const add = (name, args = '') => checks.push(name + '(' + args + ')')
    if (node.format) add(({ email: 'email', uri: 'url', date: v ? 'isoDate' : 'date' })[node.format])
    if (node.pattern) add('regex', 'new RegExp(' + JSON.stringify(node.pattern) + ', "u")')
    for (const [key, fn, method] of [
      ['minimum', 'minValue', 'min'], ['maximum', 'maxValue', 'max'],
      ['minLength', 'minLength', 'min'], ['maxLength', 'maxLength', 'max'],
      ['minItems', 'minLength', 'min'], ['maxItems', 'maxLength', 'max'],
    ]) {
      // Zod enums are already exact literals and do not have string methods.
      if (node[key] !== undefined) add(v ? fn : method, String(node[key]))
    }
    if (!v && node.enum) add('pipe', 'z.enum(' + JSON.stringify(node.enum) + ')')
    if (!checks.length) return base
    return v ? 'v.pipe(' + [base, ...checks.map(check => 'v.' + check)].join(', ') + ')' :
      [base, ...checks].join('.')
  }

  function files(project) {
    const properties = Object.create(null)
    const required = new Set()
    const hiddenGroups = new Set(project.fields.filter(field => field.hiddenInForm).map(field => field.uid))
    for (const field of project.fields) {
      if (!field.name || field.hiddenInForm || (field.parentUid && hiddenGroups.has(field.parentUid)) || field.disabled || !kit.isInputField(field.type)) continue
      properties[field.name] = describe(field)
      if (field.required && !field.condition?.enabled) required.add(field.name)
    }
    const schema = {
      $schema: 'https://json-schema.org/draft/2020-12/schema',
      type: 'object', additionalProperties: false, properties, required: [...required],
    }
    const entries = Object.entries(properties)
    function module(library) {
      const v = library === 'valibot'
      const alias = v ? 'v' : 'z'
      const lines = entries.map(([name, node]) => {
        let expr = validator(node, library)
        if (!required.has(name)) expr = v ? 'v.optional(' + expr + ')' : expr + '.optional()'
        return '  [' + JSON.stringify(name) + ']: ' + expr + ','
      })
      return 'import * as ' + alias + ' from "' + library + '"\n\nexport const formSchema = ' +
        alias + '.strictObject({\n' + lines.join('\n') + '\n})\n'
    }
    return {
      'schema.json': JSON.stringify(schema, null, 2) + '\n',
      'form-values.ts': 'export interface FormValues {\n' + entries.map(([name, node]) =>
        '  ' + JSON.stringify(name) + (required.has(name) ? ': ' : '?: ') + typescript(node)
      ).join('\n') + '\n}\n',
      'schema.valibot.ts': module('valibot'),
      'schema.zod.ts': module('zod'),
    }
  }
  kit.contractFiles = files
})(window.FormForge)
