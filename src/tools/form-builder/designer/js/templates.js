/**
 * FormForge — Plantillas prediseñadas (js/templates.js)
 * Incluye 8 plantillas listas para usar: contacto, registro, inicio de sesión,
 * encuesta, solicitud de empleo, checkout, suscripción y multipaso.
 */
(function (global) {
  'use strict';

  global.FormForge ||= {};
  const FF = global.FormForge;

  function f(type, props) {
    return FF.createField(type, props);
  }

  const TEMPLATES = [
    {
      id: 'contacto',
      name: 'Formulario de Contacto',
      tag: 'Popular',
      description: 'Contacto clásico con nombre, email, teléfono, asunto, mensaje y política de privacidad.',
      theme: 'modern',
      build: function () {
        return {
          projectName: 'Formulario de Contacto',
          formConfig: {
            title: 'Contáctanos',
            description: 'Completa el formulario y te responderemos en menos de 24 horas.',
            formId: 'contact-form',
            formName: 'contactForm',
            action: '',
            method: 'POST',
            classPrefix: 'ff',
            multiStep: false,
            progressStyle: 'bar'
          },
          steps: [{ id: 'step_1', title: 'Datos de contacto' }],
          fields: [
            f('text', { label: 'Nombre completo', name: 'nombre', id: 'nombre', placeholder: 'Laura García', required: true, width: '50', autocomplete: 'name' }),
            f('email', { label: 'Correo electrónico', name: 'email', id: 'email', placeholder: 'laura@empresa.com', required: true, width: '50' }),
            f('tel', { label: 'Teléfono', name: 'telefono', id: 'telefono', placeholder: '+34 612 345 678', width: '50' }),
            f('select', {
              label: 'Motivo de consulta', name: 'motivo', id: 'motivo', required: true, width: '50',
              options: [
                { label: 'Soporte técnico', value: 'soporte' },
                { label: 'Presupuesto / Ventas', value: 'ventas' },
                { label: 'Colaboración', value: 'colaboracion' },
                { label: 'Otro', value: 'otro' }
              ]
            }),
            f('textarea', { label: 'Mensaje', name: 'mensaje', id: 'mensaje', placeholder: 'Cuéntanos en qué podemos ayudarte...', required: true, rows: 4, validation: { minLength: '15' } }),
            f('checkbox', { label: 'Acepto la política de privacidad y el tratamiento de datos', name: 'privacidad', id: 'privacidad', required: true }),
            f('submit', { label: 'Enviar mensaje', id: 'btn_enviar', buttonVariant: 'primary', width: '100' })
          ]
        };
      }
    },
    {
      id: 'registro',
      name: 'Registro de Usuario',
      tag: 'Validación',
      description: 'Alta de cuenta con coincidencia de contraseñas y campo condicional de empresa.',
      theme: 'modern',
      build: function () {
        return {
          projectName: 'Registro de Usuario',
          formConfig: {
            title: 'Crea tu cuenta',
            description: 'Empieza gratis en menos de un minuto.',
            formId: 'register-form',
            formName: 'registerForm',
            action: '',
            method: 'POST',
            classPrefix: 'ff',
            multiStep: false,
            progressStyle: 'bar'
          },
          steps: [{ id: 'step_1', title: 'Registro' }],
          fields: [
            f('text', { label: 'Nombre', name: 'first_name', id: 'first_name', placeholder: 'Carlos', required: true, width: '50', autocomplete: 'given-name' }),
            f('text', { label: 'Apellidos', name: 'last_name', id: 'last_name', placeholder: 'Mendoza', required: true, width: '50', autocomplete: 'family-name' }),
            f('email', { label: 'Correo electrónico', name: 'email', id: 'reg_email', placeholder: 'carlos@dominio.com', required: true }),
            f('password', { label: 'Contraseña', name: 'password', id: 'reg_password', required: true, width: '50', helpText: 'Mínimo 8 caracteres.', autocomplete: 'new-password', validation: { minLength: '8' } }),
            f('password', { label: 'Confirmar contraseña', name: 'password_confirm', id: 'reg_password_confirm', required: true, width: '50', autocomplete: 'new-password', errorMessage: 'Las contraseñas no coinciden.', validation: { matchField: 'password' } }),
            f('select', {
              label: 'Tipo de cuenta', name: 'account_type', id: 'account_type', required: true,
              options: [
                { label: 'Uso personal', value: 'personal' },
                { label: 'Empresa / Equipo', value: 'empresa' },
                { label: 'Estudiante', value: 'estudiante' }
              ]
            }),
            f('text', {
              label: 'Nombre de la empresa', name: 'company_name', id: 'company_name', placeholder: 'Acme Tech S.L.', required: true,
              condition: { enabled: true, fieldName: 'account_type', operator: 'equals', value: 'empresa' }
            }),
            f('checkbox', { label: 'Acepto los Términos de Servicio', name: 'terms', id: 'reg_terms', required: true }),
            f('submit', { label: 'Crear cuenta', id: 'btn_register', buttonVariant: 'primary' })
          ]
        };
      }
    },
    {
      id: 'login',
      name: 'Inicio de Sesión',
      tag: 'Minimal',
      description: 'Acceso limpio y compacto con correo, contraseña y opción de recordar sesión.',
      theme: 'minimalist',
      build: function () {
        return {
          projectName: 'Inicio de Sesión',
          formConfig: {
            title: 'Iniciar sesión',
            description: 'Introduce tus credenciales para acceder a tu panel.',
            formId: 'login-form',
            formName: 'loginForm',
            action: '',
            method: 'POST',
            classPrefix: 'ff',
            multiStep: false,
            progressStyle: 'bar'
          },
          steps: [{ id: 'step_1', title: 'Acceso' }],
          fields: [
            f('email', { label: 'Correo electrónico', name: 'email', id: 'login_email', placeholder: 'tu@correo.com', required: true }),
            f('password', { label: 'Contraseña', name: 'password', id: 'login_password', placeholder: '••••••••', required: true }),
            f('toggle', { label: 'Mantener sesión iniciada', name: 'remember', id: 'login_remember' }),
            f('submit', { label: 'Entrar', id: 'btn_login', buttonVariant: 'primary' })
          ]
        };
      }
    },
    {
      id: 'encuesta',
      name: 'Encuesta de Satisfacción',
      tag: 'Condicional',
      description: 'Rango NPS, valoración por radio, casillas múltiples y pregunta condicional de mejora.',
      theme: 'material',
      build: function () {
        return {
          projectName: 'Encuesta de Satisfacción',
          formConfig: {
            title: 'Tu opinión nos importa',
            description: 'Ayúdanos a mejorar dedicando 2 minutos a esta breve encuesta.',
            formId: 'survey-form',
            formName: 'surveyForm',
            action: '',
            method: 'POST',
            classPrefix: 'ff',
            multiStep: false,
            progressStyle: 'bar'
          },
          steps: [{ id: 'step_1', title: 'Encuesta' }],
          fields: [
            f('range', { label: '¿Qué probabilidad hay de que nos recomiendes? (0-10)', name: 'nps', id: 'nps', defaultValue: '8', validation: { min: '0', max: '10', stepVal: '1' } }),
            f('radio', {
              label: 'Valoración general del servicio', name: 'rating', id: 'rating', required: true,
              options: [
                { label: 'Excelente', value: 'excelente' },
                { label: 'Bueno', value: 'bueno' },
                { label: 'Regular', value: 'regular' },
                { label: 'Mejorable', value: 'mejorable' }
              ]
            }),
            f('textarea', {
              label: '¿Qué podríamos haber hecho mejor?', name: 'improvement_reason', id: 'improvement_reason', placeholder: 'Cuéntanos qué falló...', required: true,
              condition: { enabled: true, fieldName: 'rating', operator: 'equals', value: 'mejorable' }
            }),
            f('checkbox-group', {
              label: '¿Qué aspectos valoras más?', name: 'highlights', id: 'highlights',
              options: [
                { label: 'Rapidez de respuesta', value: 'rapidez' },
                { label: 'Calidad técnica', value: 'calidad' },
                { label: 'Relación calidad-precio', value: 'precio' },
                { label: 'Facilidad de uso', value: 'usabilidad' }
              ]
            }),
            f('textarea', { label: 'Comentarios adicionales', name: 'comments', id: 'comments', placeholder: 'Opcional...' }),
            f('submit', { label: 'Enviar respuestas', id: 'btn_survey', buttonVariant: 'primary' })
          ]
        };
      }
    },
    {
      id: 'empleo',
      name: 'Solicitud de Empleo',
      tag: 'Corporativo',
      description: 'Candidatura completa con datos personales, URL de portfolio, disponibilidad y carga de CV.',
      theme: 'corporate',
      build: function () {
        return {
          projectName: 'Solicitud de Empleo',
          formConfig: {
            title: 'Solicitud de Empleo',
            description: 'Únete a nuestro equipo de producto e ingeniería.',
            formId: 'job-application-form',
            formName: 'jobApplication',
            action: '',
            method: 'POST',
            classPrefix: 'ff',
            multiStep: false,
            progressStyle: 'bar'
          },
          steps: [{ id: 'step_1', title: 'Candidatura' }],
          fields: [
            f('heading', { label: 'Información del candidato', headingLevel: 'h3', id: 'h_candidato' }),
            f('text', { label: 'Nombre y apellidos', name: 'full_name', id: 'job_name', required: true, width: '50' }),
            f('email', { label: 'Correo electrónico', name: 'email', id: 'job_email', required: true, width: '50' }),
            f('tel', { label: 'Teléfono', name: 'phone', id: 'job_phone', required: true, width: '50' }),
            f('url', { label: 'LinkedIn o Portfolio', name: 'portfolio', id: 'job_portfolio', placeholder: 'https://github.com/usuario', width: '50' }),
            f('divider', { id: 'div_1' }),
            f('select', {
              label: 'Puesto al que aplicas', name: 'role', id: 'job_role', required: true, width: '50',
              options: [
                { label: 'Frontend Developer', value: 'frontend' },
                { label: 'Backend Developer', value: 'backend' },
                { label: 'Product Designer', value: 'designer' },
                { label: 'QA Engineer', value: 'qa' }
              ]
            }),
            f('number', { label: 'Años de experiencia', name: 'experience', id: 'job_exp', width: '25', validation: { min: '0', max: '50' } }),
            f('date', { label: 'Disponibilidad', name: 'availability', id: 'job_avail', width: '25' }),
            f('file', { label: 'Currículum Vitae (PDF)', name: 'cv_file', id: 'job_cv', required: true, accept: '.pdf,.doc,.docx', helpText: 'Formato PDF o DOCX (máx. 5 MB).' }),
            f('textarea', { label: 'Carta de presentación', name: 'cover_letter', id: 'job_cover', rows: 4 }),
            f('submit', { label: 'Enviar candidatura', id: 'btn_apply', buttonVariant: 'primary' })
          ]
        };
      }
    },
    {
      id: 'checkout',
      name: 'Checkout de Compra',
      tag: 'E-commerce',
      description: 'Envío con países agrupados y método de pago dinámico con campos condicionales.',
      theme: 'modern',
      build: function () {
        return {
          projectName: 'Checkout de Compra',
          formConfig: {
            title: 'Finalizar pedido',
            description: 'Introduce tus datos de envío y método de pago seguro.',
            formId: 'checkout-form',
            formName: 'checkoutForm',
            action: '',
            method: 'POST',
            classPrefix: 'ff',
            multiStep: false,
            progressStyle: 'bar'
          },
          steps: [{ id: 'step_1', title: 'Pago y envío' }],
          fields: [
            f('fieldset', { uid: 'shipping_group', legend: 'Dirección de envío', label: 'Dirección de envío', id: 'fs_envio' }),
            f('text', { parentUid: 'shipping_group', label: 'Destinatario', name: 'recipient', id: 'chk_recipient', required: true, width: '50' }),
            f('email', { parentUid: 'shipping_group', label: 'Email para recibo', name: 'receipt_email', id: 'chk_email', required: true, width: '50' }),
            f('text', { parentUid: 'shipping_group', label: 'Dirección postal', name: 'address', id: 'chk_address', required: true, width: '66', placeholder: 'Calle Mayor 12, 3ºB' }),
            f('text', { parentUid: 'shipping_group', label: 'Código postal', name: 'zip', id: 'chk_zip', required: true, width: '33', placeholder: '28013' }),
            f('select-grouped', { parentUid: 'shipping_group', label: 'País', name: 'country', id: 'chk_country', required: true, width: '50' }),
            f('datalist', { parentUid: 'shipping_group', label: 'Ciudad', name: 'city', id: 'chk_city', required: true, width: '50' }),
            f('divider', { id: 'div_pay' }),
            f('radio', {
              label: 'Método de pago', name: 'payment_method', id: 'payment_method', required: true,
              options: [
                { label: 'Tarjeta de crédito / débito', value: 'card', checked: true },
                { label: 'PayPal', value: 'paypal', checked: false },
                { label: 'Transferencia bancaria', value: 'transfer', checked: false }
              ]
            }),
            f('text', {
              label: 'Número de tarjeta', name: 'card_number', id: 'card_number', placeholder: '4532 •••• •••• 1234', required: true, width: '66',
              condition: { enabled: true, fieldName: 'payment_method', operator: 'equals', value: 'card' }
            }),
            f('month', {
              label: 'Caducidad', name: 'card_exp', id: 'card_exp', required: true, width: '33',
              condition: { enabled: true, fieldName: 'payment_method', operator: 'equals', value: 'card' }
            }),
            f('email', {
              label: 'Cuenta PayPal', name: 'paypal_email', id: 'paypal_email', placeholder: 'pagos@correo.com', required: true,
              condition: { enabled: true, fieldName: 'payment_method', operator: 'equals', value: 'paypal' }
            }),
            f('info', { content: 'Recibirás el IBAN y referencia de pago en tu correo al confirmar.', infoVariant: 'info', id: 'info_transfer', condition: { enabled: true, fieldName: 'payment_method', operator: 'equals', value: 'transfer' } }),
            f('submit', { label: 'Confirmar y pagar', id: 'btn_checkout', buttonVariant: 'primary' })
          ]
        };
      }
    },
    {
      id: 'suscripcion',
      name: 'Suscripción Newsletter / SaaS',
      tag: 'Conversión',
      description: 'Alta de suscripción con selección de plan, facturación anual e intereses.',
      theme: 'dark',
      build: function () {
        return {
          projectName: 'Suscripción Newsletter',
          formConfig: {
            title: 'Suscríbete al boletín semanal',
            description: 'Recursos de desarrollo web, UI y rendimiento cada martes. Sin spam.',
            formId: 'subscribe-form',
            formName: 'subscribeForm',
            action: '',
            method: 'POST',
            classPrefix: 'ff',
            multiStep: false,
            progressStyle: 'bar'
          },
          steps: [{ id: 'step_1', title: 'Suscripción' }],
          fields: [
            f('text', { label: 'Tu nombre', name: 'name', id: 'sub_name', placeholder: 'Alex', width: '50' }),
            f('email', { label: 'Tu correo', name: 'email', id: 'sub_email', placeholder: 'alex@dev.io', required: true, width: '50' }),
            f('radio', {
              label: 'Plan elegido', name: 'plan', id: 'sub_plan', required: true,
              options: [
                { label: 'Gratis (Boletín semanal)', value: 'free', checked: true },
                { label: 'Pro (Artículos + Plantillas)', value: 'pro', checked: false }
              ]
            }),
            f('toggle', { label: 'Recibir alertas de nuevos lanzamientos', name: 'alerts', id: 'sub_alerts' }),
            f('submit', { label: 'Suscribirme ahora', id: 'btn_sub', buttonVariant: 'primary' })
          ]
        };
      }
    },
    {
      id: 'multipaso',
      name: 'Formulario Multipaso (Onboarding)',
      tag: '3 Pasos',
      description: 'Flujo guiado en 3 pasos con barra de progreso y validación independiente por paso.',
      theme: 'modern',
      build: function () {
        return {
          projectName: 'Onboarding Multipaso',
          formConfig: {
            title: 'Configura tu espacio de trabajo',
            description: 'Completa los 3 pasos para personalizar tu experiencia.',
            formId: 'multistep-form',
            formName: 'multistepForm',
            action: '',
            method: 'POST',
            classPrefix: 'ff',
            multiStep: true,
            progressStyle: 'steps'
          },
          steps: [
            { id: 'step_1', title: 'Cuenta' },
            { id: 'step_2', title: 'Perfil' },
            { id: 'step_3', title: 'Preferencias' }
          ],
          fields: [
            // Paso 1
            f('heading', { label: '1. Datos de acceso', headingLevel: 'h3', id: 'ms_h1', step: 0 }),
            f('text', { label: 'Nombre completo', name: 'full_name', id: 'ms_name', required: true, step: 0 }),
            f('email', { label: 'Correo profesional', name: 'email', id: 'ms_email', required: true, step: 0 }),
            f('password', { label: 'Contraseña', name: 'password', id: 'ms_pass', required: true, step: 0, validation: { minLength: '6' } }),
            // Paso 2
            f('heading', { label: '2. Tu perfil profesional', headingLevel: 'h3', id: 'ms_h2', step: 1 }),
            f('select', {
              label: 'Rol principal', name: 'role', id: 'ms_role', required: true, step: 1, width: '50',
              options: [
                { label: 'Desarrollador/a', value: 'dev' },
                { label: 'Diseñador/a', value: 'design' },
                { label: 'Product Manager', value: 'pm' },
                { label: 'Fundador / Dirección', value: 'founder' }
              ]
            }),
            f('number', { label: 'Tamaño del equipo', name: 'team_size', id: 'ms_team', step: 1, width: '50', defaultValue: '5', validation: { min: '1', max: '10000' } }),
            f('url', { label: 'Sitio web de la empresa', name: 'website', id: 'ms_url', placeholder: 'https://', step: 1 }),
            // Paso 3
            f('heading', { label: '3. Preferencias finales', headingLevel: 'h3', id: 'ms_h3', step: 2 }),
            f('color', { label: 'Color de marca', name: 'brand_color', id: 'ms_color', defaultValue: '#4f46e5', step: 2, width: '50' }),
            f('toggle', { label: 'Activar resúmenes semanales por correo', name: 'weekly_digest', id: 'ms_digest', step: 2, width: '50' }),
            f('checkbox', { label: 'Confirmo que los datos proporcionados son correctos', name: 'confirm', id: 'ms_confirm', required: true, step: 2 }),
            f('submit', { label: 'Finalizar configuración', id: 'ms_submit', buttonVariant: 'primary', step: 2 })
          ]
        };
      }
    }
  ];

  FF.TEMPLATES = TEMPLATES;
  FF.getTemplateById = function (id) {
    return TEMPLATES.find(function (t) { return t.id === id; }) || null;
  };
})(window);
