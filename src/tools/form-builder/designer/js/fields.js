/**
 * FormForge — Catálogo de tipos de campos y presets de temas (js/fields.js)
 * Define el esquema de cada tipo de campo soportado y las fábricas de creación.
 */
(function (global) {
  'use strict';

  global.FormForge ||= {};
  const FF = global.FormForge;

  /** Presets de temas visuales completos */
  const THEME_PRESETS = {
    minimalist: {
      id: 'minimalist',
      name: 'Minimalista',
      colors: {
        primary: '#18181b',
        secondary: '#52525b',
        bg: '#ffffff',
        inputBg: '#ffffff',
        text: '#18181b',
        muted: '#71717a',
        border: '#e4e4e7',
        error: '#dc2626',
        success: '#16a34a',
        focus: '#18181b'
      },
      typography: {
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        baseSize: 15,
        fontWeight: 400,
        lineHeight: 1.5,
        letterSpacing: 0
      },
      radius: 4,
      shadow: 'none',
      gap: 16,
      borderWidth: 1,
      inputStyle: 'underlined',
      labelLayout: 'top',
      buttonVariant: 'primary',
      buttonSize: 'md'
    },
    modern: {
      id: 'modern',
      name: 'Moderno',
      colors: {
        primary: '#4f46e5',
        secondary: '#64748b',
        bg: '#ffffff',
        inputBg: '#ffffff',
        text: '#0f172a',
        muted: '#64748b',
        border: '#cbd5e1',
        error: '#dc2626',
        success: '#16a34a',
        focus: '#4f46e5'
      },
      typography: {
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        baseSize: 15,
        fontWeight: 400,
        lineHeight: 1.5,
        letterSpacing: 0
      },
      radius: 8,
      shadow: 'md',
      gap: 16,
      borderWidth: 1,
      inputStyle: 'default',
      labelLayout: 'top',
      buttonVariant: 'primary',
      buttonSize: 'md'
    },
    material: {
      id: 'material',
      name: 'Material',
      colors: {
        primary: '#1976d2',
        secondary: '#455a64',
        bg: '#ffffff',
        inputBg: '#f5f7fa',
        text: '#1f2937',
        muted: '#6b7280',
        border: '#9ca3af',
        error: '#d32f2f',
        success: '#2e7d32',
        focus: '#1976d2'
      },
      typography: {
        fontFamily: 'Roboto, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        baseSize: 15,
        fontWeight: 400,
        lineHeight: 1.5,
        letterSpacing: 0.01
      },
      radius: 6,
      shadow: 'md',
      gap: 18,
      borderWidth: 1,
      inputStyle: 'filled',
      labelLayout: 'floating',
      buttonVariant: 'primary',
      buttonSize: 'md'
    },
    neomorphic: {
      id: 'neomorphic',
      name: 'Neomórfico',
      colors: {
        primary: '#6366f1',
        secondary: '#64748b',
        bg: '#e6ebf2',
        inputBg: '#e6ebf2',
        text: '#1e293b',
        muted: '#64748b',
        border: '#d1d9e6',
        error: '#e11d48',
        success: '#059669',
        focus: '#6366f1'
      },
      typography: {
        fontFamily: '"Plus Jakarta Sans", Inter, -apple-system, sans-serif',
        baseSize: 15,
        fontWeight: 500,
        lineHeight: 1.5,
        letterSpacing: 0
      },
      radius: 14,
      shadow: 'lg',
      gap: 18,
      borderWidth: 1,
      inputStyle: 'default',
      labelLayout: 'top',
      buttonVariant: 'primary',
      buttonSize: 'md'
    },
    brutalist: {
      id: 'brutalist',
      name: 'Brutalista',
      colors: {
        primary: '#ff5500',
        secondary: '#111111',
        bg: '#fffdf2',
        inputBg: '#ffffff',
        text: '#111111',
        muted: '#3f3f46',
        border: '#111111',
        error: '#dc2626',
        success: '#15803d',
        focus: '#ff5500'
      },
      typography: {
        fontFamily: '"Space Grotesk", "Arial Black", system-ui, sans-serif',
        baseSize: 15,
        fontWeight: 500,
        lineHeight: 1.45,
        letterSpacing: 0.01
      },
      radius: 0,
      shadow: 'none',
      gap: 16,
      borderWidth: 2,
      inputStyle: 'default',
      labelLayout: 'top',
      buttonVariant: 'primary',
      buttonSize: 'md'
    },
    corporate: {
      id: 'corporate',
      name: 'Corporativo',
      colors: {
        primary: '#0f4c81',
        secondary: '#334155',
        bg: '#ffffff',
        inputBg: '#f8fafc',
        text: '#0f172a',
        muted: '#475569',
        border: '#cbd5e1',
        error: '#b91c1c',
        success: '#15803d',
        focus: '#0f4c81'
      },
      typography: {
        fontFamily: '"Segoe UI", system-ui, -apple-system, sans-serif',
        baseSize: 14,
        fontWeight: 400,
        lineHeight: 1.5,
        letterSpacing: 0
      },
      radius: 5,
      shadow: 'sm',
      gap: 14,
      borderWidth: 1,
      inputStyle: 'default',
      labelLayout: 'top',
      buttonVariant: 'primary',
      buttonSize: 'md'
    },
    dark: {
      id: 'dark',
      name: 'Oscuro',
      colors: {
        primary: '#818cf8',
        secondary: '#475569',
        bg: '#111827',
        inputBg: '#1f2937',
        text: '#f8fafc',
        muted: '#94a3b8',
        border: '#334155',
        error: '#f87171',
        success: '#4ade80',
        focus: '#818cf8'
      },
      typography: {
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        baseSize: 15,
        fontWeight: 400,
        lineHeight: 1.5,
        letterSpacing: 0
      },
      radius: 8,
      shadow: 'lg',
      gap: 16,
      borderWidth: 1,
      inputStyle: 'default',
      labelLayout: 'top',
      buttonVariant: 'primary',
      buttonSize: 'md'
    }
  };

  /** Categorías y tipos de campos completos */
  const FIELD_CATEGORIES = [
    {
      id: 'basic',
      label: 'Entrada básica',
      items: [
        { type: 'text', label: 'Texto', icon: 'Aa', defaultLabel: 'Campo de texto', placeholder: 'Escribe aquí...' },
        { type: 'textarea', label: 'Texto largo', icon: '¶', defaultLabel: 'Mensaje', placeholder: 'Escribe tu mensaje...' },
        { type: 'email', label: 'Correo', icon: '@', defaultLabel: 'Correo electrónico', placeholder: 'nombre@empresa.com' },
        { type: 'password', label: 'Contraseña', icon: '••', defaultLabel: 'Contraseña', placeholder: '••••••••' },
        { type: 'number', label: 'Número', icon: '#', defaultLabel: 'Cantidad', placeholder: '0' },
        { type: 'tel', label: 'Teléfono', icon: '☎', defaultLabel: 'Teléfono', placeholder: '+34 600 000 000' },
        { type: 'url', label: 'URL', icon: '🔗', defaultLabel: 'Sitio web', placeholder: 'https://ejemplo.com' },
        { type: 'search', label: 'Búsqueda', icon: '⌕', defaultLabel: 'Buscar', placeholder: 'Buscar término...' }
      ]
    },
    {
      id: 'datetime',
      label: 'Fecha y hora',
      items: [
        { type: 'date', label: 'Fecha', icon: '📅', defaultLabel: 'Fecha' },
        { type: 'time', label: 'Hora', icon: '⏱', defaultLabel: 'Hora' },
        { type: 'datetime-local', label: 'Fecha y hora', icon: '🗓', defaultLabel: 'Fecha y hora' },
        { type: 'month', label: 'Mes', icon: 'M', defaultLabel: 'Mes' },
        { type: 'week', label: 'Semana', icon: 'S', defaultLabel: 'Semana' }
      ]
    },
    {
      id: 'special',
      label: 'Especiales',
      items: [
        { type: 'range', label: 'Rango', icon: '⊶', defaultLabel: 'Nivel', defaultValue: '50' },
        { type: 'color', label: 'Color', icon: '🎨', defaultLabel: 'Color favorito', defaultValue: '#4f46e5' },
        { type: 'file', label: 'Archivo', icon: '📎', defaultLabel: 'Adjuntar archivo' },
        { type: 'hidden', label: 'Oculto', icon: '◌', defaultLabel: 'Campo oculto', defaultValue: 'valor_oculto' }
      ]
    },
    {
      id: 'selection',
      label: 'Selección',
      items: [
        { type: 'checkbox', label: 'Casilla', icon: '☑', defaultLabel: 'Acepto los términos y condiciones' },
        { type: 'checkbox-group', label: 'Casillas múlt.', icon: '☰', defaultLabel: 'Selecciona opciones' },
        { type: 'radio', label: 'Radio buttons', icon: '◉', defaultLabel: 'Elige una opción' },
        { type: 'toggle', label: 'Interruptor', icon: '⏻', defaultLabel: 'Activar notificaciones' },
        { type: 'select', label: 'Select simple', icon: '▾', defaultLabel: 'Seleccionar opción', placeholder: 'Selecciona...' },
        { type: 'multiselect', label: 'Select múltiple', icon: '▤', defaultLabel: 'Selección múltiple' },
        { type: 'datalist', label: 'Datalist', icon: '⚡', defaultLabel: 'Ciudad o sugerencia', placeholder: 'Escribe o elige...' },
        { type: 'select-grouped', label: 'Select agrupado', icon: '◫', defaultLabel: 'País / Región', placeholder: 'Selecciona...' }
      ]
    },
    {
      id: 'buttons',
      label: 'Botones',
      items: [
        { type: 'submit', label: 'Botón enviar', icon: '➤', defaultLabel: 'Enviar formulario' },
        { type: 'reset', label: 'Reiniciar', icon: '↺', defaultLabel: 'Limpiar' },
        { type: 'button', label: 'Botón genérico', icon: '◻', defaultLabel: 'Acción' }
      ]
    },
    {
      id: 'layout',
      label: 'Estructura y texto',
      items: [
        { type: 'fieldset', label: 'Fieldset', icon: '▢', defaultLabel: 'Datos de sección' },
        { type: 'group', label: 'Grupo visual', icon: '⊞', defaultLabel: 'Grupo de campos' },
        { type: 'heading', label: 'Título', icon: 'H', defaultLabel: 'Título de sección' },
        { type: 'paragraph', label: 'Párrafo ayuda', icon: 'P', defaultLabel: 'Texto explicativo para guiar al usuario.' },
        { type: 'info', label: 'Texto aviso', icon: 'ℹ', defaultLabel: 'Información importante sobre este apartado.' },
        { type: 'divider', label: 'Separador', icon: '—', defaultLabel: 'Separador' }
      ]
    }
  ];

  const FIELD_MAP = {};
  FIELD_CATEGORIES.forEach(function (cat) {
    cat.items.forEach(function (item) {
      FIELD_MAP[item.type] = Object.assign({ category: cat.id }, item);
    });
  });

  const OPTION_TYPES = ['checkbox-group', 'radio', 'select', 'multiselect', 'datalist', 'select-grouped'];
  const BUTTON_TYPES = ['submit', 'reset', 'button'];
  const STRUCTURAL_TYPES = ['fieldset', 'group', 'heading', 'paragraph', 'info', 'divider'];

  let _uidCounter = 1;

  function generateUid() {
    return 'fld_' + Date.now().toString(36) + '_' + (_uidCounter++).toString(36);
  }

  function slugify(str) {
    return String(str || 'campo')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'campo';
  }

  function getDefaultOptions(type) {
    if (type === 'select-grouped') {
      return [
        { label: 'España', value: 'es', group: 'Europa', checked: false },
        { label: 'Francia', value: 'fr', group: 'Europa', checked: false },
        { label: 'México', value: 'mx', group: 'América', checked: false },
        { label: 'Argentina', value: 'ar', group: 'América', checked: false }
      ];
    }
    if (type === 'datalist') {
      return [
        { label: 'Madrid', value: 'Madrid', group: '', checked: false },
        { label: 'Barcelona', value: 'Barcelona', group: '', checked: false },
        { label: 'Sevilla', value: 'Sevilla', group: '', checked: false },
        { label: 'Valencia', value: 'Valencia', group: '', checked: false }
      ];
    }
    if (OPTION_TYPES.includes(type)) {
      return [
        { label: 'Opción 1', value: 'opcion_1', group: '', checked: false },
        { label: 'Opción 2', value: 'opcion_2', group: '', checked: false },
        { label: 'Opción 3', value: 'opcion_3', group: '', checked: false }
      ];
    }
    return [];
  }

  /** Crea una instancia completa y normalizada de un campo */
  function createField(type, overrides) {
    const meta = FIELD_MAP[type] || FIELD_MAP.text;
    const uid = generateUid();
    const suffix = (_uidCounter).toString();
    const baseName = slugify(type === 'email' ? 'email' : meta.defaultLabel) + '_' + suffix;

    const field = {
      uid: uid,
      type: meta.type,
      label: meta.defaultLabel,
      name: STRUCTURAL_TYPES.includes(type) || BUTTON_TYPES.includes(type) ? '' : baseName,
      id: baseName,
      placeholder: meta.placeholder || '',
      defaultValue: meta.defaultValue || '',
      helpText: '',
      tooltip: '',
      errorMessage: '',
      required: false,
      hiddenInForm: false,
      disabled: false,
      readonly: false,
      autocomplete: type === 'email' ? 'email' : type === 'tel' ? 'tel' : type === 'password' ? 'current-password' : '',
      width: '100',
      step: 0,
      customClass: '',
      dataAttrs: [],
      ariaAttrs: [],
      options: getDefaultOptions(type),
      rows: 4,
      accept: '',
      multipleFiles: false,
      headingLevel: 'h3',
      content: (type === 'paragraph' || type === 'info') ? meta.defaultLabel : '',
      infoVariant: 'info',
      legend: type === 'fieldset' ? 'Sección del formulario' : '',
      buttonVariant: type === 'reset' ? 'ghost' : type === 'button' ? 'secondary' : 'primary',
      buttonSize: 'md',
      icon: meta.icon || '•',
      validation: {
        minLength: '',
        maxLength: '',
        min: type === 'range' ? '0' : '',
        max: type === 'range' ? '100' : '',
        stepVal: type === 'range' ? '1' : '',
        pattern: '',
        emailStrict: type === 'email',
        matchField: '',
        customJs: ''
      },
      condition: {
        enabled: false,
        fieldName: '',
        operator: 'equals',
        value: ''
      }
    };

    if (overrides && typeof overrides === 'object') {
      const mergedValidation = Object.assign({}, field.validation, overrides.validation || {});
      const mergedCondition = Object.assign({}, field.condition, overrides.condition || {});
      Object.assign(field, overrides);
      field.validation = mergedValidation;
      field.condition = mergedCondition;
      if (!overrides.uid) field.uid = uid;
      if (overrides.options) {
        field.options = overrides.options.map(function (o) {
          return Object.assign({ label: '', value: '', group: '', checked: false }, o);
        });
      }
    }

    return field;
  }

  FF.isContainer = field => field && ['fieldset', 'group'].includes(field.type);
  // Containers occupy one grid cell. Children keep their own widths inside its grid.
  FF.renderGrouped = function (fields, render) {
    const children = new Map();
    for (const field of fields) {
      if (!children.has(field.parentUid)) children.set(field.parentUid, []);
      children.get(field.parentUid).push(field);
    }
    return fields.filter(field => !field.parentUid).map(field => {
      const contents = (children.get(field.uid) || []).map(child => render(child, '')).join('');
      return render(field, contents);
    }).join('');
  };
  FF.THEME_PRESETS = THEME_PRESETS;
  FF.FIELD_CATEGORIES = FIELD_CATEGORIES;
  FF.FIELD_MAP = FIELD_MAP;
  FF.OPTION_TYPES = OPTION_TYPES;
  FF.BUTTON_TYPES = BUTTON_TYPES;
  FF.STRUCTURAL_TYPES = STRUCTURAL_TYPES;
  FF.createField = createField;
  FF.generateUid = generateUid;
  FF.slugify = slugify;
  FF.hasOptions = function (type) { return OPTION_TYPES.includes(type); };
  FF.isButton = function (type) { return BUTTON_TYPES.includes(type); };
  FF.isStructural = function (type) { return STRUCTURAL_TYPES.includes(type); };
  FF.isInputField = function (type) { return !BUTTON_TYPES.includes(type) && !STRUCTURAL_TYPES.includes(type); };
  FF.getFieldMeta = function (type) { return FIELD_MAP[type] || FIELD_MAP.text; };
})(window);
