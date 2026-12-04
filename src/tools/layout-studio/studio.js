/* ==========================================================================
       LAYOUTSTUDIO PRO — MOTOR INTERACTIVO DE CSS GRID Y FLEXBOX
       Arquitectura modular en Vanilla JS (Estado, Presets, Render, Drag/Resize,
       Validación de Áreas, Generador de Código y Resaltador de Sintaxis).
       ========================================================================== */
    (() => {
      'use strict';

      /* ------------------------------------------------------------------------
         1. PALETA DE COLORES Y CONSTANTES
         ------------------------------------------------------------------------ */
      const PALETTE = [
        { id: 'cyan',    accent: '#06b6d4', border: 'rgba(6, 182, 212, 0.55)',   bg1: 'rgba(6, 182, 212, 0.22)',   bg2: 'rgba(12, 25, 38, 0.88)' },
        { id: 'violet',  accent: '#8b5cf6', border: 'rgba(139, 92, 246, 0.55)',  bg1: 'rgba(139, 92, 246, 0.24)',  bg2: 'rgba(24, 16, 46, 0.88)' },
        { id: 'pink',    accent: '#ec4899', border: 'rgba(236, 72, 153, 0.55)',  bg1: 'rgba(236, 72, 153, 0.22)',  bg2: 'rgba(42, 14, 30, 0.88)' },
        { id: 'emerald', accent: '#10b981', border: 'rgba(16, 185, 129, 0.55)',  bg1: 'rgba(16, 185, 129, 0.22)',  bg2: 'rgba(10, 34, 28, 0.88)' },
        { id: 'amber',   accent: '#f59e0b', border: 'rgba(245, 158, 11, 0.55)',  bg1: 'rgba(245, 158, 11, 0.22)',  bg2: 'rgba(40, 26, 10, 0.88)' },
        { id: 'sky',     accent: '#38bdf8', border: 'rgba(56, 189, 248, 0.55)',  bg1: 'rgba(56, 189, 248, 0.22)',  bg2: 'rgba(12, 28, 44, 0.88)' },
        { id: 'rose',    accent: '#f43f5e', border: 'rgba(244, 63, 94, 0.55)',   bg1: 'rgba(244, 63, 94, 0.22)',   bg2: 'rgba(42, 14, 22, 0.88)' },
        { id: 'indigo',  accent: '#6366f1', border: 'rgba(99, 102, 241, 0.55)',  bg1: 'rgba(99, 102, 241, 0.24)',  bg2: 'rgba(18, 20, 48, 0.88)' }
      ];

      const SEMANTIC_TAGS = ['div', 'header', 'nav', 'main', 'section', 'article', 'aside', 'footer', 'figure'];

      const TRACK_UNITS = [
        { value: 'fr', label: 'fr' },
        { value: 'px', label: 'px' },
        { value: '%', label: '%' },
        { value: 'auto', label: 'auto' },
        { value: 'min-content', label: 'min-content' },
        { value: 'max-content', label: 'max-content' },
        { value: 'minmax', label: 'minmax()' },
        { value: 'fit-content', label: 'fit-content()' }
      ];

      const AREA_COLORS = [
        '#06b6d4', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#38bdf8', '#f43f5e', '#6366f1'
      ];

      /* ------------------------------------------------------------------------
         2. PLANTILLAS / PRESETS ESPECTACULARES (GRID Y FLEXBOX)
         ------------------------------------------------------------------------ */
      function createBaseContainer() {
        return {
          // Grid
          gridDisplay: 'grid',
          colMode: 'tracks', // 'tracks' | 'autofit' | 'custom'
          rowMode: 'tracks', // 'tracks' | 'custom'
          cols: [
            { val: '1', unit: 'fr' },
            { val: '1', unit: 'fr' },
            { val: '1', unit: 'fr' },
            { val: '1', unit: 'fr' }
          ],
          rows: [
            { val: '140', unit: 'px' },
            { val: '140', unit: 'px' },
            { val: '140', unit: 'px' }
          ],
          autoFitType: 'auto-fit', // 'auto-fit' | 'auto-fill'
          autoFitMin: '180px',
          autoFitMax: '1fr',
          customCols: 'repeat(4, minmax(120px, 1fr))',
          customRows: 'repeat(3, 140px)',
          useAreas: false,
          areasMatrix: [
            ['header', 'header', 'header'],
            ['nav',    'main',   'aside'],
            ['footer', 'footer', 'footer']
          ],
          gridAutoFlow: 'row',
          gridAutoColumns: '',
          gridAutoRows: 'minmax(110px, auto)',
          gridJustifyItems: 'stretch',
          gridAlignItems: 'stretch',
          gridJustifyContent: 'stretch',
          gridAlignContent: 'stretch',

          // Flexbox
          flexDisplay: 'flex',
          flexDirection: 'row',
          flexWrap: 'wrap',
          flexJustifyContent: 'flex-start',
          flexAlignItems: 'stretch',
          flexAlignContent: 'stretch',

          // Comunes
          gapLinked: true,
          rowGap: 14,
          colGap: 14,
          gapUnit: 'px',
          padding: 18,
          minHeight: 500
        };
      }

      function makeItem(overrides = {}) {
        const id = overrides.id || ('item-' + Math.random().toString(36).slice(2, 8));
        return Object.assign({
          id,
          name: 'Bloque',
          tag: 'div',
          className: 'item',
          color: 'cyan',
          // Grid item props
          gridPosMode: 'auto', // 'auto' | 'lines' | 'area'
          colStart: 'auto',
          colEnd: 'auto',
          rowStart: 'auto',
          rowEnd: 'auto',
          gridArea: '',
          justifySelf: 'auto',
          alignSelf: 'auto',
          order: 0,
          zIndex: '',
          minWidth: '',
          minHeight: '',
          // Flex item props
          flexGrow: 0,
          flexShrink: 1,
          flexBasis: 'auto',
          width: '',
          height: '',
          maxWidth: ''
        }, overrides);
      }

      function areaPreset(label, columns, heights, matrix, regions) {
        return { label, build() {
          const container = createBaseContainer();
          container.cols = columns.map(val => ({ val: String(val), unit: 'fr' }));
          container.rows = heights.map(val => ({ val: String(val), unit: 'px' }));
          container.useAreas = true;
          container.areasMatrix = matrix.map(row => row.split(' '));
          container.minHeight = heights.reduce((sum, h) => sum + h, 0) + container.padding * 2 + container.rowGap * (heights.length - 1);
          const items = Object.entries(regions).map(([area, [name, tag, color]]) => makeItem({
            name, tag, color, className: area, gridPosMode: 'area', gridArea: area
          }));
          return { container, items };
        }};
      }

      function flexPreset(label, properties, children) {
        return { label, build() {
          const container = Object.assign(createBaseContainer(), properties);
          return { container, items: children.map(child => makeItem(child)) };
        }};
      }

      const PRESETS = {
        grid: {
          bento: {
            label: 'Bento Grid Pro',
            build: () => {
              const c = createBaseContainer();
              c.cols = [
                { val: '1', unit: 'fr' },
                { val: '1', unit: 'fr' },
                { val: '1', unit: 'fr' },
                { val: '1', unit: 'fr' }
              ];
              c.rows = [
                { val: '150', unit: 'px' },
                { val: '150', unit: 'px' },
                { val: '140', unit: 'px' }
              ];
              c.rowGap = 14; c.colGap = 14; c.padding = 18; c.minHeight = 490;
              return {
                container: c,
                items: [
                  makeItem({ name: 'Hero Destacado', tag: 'section', className: 'bento-hero', color: 'violet', gridPosMode: 'lines', colStart: '1', colEnd: '3', rowStart: '1', rowEnd: '3' }),
                  makeItem({ name: 'Métrica KPI', tag: 'article', className: 'bento-kpi', color: 'cyan', gridPosMode: 'lines', colStart: '3', colEnd: '4', rowStart: '1', rowEnd: '2' }),
                  makeItem({ name: 'Estado Live', tag: 'aside', className: 'bento-status', color: 'emerald', gridPosMode: 'lines', colStart: '4', colEnd: '5', rowStart: '1', rowEnd: '2' }),
                  makeItem({ name: 'Gráfica Analítica', tag: 'section', className: 'bento-chart', color: 'pink', gridPosMode: 'lines', colStart: '3', colEnd: '5', rowStart: '2', rowEnd: '3' }),
                  makeItem({ name: 'Acciones Rápidas', tag: 'nav', className: 'bento-actions', color: 'amber', gridPosMode: 'lines', colStart: '1', colEnd: '2', rowStart: '3', rowEnd: '4' }),
                  makeItem({ name: 'Actividad Reciente', tag: 'article', className: 'bento-feed', color: 'sky', gridPosMode: 'lines', colStart: '2', colEnd: '5', rowStart: '3', rowEnd: '4' })
                ]
              };
            }
          },
          holygrail: {
            label: 'Holy Grail (Áreas)',
            build: () => {
              const c = createBaseContainer();
              c.cols = [
                { val: '200', unit: 'px' },
                { val: '1', unit: 'fr' },
                { val: '210', unit: 'px' }
              ];
              c.rows = [
                { val: '82', unit: 'px' },
                { val: '1', unit: 'fr' },
                { val: '76', unit: 'px' }
              ];
              c.useAreas = true;
              c.areasMatrix = [
                ['header', 'header', 'header'],
                ['nav',    'main',   'aside'],
                ['footer', 'footer', 'footer']
              ];
              c.minHeight = 520;
              return {
                container: c,
                items: [
                  makeItem({ name: 'Cabecera Principal', tag: 'header', className: 'area-header', color: 'cyan', gridPosMode: 'area', gridArea: 'header' }),
                  makeItem({ name: 'Navegación', tag: 'nav', className: 'area-nav', color: 'violet', gridPosMode: 'area', gridArea: 'nav' }),
                  makeItem({ name: 'Contenido Principal', tag: 'main', className: 'area-main', color: 'indigo', gridPosMode: 'area', gridArea: 'main' }),
                  makeItem({ name: 'Panel Lateral', tag: 'aside', className: 'area-aside', color: 'pink', gridPosMode: 'area', gridArea: 'aside' }),
                  makeItem({ name: 'Pie de Página', tag: 'footer', className: 'area-footer', color: 'emerald', gridPosMode: 'area', gridArea: 'footer' })
                ]
              };
            }
          },
          dashboard: {
            label: 'Dashboard Moderno',
            build: () => {
              const c = createBaseContainer();
              c.cols = [
                { val: '210', unit: 'px' },
                { val: '1', unit: 'fr' },
                { val: '1', unit: 'fr' },
                { val: '1', unit: 'fr' }
              ];
              c.rows = [
                { val: '70', unit: 'px' },
                { val: '125', unit: 'px' },
                { val: '1', unit: 'fr' }
              ];
              c.minHeight = 530;
              return {
                container: c,
                items: [
                  makeItem({ name: 'Sidebar Menú', tag: 'aside', className: 'dash-sidebar', color: 'indigo', gridPosMode: 'lines', colStart: '1', colEnd: '2', rowStart: '1', rowEnd: '4' }),
                  makeItem({ name: 'Barra Superior', tag: 'header', className: 'dash-topbar', color: 'cyan', gridPosMode: 'lines', colStart: '2', colEnd: '5', rowStart: '1', rowEnd: '2' }),
                  makeItem({ name: 'Ingresos', tag: 'article', className: 'kpi-1', color: 'emerald', gridPosMode: 'lines', colStart: '2', colEnd: '3', rowStart: '2', rowEnd: '3' }),
                  makeItem({ name: 'Usuarios Activos', tag: 'article', className: 'kpi-2', color: 'violet', gridPosMode: 'lines', colStart: '3', colEnd: '4', rowStart: '2', rowEnd: '3' }),
                  makeItem({ name: 'Conversión', tag: 'article', className: 'kpi-3', color: 'amber', gridPosMode: 'lines', colStart: '4', colEnd: '5', rowStart: '2', rowEnd: '3' }),
                  makeItem({ name: 'Panel Principal', tag: 'main', className: 'dash-main', color: 'sky', gridPosMode: 'lines', colStart: '2', colEnd: '4', rowStart: '3', rowEnd: '4' }),
                  makeItem({ name: 'Alertas', tag: 'section', className: 'dash-alerts', color: 'rose', gridPosMode: 'lines', colStart: '4', colEnd: '5', rowStart: '3', rowEnd: '4' })
                ]
              };
            }
          },
          gallery: {
            label: 'Galería Responsive (auto-fit)',
            build: () => {
              const c = createBaseContainer();
              c.colMode = 'autofit';
              c.autoFitType = 'auto-fit';
              c.autoFitMin = '180px';
              c.autoFitMax = '1fr';
              c.rowMode = 'custom';
              c.customRows = 'auto';
              c.gridAutoRows = '150px';
              c.minHeight = 460;
              return {
                container: c,
                items: [
                  makeItem({ name: 'Tarjeta 01', tag: 'article', className: 'card-1', color: 'cyan' }),
                  makeItem({ name: 'Tarjeta 02', tag: 'article', className: 'card-2', color: 'violet' }),
                  makeItem({ name: 'Tarjeta 03', tag: 'article', className: 'card-3', color: 'pink' }),
                  makeItem({ name: 'Tarjeta 04', tag: 'article', className: 'card-4', color: 'emerald' }),
                  makeItem({ name: 'Tarjeta 05', tag: 'article', className: 'card-5', color: 'amber' }),
                  makeItem({ name: 'Tarjeta 06', tag: 'article', className: 'card-6', color: 'sky' })
                ]
              };
            }
          },
          editorial: {
            label: 'Revista Editorial (Líneas)',
            build: () => {
              const c = createBaseContainer();
              c.cols = [
                { val: '1.2', unit: 'fr' },
                { val: '1', unit: 'fr' },
                { val: '1', unit: 'fr' },
                { val: '0.8', unit: 'fr' }
              ];
              c.rows = [
                { val: '95', unit: 'px' },
                { val: '185', unit: 'px' },
                { val: '170', unit: 'px' }
              ];
              c.gridAutoFlow = 'row dense';
              return {
                container: c,
                items: [
                  makeItem({ name: 'Portada Titular', tag: 'header', className: 'mag-title', color: 'rose', gridPosMode: 'lines', colStart: '1', colEnd: '-1', rowStart: '1', rowEnd: '2' }),
                  makeItem({ name: 'Fotografía Central', tag: 'section', className: 'mag-photo', color: 'violet', gridPosMode: 'lines', colStart: '1', colEnd: '3', rowStart: '2', rowEnd: '4' }),
                  makeItem({ name: 'Artículo Principal', tag: 'article', className: 'mag-lead', color: 'cyan', gridPosMode: 'lines', colStart: '3', colEnd: '5', rowStart: '2', rowEnd: '3' }),
                  makeItem({ name: 'Cita Destacada', tag: 'aside', className: 'mag-quote', color: 'amber', gridPosMode: 'lines', colStart: '3', colEnd: '4', rowStart: '3', rowEnd: '4' }),
                  makeItem({ name: 'Créditos', tag: 'footer', className: 'mag-credits', color: 'emerald', gridPosMode: 'lines', colStart: '4', colEnd: '5', rowStart: '3', rowEnd: '4' })
                ]
              };
            }
          },
          product: areaPreset('Ficha de producto', [2, 1], [100, 140, 80], [
            'foto titulo', 'foto detalles', 'galeria compra'
          ], {
            foto: ['Fotografía', 'figure', 'sky'], titulo: ['Producto', 'header', 'violet'],
            detalles: ['Características', 'section', 'cyan'], galeria: ['Miniaturas', 'aside', 'amber'],
            compra: ['Opciones de compra', 'section', 'emerald']
          }),
          classroom: areaPreset('Aula virtual', [1, 3], [68, 210, 94], [
            'curso curso', 'temario leccion', 'temario ejercicios'
          ], {
            curso: ['Curso de diseño web', 'header', 'cyan'], temario: ['Temario', 'nav', 'indigo'],
            leccion: ['Lección actual', 'main', 'violet'], ejercicios: ['Actividades', 'section', 'emerald']
          }),
          broadcast: areaPreset('Estudio de retransmisión', [2, 2, 2], [180, 95, 70], [
            'directo directo chat', 'camara invitados chat', 'controles controles chat'
          ], {
            directo: ['En directo', 'main', 'rose'], chat: ['Conversación', 'aside', 'sky'],
            camara: ['Cámara', 'section', 'cyan'], invitados: ['Invitados', 'section', 'amber'],
            controles: ['Mesa de control', 'footer', 'indigo']
          }),
          portfolio: areaPreset('Portafolio asimétrico', [2, 1, 1], [110, 110, 92], [
            'portada obra boceto', 'portada serie serie', 'autor autor contacto'
          ], {
            portada: ['Proyecto destacado', 'article', 'indigo'], obra: ['Obra', 'article', 'amber'],
            boceto: ['Boceto', 'article', 'sky'], serie: ['Serie fotográfica', 'article', 'rose'],
            autor: ['Sobre el autor', 'section', 'cyan'], contacto: ['Contacto', 'aside', 'emerald']
          }),
          empty3x3: {
            label: 'Vacío 3×3',
            build: () => {
              const c = createBaseContainer();
              c.cols = [
                { val: '1', unit: 'fr' },
                { val: '1', unit: 'fr' },
                { val: '1', unit: 'fr' }
              ];
              c.rows = [
                { val: '1', unit: 'fr' },
                { val: '1', unit: 'fr' },
                { val: '1', unit: 'fr' }
              ];
              c.minHeight = 460;
              return {
                container: c,
                items: [
                  makeItem({ name: 'Ítem 1', tag: 'div', className: 'item-1', color: 'cyan' }),
                  makeItem({ name: 'Ítem 2', tag: 'div', className: 'item-2', color: 'violet' }),
                  makeItem({ name: 'Ítem 3', tag: 'div', className: 'item-3', color: 'pink' })
                ]
              };
            }
          }
        },
        flex: {
          navbar: {
            label: 'Navbar Clásica',
            build: () => {
              const c = createBaseContainer();
              c.flexDirection = 'row';
              c.flexWrap = 'wrap';
              c.flexJustifyContent = 'space-between';
              c.flexAlignItems = 'center';
              c.minHeight = 140;
              c.rowGap = 12; c.colGap = 14;
              return {
                container: c,
                items: [
                  makeItem({ name: 'Marca / Logo', tag: 'div', className: 'nav-brand', color: 'cyan', flexBasis: '160px', height: '56px' }),
                  makeItem({ name: 'Enlaces de Menú', tag: 'nav', className: 'nav-links', color: 'violet', flexGrow: 1, flexBasis: '240px', height: '56px' }),
                  makeItem({ name: 'Acción CTA', tag: 'div', className: 'nav-cta', color: 'pink', flexBasis: '140px', height: '56px' })
                ]
              };
            }
          },
          cards: {
            label: 'Tarjetas Responsivas',
            build: () => {
              const c = createBaseContainer();
              c.flexDirection = 'row';
              c.flexWrap = 'wrap';
              c.flexJustifyContent = 'center';
              c.flexAlignItems = 'stretch';
              c.minHeight = 440;
              return {
                container: c,
                items: [
                  makeItem({ name: 'Plan Starter', tag: 'article', className: 'card-starter', color: 'cyan', flexGrow: 1, flexBasis: '210px', height: '240px' }),
                  makeItem({ name: 'Plan Pro', tag: 'article', className: 'card-pro', color: 'violet', flexGrow: 1, flexBasis: '210px', height: '240px' }),
                  makeItem({ name: 'Plan Enterprise', tag: 'article', className: 'card-enterprise', color: 'pink', flexGrow: 1, flexBasis: '210px', height: '240px' })
                ]
              };
            }
          },
          center: {
            label: 'Centrado Perfecto',
            build: () => {
              const c = createBaseContainer();
              c.flexDirection = 'column';
              c.flexWrap = 'nowrap';
              c.flexJustifyContent = 'center';
              c.flexAlignItems = 'center';
              c.minHeight = 460;
              return {
                container: c,
                items: [
                  makeItem({ name: 'Tarjeta Centrada', tag: 'section', className: 'centered-box', color: 'violet', width: '320px', height: '170px' }),
                  makeItem({ name: 'Botón Secundario', tag: 'div', className: 'centered-cta', color: 'emerald', width: '210px', height: '58px' })
                ]
              };
            }
          },
          sidebar: {
            label: 'Sidebar + Contenido',
            build: () => {
              const c = createBaseContainer();
              c.flexDirection = 'row';
              c.flexWrap = 'wrap';
              c.flexJustifyContent = 'flex-start';
              c.flexAlignItems = 'stretch';
              c.minHeight = 480;
              return {
                container: c,
                items: [
                  makeItem({ name: 'Barra Lateral', tag: 'aside', className: 'flex-sidebar', color: 'indigo', flexGrow: 0, flexShrink: 0, flexBasis: '230px' }),
                  makeItem({ name: 'Contenido Fluido', tag: 'main', className: 'flex-main', color: 'cyan', flexGrow: 1, flexShrink: 1, flexBasis: '300px' })
                ]
              };
            }
          },
          chat: flexPreset('Conversación en columna', { flexDirection: 'column', flexWrap: 'nowrap', minHeight: 420 }, [
            { name: 'Contacto', className: 'contacto', tag: 'header', color: 'indigo', height: '54px' },
            { name: 'Mensaje recibido', className: 'recibido', color: 'sky', alignSelf: 'flex-start', width: '65%' },
            { name: 'Tu respuesta', className: 'respuesta', color: 'emerald', alignSelf: 'flex-end', width: '55%' },
            { name: 'Historial', className: 'historial', color: 'violet', flexGrow: 1 },
            { name: 'Escribir mensaje', className: 'compositor', tag: 'footer', color: 'amber', height: '54px' }
          ]),
          filters: flexPreset('Filtros de búsqueda', { flexAlignItems: 'center', flexAlignContent: 'center', minHeight: 200 }, [
            { name: 'Buscar', className: 'buscador', color: 'cyan', flexGrow: 3, flexBasis: '200px' },
            { name: 'Categoría', className: 'categoria', color: 'violet', flexGrow: 1, flexBasis: '110px' },
            { name: 'Fecha', className: 'fecha', color: 'sky', flexGrow: 1, flexBasis: '100px' },
            { name: 'Aplicar', className: 'aplicar', color: 'emerald', flexShrink: 0 }
          ]),
          poster: flexPreset('Cartel de evento', { flexDirection: 'column', flexWrap: 'nowrap', flexJustifyContent: 'space-between', flexAlignItems: 'center', minHeight: 440 }, [
            { name: 'Festival de diseño', className: 'festival', tag: 'header', color: 'violet', width: '90%' },
            { name: 'Programa principal', className: 'programa', tag: 'main', color: 'rose', width: '70%' },
            { name: 'Fecha y lugar', className: 'lugar', tag: 'footer', color: 'amber', alignSelf: 'flex-end' }
          ]),
          metrics: flexPreset('Indicadores con línea base', { flexAlignItems: 'flex-end', flexJustifyContent: 'space-around', minHeight: 320 }, [
            { name: 'Enero', className: 'enero', color: 'cyan', flexGrow: 1, flexBasis: '80px', height: '115px' },
            { name: 'Febrero', className: 'febrero', color: 'indigo', flexGrow: 1, flexBasis: '80px', height: '185px' },
            { name: 'Marzo', className: 'marzo', color: 'emerald', flexGrow: 1, flexBasis: '80px', height: '245px' },
            { name: 'Abril', className: 'abril', color: 'amber', flexGrow: 1, flexBasis: '80px', height: '155px' }
          ]),
          mosaic: {
            label: 'Mosaico Wrap',
            build: () => {
              const c = createBaseContainer();
              c.flexDirection = 'row';
              c.flexWrap = 'wrap';
              c.flexJustifyContent = 'space-between';
              c.flexAlignContent = 'flex-start';
              c.minHeight = 480;
              return {
                container: c,
                items: [
                  makeItem({ name: 'Módulo A', tag: 'section', className: 'mod-a', color: 'cyan', flexGrow: 2, flexBasis: '260px', height: '140px' }),
                  makeItem({ name: 'Módulo B', tag: 'section', className: 'mod-b', color: 'pink', flexGrow: 1, flexBasis: '160px', height: '140px' }),
                  makeItem({ name: 'Módulo C', tag: 'section', className: 'mod-c', color: 'amber', flexGrow: 1, flexBasis: '180px', height: '150px' }),
                  makeItem({ name: 'Módulo D', tag: 'section', className: 'mod-d', color: 'violet', flexGrow: 2, flexBasis: '240px', height: '150px' }),
                  makeItem({ name: 'Módulo E', tag: 'section', className: 'mod-e', color: 'emerald', flexGrow: 1, flexBasis: '100%', height: '110px' })
                ]
              };
            }
          }
        }
      };

      /* ------------------------------------------------------------------------
         3. ESTADO GLOBAL DE LA APLICACIÓN E HISTORIAL UNDO
         ------------------------------------------------------------------------ */
      const state = {
        mode: 'grid', // 'grid' | 'flex'
        activePresetKey: 'bento',
        gridSubTab: 'tracks', // 'tracks' | 'areas' | 'flow'
        areaBrush: 'header',
        showGuides: true,
        viewportWidth: '100%', // '100%' | '1024px' | '768px' | '375px' | custom px
        selectedId: null,
        codeTab: 'split', // 'split' | 'css' | 'html'
        codeCollapsed: false,
        codeModalOpen: false,
        optShorthand: true,
        optDemoStyles: true,
        container: null,
        items: [],
        collapsedSections: {}
      };

      const undoStack = [];
      const MAX_UNDO = 40;

      function snapshotState() {
        return JSON.stringify({
          mode: state.mode,
          activePresetKey: state.activePresetKey,
          areaBrush: state.areaBrush,
          container: state.container,
          items: state.items,
          selectedId: state.selectedId
        });
      }

      function pushHistory() {
        undoStack.push(snapshotState());
        if (undoStack.length > MAX_UNDO) undoStack.shift();
        updateUndoButton();
      }

      function undo() {
        if (!undoStack.length) return;
        const prev = JSON.parse(undoStack.pop());
        state.mode = prev.mode;
        state.activePresetKey = prev.activePresetKey;
        state.areaBrush = prev.areaBrush;
        populatePresetsDropdown();
        state.container = prev.container;
        state.items = prev.items;
        state.selectedId = prev.selectedId;
        updateUndoButton();
        renderAll();
        showToast('Cambio deshecho');
      }

      function updateUndoButton() {
        els.btnUndo.disabled = undoStack.length === 0;
      }

      /* ------------------------------------------------------------------------
         4. REFERENCIAS DOM
         ------------------------------------------------------------------------ */
      const els = {
        btnModeGrid: document.getElementById('btnModeGrid'),
        btnModeFlex: document.getElementById('btnModeFlex'),
        presetSelect: document.getElementById('presetSelect'),
        vpDimsReadout: document.getElementById('vpDimsReadout'),
        btnAddItem: document.getElementById('btnAddItem'),
        btnToggleGuides: document.getElementById('btnToggleGuides'),
        btnUndo: document.getElementById('btnUndo'),
        btnReset: document.getElementById('btnReset'),
        btnViewCode: document.getElementById('btnViewCode'),
        btnToggleLeft: document.getElementById('btnToggleLeft'),
        btnToggleRight: document.getElementById('btnToggleRight'),
        panelLeft: document.getElementById('panelLeft'),
        panelRight: document.getElementById('panelRight'),
        containerModeBadge: document.getElementById('containerModeBadge'),
        containerControls: document.getElementById('containerControls'),
        inspectorPanel: document.getElementById('inspectorPanel'),
        itemsCountBadge: document.getElementById('itemsCountBadge'),
        viewportFrame: document.getElementById('viewportFrame'),
        frameSizeBadge: document.getElementById('frameSizeBadge'),
        frameHintText: document.getElementById('frameHintText'),
        canvasWrap: document.getElementById('canvasWrap'),
        layoutCanvas: document.getElementById('layoutCanvas'),
        guidesOverlay: document.getElementById('guidesOverlay'),
        dropGhost: document.getElementById('dropGhost'),
        canvasResizeE: document.getElementById('canvasResizeE'),
        canvasResizeS: document.getElementById('canvasResizeS'),
        codeDrawer: document.getElementById('codeDrawer'),
        codeResizeBar: document.getElementById('codeResizeBar'),
        btnToggleCodeDrawer: document.getElementById('btnToggleCodeDrawer'),
        btnExpandCodeModal: document.getElementById('btnExpandCodeModal'),
        modalBackdrop: document.getElementById('modalBackdrop'),
        codeBody: document.getElementById('codeBody'),
        paneCSS: document.getElementById('paneCSS'),
        paneHTML: document.getElementById('paneHTML'),
        codeCSSOutput: document.getElementById('codeCSSOutput'),
        codeHTMLOutput: document.getElementById('codeHTMLOutput'),
        cssLineCount: document.getElementById('cssLineCount'),
        htmlLineCount: document.getElementById('htmlLineCount'),
        optShorthand: document.getElementById('optShorthand'),
        optDemoStyles: document.getElementById('optDemoStyles'),
        btnCopyCSS: document.getElementById('btnCopyCSS'),
        btnCopyHTML: document.getElementById('btnCopyHTML'),
        btnCopyAll: document.getElementById('btnCopyAll'),
        btnDownloadHTML: document.getElementById('btnDownloadHTML'),
        liveHudBadge: document.getElementById('liveHudBadge'),
        toastStack: document.getElementById('toastStack')
      };

      /* ------------------------------------------------------------------------
         5. UTILIDADES (COLORES, TOAST, PORTAPAPELES, VALIDACIÓN DE ÁREAS)
         ------------------------------------------------------------------------ */
      function getPalette(colorId) {
        return PALETTE.find(p => p.id === colorId) || PALETTE[0];
      }

      function getAreaColor(name) {
        if (!name || name === '.') return 'transparent';
        let hash = 0;
        for (let i = 0; i < name.length; i++) hash = ((hash << 5) - hash) + name.charCodeAt(i);
        return AREA_COLORS[Math.abs(hash) % AREA_COLORS.length];
      }

      function showToast(message) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg><span>${escapeHTML(message)}</span>`;
        els.toastStack.appendChild(toast);
        setTimeout(() => {
          toast.style.opacity = '0';
          toast.style.transform = 'translateY(8px)';
          toast.style.transition = 'all 0.2s ease';
          setTimeout(() => toast.remove(), 220);
        }, 2300);
      }

      function copyTextToClipboard(text, successMsg) {
        const fallbackCopy = () => {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          try {
            showToast(document.execCommand('copy') ? successMsg : 'Selecciona el código para copiarlo manualmente');
          } catch (e) {
            showToast('No se pudo copiar automáticamente');
          }
          document.body.removeChild(ta);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(() => showToast(successMsg)).catch(fallbackCopy);
        } else {
          fallbackCopy();
        }
      }

      function escapeHTML(str) {
        return String(str)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      }

      function sanitizeClassName(str) {
        return (str || 'item').toLowerCase().trim().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'item';
      }

      function sanitizeAreaName(str) {
        const clean = (str || '.').trim().replace(/\s+/g, '-');
        if (!clean || clean === '.') return '.';
        return clean.replace(/[^a-zA-Z0-9_-]/g, '') || '.';
      }

      function trackToCSS(t) {
        if (['auto', 'min-content', 'max-content'].includes(t.unit)) return t.unit;
        if (t.unit === 'minmax') return `minmax(${t.min || '100px'}, ${t.max || '1fr'})`;
        if (t.unit === 'fit-content') return `fit-content(${t.val || '200px'})`;
        const num = (t.val === '' || t.val === undefined) ? '1' : t.val;
        return `${num}${t.unit}`;
      }

      function getGridTemplateColumnsCSS(c = state.container) {
        if (c.colMode === 'autofit') {
          return `repeat(${c.autoFitType}, minmax(${c.autoFitMin || '160px'}, ${c.autoFitMax || '1fr'}))`;
        }
        if (c.colMode === 'custom') {
          return c.customCols.trim() || 'repeat(3, 1fr)';
        }
        return c.cols.length ? c.cols.map(trackToCSS).join(' ') : '1fr';
      }

      function getGridTemplateRowsCSS(c = state.container) {
        if (c.rowMode === 'custom') {
          return c.customRows.trim() || 'auto';
        }
        return c.rows.length ? c.rows.map(trackToCSS).join(' ') : 'auto';
      }

      /**
       * Valida que cada área nombrada en grid-template-areas forme un rectángulo
       * contiguo válido según la especificación W3C CSS Grid Layout.
       */
      function validateGridAreas(matrix) {
        if (!matrix || !matrix.length) return { valid: false, message: 'La matriz de áreas está vacía.', areas: [] };
        const rows = matrix.length;
        const cols = matrix[0].length;
        const bounds = {};

        for (let r = 0; r < rows; r++) {
          if (matrix[r].length !== cols) {
            return { valid: false, message: 'Todas las filas deben tener el mismo número de columnas.', areas: [] };
          }
          for (let col = 0; col < cols; col++) {
            const name = sanitizeAreaName(matrix[r][col]);
            if (name === '.') continue;
            if (!bounds[name]) {
              bounds[name] = { minR: r, maxR: r, minC: col, maxC: col, count: 0 };
            }
            const b = bounds[name];
            b.minR = Math.min(b.minR, r);
            b.maxR = Math.max(b.maxR, r);
            b.minC = Math.min(b.minC, col);
            b.maxC = Math.max(b.maxC, col);
            b.count++;
          }
        }

        const areaNames = Object.keys(bounds);
        for (const name of areaNames) {
          const b = bounds[name];
          const expected = (b.maxR - b.minR + 1) * (b.maxC - b.minC + 1);
          if (b.count !== expected) {
            return { valid: false, message: `El área "${name}" debe formar un rectángulo contiguo.`, areas: areaNames };
          }
          for (let r = b.minR; r <= b.maxR; r++) {
            for (let col = b.minC; col <= b.maxC; col++) {
              if (sanitizeAreaName(matrix[r][col]) !== name) {
                return { valid: false, message: `El área "${name}" está interrumpida o en forma no rectangular.`, areas: areaNames };
              }
            }
          }
        }
        return { valid: true, message: areaNames.length ? `${areaNames.length} áreas válidas listas` : 'Sin áreas nombradas', areas: areaNames };
      }

      function getGridTemplateAreasCSS(matrix) {
        return matrix.map(row => `"${row.map(sanitizeAreaName).join(' ')}"`).join('\n    ');
      }

      function validateCSSValue(prop, val) {
        if (!val || !val.trim()) return true;
        try {
          return CSS.supports(prop, val.trim());
        } catch {
          return true;
        }
      }

      /* ------------------------------------------------------------------------
         6. CARGA DE PLANTILLAS Y CAMBIO DE MODO
         ------------------------------------------------------------------------ */
      function populatePresetsDropdown() {
        const group = PRESETS[state.mode];
        els.presetSelect.innerHTML = '';
        Object.entries(group).forEach(([key, preset]) => {
          const opt = document.createElement('option');
          opt.value = key;
          opt.textContent = `Plantilla: ${preset.label}`;
          if (key === state.activePresetKey) opt.selected = true;
          els.presetSelect.appendChild(opt);
        });
      }

      function loadPreset(presetKey, recordUndo = false) {
        const group = PRESETS[state.mode];
        const preset = group[presetKey] || Object.values(group)[0];
        if (!preset) return;
        if (recordUndo && state.container) pushHistory();
        state.activePresetKey = presetKey;
        const built = preset.build();
        state.container = built.container;
        state.items = built.items;
        state.selectedId = state.items[0] ? state.items[0].id : null;
        if (state.container.useAreas) {
          const val = validateGridAreas(state.container.areasMatrix);
          state.areaBrush = val.areas[0] || 'header';
        }
        populatePresetsDropdown();
        renderAll();
      }

      function switchMode(newMode) {
        if (state.mode === newMode) return;
        pushHistory();
        state.mode = newMode;
        const firstKey = Object.keys(PRESETS[newMode])[0];
        loadPreset(firstKey, false);
        showToast(newMode === 'grid' ? 'Motor cambiado a CSS Grid' : 'Motor cambiado a Flexbox');
      }

      /* ------------------------------------------------------------------------
         7. CÁLCULO PRECISO DE MÉTRICAS DE CUADRÍCULA (getComputedStyle)
         ------------------------------------------------------------------------ */
      function getGridMetrics() {
        const canvas = els.layoutCanvas;
        const rect = canvas.getBoundingClientRect();
        const cs = getComputedStyle(canvas);

        const padL = parseFloat(cs.paddingLeft) || 0;
        const padT = parseFloat(cs.paddingTop) || 0;
        const padR = parseFloat(cs.paddingRight) || 0;
        const padB = parseFloat(cs.paddingBottom) || 0;
        const colGap = parseFloat(cs.columnGap) || 0;
        const rowGap = parseFloat(cs.rowGap) || 0;

        const parseTracks = (str, fallbackSize) => {
          if (!str || str === 'none') return [Math.max(40, fallbackSize)];
          const matches = str.match(/[\d.]+px/g);
          if (!matches || !matches.length) return [Math.max(40, fallbackSize)];
          return matches.map(m => parseFloat(m)).filter(n => !Number.isNaN(n) && n >= 0);
        };

        const colSizes = parseTracks(cs.gridTemplateColumns, rect.width - padL - padR);
        const rowSizes = parseTracks(cs.gridTemplateRows, rect.height - padT - padB);

        const colTracks = [];
        let x = padL;
        colSizes.forEach((size, idx) => {
          colTracks.push({ index: idx + 1, start: x, end: x + size, size });
          x += size + colGap;
        });

        const rowTracks = [];
        let y = padT;
        rowSizes.forEach((size, idx) => {
          rowTracks.push({ index: idx + 1, start: y, end: y + size, size });
          y += size + rowGap;
        });

        return { rect, padL, padT, padR, padB, colGap, rowGap, colTracks, rowTracks };
      }

      /**
       * Determina las líneas actuales (colStart, colEnd, rowStart, rowEnd) de un ítem
       * proyectando su rectángulo visual sobre las pistas calculadas.
       */
      function getItemGridBounds(itemEl, metrics) {
        const ir = itemEl.getBoundingClientRect();
        const relLeft = ir.left - metrics.rect.left;
        const relRight = ir.right - metrics.rect.left;
        const relTop = ir.top - metrics.rect.top;
        const relBottom = ir.bottom - metrics.rect.top;

        const findStart = (pos, tracks) => {
          for (let i = 0; i < tracks.length; i++) {
            const mid = tracks[i].start + tracks[i].size * 0.65;
            if (pos <= mid) return i + 1;
          }
          return tracks.length;
        };

        const findEnd = (pos, tracks, startIdx) => {
          let best = startIdx + 1;
          for (let i = startIdx - 1; i < tracks.length; i++) {
            const mid = tracks[i].start + tracks[i].size * 0.35;
            if (pos >= mid) best = i + 2;
          }
          return Math.max(startIdx + 1, best);
        };

        const colStart = findStart(relLeft + 4, metrics.colTracks);
        const colEnd = findEnd(relRight - 4, metrics.colTracks, colStart);
        const rowStart = findStart(relTop + 4, metrics.rowTracks);
        const rowEnd = findEnd(relBottom - 4, metrics.rowTracks, rowStart);

        return {
          colStart,
          colEnd,
          rowStart,
          rowEnd,
          colSpan: Math.max(1, colEnd - colStart),
          rowSpan: Math.max(1, rowEnd - rowStart)
        };
      }

      function getCellBoxFromLines(colStart, colEnd, rowStart, rowEnd, metrics) {
        const c1 = metrics.colTracks[Math.max(0, Math.min(metrics.colTracks.length - 1, colStart - 1))];
        const c2 = metrics.colTracks[Math.max(0, Math.min(metrics.colTracks.length - 1, colEnd - 2))];
        const r1 = metrics.rowTracks[Math.max(0, Math.min(metrics.rowTracks.length - 1, rowStart - 1))];
        const r2 = metrics.rowTracks[Math.max(0, Math.min(metrics.rowTracks.length - 1, rowEnd - 2))];
        if (!c1 || !c2 || !r1 || !r2) return null;
        return {
          left: c1.start,
          top: r1.start,
          width: Math.max(20, c2.end - c1.start),
          height: Math.max(20, r2.end - r1.start)
        };
      }

      /* ------------------------------------------------------------------------
         8. RENDERIZADO DEL LIENZO Y GUÍAS VISUALES
         ------------------------------------------------------------------------ */
      function applyContainerStyles() {
        const c = state.container;
        const canvas = els.layoutCanvas;
        canvas.removeAttribute('style');

        canvas.style.padding = `${c.padding}px`;
        canvas.style.minHeight = `${c.minHeight}px`;

        const rGap = `${c.rowGap}${c.gapUnit}`;
        const cGap = `${c.gapLinked ? c.rowGap : c.colGap}${c.gapUnit}`;
        canvas.style.rowGap = rGap;
        canvas.style.columnGap = cGap;

        if (state.mode === 'grid') {
          canvas.style.display = c.gridDisplay;
          canvas.style.gridTemplateColumns = getGridTemplateColumnsCSS(c);
          canvas.style.gridTemplateRows = getGridTemplateRowsCSS(c);

          if (c.useAreas) {
            const check = validateGridAreas(c.areasMatrix);
            if (check.valid && check.areas.length) {
              canvas.style.gridTemplateAreas = c.areasMatrix.map(r => `"${r.map(sanitizeAreaName).join(' ')}"`).join(' ');
            }
          }

          canvas.style.gridAutoFlow = c.gridAutoFlow;
          if (c.gridAutoColumns.trim()) canvas.style.gridAutoColumns = c.gridAutoColumns.trim();
          if (c.gridAutoRows.trim()) canvas.style.gridAutoRows = c.gridAutoRows.trim();
          canvas.style.justifyItems = c.gridJustifyItems;
          canvas.style.alignItems = c.gridAlignItems;
          canvas.style.justifyContent = c.gridJustifyContent;
          canvas.style.alignContent = c.gridAlignContent;
        } else {
          canvas.style.display = c.flexDisplay;
          canvas.style.flexDirection = c.flexDirection;
          canvas.style.flexWrap = c.flexWrap;
          canvas.style.justifyContent = c.flexJustifyContent;
          canvas.style.alignItems = c.flexAlignItems;
          canvas.style.alignContent = c.flexAlignContent;
        }
      }

      function renderCanvasItems() {
        applyContainerStyles();
        const canvas = els.layoutCanvas;
        canvas.innerHTML = '';

        state.items.forEach((item, index) => {
          const el = document.createElement('div');
          el.className = 'canvas-item' + (item.id === state.selectedId ? ' selected' : '');
          el.dataset.id = item.id;
          el.dataset.index = String(index);

          const pal = getPalette(item.color);
          el.style.setProperty('--item-accent', pal.accent);
          el.style.setProperty('--item-border', pal.border);
          el.style.setProperty('--item-bg-1', pal.bg1);
          el.style.setProperty('--item-bg-2', pal.bg2);

          if (item.order !== 0 && item.order !== '' && item.order !== undefined) {
            el.style.order = item.order;
          }
          if (item.zIndex !== '' && item.zIndex !== undefined) {
            el.style.zIndex = item.zIndex;
          }
          if (item.minWidth) el.style.minWidth = item.minWidth;
          if (item.minHeight) el.style.minHeight = item.minHeight;

          let metaBadges = [];

          if (state.mode === 'grid') {
            if (item.gridPosMode === 'area' && item.gridArea.trim()) {
              el.style.gridArea = sanitizeAreaName(item.gridArea);
              metaBadges.push(`area: ${sanitizeAreaName(item.gridArea)}`);
            } else if (item.gridPosMode === 'lines') {
              if (item.colStart && item.colStart !== 'auto') el.style.gridColumnStart = item.colStart;
              if (item.colEnd && item.colEnd !== 'auto') el.style.gridColumnEnd = item.colEnd;
              if (item.rowStart && item.rowStart !== 'auto') el.style.gridRowStart = item.rowStart;
              if (item.rowEnd && item.rowEnd !== 'auto') el.style.gridRowEnd = item.rowEnd;
              const colTxt = `${item.colStart || 'auto'}/${item.colEnd || 'auto'}`;
              const rowTxt = `${item.rowStart || 'auto'}/${item.rowEnd || 'auto'}`;
              metaBadges.push(`col ${colTxt}`);
              metaBadges.push(`row ${rowTxt}`);
            } else {
              metaBadges.push('auto');
            }
            if (item.justifySelf && item.justifySelf !== 'auto') el.style.justifySelf = item.justifySelf;
            if (item.alignSelf && item.alignSelf !== 'auto') el.style.alignSelf = item.alignSelf;
          } else {
            el.style.flexGrow = item.flexGrow;
            el.style.flexShrink = item.flexShrink;
            el.style.flexBasis = item.flexBasis || 'auto';
            if (item.alignSelf && item.alignSelf !== 'auto') el.style.alignSelf = item.alignSelf;
            if (item.width) el.style.width = item.width;
            if (item.height) el.style.height = item.height;
            if (item.maxWidth) el.style.maxWidth = item.maxWidth;
            metaBadges.push(`flex: ${item.flexGrow} ${item.flexShrink} ${item.flexBasis || 'auto'}`);
            if (item.width || item.height) {
              metaBadges.push(`${item.width || 'auto'} × ${item.height || 'auto'}`);
            }
          }

          el.innerHTML = `
            <div class="item-quick-actions" data-no-drag="true">
              <button class="item-qa-btn dup" title="Duplicar elemento" data-action="duplicate">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
              </button>
              <button class="item-qa-btn del" title="Eliminar elemento" data-action="delete">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>
              </button>
            </div>
            <div class="item-head">
              <div class="item-title-wrap">
                <span class="item-tag">&lt;${escapeHTML(item.tag)}&gt;</span>
                <span class="item-name">${escapeHTML(item.name)}</span>
              </div>
            </div>
            <div class="item-meta">
              <span class="item-pill">.${escapeHTML(sanitizeClassName(item.className))}</span>
              ${metaBadges.map(b => `<span class="item-pill">${escapeHTML(b)}</span>`).join('')}
            </div>
            <div class="item-handle item-handle-e" data-resize="e" title="Redimensionar horizontalmente"></div>
            <div class="item-handle item-handle-s" data-resize="s" title="Redimensionar verticalmente"></div>
            <div class="item-handle item-handle-se" data-resize="se" title="Redimensionar ancho y alto"></div>
          `;

          attachItemPointerEvents(el, item);
          canvas.appendChild(el);
        });

        requestAnimationFrame(() => {
          renderGuidesOverlay();
          updateViewportReadout();
        });
      }

      function renderGuidesOverlay() {
        const overlay = els.guidesOverlay;
        overlay.classList.toggle('hidden', !state.showGuides);
        overlay.innerHTML = '';
        if (!state.showGuides) return;

        if (state.mode === 'grid') {
          const m = getGridMetrics();
          const c = state.container;

          // Celdas de la cuadrícula
          m.rowTracks.forEach((rt, rIdx) => {
            m.colTracks.forEach((ct, cIdx) => {
              const cell = document.createElement('div');
              cell.className = 'guide-cell';
              cell.style.left = `${ct.start}px`;
              cell.style.top = `${rt.start}px`;
              cell.style.width = `${ct.size}px`;
              cell.style.height = `${rt.size}px`;

              let labelText = `${cIdx + 1},${rIdx + 1}`;
              if (c.useAreas && c.areasMatrix[rIdx] && c.areasMatrix[rIdx][cIdx]) {
                const area = sanitizeAreaName(c.areasMatrix[rIdx][cIdx]);
                if (area !== '.') {
                  labelText = area;
                  const aCol = getAreaColor(area);
                  cell.style.borderColor = aCol + '77';
                  cell.style.background = aCol + '11';
                }
              }
              cell.innerHTML = `<span class="guide-cell-label">${escapeHTML(labelText)}</span>`;
              overlay.appendChild(cell);
            });
          });

          // Números de línea de columna (borde superior)
          const colLinePositions = [m.colTracks[0]?.start ?? m.padL];
          m.colTracks.forEach((ct, idx) => {
            if (idx < m.colTracks.length - 1) {
              colLinePositions.push(ct.end + m.colGap / 2);
            } else {
              colLinePositions.push(ct.end);
            }
          });
          colLinePositions.forEach((posX, idx) => {
            const num = document.createElement('div');
            num.className = 'guide-line-num';
            num.style.left = `${posX}px`;
            num.style.top = `${Math.max(10, m.padT * 0.55)}px`;
            num.textContent = String(idx + 1);
            overlay.appendChild(num);
          });

          // Números de línea de fila (borde izquierdo)
          const rowLinePositions = [m.rowTracks[0]?.start ?? m.padT];
          m.rowTracks.forEach((rt, idx) => {
            if (idx < m.rowTracks.length - 1) {
              rowLinePositions.push(rt.end + m.rowGap / 2);
            } else {
              rowLinePositions.push(rt.end);
            }
          });
          rowLinePositions.forEach((posY, idx) => {
            const num = document.createElement('div');
            num.className = 'guide-line-num';
            num.style.left = `${Math.max(10, m.padL * 0.55)}px`;
            num.style.top = `${posY}px`;
            num.textContent = String(idx + 1);
            overlay.appendChild(num);
          });
        } else {
          // Guías de ejes Flexbox dinámicos según flex-direction
          const dir = state.container.flexDirection;
          const isRow = dir === 'row' || dir === 'row-reverse';
          const isRev = dir.endsWith('reverse');

          const mainArrow = isRow ? (isRev ? '←' : '→') : (isRev ? '↑' : '↓');
          const crossArrow = isRow ? '↓' : '→';

          const mainBadge = document.createElement('div');
          mainBadge.className = 'flex-axis-indicator flex-axis-main';
          mainBadge.style.top = '8px';
          mainBadge.style.left = '12px';
          mainBadge.textContent = `Eje Principal (${dir}) ${mainArrow}`;

          const crossBadge = document.createElement('div');
          crossBadge.className = 'flex-axis-indicator flex-axis-cross';
          crossBadge.style.bottom = '8px';
          crossBadge.style.right = '12px';
          crossBadge.textContent = `Eje Cruzado ${crossArrow}`;

          overlay.appendChild(mainBadge);
          overlay.appendChild(crossBadge);
        }
      }

      function updateViewportReadout() {
        const rect = els.layoutCanvas.getBoundingClientRect();
        const w = Math.round(rect.width);
        const h = Math.round(rect.height);
        els.vpDimsReadout.textContent = `${w} × ${h} px`;
        els.frameSizeBadge.textContent = `${w}px × ${h}px`;
      }

      /* ------------------------------------------------------------------------
         9. INTERACCIÓN DIRECTA: ARRASTRAR Y REDIMENSIONAR ÍTEMS (POINTER EVENTS)
         ------------------------------------------------------------------------ */
      function showHud(x, y, text) {
        els.liveHudBadge.style.display = 'block';
        els.liveHudBadge.textContent = text;
        els.liveHudBadge.style.left = `${Math.min(window.innerWidth - 180, x + 14)}px`;
        els.liveHudBadge.style.top = `${Math.max(12, y - 34)}px`;
      }
      function hideHud() {
        els.liveHudBadge.style.display = 'none';
      }

      function attachItemPointerEvents(el, item) {
        // Botones rápidos (Duplicar / Eliminar)
        el.querySelectorAll('.item-qa-btn').forEach(btn => {
          btn.addEventListener('pointerdown', e => e.stopPropagation());
          btn.addEventListener('click', e => {
            e.stopPropagation();
            if (btn.dataset.action === 'duplicate') duplicateItem(item.id);
            if (btn.dataset.action === 'delete') deleteItem(item.id);
          });
        });

        // Tiradores de redimensionamiento
        el.querySelectorAll('.item-handle').forEach(handle => {
          handle.addEventListener('pointerdown', e => {
            e.stopPropagation();
            e.preventDefault();
            selectItem(item.id, false);
            startItemResize(e, el, item, handle.dataset.resize);
          });
        });

        // Selección y Arrastre del ítem
        el.addEventListener('pointerdown', e => {
          if (e.button !== 0) return;
          if (e.target.closest('[data-no-drag]') || e.target.closest('.item-handle')) return;
          e.stopPropagation();
          selectItem(item.id, false);
          startItemDrag(e, el, item);
        });
      }

      function startItemDrag(startEvent, el, item) {
        const startX = startEvent.clientX;
        const startY = startEvent.clientY;
        let dragging = false;
        let metrics = null;
        let initBounds = null;
        let lastTarget = null;
        let flexTargetId = null;

        const onMove = (e) => {
          const dx = e.clientX - startX;
          const dy = e.clientY - startY;
          if (!dragging && Math.hypot(dx, dy) < 6) return;

          if (!dragging) {
            dragging = true;
            el.classList.add('is-dragging');
            if (state.mode === 'grid') {
              metrics = getGridMetrics();
              initBounds = getItemGridBounds(el, metrics);
              els.dropGhost.style.display = 'flex';
            }
          }

          if (state.mode === 'grid') {
            const relX = e.clientX - metrics.rect.left;
            const relY = e.clientY - metrics.rect.top;

            // Detectar columna y fila bajo el puntero
            let col = 1;
            for (let i = 0; i < metrics.colTracks.length; i++) {
              if (relX >= metrics.colTracks[i].start - metrics.colGap / 2) col = i + 1;
            }
            let row = 1;
            for (let i = 0; i < metrics.rowTracks.length; i++) {
              if (relY >= metrics.rowTracks[i].start - metrics.rowGap / 2) row = i + 1;
            }

            const c = state.container;
            // Si el modo áreas está activo y la celda tiene un nombre de área
            const cellArea = (c.useAreas && c.areasMatrix[row - 1] && c.areasMatrix[row - 1][col - 1])
              ? sanitizeAreaName(c.areasMatrix[row - 1][col - 1])
              : '.';

            if (c.useAreas && cellArea !== '.' && (item.gridPosMode === 'area' || validateGridAreas(c.areasMatrix).valid)) {
              // Encontrar bounds del área
              let minR = Infinity, maxR = -1, minC = Infinity, maxC = -1;
              c.areasMatrix.forEach((rArr, rI) => {
                rArr.forEach((val, cI) => {
                  if (sanitizeAreaName(val) === cellArea) {
                    minR = Math.min(minR, rI + 1);
                    maxR = Math.max(maxR, rI + 2);
                    minC = Math.min(minC, cI + 1);
                    maxC = Math.max(maxC, cI + 2);
                  }
                });
              });
              const box = getCellBoxFromLines(minC, maxC, minR, maxR, metrics);
              if (box) {
                els.dropGhost.style.left = `${box.left}px`;
                els.dropGhost.style.top = `${box.top}px`;
                els.dropGhost.style.width = `${box.width}px`;
                els.dropGhost.style.height = `${box.height}px`;
                els.dropGhost.textContent = `grid-area: ${cellArea}`;
              }
              lastTarget = { type: 'area', area: cellArea };
              showHud(e.clientX, e.clientY, `Área: ${cellArea}`);
            } else {
              const maxColStart = Math.max(1, metrics.colTracks.length - initBounds.colSpan + 1);
              const maxRowStart = Math.max(1, metrics.rowTracks.length - initBounds.rowSpan + 1);
              const targetColStart = Math.max(1, Math.min(maxColStart, col));
              const targetRowStart = Math.max(1, Math.min(maxRowStart, row));
              const targetColEnd = targetColStart + initBounds.colSpan;
              const targetRowEnd = targetRowStart + initBounds.rowSpan;

              const box = getCellBoxFromLines(targetColStart, targetColEnd, targetRowStart, targetRowEnd, metrics);
              if (box) {
                els.dropGhost.style.left = `${box.left}px`;
                els.dropGhost.style.top = `${box.top}px`;
                els.dropGhost.style.width = `${box.width}px`;
                els.dropGhost.style.height = `${box.height}px`;
                els.dropGhost.textContent = `col ${targetColStart}/${targetColEnd} · row ${targetRowStart}/${targetRowEnd}`;
              }
              lastTarget = { type: 'lines', colStart: targetColStart, colEnd: targetColEnd, rowStart: targetRowStart, rowEnd: targetRowEnd };
              showHud(e.clientX, e.clientY, `col ${targetColStart} / ${targetColEnd} · row ${targetRowStart} / ${targetRowEnd}`);
            }
          } else {
            // Reordenamiento visual en Flexbox
            const allItemEls = Array.from(els.layoutCanvas.querySelectorAll('.canvas-item'));
            let hovered = null;
            allItemEls.forEach(other => {
              other.classList.remove('flex-drop-over');
              if (other === el) return;
              const r = other.getBoundingClientRect();
              if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
                hovered = other;
              }
            });
            if (hovered) {
              hovered.classList.add('flex-drop-over');
              flexTargetId = hovered.dataset.id;
              const idx = Number(hovered.dataset.index) + 1;
              showHud(e.clientX, e.clientY, `Mover a posición #${idx}`);
            } else {
              flexTargetId = null;
              showHud(e.clientX, e.clientY, 'Suelta sobre otro ítem para reordenar');
            }
          }
        };

        const onUp = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          el.classList.remove('is-dragging');
          els.dropGhost.style.display = 'none';
          els.layoutCanvas.querySelectorAll('.flex-drop-over').forEach(n => { n.classList.remove('flex-drop-over'); });
          hideHud();

          if (!dragging) {
            renderInspector();
            return;
          }

          if (state.mode === 'grid' && lastTarget) {
            pushHistory();
            if (lastTarget.type === 'area') {
              item.gridPosMode = 'area';
              item.gridArea = lastTarget.area;
            } else {
              item.gridPosMode = 'lines';
              item.colStart = String(lastTarget.colStart);
              item.colEnd = String(lastTarget.colEnd);
              item.rowStart = String(lastTarget.rowStart);
              item.rowEnd = String(lastTarget.rowEnd);
            }
            renderAll();
          } else if (state.mode === 'flex' && flexTargetId && flexTargetId !== item.id) {
            pushHistory();
            const fromIdx = state.items.findIndex(i => i.id === item.id);
            const toIdx = state.items.findIndex(i => i.id === flexTargetId);
            if (fromIdx !== -1 && toIdx !== -1) {
              const [moved] = state.items.splice(fromIdx, 1);
              state.items.splice(toIdx, 0, moved);
              renderAll();
            }
          }
        };

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      }

      function startItemResize(startEvent, el, item, dir) {
        const startX = startEvent.clientX;
        const startY = startEvent.clientY;
        const initRect = el.getBoundingClientRect();
        let metrics = state.mode === 'grid' ? getGridMetrics() : null;
        let initBounds = state.mode === 'grid' ? getItemGridBounds(el, metrics) : null;
        let changed = false;

        pushHistory();

        const onMove = (e) => {
          changed = true;
          if (state.mode === 'grid') {
            const relX = e.clientX - metrics.rect.left;
            const relY = e.clientY - metrics.rect.top;

            let newColEnd = initBounds.colEnd;
            let newRowEnd = initBounds.rowEnd;

            if (dir === 'e' || dir === 'se') {
              let targetEnd = initBounds.colStart + 1;
              for (let i = initBounds.colStart - 1; i < metrics.colTracks.length; i++) {
                const track = metrics.colTracks[i];
                if (relX >= track.start + track.size * 0.35) {
                  targetEnd = i + 2;
                }
              }
              newColEnd = Math.max(initBounds.colStart + 1, targetEnd);
            }

            if (dir === 's' || dir === 'se') {
              let targetEnd = initBounds.rowStart + 1;
              for (let i = initBounds.rowStart - 1; i < metrics.rowTracks.length; i++) {
                const track = metrics.rowTracks[i];
                if (relY >= track.start + track.size * 0.35) {
                  targetEnd = i + 2;
                }
              }
              newRowEnd = Math.max(initBounds.rowStart + 1, targetEnd);
            }

            item.gridPosMode = 'lines';
            item.colStart = String(initBounds.colStart);
            item.colEnd = String(newColEnd);
            item.rowStart = String(initBounds.rowStart);
            item.rowEnd = String(newRowEnd);

            // Actualizar estilos directamente en vivo para 60fps
            el.style.gridArea = '';
            el.style.gridColumnStart = item.colStart;
            el.style.gridColumnEnd = item.colEnd;
            el.style.gridRowStart = item.rowStart;
            el.style.gridRowEnd = item.rowEnd;

            showHud(e.clientX, e.clientY, `col ${item.colStart} / ${item.colEnd} · row ${item.rowStart} / ${item.rowEnd}`);
            renderCode();
          } else {
            const newW = Math.max(64, Math.round(initRect.width + (e.clientX - startX)));
            const newH = Math.max(48, Math.round(initRect.height + (e.clientY - startY)));

            if (dir === 'e' || dir === 'se') {
              item.flexBasis = `${newW}px`;
              item.width = `${newW}px`;
              el.style.flexBasis = item.flexBasis;
              el.style.width = item.width;
            }
            if (dir === 's' || dir === 'se') {
              item.height = `${newH}px`;
              el.style.height = item.height;
            }

            showHud(e.clientX, e.clientY, `${item.width || Math.round(initRect.width) + 'px'} × ${item.height || Math.round(initRect.height) + 'px'}`);
            renderCode();
          }
        };

        const onUp = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          hideHud();
          if (!changed) {
            undoStack.pop();
            updateUndoButton();
          } else {
            renderAll();
          }
        };

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      }

      /* ------------------------------------------------------------------------
         10. REDIMENSIONAMIENTO MANUAL DEL VIEWPORT/CONTENEDOR
         ------------------------------------------------------------------------ */
      function initCanvasContainerResize() {
        // Ancho (borde derecho)
        els.canvasResizeE.addEventListener('pointerdown', e => {
          e.preventDefault();
          const startX = e.clientX;
          const initW = els.viewportFrame.getBoundingClientRect().width;
          els.viewportFrame.classList.add('is-resizing');
          els.canvasResizeE.classList.add('active');

          const onMove = (ev) => {
            // Al estar centrado, el movimiento horizontal duplica la variación visual
            const delta = (ev.clientX - startX) * 1.6;
            const nextW = Math.max(300, Math.min(1800, Math.round(initW + delta)));
            state.viewportWidth = `${nextW}px`;
            els.viewportFrame.style.width = state.viewportWidth;
            document.querySelectorAll('.vp-btn').forEach(b => { b.classList.remove('active'); });
            renderGuidesOverlay();
            updateViewportReadout();
            showHud(ev.clientX, ev.clientY, `Ancho: ${nextW}px`);
          };
          const onUp = () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            els.viewportFrame.classList.remove('is-resizing');
            els.canvasResizeE.classList.remove('active');
            hideHud();
          };
          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', onUp);
        });

        // Alto mínimo (borde inferior)
        els.canvasResizeS.addEventListener('pointerdown', e => {
          e.preventDefault();
          const startY = e.clientY;
          const initH = state.container.minHeight;
          els.canvasResizeS.classList.add('active');
          pushHistory();

          const onMove = (ev) => {
            const nextH = Math.max(160, Math.min(1200, Math.round(initH + (ev.clientY - startY))));
            state.container.minHeight = nextH;
            els.layoutCanvas.style.minHeight = `${nextH}px`;
            renderGuidesOverlay();
            updateViewportReadout();
            renderCode();
            showHud(ev.clientX, ev.clientY, `min-height: ${nextH}px`);
          };
          const onUp = () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            els.canvasResizeS.classList.remove('active');
            hideHud();
            renderContainerControls();
          };
          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', onUp);
        });
      }

      /* ------------------------------------------------------------------------
         11. ICONOS SVG VISUALES PARA CONTROLES DE ALINEACIÓN Y DIRECCIÓN
         ------------------------------------------------------------------------ */
      const ALIGN_ICONS = {
        'start': '<svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><line x1="3" y1="3" x2="3" y2="17"/><rect x="6" y="6" width="5" height="8" rx="1" fill="currentColor" opacity=".8"/></svg>',
        'center': '<svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><line x1="10" y1="2" x2="10" y2="18" stroke-dasharray="2 2"/><rect x="6" y="6" width="8" height="8" rx="1" fill="currentColor" opacity=".8"/></svg>',
        'end': '<svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><line x1="17" y1="3" x2="17" y2="17"/><rect x="9" y="6" width="5" height="8" rx="1" fill="currentColor" opacity=".8"/></svg>',
        'stretch': '<svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><line x1="3" y1="3" x2="3" y2="17"/><line x1="17" y1="3" x2="17" y2="17"/><rect x="5" y="6" width="10" height="8" rx="1" fill="currentColor" opacity=".8"/></svg>',
        'space-between': '<svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="5" width="4" height="10" rx="1" fill="currentColor" opacity=".85"/><rect x="14" y="5" width="4" height="10" rx="1" fill="currentColor" opacity=".85"/></svg>',
        'space-around': '<svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="4" y="5" width="4" height="10" rx="1" fill="currentColor" opacity=".85"/><rect x="12" y="5" width="4" height="10" rx="1" fill="currentColor" opacity=".85"/></svg>',
        'space-evenly': '<svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="3.5" height="10" rx="1" fill="currentColor" opacity=".85"/><rect x="8.25" y="5" width="3.5" height="10" rx="1" fill="currentColor" opacity=".85"/><rect x="13.5" y="5" width="3.5" height="10" rx="1" fill="currentColor" opacity=".85"/></svg>',
        'baseline': '<svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><line x1="2" y1="14" x2="18" y2="14"/><rect x="4" y="5" width="4" height="9" rx="1" fill="currentColor" opacity=".8"/><rect x="11" y="8" width="5" height="6" rx="1" fill="currentColor" opacity=".8"/></svg>',
        'row': '<svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 10h12M12 6l4 4-4 4"/></svg>',
        'row-reverse': '<svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M16 10H4M8 6l-4 4 4 4"/></svg>',
        'column': '<svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 4v12M6 12l4 4 4-4"/></svg>',
        'column-reverse': '<svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 16V4M6 8l4-4 4 4"/></svg>'
      };

      function getAlignIcon(val, rotateVertical = false) {
        const key = val.replace('flex-', '');
        const svg = ALIGN_ICONS[key] || ALIGN_ICONS['center'];
        return rotateVertical ? `<span style="display:inline-flex;transform:rotate(90deg)">${svg}</span>` : svg;
      }

      /* ------------------------------------------------------------------------
         12. RENDERIZADO DEL PANEL IZQUIERDO (CONTROLES DEL CONTENEDOR)
         ------------------------------------------------------------------------ */
      function buildSection(id, title, bodyHTML) {
        const isCol = !!state.collapsedSections[id];
        return `
          <div class="section ${isCol ? 'collapsed' : ''}" data-section="${id}">
            <button type="button" class="section-head" data-toggle-section="${id}">
              <span class="section-head-left">${title}</span>
              <svg class="section-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>
            </button>
            <div class="section-body">${bodyHTML}</div>
          </div>
        `;
      }

      function renderTrackBuilder(axis) {
        const c = state.container;
        const isCol = axis === 'cols';
        const tracks = isCol ? c.cols : c.rows;
        const modeProp = isCol ? 'colMode' : 'rowMode';
        const customProp = isCol ? 'customCols' : 'customRows';
        const cssProp = isCol ? 'grid-template-columns' : 'grid-template-rows';
        const label = isCol ? 'Columnas' : 'Filas';

        let html = `
          <div class="field">
            <div class="field-label">
              <span>${label} <span class="prop-code">${cssProp}</span></span>
              <select class="track-unit-select" style="width:auto;max-width:128px" data-container-prop="${modeProp}">
                <option value="tracks" ${c[modeProp] === 'tracks' ? 'selected' : ''}>Pistas (${tracks.length})</option>
                ${isCol ? `<option value="autofit" ${c[modeProp] === 'autofit' ? 'selected' : ''}>auto-fit / fill</option>` : ''}
                <option value="custom" ${c[modeProp] === 'custom' ? 'selected' : ''}>CSS Avanzado</option>
              </select>
            </div>
        `;

        if (c[modeProp] === 'tracks') {
          html += `<div class="track-list">`;
          tracks.forEach((t, idx) => {
            const isKeyword = ['auto', 'min-content', 'max-content'].includes(t.unit);
            const isMinMax = t.unit === 'minmax';
            html += `
              <div class="track-item">
                <span class="track-index">${idx + 1}</span>
                ${isMinMax ? `
                  <input class="track-val-input" style="width:52px" value="${escapeHTML(t.min || '100px')}" placeholder="min" data-track-axis="${axis}" data-track-idx="${idx}" data-track-field="min" title="Valor mínimo"/>
                  <input class="track-val-input" style="width:46px" value="${escapeHTML(t.max || '1fr')}" placeholder="max" data-track-axis="${axis}" data-track-idx="${idx}" data-track-field="max" title="Valor máximo"/>
                ` : (!isKeyword ? `
                  <input class="track-val-input" value="${escapeHTML(t.val ?? '1')}" data-track-axis="${axis}" data-track-idx="${idx}" data-track-field="val" title="Valor de pista"/>
                ` : '')}
                <select class="track-unit-select" data-track-axis="${axis}" data-track-idx="${idx}" data-track-field="unit">
                  ${TRACK_UNITS.map(u => `<option value="${u.value}" ${t.unit === u.value ? 'selected' : ''}>${u.label}</option>`).join('')}
                </select>
                <button type="button" class="track-del-btn" data-del-track="${axis}" data-track-idx="${idx}" title="Eliminar pista" ${tracks.length <= 1 ? 'disabled style="opacity:.3"' : ''}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M18 6 6 18M6 6l12 12"/></svg>
                </button>
              </div>
            `;
          });
          html += `</div>
            <div style="display:flex;gap:6px;margin-top:2px;">
              <button type="button" class="btn btn-sm" style="flex:1" data-add-track="${axis}">+ Añadir ${isCol ? 'Columna' : 'Fila'}</button>
              <button type="button" class="btn btn-sm" data-repeat-track="${axis}" title="Igualar todas a 1fr">Igualar 1fr</button>
            </div>
          `;
        } else if (isCol && c[modeProp] === 'autofit') {
          html += `
            <div class="seg-grid cols-2">
              <button type="button" class="seg-btn ${c.autoFitType === 'auto-fit' ? 'active' : ''}" data-set-container="autoFitType" data-val="auto-fit">auto-fit</button>
              <button type="button" class="seg-btn ${c.autoFitType === 'auto-fill' ? 'active' : ''}" data-set-container="autoFitType" data-val="auto-fill">auto-fill</button>
            </div>
            <div class="field-row">
              <div class="field">
                <span class="field-label">Mínimo</span>
                <input class="input mono" value="${escapeHTML(c.autoFitMin)}" data-container-prop="autoFitMin" placeholder="180px"/>
              </div>
              <div class="field">
                <span class="field-label">Máximo</span>
                <input class="input mono" value="${escapeHTML(c.autoFitMax)}" data-container-prop="autoFitMax" placeholder="1fr"/>
              </div>
            </div>
            <div style="font-family:var(--font-mono);font-size:10.5px;color:var(--accent-cyan);background:var(--bg-input);padding:6px 8px;border-radius:5px;border:1px solid var(--border-subtle);">
              repeat(${escapeHTML(c.autoFitType)}, minmax(${escapeHTML(c.autoFitMin)}, ${escapeHTML(c.autoFitMax)}))
            </div>
          `;
        } else {
          const isValid = validateCSSValue(cssProp, c[customProp]);
          html += `
            <input class="input mono ${isValid ? '' : 'is-invalid'}" value="${escapeHTML(c[customProp])}" data-container-prop="${customProp}" placeholder="repeat(4, minmax(120px, 1fr))"/>
            <div class="quick-chips">
              ${(isCol
                ? ['repeat(3, 1fr)', 'repeat(12, 1fr)', '220px 1fr', 'repeat(auto-fit, minmax(160px, 1fr))', 'minmax(120px, 25%) 1fr']
                : ['repeat(3, 140px)', 'auto 1fr auto', '80px 1fr 60px', 'repeat(2, minmax(120px, 1fr))']
              ).map(expr => `<button type="button" class="chip" data-set-container="${customProp}" data-val="${escapeHTML(expr)}">${escapeHTML(expr)}</button>`).join('')}
            </div>
          `;
        }
        html += `</div>`;
        return html;
      }

      function renderAreasEditor() {
        const c = state.container;
        const val = validateGridAreas(c.areasMatrix);
        const rows = c.areasMatrix.length;
        const cols = c.areasMatrix[0]?.length || 1;
        const brushes = Array.from(new Set([...val.areas, state.areaBrush, '.'])).filter(Boolean);

        return `
          <div class="field">
            <label class="check-label" style="justify-content:space-between;padding:4px 0;">
              <span style="font-weight:600;color:var(--text-primary)">Activar grid-template-areas</span>
              <input type="checkbox" id="chkUseAreas" ${c.useAreas ? 'checked' : ''}/>
            </label>
          </div>

          <div class="field">
            <div class="field-label">
              <span>Pincel de Área (clic o arrastra celdas)</span>
            </div>
            <div class="areas-toolbar">
              ${brushes.map(b => `
                <button type="button" class="brush-chip ${state.areaBrush === b ? 'active' : ''}" data-select-brush="${escapeHTML(b)}">
                  <span class="brush-dot" style="background:${b === '.' ? '#64748b' : getAreaColor(b)}"></span>
                  ${b === '.' ? 'Vacío (.)' : escapeHTML(b)}
                </button>
              `).join('')}
            </div>
            <div class="input-combo" style="margin-top:4px;">
              <input class="input mono" id="newAreaBrushInput" placeholder="Nuevo nombre de área (ej. hero)"/>
              <button type="button" class="btn btn-sm" id="btnAddAreaBrush">Usar</button>
            </div>
          </div>

          <div class="field">
            <div class="field-label">
              <span>Matriz (${rows}×${cols})</span>
              <div style="display:flex;gap:4px;">
                <button type="button" class="btn btn-sm" data-area-dim="addCol" title="Añadir columna">+Col</button>
                <button type="button" class="btn btn-sm" data-area-dim="delCol" title="Quitar columna">-Col</button>
                <button type="button" class="btn btn-sm" data-area-dim="addRow" title="Añadir fila">+Fila</button>
                <button type="button" class="btn btn-sm" data-area-dim="delRow" title="Quitar fila">-Fila</button>
              </div>
            </div>
            <div class="areas-matrix" id="areasMatrixGrid" style="grid-template-columns: repeat(${cols}, minmax(0, 1fr));">
              ${c.areasMatrix.map((rowArr, rIdx) => rowArr.map((cellVal, cIdx) => {
                const clean = sanitizeAreaName(cellVal);
                const isEmpty = clean === '.';
                const colHex = getAreaColor(clean);
                return `
                  <div class="area-cell ${isEmpty ? 'is-empty' : ''}" data-area-r="${rIdx}" data-area-c="${cIdx}" style="${isEmpty ? '' : `background:${colHex}33;border-color:${colHex}88;`}">
                    <input value="${escapeHTML(clean)}" data-area-input-r="${rIdx}" data-area-input-c="${cIdx}" title="Doble clic para editar o arrastra con pincel"/>
                  </div>
                `;
              }).join('')).join('')}
            </div>
          </div>

          <div class="validation-banner ${val.valid ? 'ok' : 'err'}">
            <span>${val.valid ? '✓' : '⚠'} ${escapeHTML(val.message)}</span>
          </div>

          <button type="button" class="btn btn-sm" id="btnSyncAreasToItems" ${!val.valid || !val.areas.length ? 'disabled' : ''}>
            Sincronizar ítems con estas áreas
          </button>
        `;
      }

      function renderGapSection() {
        const c = state.container;
        return buildSection('gap', 'Espaciado (Gap)', `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
            <button type="button" class="btn btn-sm ${c.gapLinked ? 'is-on' : ''}" id="btnLinkGap" title="Vincular o separar row-gap y column-gap">
              ${c.gapLinked
                ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> Vinculado (gap)'
                : '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg> Separado'
              }
            </button>
            <div class="seg-grid cols-2" style="width:82px;">
              <button type="button" class="seg-btn ${c.gapUnit === 'px' ? 'active' : ''}" data-set-container="gapUnit" data-val="px">px</button>
              <button type="button" class="seg-btn ${c.gapUnit === 'rem' ? 'active' : ''}" data-set-container="gapUnit" data-val="rem">rem</button>
            </div>
          </div>

          ${c.gapLinked ? `
            <div class="field">
              <div class="field-label">
                <span class="prop-code">gap</span>
                <span class="prop-val-badge">${c.rowGap}${c.gapUnit}</span>
              </div>
              <div class="input-combo">
                <input type="range" min="0" max="${c.gapUnit === 'rem' ? 4 : 64}" step="${c.gapUnit === 'rem' ? 0.25 : 1}" value="${c.rowGap}" data-gap-slider="both"/>
                <input type="number" class="input mono" style="width:62px" min="0" step="${c.gapUnit === 'rem' ? 0.25 : 1}" value="${c.rowGap}" data-gap-num="both"/>
              </div>
            </div>
          ` : `
            <div class="field">
              <div class="field-label">
                <span class="prop-code">row-gap</span>
                <span class="prop-val-badge">${c.rowGap}${c.gapUnit}</span>
              </div>
              <div class="input-combo">
                <input type="range" min="0" max="${c.gapUnit === 'rem' ? 4 : 64}" step="${c.gapUnit === 'rem' ? 0.25 : 1}" value="${c.rowGap}" data-gap-slider="row"/>
                <input type="number" class="input mono" style="width:62px" min="0" step="${c.gapUnit === 'rem' ? 0.25 : 1}" value="${c.rowGap}" data-gap-num="row"/>
              </div>
            </div>
            <div class="field">
              <div class="field-label">
                <span class="prop-code">column-gap</span>
                <span class="prop-val-badge">${c.colGap}${c.gapUnit}</span>
              </div>
              <div class="input-combo">
                <input type="range" min="0" max="${c.gapUnit === 'rem' ? 4 : 64}" step="${c.gapUnit === 'rem' ? 0.25 : 1}" value="${c.colGap}" data-gap-slider="col"/>
                <input type="number" class="input mono" style="width:62px" min="0" step="${c.gapUnit === 'rem' ? 0.25 : 1}" value="${c.colGap}" data-gap-num="col"/>
              </div>
            </div>
          `}
        `);
      }

      function renderAlignButtons(propKey, options, rotateVert = false) {
        const current = state.container[propKey];
        const colsClass = options.length <= 4 ? 'cols-4' : (options.length === 5 ? 'cols-5' : (options.length === 6 ? 'cols-3' : 'cols-4'));
        return `
          <div class="seg-grid ${colsClass}">
            ${options.map(opt => `
              <button type="button" class="seg-btn ${current === opt ? 'active' : ''}" data-set-container="${propKey}" data-val="${opt}" title="${opt}">
                ${getAlignIcon(opt, rotateVert)}
                <span>${opt.replace('flex-', '').replace('space-', 'sp-')}</span>
              </button>
            `).join('')}
          </div>
        `;
      }

      function renderContainerControls() {
        const c = state.container;
        els.containerModeBadge.textContent = `display: ${state.mode === 'grid' ? c.gridDisplay : c.flexDisplay}`;
        els.viewportFrame.classList.toggle('frame-mode-flex', state.mode === 'flex');
        els.frameHintText.textContent = state.mode === 'grid'
          ? 'Arrastra ítems entre celdas · Redimensiona con los tiradores'
          : 'Arrastra ítems para reordenar · Redimensiona flex-basis y altura';

        let html = '';

        if (state.mode === 'grid') {
          // 1. Sistema de Cuadrícula (Pestañas Pistas / Áreas / Flujo)
          let gridSystemBody = `
            <div class="sub-tabs">
              <button type="button" class="sub-tab ${state.gridSubTab === 'tracks' ? 'active' : ''}" data-grid-subtab="tracks">Pistas</button>
              <button type="button" class="sub-tab ${state.gridSubTab === 'areas' ? 'active' : ''}" data-grid-subtab="areas">Áreas</button>
              <button type="button" class="sub-tab ${state.gridSubTab === 'flow' ? 'active' : ''}" data-grid-subtab="flow">Implícito</button>
            </div>
          `;

          if (state.gridSubTab === 'tracks') {
            gridSystemBody += renderTrackBuilder('cols') + `<hr style="border:none;border-top:1px solid var(--border-subtle)"/>` + renderTrackBuilder('rows');
          } else if (state.gridSubTab === 'areas') {
            gridSystemBody += renderAreasEditor();
          } else {
            gridSystemBody += `
              <div class="field">
                <div class="field-label"><span>Flujo automático</span><span class="prop-code">grid-auto-flow</span></div>
                <div class="seg-grid cols-3">
                  ${['row', 'column', 'dense', 'row dense', 'column dense'].map(v => `
                    <button type="button" class="seg-btn ${c.gridAutoFlow === v ? 'active' : ''}" data-set-container="gridAutoFlow" data-val="${v}">${v}</button>
                  `).join('')}
                </div>
              </div>
              <div class="field-row">
                <div class="field">
                  <div class="field-label"><span class="prop-code">grid-auto-columns</span></div>
                  <input class="input mono" value="${escapeHTML(c.gridAutoColumns)}" data-container-prop="gridAutoColumns" placeholder="auto / 1fr"/>
                </div>
                <div class="field">
                  <div class="field-label"><span class="prop-code">grid-auto-rows</span></div>
                  <input class="input mono" value="${escapeHTML(c.gridAutoRows)}" data-container-prop="gridAutoRows" placeholder="minmax(100px,auto)"/>
                </div>
              </div>
            `;
          }

          html += buildSection('grid-system', 'Sistema de Cuadrícula (Grid)', gridSystemBody);
          html += renderGapSection();

          // Alineación Grid
          html += buildSection('grid-align', 'Alineación del Contenedor', `
            <div class="field">
              <div class="field-label"><span>Alineación horizontal ítems</span><span class="prop-code">justify-items</span></div>
              ${renderAlignButtons('gridJustifyItems', ['start', 'center', 'end', 'stretch'], false)}
            </div>
            <div class="field">
              <div class="field-label"><span>Alineación vertical ítems</span><span class="prop-code">align-items</span></div>
              ${renderAlignButtons('gridAlignItems', ['start', 'center', 'end', 'stretch'], true)}
            </div>
            <div class="quick-chips" style="align-items:center;">
              <span style="font-size:10.5px;color:var(--text-muted)">place-items:</span>
              ${['center', 'stretch', 'start', 'end'].map(v => `<button type="button" class="chip" data-place-items="${v}">${v}</button>`).join('')}
            </div>

            <hr style="border:none;border-top:1px solid var(--border-subtle)"/>

            <div class="field">
              <div class="field-label"><span>Distribución horizontal</span><span class="prop-code">justify-content</span></div>
              ${renderAlignButtons('gridJustifyContent', ['start', 'center', 'end', 'stretch', 'space-between', 'space-around', 'space-evenly'], false)}
            </div>
            <div class="field">
              <div class="field-label"><span>Distribución vertical</span><span class="prop-code">align-content</span></div>
              ${renderAlignButtons('gridAlignContent', ['start', 'center', 'end', 'stretch', 'space-between', 'space-around', 'space-evenly'], true)}
            </div>
            <div class="quick-chips" style="align-items:center;">
              <span style="font-size:10.5px;color:var(--text-muted)">place-content:</span>
              ${['center', 'stretch', 'space-between', 'space-evenly'].map(v => `<button type="button" class="chip" data-place-content="${v}">${v}</button>`).join('')}
            </div>
          `);

          // Display & Dimensiones
          html += buildSection('dims', 'Display y Dimensiones', `
            <div class="field">
              <div class="field-label"><span class="prop-code">display</span></div>
              <div class="seg-grid cols-2">
                <button type="button" class="seg-btn ${c.gridDisplay === 'grid' ? 'active' : ''}" data-set-container="gridDisplay" data-val="grid">grid</button>
                <button type="button" class="seg-btn ${c.gridDisplay === 'inline-grid' ? 'active' : ''}" data-set-container="gridDisplay" data-val="inline-grid">inline-grid</button>
              </div>
            </div>
            <div class="field-row">
              <div class="field">
                <div class="field-label"><span class="prop-code">padding</span><span>${c.padding}px</span></div>
                <input type="range" min="0" max="64" value="${c.padding}" data-container-range="padding"/>
              </div>
              <div class="field">
                <div class="field-label"><span class="prop-code">min-height</span><span>${c.minHeight}px</span></div>
                <input type="range" min="160" max="900" step="10" value="${c.minHeight}" data-container-range="minHeight"/>
              </div>
            </div>
          `);
        } else {
          // MODO FLEXBOX
          html += buildSection('flex-dir', 'Display, Dirección y Ajuste', `
            <div class="field">
              <div class="field-label"><span class="prop-code">display</span></div>
              <div class="seg-grid cols-2">
                <button type="button" class="seg-btn ${c.flexDisplay === 'flex' ? 'active' : ''}" data-set-container="flexDisplay" data-val="flex">flex</button>
                <button type="button" class="seg-btn ${c.flexDisplay === 'inline-flex' ? 'active' : ''}" data-set-container="flexDisplay" data-val="inline-flex">inline-flex</button>
              </div>
            </div>

            <div class="field">
              <div class="field-label"><span>Dirección del eje</span><span class="prop-code">flex-direction</span></div>
              <div class="seg-grid cols-2">
                ${['row', 'row-reverse', 'column', 'column-reverse'].map(d => `
                  <button type="button" class="seg-btn ${c.flexDirection === d ? 'active' : ''}" data-set-container="flexDirection" data-val="${d}">
                    ${ALIGN_ICONS[d]}
                    <span>${d}</span>
                  </button>
                `).join('')}
              </div>
            </div>

            <div class="field">
              <div class="field-label"><span>Ajuste de línea</span><span class="prop-code">flex-wrap</span></div>
              <div class="seg-grid cols-3">
                ${['nowrap', 'wrap', 'wrap-reverse'].map(w => `
                  <button type="button" class="seg-btn ${c.flexWrap === w ? 'active' : ''}" data-set-container="flexWrap" data-val="${w}">${w}</button>
                `).join('')}
              </div>
            </div>
          `);

          html += renderGapSection();

          html += buildSection('flex-align', 'Alineación Flexbox', `
            <div class="field">
              <div class="field-label"><span>Eje principal</span><span class="prop-code">justify-content</span></div>
              ${renderAlignButtons('flexJustifyContent', ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'], false)}
            </div>
            <div class="field">
              <div class="field-label"><span>Eje cruzado</span><span class="prop-code">align-items</span></div>
              ${renderAlignButtons('flexAlignItems', ['stretch', 'flex-start', 'center', 'flex-end', 'baseline'], true)}
            </div>
            <div class="field">
              <div class="field-label"><span>Múltiples líneas</span><span class="prop-code">align-content</span></div>
              ${renderAlignButtons('flexAlignContent', ['stretch', 'flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'], true)}
            </div>
          `);

          html += buildSection('flex-dims', 'Dimensiones del Contenedor', `
            <div class="field-row">
              <div class="field">
                <div class="field-label"><span class="prop-code">padding</span><span>${c.padding}px</span></div>
                <input type="range" min="0" max="64" value="${c.padding}" data-container-range="padding"/>
              </div>
              <div class="field">
                <div class="field-label"><span class="prop-code">min-height</span><span>${c.minHeight}px</span></div>
                <input type="range" min="120" max="900" step="10" value="${c.minHeight}" data-container-range="minHeight"/>
              </div>
            </div>
          `);
        }

        els.containerControls.innerHTML = html;
        bindContainerControlEvents();
      }

      function bindContainerControlEvents() {
        const root = els.containerControls;

        // Colapsar/Expandir secciones
        root.querySelectorAll('[data-toggle-section]').forEach(btn => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.toggleSection;
            state.collapsedSections[id] = !state.collapsedSections[id];
            btn.closest('.section').classList.toggle('collapsed', state.collapsedSections[id]);
          });
        });

        // Sub-tabs Grid
        root.querySelectorAll('[data-grid-subtab]').forEach(btn => {
          btn.addEventListener('click', () => {
            state.gridSubTab = btn.dataset.gridSubtab;
            renderContainerControls();
          });
        });

        // Botones de asignación directa a state.container
        root.querySelectorAll('[data-set-container]').forEach(btn => {
          btn.addEventListener('click', () => {
            pushHistory();
            state.container[btn.dataset.setContainer] = btn.dataset.val;
            renderAll();
          });
        });

        // Accesos rápidos place-items / place-content
        root.querySelectorAll('[data-place-items]').forEach(btn => {
          btn.addEventListener('click', () => {
            pushHistory();
            state.container.gridJustifyItems = btn.dataset.placeItems;
            state.container.gridAlignItems = btn.dataset.placeItems;
            renderAll();
          });
        });
        root.querySelectorAll('[data-place-content]').forEach(btn => {
          btn.addEventListener('click', () => {
            pushHistory();
            state.container.gridJustifyContent = btn.dataset.placeContent;
            state.container.gridAlignContent = btn.dataset.placeContent;
            renderAll();
          });
        });

        // Inputs y selects del contenedor
        root.querySelectorAll('[data-container-prop]').forEach(inp => {
          const eventName = inp.tagName === 'SELECT' ? 'change' : 'input';
          inp.addEventListener(eventName, () => {
            const prop = inp.dataset.containerProp;
            state.container[prop] = inp.value;
            if (inp.tagName === 'SELECT') {
              pushHistory();
              renderAll();
            } else {
              // Validación visual para expresiones CSS avanzadas
              if (prop === 'customCols' || prop === 'customRows') {
                const cssProp = prop === 'customCols' ? 'grid-template-columns' : 'grid-template-rows';
                inp.classList.toggle('is-invalid', !validateCSSValue(cssProp, inp.value));
              }
              renderCanvasItems();
              renderCode();
            }
          });
        });

        // Sliders de padding y minHeight
        root.querySelectorAll('[data-container-range]').forEach(rng => {
          rng.addEventListener('input', () => {
            const prop = rng.dataset.containerRange;
            state.container[prop] = Number(rng.value);
            rng.previousElementSibling.lastElementChild.textContent = `${rng.value}px`;
            renderCanvasItems();
            renderCode();
          });
        });

        // Gap link/unlink y valores
        const btnLinkGap = root.querySelector('#btnLinkGap');
        if (btnLinkGap) {
          btnLinkGap.addEventListener('click', () => {
            pushHistory();
            state.container.gapLinked = !state.container.gapLinked;
            if (state.container.gapLinked) state.container.colGap = state.container.rowGap;
            renderAll();
          });
        }
        const bindGapInput = (selector) => {
          root.querySelectorAll(selector).forEach(el => {
            el.addEventListener('input', () => {
              const target = el.dataset.gapSlider || el.dataset.gapNum;
              const num = Math.max(0, parseFloat(el.value) || 0);
              if (target === 'both') {
                state.container.rowGap = num;
                state.container.colGap = num;
              } else if (target === 'row') {
                state.container.rowGap = num;
              } else {
                state.container.colGap = num;
              }
              // Sincronizar hermano
              const sibling = el.parentElement.querySelector(el.type === 'range' ? 'input[type="number"]' : 'input[type="range"]');
              if (sibling) sibling.value = num;
              const badge = el.closest('.field').querySelector('.prop-val-badge');
              if (badge) badge.textContent = `${num}${state.container.gapUnit}`;
              renderCanvasItems();
              renderCode();
            });
          });
        };
        bindGapInput('[data-gap-slider]');
        bindGapInput('[data-gap-num]');

        // Constructor de pistas (Tracks)
        root.querySelectorAll('[data-track-axis]').forEach(el => {
          const ev = el.tagName === 'SELECT' ? 'change' : 'input';
          el.addEventListener(ev, () => {
            const axis = el.dataset.trackAxis;
            const idx = Number(el.dataset.trackIdx);
            const field = el.dataset.trackField;
            const track = state.container[axis][idx];
            if (!track) return;
            track[field] = el.value;
            if (field === 'unit') {
              if (el.value === 'minmax') {
                track.min = track.min || '120px';
                track.max = track.max || '1fr';
              } else if (el.value === 'fit-content') {
                track.val = '220px';
              } else if (el.value === 'px' && Number(track.val) < 10) {
                track.val = '140';
              } else if (el.value === 'fr' && Number(track.val) > 12) {
                track.val = '1';
              }
              pushHistory();
              renderAll();
            } else {
              renderCanvasItems();
              renderCode();
            }
          });
        });

        root.querySelectorAll('[data-add-track]').forEach(btn => {
          btn.addEventListener('click', () => {
            pushHistory();
            const axis = btn.dataset.addTrack;
            state.container[axis].push(axis === 'cols' ? { val: '1', unit: 'fr' } : { val: '130', unit: 'px' });
            renderAll();
          });
        });
        root.querySelectorAll('[data-del-track]').forEach(btn => {
          btn.addEventListener('click', () => {
            const axis = btn.dataset.delTrack;
            const idx = Number(btn.dataset.trackIdx);
            if (state.container[axis].length <= 1) return;
            pushHistory();
            state.container[axis].splice(idx, 1);
            renderAll();
          });
        });
        root.querySelectorAll('[data-repeat-track]').forEach(btn => {
          btn.addEventListener('click', () => {
            pushHistory();
            const axis = btn.dataset.repeatTrack;
            state.container[axis] = state.container[axis].map(() => ({ val: '1', unit: 'fr' }));
            renderAll();
          });
        });

        // Editor de Áreas (grid-template-areas)
        const chkUseAreas = root.querySelector('#chkUseAreas');
        if (chkUseAreas) {
          chkUseAreas.addEventListener('change', () => {
            pushHistory();
            state.container.useAreas = chkUseAreas.checked;
            renderAll();
          });
        }
        root.querySelectorAll('[data-select-brush]').forEach(btn => {
          btn.addEventListener('click', () => {
            state.areaBrush = btn.dataset.selectBrush;
            renderContainerControls();
          });
        });
        const btnAddBrush = root.querySelector('#btnAddAreaBrush');
        if (btnAddBrush) {
          btnAddBrush.addEventListener('click', () => {
            const inp = root.querySelector('#newAreaBrushInput');
            const name = sanitizeAreaName(inp.value);
            if (name && name !== '.') {
              state.areaBrush = name;
              renderContainerControls();
            }
          });
        }
        root.querySelectorAll('[data-area-dim]').forEach(btn => {
          btn.addEventListener('click', () => {
            pushHistory();
            const m = state.container.areasMatrix;
            const act = btn.dataset.areaDim;
            if (act === 'addCol') {
              m.forEach(r => { r.push('.'); });
              if (state.container.colMode === 'tracks' && state.container.cols.length < m[0].length) {
                state.container.cols.push({ val: '1', unit: 'fr' });
              }
            } else if (act === 'delCol' && m[0].length > 1) {
              m.forEach(r => { r.pop(); });
            } else if (act === 'addRow') {
              m.push(new Array(m[0].length).fill('.'));
              if (state.container.rowMode === 'tracks' && state.container.rows.length < m.length) {
                state.container.rows.push({ val: '120', unit: 'px' });
              }
            } else if (act === 'delRow' && m.length > 1) {
              m.pop();
            }
            renderAll();
          });
        });

        // Pintado interactivo con pincel sobre la matriz de áreas
        const matrixGrid = root.querySelector('#areasMatrixGrid');
        if (matrixGrid) {
          let painting = false;
          const paintCell = (cellEl) => {
            const r = Number(cellEl.dataset.areaR);
            const c = Number(cellEl.dataset.areaC);
            if (Number.isNaN(r) || Number.isNaN(c)) return;
            state.container.areasMatrix[r][c] = state.areaBrush;
            state.container.useAreas = true;
            const inp = cellEl.querySelector('input');
            if (inp) inp.value = state.areaBrush;
            const isEmpty = state.areaBrush === '.';
            const colHex = getAreaColor(state.areaBrush);
            cellEl.classList.toggle('is-empty', isEmpty);
            cellEl.style.background = isEmpty ? '' : `${colHex}33`;
            cellEl.style.borderColor = isEmpty ? '' : `${colHex}88`;
            renderCanvasItems();
            renderCode();
          };

          matrixGrid.querySelectorAll('.area-cell').forEach(cell => {
            cell.addEventListener('pointerdown', e => {
              if (e.detail >= 2) return; // Doble clic permite escribir directamente
              e.preventDefault();
              pushHistory();
              painting = true;
              paintCell(cell);
            });
            cell.addEventListener('pointerenter', () => {
              if (painting) paintCell(cell);
            });
          });
          window.addEventListener('pointerup', () => {
            if (painting) {
              painting = false;
              renderContainerControls();
              renderInspector();
            }
          });

          matrixGrid.querySelectorAll('input[data-area-input-r]').forEach(inp => {
            inp.addEventListener('change', () => {
              pushHistory();
              const r = Number(inp.dataset.areaInputR);
              const c = Number(inp.dataset.areaInputC);
              state.container.areasMatrix[r][c] = sanitizeAreaName(inp.value);
              state.container.useAreas = true;
              renderAll();
            });
          });
        }

        const btnSyncAreas = root.querySelector('#btnSyncAreasToItems');
        if (btnSyncAreas) {
          btnSyncAreas.addEventListener('click', () => {
            const val = validateGridAreas(state.container.areasMatrix);
            if (!val.valid || !val.areas.length) return;
            pushHistory();
            state.container.useAreas = true;
            // Ajustar cantidad de pistas si coincide con tracks
            if (state.container.colMode === 'tracks') {
              while (state.container.cols.length < state.container.areasMatrix[0].length) {
                state.container.cols.push({ val: '1', unit: 'fr' });
              }
            }
            if (state.container.rowMode === 'tracks') {
              while (state.container.rows.length < state.container.areasMatrix.length) {
                state.container.rows.push({ val: '140', unit: 'px' });
              }
            }
            state.items = val.areas.map((areaName, idx) => {
              const existing = state.items.find(it => it.gridArea === areaName);
              if (existing) {
                existing.gridPosMode = 'area';
                return existing;
              }
              const tag = SEMANTIC_TAGS.includes(areaName) ? areaName : 'section';
              return makeItem({
                name: areaName.charAt(0).toUpperCase() + areaName.slice(1),
                tag,
                className: `area-${areaName}`,
                color: PALETTE[idx % PALETTE.length].id,
                gridPosMode: 'area',
                gridArea: areaName
              });
            });
            state.selectedId = state.items[0]?.id || null;
            renderAll();
            showToast('Ítems sincronizados con las áreas definidas');
          });
        }
      }

      /* ------------------------------------------------------------------------
         13. RENDERIZADO DEL PANEL DERECHO (CAPAS E INSPECTOR DEL ÍTEM)
         ------------------------------------------------------------------------ */
      function getSelectedItem() {
        return state.items.find(i => i.id === state.selectedId) || null;
      }

      function selectItem(id, rerenderAll = true) {
        state.selectedId = id;
        if (rerenderAll) {
          renderCanvasItems();
          renderInspector();
        } else {
          els.layoutCanvas.querySelectorAll('.canvas-item').forEach(node => {
            node.classList.toggle('selected', node.dataset.id === id);
          });
          renderInspector();
        }
      }

      function addItem() {
        pushHistory();
        const num = state.items.length + 1;
        const pal = PALETTE[(num - 1) % PALETTE.length];
        const newItem = makeItem({
          name: `Elemento ${num}`,
          tag: 'div',
          className: `item-${num}`,
          color: pal.id,
          flexBasis: state.mode === 'flex' ? '180px' : 'auto',
          height: state.mode === 'flex' ? '120px' : ''
        });
        state.items.push(newItem);
        state.selectedId = newItem.id;
        renderAll();
        showToast(`Añadido "${newItem.name}"`);
      }

      function duplicateItem(id) {
        const orig = state.items.find(i => i.id === id);
        if (!orig) return;
        pushHistory();
        const copy = JSON.parse(JSON.stringify(orig));
        copy.id = 'item-' + Math.random().toString(36).slice(2, 8);
        copy.name = `${orig.name} copia`;
        copy.className = `${orig.className}-2`;
        if (state.mode === 'grid' && copy.gridPosMode === 'lines') {
          copy.gridPosMode = 'auto';
          copy.colStart = 'auto'; copy.colEnd = 'auto';
          copy.rowStart = 'auto'; copy.rowEnd = 'auto';
        }
        const idx = state.items.findIndex(i => i.id === id);
        state.items.splice(idx + 1, 0, copy);
        state.selectedId = copy.id;
        renderAll();
        showToast('Elemento duplicado');
      }

      function deleteItem(id) {
        const idx = state.items.findIndex(i => i.id === id);
        if (idx === -1) return;
        pushHistory();
        state.items.splice(idx, 1);
        if (state.selectedId === id) {
          state.selectedId = state.items[Math.max(0, idx - 1)]?.id || null;
        }
        renderAll();
        showToast('Elemento eliminado');
      }

      function moveLayer(id, delta) {
        const idx = state.items.findIndex(i => i.id === id);
        const next = idx + delta;
        if (idx === -1 || next < 0 || next >= state.items.length) return;
        pushHistory();
        const [item] = state.items.splice(idx, 1);
        state.items.splice(next, 0, item);
        renderAll();
      }

      function renderInspector() {
        els.itemsCountBadge.textContent = `${state.items.length} ${state.items.length === 1 ? 'ítem' : 'ítems'}`;
        const item = getSelectedItem();

        // 1. Lista de capas
        const layersHTML = buildSection('layers', `Elementos Hijos (${state.items.length})`, `
          <div class="layers-list">
            ${state.items.map((it, idx) => {
              const pal = getPalette(it.color);
              return `
                <div class="layer-row ${it.id === state.selectedId ? 'selected' : ''}" data-select-layer="${it.id}">
                  <div class="layer-left">
                    <span class="layer-swatch" style="background:${pal.accent}"></span>
                    <span class="layer-name">${escapeHTML(it.name)}</span>
                    <span class="layer-tag">&lt;${escapeHTML(it.tag)}&gt;</span>
                  </div>
                  <div class="layer-actions">
                    <button type="button" class="layer-act-btn" data-layer-up="${it.id}" title="Subir orden" ${idx === 0 ? 'disabled style="opacity:.25"' : ''}>↑</button>
                    <button type="button" class="layer-act-btn" data-layer-down="${it.id}" title="Bajar orden" ${idx === state.items.length - 1 ? 'disabled style="opacity:.25"' : ''}>↓</button>
                    <button type="button" class="layer-act-btn" data-layer-dup="${it.id}" title="Duplicar">⧉</button>
                    <button type="button" class="layer-act-btn" data-layer-del="${it.id}" title="Eliminar" style="color:var(--fk-danger)">×</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
          <button type="button" class="btn btn-sm btn-add" id="btnInspectorAdd">+ Añadir nuevo elemento hijo</button>
        `);

        if (!item) {
          els.inspectorPanel.innerHTML = layersHTML + `
            <div class="empty-inspector">
              Haz clic en cualquier elemento del lienzo o de la lista de capas para inspeccionar y editar sus propiedades CSS.
            </div>
          `;
          bindInspectorEvents();
          return;
        }

        // 2. Identidad y Contenido
        const identityHTML = buildSection('item-identity', 'Identidad y Contenido', `
          <div class="field">
            <span class="field-label">Nombre / Texto visible</span>
            <input class="input" value="${escapeHTML(item.name)}" data-item-prop="name"/>
          </div>
          <div class="field-row">
            <div class="field">
              <span class="field-label">Etiqueta HTML</span>
              <select class="select-input mono" data-item-prop="tag">
                ${SEMANTIC_TAGS.map(t => `<option value="${t}" ${item.tag === t ? 'selected' : ''}>&lt;${t}&gt;</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <span class="field-label">Clase CSS</span>
              <input class="input mono" value="${escapeHTML(item.className)}" data-item-prop="className"/>
            </div>
          </div>
          <div class="field">
            <span class="field-label">Color de acento</span>
            <div class="color-palette">
              ${PALETTE.map(p => `
                <button type="button" class="color-dot ${item.color === p.id ? 'active' : ''}" style="background:${p.accent}" data-item-color="${p.id}" title="${p.id}"></button>
              `).join('')}
            </div>
          </div>
        `);

        // 3. Propiedades específicas de Grid o Flexbox
        let layoutItemHTML = '';
        if (state.mode === 'grid') {
          const definedAreas = validateGridAreas(state.container.areasMatrix).areas;
          layoutItemHTML = buildSection('item-grid', 'Posicionamiento CSS Grid', `
            <div class="field">
              <span class="field-label">Modo de ubicación</span>
              <div class="sub-tabs">
                <button type="button" class="sub-tab ${item.gridPosMode === 'auto' ? 'active' : ''}" data-item-set="gridPosMode" data-val="auto">Auto</button>
                <button type="button" class="sub-tab ${item.gridPosMode === 'lines' ? 'active' : ''}" data-item-set="gridPosMode" data-val="lines">Líneas</button>
                <button type="button" class="sub-tab ${item.gridPosMode === 'area' ? 'active' : ''}" data-item-set="gridPosMode" data-val="area">Área</button>
              </div>
            </div>

            ${item.gridPosMode === 'lines' ? `
              <div class="field-row">
                <div class="field">
                  <span class="field-label"><span class="prop-code">grid-column-start</span></span>
                  <input class="input mono" value="${escapeHTML(item.colStart)}" data-item-prop="colStart" placeholder="auto / 1"/>
                </div>
                <div class="field">
                  <span class="field-label"><span class="prop-code">grid-column-end</span></span>
                  <input class="input mono" value="${escapeHTML(item.colEnd)}" data-item-prop="colEnd" placeholder="auto / span 2"/>
                </div>
              </div>
              <div class="quick-chips">
                ${[
                  ['Col 1 / -1', '1', '-1', null, null],
                  ['Col span 2', 'auto', 'span 2', null, null],
                  ['Col span 3', 'auto', 'span 3', null, null]
                ].map(([lbl, cs, ce]) => `<button type="button" class="chip" data-quick-grid="${cs}|${ce}||">${lbl}</button>`).join('')}
              </div>
              <div class="field-row">
                <div class="field">
                  <span class="field-label"><span class="prop-code">grid-row-start</span></span>
                  <input class="input mono" value="${escapeHTML(item.rowStart)}" data-item-prop="rowStart" placeholder="auto / 1"/>
                </div>
                <div class="field">
                  <span class="field-label"><span class="prop-code">grid-row-end</span></span>
                  <input class="input mono" value="${escapeHTML(item.rowEnd)}" data-item-prop="rowEnd" placeholder="auto / span 2"/>
                </div>
              </div>
              <div class="quick-chips">
                ${[
                  ['Row 1 / -1', null, null, '1', '-1'],
                  ['Row span 2', null, null, 'auto', 'span 2'],
                  ['Reset auto', 'auto', 'auto', 'auto', 'auto']
                ].map(([lbl, cs, ce, rs, re]) => `<button type="button" class="chip" data-quick-grid="${cs||''}|${ce||''}|${rs||''}|${re||''}">${lbl}</button>`).join('')}
              </div>
            ` : ''}

            ${item.gridPosMode === 'area' ? `
              <div class="field">
                <span class="field-label"><span class="prop-code">grid-area</span></span>
                ${definedAreas.length ? `
                  <div class="quick-chips" style="margin-bottom:4px;">
                    ${definedAreas.map(a => `<button type="button" class="chip ${item.gridArea === a ? 'is-on' : ''}" style="${item.gridArea === a ? 'border-color:var(--accent-cyan);color:var(--accent-cyan);' : ''}" data-item-set="gridArea" data-val="${escapeHTML(a)}">${escapeHTML(a)}</button>`).join('')}
                  </div>
                ` : ''}
                <input class="input mono" value="${escapeHTML(item.gridArea)}" data-item-prop="gridArea" placeholder="header / main / 1 / 1 / 2 / 3"/>
              </div>
            ` : ''}

            <hr style="border:none;border-top:1px solid var(--border-subtle)"/>

            <div class="field">
              <div class="field-label"><span>Alineación horizontal</span><span class="prop-code">justify-self</span></div>
              <div class="seg-grid cols-5">
                ${['auto', 'start', 'center', 'end', 'stretch'].map(v => `
                  <button type="button" class="seg-btn ${item.justifySelf === v ? 'active-violet' : ''}" data-item-set="justifySelf" data-val="${v}">${v}</button>
                `).join('')}
              </div>
            </div>
            <div class="field">
              <div class="field-label"><span>Alineación vertical</span><span class="prop-code">align-self</span></div>
              <div class="seg-grid cols-5">
                ${['auto', 'start', 'center', 'end', 'stretch'].map(v => `
                  <button type="button" class="seg-btn ${item.alignSelf === v ? 'active-violet' : ''}" data-item-set="alignSelf" data-val="${v}">${v}</button>
                `).join('')}
              </div>
            </div>

            <div class="field-row">
              <div class="field">
                <span class="field-label"><span class="prop-code">order</span></span>
                <input type="number" class="input mono" value="${item.order}" data-item-prop="order"/>
              </div>
              <div class="field">
                <span class="field-label"><span class="prop-code">z-index</span></span>
                <input type="number" class="input mono" value="${escapeHTML(item.zIndex)}" data-item-prop="zIndex" placeholder="auto"/>
              </div>
            </div>
            <div class="field-row">
              <div class="field">
                <span class="field-label"><span class="prop-code">min-width</span></span>
                <input class="input mono" value="${escapeHTML(item.minWidth)}" data-item-prop="minWidth" placeholder="auto"/>
              </div>
              <div class="field">
                <span class="field-label"><span class="prop-code">min-height</span></span>
                <input class="input mono" value="${escapeHTML(item.minHeight)}" data-item-prop="minHeight" placeholder="auto"/>
              </div>
            </div>
          `);
        } else {
          // FLEX ITEM INSPECTOR
          layoutItemHTML = buildSection('item-flex', 'Propiedades Flex del Ítem', `
            <div class="field-row">
              <div class="field">
                <span class="field-label"><span class="prop-code">flex-grow</span><span>${item.flexGrow}</span></span>
                <input type="number" min="0" max="12" step="1" class="input mono" value="${item.flexGrow}" data-item-prop="flexGrow"/>
              </div>
              <div class="field">
                <span class="field-label"><span class="prop-code">flex-shrink</span><span>${item.flexShrink}</span></span>
                <input type="number" min="0" max="12" step="1" class="input mono" value="${item.flexShrink}" data-item-prop="flexShrink"/>
              </div>
            </div>

            <div class="field">
              <span class="field-label"><span class="prop-code">flex-basis</span></span>
              <input class="input mono" value="${escapeHTML(item.flexBasis)}" data-item-prop="flexBasis" placeholder="auto / 0 / 220px / 50%"/>
              <div class="quick-chips">
                ${['auto', '0', '160px', '240px', '33.33%', '50%', '100%'].map(b => `
                  <button type="button" class="chip" data-item-set="flexBasis" data-val="${b}">${b}</button>
                `).join('')}
              </div>
            </div>

            <div class="field">
              <div class="field-label"><span class="prop-code">order</span><span class="prop-val-badge">${item.order}</span></div>
              <div class="input-combo">
                <input type="range" min="-5" max="10" value="${item.order}" data-item-range="order"/>
                <input type="number" class="input mono" style="width:58px" value="${item.order}" data-item-prop="order"/>
              </div>
            </div>

            <div class="field">
              <div class="field-label"><span>Alineación propia</span><span class="prop-code">align-self</span></div>
              <div class="seg-grid cols-3">
                ${['auto', 'stretch', 'flex-start', 'center', 'flex-end', 'baseline'].map(v => `
                  <button type="button" class="seg-btn ${item.alignSelf === v ? 'active-violet' : ''}" data-item-set="alignSelf" data-val="${v}">${v.replace('flex-', '')}</button>
                `).join('')}
              </div>
            </div>

            <div class="field-row">
              <div class="field">
                <span class="field-label"><span class="prop-code">width</span></span>
                <input class="input mono" value="${escapeHTML(item.width)}" data-item-prop="width" placeholder="auto"/>
              </div>
              <div class="field">
                <span class="field-label"><span class="prop-code">height</span></span>
                <input class="input mono" value="${escapeHTML(item.height)}" data-item-prop="height" placeholder="auto"/>
              </div>
            </div>
            <div class="field-row">
              <div class="field">
                <span class="field-label"><span class="prop-code">min-width</span></span>
                <input class="input mono" value="${escapeHTML(item.minWidth)}" data-item-prop="minWidth" placeholder="auto"/>
              </div>
              <div class="field">
                <span class="field-label"><span class="prop-code">max-width</span></span>
                <input class="input mono" value="${escapeHTML(item.maxWidth)}" data-item-prop="maxWidth" placeholder="none"/>
              </div>
            </div>
          `);
        }

        const actionsFooter = `
          <div style="display:flex;gap:8px;padding-bottom:10px;">
            <button type="button" class="btn btn-sm" style="flex:1" id="btnInspectorDup">Duplicar</button>
            <button type="button" class="btn btn-sm btn-danger-ghost" style="flex:1" id="btnInspectorDel">Eliminar</button>
          </div>
        `;

        els.inspectorPanel.innerHTML = layersHTML + identityHTML + layoutItemHTML + actionsFooter;
        bindInspectorEvents();
      }

      function bindInspectorEvents() {
        const root = els.inspectorPanel;
        const item = getSelectedItem();

        root.querySelectorAll('[data-toggle-section]').forEach(btn => {
          btn.addEventListener('click', () => {
            const id = btn.dataset.toggleSection;
            state.collapsedSections[id] = !state.collapsedSections[id];
            btn.closest('.section').classList.toggle('collapsed', state.collapsedSections[id]);
          });
        });

        root.querySelectorAll('[data-select-layer]').forEach(row => {
          row.addEventListener('click', e => {
            if (e.target.closest('button')) return;
            selectItem(row.dataset.selectLayer, false);
          });
        });
        root.querySelectorAll('[data-layer-up]').forEach(b => { b.addEventListener('click', () => moveLayer(b.dataset.layerUp, -1)); });
        root.querySelectorAll('[data-layer-down]').forEach(b => { b.addEventListener('click', () => moveLayer(b.dataset.layerDown, 1)); });
        root.querySelectorAll('[data-layer-dup]').forEach(b => { b.addEventListener('click', () => duplicateItem(b.dataset.layerDup)); });
        root.querySelectorAll('[data-layer-del]').forEach(b => { b.addEventListener('click', () => deleteItem(b.dataset.layerDel)); });

        const btnAdd = root.querySelector('#btnInspectorAdd');
        if (btnAdd) btnAdd.addEventListener('click', addItem);

        if (!item) return;

        root.querySelectorAll('[data-item-prop]').forEach(inp => {
          const ev = inp.tagName === 'SELECT' ? 'change' : 'input';
          inp.addEventListener(ev, () => {
            const prop = inp.dataset.itemProp;
            const numericProps = ['order', 'flexGrow', 'flexShrink'];
            item[prop] = numericProps.includes(prop) ? (Number(inp.value) || 0) : inp.value;
            renderCanvasItems();
            renderCode();
            if (prop === 'name' || prop === 'tag') {
              // Actualizar etiqueta en la lista de capas sin perder foco
              const layerRow = root.querySelector(`[data-select-layer="${item.id}"]`);
              if (layerRow) {
                layerRow.querySelector('.layer-name').textContent = item.name;
                layerRow.querySelector('.layer-tag').textContent = `<${item.tag}>`;
              }
            }
          });
        });

        root.querySelectorAll('[data-item-range]').forEach(rng => {
          rng.addEventListener('input', () => {
            const prop = rng.dataset.itemRange;
            item[prop] = Number(rng.value);
            const num = rng.parentElement.querySelector('input[type="number"]');
            if (num) num.value = item[prop];
            const badge = rng.closest('.field').querySelector('.prop-val-badge');
            if (badge) badge.textContent = item[prop];
            renderCanvasItems();
            renderCode();
          });
        });

        root.querySelectorAll('[data-item-set]').forEach(btn => {
          btn.addEventListener('click', () => {
            pushHistory();
            item[btn.dataset.itemSet] = btn.dataset.val;
            renderAll();
          });
        });

        root.querySelectorAll('[data-item-color]').forEach(btn => {
          btn.addEventListener('click', () => {
            pushHistory();
            item.color = btn.dataset.itemColor;
            renderAll();
          });
        });

        root.querySelectorAll('[data-quick-grid]').forEach(btn => {
          btn.addEventListener('click', () => {
            pushHistory();
            const [cs, ce, rs, re] = btn.dataset.quickGrid.split('|');
            if (cs) item.colStart = cs;
            if (ce) item.colEnd = ce;
            if (rs) item.rowStart = rs;
            if (re) item.rowEnd = re;
            renderAll();
          });
        });

        const btnDup = root.querySelector('#btnInspectorDup');
        if (btnDup) btnDup.addEventListener('click', () => duplicateItem(item.id));
        const btnDel = root.querySelector('#btnInspectorDel');
        if (btnDel) btnDel.addEventListener('click', () => deleteItem(item.id));
      }

      /* ------------------------------------------------------------------------
         14. GENERACIÓN DE CÓDIGO CSS Y HTML + RESALTADO DE SINTAXIS
         ------------------------------------------------------------------------ */
      function demoColors() {
        const root = document.documentElement;
        if (root.dataset.theme !== 'light') return {page:'#07090d', surface:'#0d111a', text:'#f8fafc'};
        const style = getComputedStyle(root);
        return {
          page: style.getPropertyValue('--fk-page').trim(),
          surface: style.getPropertyValue('--fk-surface').trim(),
          text: style.getPropertyValue('--fk-text').trim()
        };
      }

      function generateCSS() {
        const c = state.container;
        const sh = state.optShorthand;
        const demo = state.optDemoStyles;
        const lines = [];

        lines.push(`/* Generado con LayoutStudio Pro (${state.mode === 'grid' ? 'CSS Grid' : 'Flexbox'}) */`);
        lines.push(`.layout-container {`);

        if (state.mode === 'grid') {
          lines.push(`  display: ${c.gridDisplay};`);
          lines.push(`  grid-template-columns: ${getGridTemplateColumnsCSS(c)};`);
          lines.push(`  grid-template-rows: ${getGridTemplateRowsCSS(c)};`);
          if (c.useAreas) {
            const check = validateGridAreas(c.areasMatrix);
            if (check.valid && check.areas.length) {
              lines.push(`  grid-template-areas:\n    ${getGridTemplateAreasCSS(c.areasMatrix)};`);
            }
          }
          if (c.gridAutoFlow && c.gridAutoFlow !== 'row') {
            lines.push(`  grid-auto-flow: ${c.gridAutoFlow};`);
          }
          if (c.gridAutoColumns.trim()) lines.push(`  grid-auto-columns: ${c.gridAutoColumns.trim()};`);
          if (c.gridAutoRows.trim()) lines.push(`  grid-auto-rows: ${c.gridAutoRows.trim()};`);
        } else {
          lines.push(`  display: ${c.flexDisplay};`);
          if (sh) {
            lines.push(`  flex-flow: ${c.flexDirection} ${c.flexWrap};`);
          } else {
            lines.push(`  flex-direction: ${c.flexDirection};`);
            lines.push(`  flex-wrap: ${c.flexWrap};`);
          }
        }

        // Gap
        const rG = `${c.rowGap}${c.gapUnit}`;
        const cG = `${c.gapLinked ? c.rowGap : c.colGap}${c.gapUnit}`;
        if (c.rowGap > 0 || (!c.gapLinked && c.colGap > 0)) {
          if (sh) {
            lines.push(`  gap: ${rG === cG ? rG : `${rG} ${cG}`};`);
          } else {
            lines.push(`  row-gap: ${rG};`);
            lines.push(`  column-gap: ${cG};`);
          }
        }

        // Alineación
        if (state.mode === 'grid') {
          const ji = c.gridJustifyItems, ai = c.gridAlignItems;
          if (ji !== 'stretch' || ai !== 'stretch') {
            if (sh) {
              lines.push(`  place-items: ${ai === ji ? ai : `${ai} ${ji}`};`);
            } else {
              if (ji !== 'stretch') lines.push(`  justify-items: ${ji};`);
              if (ai !== 'stretch') lines.push(`  align-items: ${ai};`);
            }
          }
          const jc = c.gridJustifyContent, ac = c.gridAlignContent;
          if (jc !== 'stretch' || ac !== 'stretch') {
            if (sh) {
              lines.push(`  place-content: ${ac === jc ? ac : `${ac} ${jc}`};`);
            } else {
              if (jc !== 'stretch') lines.push(`  justify-content: ${jc};`);
              if (ac !== 'stretch') lines.push(`  align-content: ${ac};`);
            }
          }
        } else {
          if (c.flexJustifyContent !== 'flex-start') lines.push(`  justify-content: ${c.flexJustifyContent};`);
          if (c.flexAlignItems !== 'stretch') lines.push(`  align-items: ${c.flexAlignItems};`);
          if (c.flexAlignContent !== 'stretch') lines.push(`  align-content: ${c.flexAlignContent};`);
        }

        if (c.padding > 0) lines.push(`  padding: ${c.padding}px;`);
        if (c.minHeight > 0) lines.push(`  min-height: ${c.minHeight}px;`);
        if (demo) {
          lines.push(`  background-color: ${demoColors().surface};`);
          lines.push(`  border-radius: 12px;`);
        }
        lines.push(`}`);

        if (demo) {
          lines.push('');
          lines.push(`.layout-item {`);
          lines.push(`  padding: 16px;`);
          lines.push(`  border-radius: 10px;`);
          lines.push(`  color: ${demoColors().text};`);
          lines.push(`  font-family: 'Inter', system-ui, sans-serif;`);
          lines.push(`  font-weight: 600;`);
          lines.push(`}`);
        }

        // Reglas por cada ítem hijo
        state.items.forEach(item => {
          const cls = sanitizeClassName(item.className);
          const props = [];

          if (state.mode === 'grid') {
            if (item.gridPosMode === 'area' && item.gridArea.trim()) {
              props.push(`  grid-area: ${sanitizeAreaName(item.gridArea)};`);
            } else if (item.gridPosMode === 'lines') {
              const hasCol = (item.colStart && item.colStart !== 'auto') || (item.colEnd && item.colEnd !== 'auto');
              const hasRow = (item.rowStart && item.rowStart !== 'auto') || (item.rowEnd && item.rowEnd !== 'auto');
              if (hasCol) {
                if (sh) {
                  props.push(`  grid-column: ${item.colStart || 'auto'} / ${item.colEnd || 'auto'};`);
                } else {
                  if (item.colStart && item.colStart !== 'auto') props.push(`  grid-column-start: ${item.colStart};`);
                  if (item.colEnd && item.colEnd !== 'auto') props.push(`  grid-column-end: ${item.colEnd};`);
                }
              }
              if (hasRow) {
                if (sh) {
                  props.push(`  grid-row: ${item.rowStart || 'auto'} / ${item.rowEnd || 'auto'};`);
                } else {
                  if (item.rowStart && item.rowStart !== 'auto') props.push(`  grid-row-start: ${item.rowStart};`);
                  if (item.rowEnd && item.rowEnd !== 'auto') props.push(`  grid-row-end: ${item.rowEnd};`);
                }
              }
            }
            if (item.justifySelf !== 'auto' || item.alignSelf !== 'auto') {
              if (sh && item.justifySelf !== 'auto' && item.alignSelf !== 'auto') {
                props.push(`  place-self: ${item.alignSelf === item.justifySelf ? item.alignSelf : `${item.alignSelf} ${item.justifySelf}`};`);
              } else {
                if (item.justifySelf !== 'auto') props.push(`  justify-self: ${item.justifySelf};`);
                if (item.alignSelf !== 'auto') props.push(`  align-self: ${item.alignSelf};`);
              }
            }
          } else {
            const isDefaultFlex = item.flexGrow === 0 && item.flexShrink === 1 && (item.flexBasis === 'auto' || !item.flexBasis);
            if (!isDefaultFlex) {
              if (sh) {
                props.push(`  flex: ${item.flexGrow} ${item.flexShrink} ${item.flexBasis || 'auto'};`);
              } else {
                if (item.flexGrow !== 0) props.push(`  flex-grow: ${item.flexGrow};`);
                if (item.flexShrink !== 1) props.push(`  flex-shrink: ${item.flexShrink};`);
                if (item.flexBasis && item.flexBasis !== 'auto') props.push(`  flex-basis: ${item.flexBasis};`);
              }
            }
            if (item.alignSelf && item.alignSelf !== 'auto') props.push(`  align-self: ${item.alignSelf};`);
            if (item.width) props.push(`  width: ${item.width};`);
            if (item.height) props.push(`  height: ${item.height};`);
            if (item.maxWidth) props.push(`  max-width: ${item.maxWidth};`);
          }

          if (item.order !== 0) props.push(`  order: ${item.order};`);
          if (item.zIndex !== '' && item.zIndex !== undefined) props.push(`  z-index: ${item.zIndex};`);
          if (item.minWidth) props.push(`  min-width: ${item.minWidth};`);
          if (item.minHeight) props.push(`  min-height: ${item.minHeight};`);

          if (demo) {
            const pal = getPalette(item.color);
            props.push(`  background: ${pal.bg1};`);
            props.push(`  border: 1.5px solid ${pal.border};`);
          }

          if (props.length) {
            lines.push('');
            lines.push(`.${cls} {`);
            lines.push(...props);
            lines.push(`}`);
          }
        });

        return lines.join('\n');
      }

      function generateHTML() {
        const demo = state.optDemoStyles;
        const lines = [`<div class="layout-container">`];
        state.items.forEach(item => {
          const tag = item.tag || 'div';
          const cls = sanitizeClassName(item.className);
          const classAttr = demo ? `layout-item ${cls}` : cls;
          lines.push(`  <${tag} class="${classAttr}">${escapeHTML(item.name)}</${tag}>`);
        });
        lines.push(`</div>`);
        return lines.join('\n');
      }

      /* Resaltadores de sintaxis en un solo paso (seguros contra XSS y corrupción de etiquetas) */
      function highlightCSS(code) {
        const escaped = escapeHTML(code);
        const tokenRe = /(\/\*[\s\S]*?\*\/)|([.#][a-zA-Z0-9_-]+(?=\s*\{))|([a-z-]+(?=\s*:))|("(?:[^"\\]|\\.)*")|(\b(?:repeat|minmax|fit-content|rgba?)\b)|(-?\d*\.?\d+(?:px|fr|rem|em|%|vh|vw)?)/g;
        return escaped.replace(tokenRe, (m, comment, selector, prop, str, fn, num) => {
          if (comment) return `<span class="tok-comment">${comment}</span>`;
          if (selector) return `<span class="tok-selector">${selector}</span>`;
          if (prop) return `<span class="tok-prop">${prop}</span>`;
          if (str) return `<span class="tok-str">${str}</span>`;
          if (fn) return `<span class="tok-fn">${fn}</span>`;
          if (num) return `<span class="tok-num">${num}</span>`;
          return m;
        });
      }

      function highlightHTML(code) {
        const escaped = escapeHTML(code);
        return escaped.replace(/(&lt;\/?)([a-zA-Z0-9-]+)([\s\S]*?)(\/?&gt;)/g, (_, open, tag, attrs, close) => {
          const hlAttrs = attrs.replace(/([a-zA-Z-]+)(=)(&quot;[^&]*?&quot;)/g,
            '<span class="tok-attr">$1</span><span class="tok-punct">$2</span><span class="tok-str">$3</span>');
          return `<span class="tok-punct">${open}</span><span class="tok-tag">${tag}</span>${hlAttrs}<span class="tok-punct">${close}</span>`;
        });
      }

      function renderCode() {
        const css = generateCSS();
        const html = generateHTML();
        els.codeCSSOutput.innerHTML = highlightCSS(css);
        els.codeHTMLOutput.innerHTML = highlightHTML(html);
        els.cssLineCount.textContent = `${css.split('\n').length} líneas`;
        els.htmlLineCount.textContent = `${html.split('\n').length} líneas`;
      }

      function buildDownloadableDocument() {
        const css = generateCSS();
        const html = generateHTML();
        return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Composición — LayoutStudio Pro</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      background: ${demoColors().page};
      padding: 24px;
      font-family: system-ui, -apple-system, sans-serif;
      color: ${demoColors().text};
    }
${css.replace(/<\/style/gi, '<\\/style').split('\n').map(l => '    ' + l).join('\n')}
  </style>
</head>
<body>
${html.split('\n').map(l => '  ' + l).join('\n')}
</body>
</html>`;
      }

      function downloadHTMLFile() {
        const doc = buildDownloadableDocument();
        const blob = new Blob([doc], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `layout-${state.mode}-layoutstudio.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('Archivo .html descargado');
      }

      /* ------------------------------------------------------------------------
         15. RENDERIZADO GLOBAL Y EVENTOS DE LA INTERFAZ
         ------------------------------------------------------------------------ */
      function renderAll() {
        els.btnModeGrid.classList.toggle('active', state.mode === 'grid');
        els.btnModeFlex.classList.toggle('active', state.mode === 'flex');
        els.btnModeGrid.setAttribute('aria-selected', state.mode === 'grid');
        els.btnModeFlex.setAttribute('aria-selected', state.mode === 'flex');

        renderContainerControls();
        renderCanvasItems();
        renderInspector();
        renderCode();
      }

      function setCodeTab(tab) {
        state.codeTab = tab;
        document.querySelectorAll('.code-tab').forEach(b => { b.classList.toggle('active', b.dataset.codetab === tab); });
        els.codeBody.classList.toggle('split', tab === 'split');
        els.paneCSS.style.display = (tab === 'split' || tab === 'css') ? 'flex' : 'none';
        els.paneHTML.style.display = (tab === 'split' || tab === 'html') ? 'flex' : 'none';
      }

      function toggleCodeModal(forceState) {
        const open = typeof forceState === 'boolean' ? forceState : !state.codeModalOpen;
        state.codeModalOpen = open;
        if (open) {
          state.codeCollapsed = false;
          els.codeDrawer.classList.remove('collapsed');
        }
        els.codeDrawer.classList.toggle('expanded-modal', open);
        els.modalBackdrop.classList.toggle('active', open);
      }

      function initEvents() {
        els.btnModeGrid.addEventListener('click', () => switchMode('grid'));
        els.btnModeFlex.addEventListener('click', () => switchMode('flex'));
        els.presetSelect.addEventListener('change', () => loadPreset(els.presetSelect.value, true));

        // Botones de Viewport
        document.querySelectorAll('.vp-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            document.querySelectorAll('.vp-btn').forEach(b => { b.classList.remove('active'); });
            btn.classList.add('active');
            state.viewportWidth = btn.dataset.vp;
            els.viewportFrame.style.width = state.viewportWidth;
            setTimeout(() => {
              renderGuidesOverlay();
              updateViewportReadout();
            }, 220);
          });
        });

        els.btnAddItem.addEventListener('click', addItem);

        els.btnToggleGuides.addEventListener('click', () => {
          state.showGuides = !state.showGuides;
          els.btnToggleGuides.classList.toggle('is-on', state.showGuides);
          renderGuidesOverlay();
        });

        els.btnUndo.addEventListener('click', undo);

        els.btnReset.addEventListener('click', () => {
          loadPreset(state.activePresetKey, true);
          showToast('Composición reiniciada');
        });

        els.btnViewCode.addEventListener('click', () => toggleCodeModal(true));
        els.btnExpandCodeModal.addEventListener('click', () => toggleCodeModal());
        els.modalBackdrop.addEventListener('click', () => toggleCodeModal(false));

        els.btnToggleCodeDrawer.addEventListener('click', () => {
          if (state.codeModalOpen) {
            toggleCodeModal(false);
            return;
          }
          state.codeCollapsed = !state.codeCollapsed;
          els.codeDrawer.classList.toggle('collapsed', state.codeCollapsed);
          els.btnToggleCodeDrawer.style.transform = state.codeCollapsed ? 'rotate(180deg)' : '';
        });

        // Pestañas y opciones de código
        document.querySelectorAll('.code-tab').forEach(btn => {
          btn.addEventListener('click', () => {
            if (state.codeCollapsed) {
              state.codeCollapsed = false;
              els.codeDrawer.classList.remove('collapsed');
            }
            setCodeTab(btn.dataset.codetab);
          });
        });

        els.optShorthand.addEventListener('change', () => {
          state.optShorthand = els.optShorthand.checked;
          renderCode();
        });
        els.optDemoStyles.addEventListener('change', () => {
          state.optDemoStyles = els.optDemoStyles.checked;
          renderCode();
        });

        els.btnCopyCSS.addEventListener('click', () => copyTextToClipboard(generateCSS(), 'Código CSS copiado al portapapeles'));
        els.btnCopyHTML.addEventListener('click', () => copyTextToClipboard(generateHTML(), 'Código HTML copiado al portapapeles'));
        els.btnCopyAll.addEventListener('click', () => copyTextToClipboard(buildDownloadableDocument(), 'Documento HTML+CSS completo copiado'));
        els.btnDownloadHTML.addEventListener('click', downloadHTMLFile);

        // Redimensionar altura del panel inferior de código
        els.codeResizeBar.addEventListener('pointerdown', e => {
          if (state.codeModalOpen) return;
          e.preventDefault();
          const startY = e.clientY;
          const initH = els.codeDrawer.getBoundingClientRect().height;
          state.codeCollapsed = false;
          els.codeDrawer.classList.remove('collapsed');
          els.codeDrawer.style.transition = 'none';

          const onMove = (ev) => {
            const nextH = Math.max(120, Math.min(window.innerHeight * 0.65, Math.round(initH + (startY - ev.clientY))));
            els.codeDrawer.style.height = `${nextH}px`;
          };
          const onUp = () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            els.codeDrawer.style.transition = '';
            renderGuidesOverlay();
          };
          window.addEventListener('pointermove', onMove);
          window.addEventListener('pointerup', onUp);
        });

        // Deseleccionar al hacer clic en el fondo vacío del lienzo
        els.layoutCanvas.addEventListener('pointerdown', e => {
          if (e.target === els.layoutCanvas) {
            selectItem(null, false);
          }
        });

        const compact = matchMedia('(max-width: 1120px)');
        const workspace = document.querySelector('.workspace');
        const sides = [
          { panel: els.panelLeft, button: els.btnToggleLeft, name: 'Contenedor', open: true },
          { panel: els.panelRight, button: els.btnToggleRight, name: 'Inspector', open: true }
        ];
        let drawer = null;
        function syncPanels() {
          for (const side of sides) {
            const expanded = compact.matches ? drawer === side : side.open;
            side.panel.classList.toggle('mobile-open', compact.matches && expanded);
            side.panel.inert = !expanded;
            workspace.classList.toggle('fold-' + side.panel.id, !compact.matches && !expanded);
            side.button.setAttribute('aria-expanded', String(expanded));
            side.button.title = (expanded ? 'Contraer ' : 'Expandir ') + side.name;
            side.button.setAttribute('aria-label', side.button.title);
          }
        }
        for (const side of sides) {
          side.button.addEventListener('click', () => {
            if (compact.matches) drawer = drawer === side ? null : side;
            else side.open = !side.open;
            syncPanels();
          });
        }
        compact.addEventListener('change', () => { drawer = null; syncPanels(); });
        syncPanels();

        // Atajos de teclado (Ctrl+Z deshacer, Escape cerrar modal, Supr eliminar ítem si no se edita input)
        window.addEventListener('keydown', e => {
          if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
            e.preventDefault();
            undo();
          } else if (e.key === 'Escape' && state.codeModalOpen) {
            toggleCodeModal(false);
          } else if ((e.key === 'Delete' || e.key === 'Backspace') && state.selectedId && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
            e.preventDefault();
            deleteItem(state.selectedId);
          }
        });

        // Sincronizar guías cuando cambia el tamaño real del contenedor
        if (typeof ResizeObserver !== 'undefined') {
          const ro = new ResizeObserver(() => {
            renderGuidesOverlay();
            updateViewportReadout();
          });
          ro.observe(els.layoutCanvas);
        }
        window.addEventListener('resize', () => {
          renderGuidesOverlay();
          updateViewportReadout();
        });
      }

      /* ------------------------------------------------------------------------
         16. INICIALIZACIÓN
         ------------------------------------------------------------------------ */
      function init() {
        window.addEventListener('studio-appearance', renderCode);
        initEvents();
        initCanvasContainerResize();
        setCodeTab('split');
        loadPreset('bento', false);
      }

      init();
    })();
