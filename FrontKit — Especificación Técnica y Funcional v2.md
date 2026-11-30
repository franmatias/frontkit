# FrontKit — Especificación Técnica y Funcional v2

*Suite modular de herramientas front-end, 100 % client-side, gratuita y de código abierto (MIT). Versión 2.0 — 25 de noviembre de 2026.*

- **Repositorio:** https://github.com/franmatias/frontkit
- **Despliegue:** https://franmatias.github.io/frontkit/ (único dominio previsto)
- **Idioma inicial:** español (es-ES), con i18n preparada desde el día 1
- **Modelo:** sin backend, sin telemetría, sin cookies; persistencia local en IndexedDB

## 0. Cómo leer este documento

- ⚠️ marca puntos escritos de memoria que deben verificarse contra la versión exacta fijada de cada dependencia durante los *spikes* de la Etapa 0 (sección 19).
- Las decisiones de la sección 1 son vinculantes; el resto desarrolla su implementación.
- «Definition of Done» (DoD) por herramienta en la sección 21.

## 1. Decisiones cerradas

| Tema | Decisión |
| --- | --- |
| Editor de código | **Monaco** (obligatorio) + `emmet-monaco-es`, carga diferida |
| Persistencia | **IndexedDB** (librería `idb`) para todo el estado de usuario; `localStorage` solo para un espejo mínimo del tema (anti-FOUC) |
| Rutas | **Inglés**, un patrón único: `/tools/<id>`, `/settings`, `/about` |
| Idiomas | **vue-i18n** desde el inicio; solo `es-ES` ahora, arquitectura lista para más |
| Linter/formatter | **Biome para todo**, incluidos `.vue` (con fallback documentado, sin ESLint) |
| Tailwind | **v4.x**, versión mínima fijada en **4.1** (necesaria para `text-shadow-*`) |
| Licencia | **MIT**; se aceptan contribuciones externas |
| Dominio | Solo `franmatias.github.io/frontkit/` |
| Móvil | Totalmente responsive; soporte «suficiente» (usable, no optimizado) |
| Compartir playground | Por fragmento `#s=` si cabe (límite 8.000 caracteres comprimidos); si no, exportar/importar archivo |
| Alcance ampliado | Entran `grid-template-areas`, salida responsive en Layout y APCA en Paleta |
| Sugerencias del análisis previo | Todas aceptadas e integradas en este documento |

## 2. Stack tecnológico

| Área | Tecnología | Notas |
| --- | --- | --- |
| Gestor de paquetes | pnpm | Campo `packageManager` en `package.json`, `pnpm/action-setup` en CI, lockfile estricto |
| Runtime | Node LTS vigente | `.nvmrc` y `engines` |
| Framework | Vue 3 (`<script setup lang='ts'>`) | Composition API exclusivamente |
| Lenguaje | TypeScript `strict: true` | `vue-tsc --noEmit` |
| Estado | Pinia | Stores tipados |
| Router | Vue Router 4 | `createWebHistory(import.meta.env.BASE_URL)` |
| i18n | vue-i18n (Composition API, `legacy: false`) | Locales cargados bajo demanda |
| Estilos | Tailwind CSS ≥ 4.1 (`@tailwindcss/vite`) | Tema claro/oscuro/sistema |
| Bundler | Vite | Code-splitting por herramienta |
| Calidad | Biome | Fijar versión exacta (sin `^`) |
| Tests unitarios | Vitest + `@vue/test-utils` + happy-dom + `fake-indexeddb` |  |
| Tests e2e | Playwright | Chromium (obligatorio) + WebKit/Firefox (smoke) |
| Editor | `monaco-editor` + `emmet-monaco-es` | Solo workers necesarios |
| Persistencia | `idb` | Wrapper tipado sobre IndexedDB |
| Validación | `valibot` | Esquemas de estado, URL, import y migraciones |
| Color | `culori` | Parseo, conversión HEX/RGB/HSL/OKLCH, interpolación, gamut, contraste |
| Resaltado de código | `highlight.js/core` | Registrar solo css, xml, javascript, json, scss; presupuesto ≤ 25 KB gzip ⚠️ |
| Minificación CSS | `csso` + `css-tree` | Ver 14.1; en Web Worker |
| Iconos | `lucide-vue-next` | Import explícito por icono, nunca por nombre dinámico |
| Compartir | `lz-string` | `compressToEncodedURIComponent` |
| Protección de bucles | `acorn` | Instrumentación del JS del playground |
| PWA (Etapa 4) | `vite-plugin-pwa` | Monaco fuera del precache |
| Actualización de deps | Dependabot (npm + GitHub Actions) | Agrupado semanalmente |

### 2.1 Biome y archivos `.vue` ⚠️

- El soporte de Vue en Biome es parcial y sus claves de configuración cambian entre versiones. **Spike obligatorio en Etapa 0** con la versión exacta fijada.
- Configuración objetivo: soporte HTML/Vue experimental activado, directivas de Tailwind v4 admitidas en el parser CSS y dominio Vue del linter activo.
- **Fallback aprobado:** un `override` para `**/*.vue` que desactive únicamente `noUnusedVariables` y `noUnusedImports`, delegando esas comprobaciones en `vue-tsc`. Si el formateo de `.vue` fuese inestable, excluir `.vue` del *formatter* y mantenerlo en el *linter*.
- No se introduce ESLint. Si el spike fallara por completo, se reabre la decisión (única excepción).

### 2.2 Tailwind v4: puntos de configuración

- `@import 'tailwindcss';` y `@custom-variant dark (&:where(.dark, .dark *));` para el modo oscuro por clase.
- Tokens de la propia app en `@theme`, con variables que cambian bajo `.dark`.
- Versión fijada con mínimo 4.1; las salidas Tailwind generadas por las herramientas se documentan como «Tailwind ≥ 4.1».

### 2.3 Reproducibilidad y repositorio

- Archivos obligatorios: `LICENSE` (MIT), `README.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, plantillas de issue/PR, `.nvmrc`, `.editorconfig`, `dependabot.yml`.
- Página `/about` con licencias y atribuciones de dependencias (generada en build con un script que lee el lockfile).

## 3. Arquitectura del core

### 3.1 Convención de identificadores

Un único `id` en kebab-case rige carpeta, ruta, clave de persistencia y clave i18n.

| id | Ruta | Carpeta |
| --- | --- | --- |
| `playground` | `/tools/playground` | `src/tools/playground/` |
| `gradient` | `/tools/gradient` | `src/tools/gradient/` |
| `shadow` | `/tools/shadow` | `src/tools/shadow/` |
| `border` | `/tools/border` | `src/tools/border/` |
| `layout` | `/tools/layout` | `src/tools/layout/` |
| `palette` | `/tools/palette` | `src/tools/palette/` |
| `tokens` | `/tools/tokens` | `src/tools/tokens/` |
| `transform` | `/tools/transform` | `src/tools/transform/` |
| `filter` | `/tools/filter` | `src/tools/filter/` |
| `animation` | `/tools/animation` | `src/tools/animation/` |
| `css-minifier` | `/tools/css-minifier` | `src/tools/css-minifier/` |

Otras rutas: `/` (catálogo), `/settings`, `/about`, y catch-all `/:pathMatch(.*)*` → vista 404.

### 3.2 Registro de herramientas (`src/core/registry.ts`)

Única fuente de verdad para sidebar, catálogo, Command Palette y rutas. Los textos **no** viven aquí: se referencian por clave i18n.

```ts
export type ToolCategory = 'code' | 'color-tokens' | 'layout' | 'effects' | 'animation' | 'optimization';
export type ToolStatus = 'available' | 'beta' | 'coming-soon';

export interface ToolDefinition {
  id: string;                      // 'gradient' (ver 3.1)
  category: ToolCategory;
  tags: string[];                  // claves i18n: tools.gradient.tags.*
  icon: Component;                 // import explícito de lucide-vue-next
  phase: '1a' | '1b' | 2 | 3 | 4;
  status: ToolStatus;
  featured: boolean;
  supportsTailwind: boolean;
  supportsShareUrl: boolean;       // playground: true con límite de tamaño (3.6)
  minViewport: 'mobile' | 'tablet' | 'desktop';  // aviso de usabilidad (sección 16.3)
  component: () => Promise<Component>;           // import() obligatorio
}
```

- Nombre, descripción y etiquetas se resuelven con `t('tools.<id>.name')`, `t('tools.<id>.description')`, etc.
- Test que verifica: ids únicos, ruta derivada del id, claves i18n existentes para todos los locales.
- Añadir una herramienta = carpeta en `src/tools/<id>/` + entrada en el registro + claves i18n.

### 3.3 Contrato de herramienta (`ToolLogic<S>`)

Todas las herramientas con generador exponen la misma interfaz, de modo que `ToolWorkspace`, el *share*, la persistencia, los presets y el historial sean genéricos.

```ts
export interface ToolLogic<S> {
  id: string;
  schemaVersion: number;
  defaultState: () => S;
  schema: GenericSchema<S>;                 // valibot
  migrate: (raw: unknown, fromVersion: number) => S;
  outputs: Record<string, (s: S) => string>; // { css, tailwind, html, json... }
  presets: Preset<S>[];
  random?: () => S;
}

export interface Preset<S> {
  id: string;
  nameKey?: string;   // presets incluidos (i18n)
  name?: string;      // presets del usuario
  state: S;
  builtin: boolean;
}
```

- `logic.ts` es **puro** (sin Vue, sin DOM) y es la unidad principal de test.
- Presets del usuario: guardables, renombrables, eliminables y exportables (se persisten por herramienta en IndexedDB).
- `useHistory<S>()`: deshacer/rehacer por herramienta (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z), con *coalescing* de cambios continuos (arrastrar un slider = una entrada), 100 pasos como máximo.

### 3.4 Librerías internas transversales (desde Etapa 0)

- `src/lib/color/`: envoltorio sobre `culori`. Parseo, formateo (HEX/RGB/HSL/OKLCH), interpolación en distintos espacios, mapeo a gamut sRGB, luminancia, contraste **WCAG 2.1** y **APCA**, matrices de simulación de daltonismo y generación de escalas tonales. Tests *property-based* (ida y vuelta, rangos, idempotencia).
- `src/lib/tailwind/`: escape de valores arbitrarios (espacios → `_`, comas, paréntesis, colores con alfa, `%`, `/`), detección de utilidades estándar y *formatters* comunes. Es el mayor foco de bugs: cobertura completa.
- `src/lib/css/`: serialización común (formateo por capas, redondeo de decimales, colapso de valores iguales).
- `src/lib/a11y/`: utilidades de teclado/ARIA para controles personalizados.

### 3.5 Stores de Pinia (`src/stores/`)

- `useSettingsStore`: `theme` (`light` | `dark` | `system`), `locale`, `editor` (`fontSize`, `tabSize`, `wordWrap`, `minimap`, `autoRun`, `autoRunDelayMs`), `preferences` (`defaultColorFormat`, `defaultUnit`, `autoCopyOnClick`, `showTailwindByDefault`, `colorContrastMethod: 'wcag' | 'apca'`).
- `useToolsStore`: `favorites`, `recentTools` (últimas 8), `searchQuery`, `activeCategory`; getters `filteredTools`, `favoriteTools`, `featuredTools`, `availableTools`.
- `useNotificationsStore`: cola de toasts (el nombre del store, archivo y composable coinciden: `notifications`).
- **Hidratación:** `main.ts` hace `await hydrateStores()` (lectura de IndexedDB) antes de montar la app; si IndexedDB no está disponible, la app funciona en memoria y muestra un aviso persistente (modo navegación privada/bloqueo).

### 3.6 Capa de persistencia (`src/core/storage/`)

**Base de datos:** `frontkit` (IndexedDB) con `idb`, versión de esquema de BD con migraciones en `onupgradeneeded`.

| Object store | Clave | Contenido |
| --- | --- | --- |
| `kv` | `settings`, `favorites`, `recent` | Configuración y listas pequeñas |
| `toolStates` | `<tool-id>` | `{ schemaVersion, state, updatedAt }` último estado de cada generador |
| `userPresets` | `<tool-id>:<preset-id>` | Presets del usuario |
| `projects` | `<project-id>` | Proyectos del playground (`{ id, name, html, css, js, layout, createdAt, updatedAt, schemaVersion }`) |
| `handoff` | `inbox` | Datos enviados entre herramientas (Paleta → Tokens/Gradiente) |
| `meta` | `dbInfo` | Versión, fecha de última copia de seguridad, flag `playgroundRunning` |

Reglas:

- **Versionado:** cada registro lleva `schemaVersion`; `migrate()` de la herramienta lo actualiza al leer. Estado inválido o ilegible → valores por defecto + toast informativo (nunca romper la app).
- **Escrituras con *debounce*** (300 ms) y transacciones únicas por operación; cola de escritura serializada.
- **Errores:** capturar `QuotaExceededError` y fallos de apertura; avisar y ofrecer exportar datos. Solicitar `navigator.storage.persist()` al primer guardado relevante (con explicación en Configuración).
- **Sincronización entre pestañas:** `BroadcastChannel('frontkit')` notifica cambios; los stores se refrescan. Conflicto = *last write wins*, con aviso si la pestaña tiene cambios sin guardar en el playground.
- **Uso de almacenamiento:** `navigator.storage.estimate()` para la barra de Configuración, con desglose por store.
- **Exportar/Importar:** archivo `frontkit-backup-YYYY-MM-DD.json` con `{ app, backupVersion, exportedAt, data }`; importación con validación valibot, vista previa de lo que se va a sobrescribir y modo «combinar» o «reemplazar».
- **Prioridad de estado al abrir una herramienta:** URL compartida (`#s=`) > último estado guardado > valores por defecto. Un estado cargado desde enlace **no sobrescribe** el guardado hasta que el usuario edite; se muestra un banner «Estado cargado desde un enlace» con acciones *Conservar* / *Descartar*.
- **Espejo en `localStorage`:** únicamente `frontkit:theme` (valor del tema) para que el script anti-FOUC lo lea de forma síncrona; IndexedDB sigue siendo la fuente de verdad.
- Tests con `fake-indexeddb`: migraciones, JSON corrupto, cuota excedida simulada, import/export idempotente.

### 3.7 Compartir por URL sin backend (`useShareState.ts`)

- Formato: `…/tools/<id>#s=<payload>`. Se usa el **fragmento** (no se envía al servidor y admite más longitud). Vue Router lo expone en `route.hash`.
- Payload: JSON `{ v: <versión de payload>, t: <tool-id>, s: <estado> }` → `lz-string` `compressToEncodedURIComponent`.
- Al montar: descomprimir, validar con el esquema valibot de la herramienta, migrar si `v` es antiguo; si falla, estado por defecto + toast de error (nunca excepción).
- **Seguridad:** parseo con `JSON.parse` + eliminación de claves `__proto__`, `constructor` y `prototype` en cualquier *merge*; el esquema rechaza propiedades desconocidas.
- **Exclusiones:** datos no serializables o voluminosos (imagen local de Filter, archivos de Minifier).
- El enlace se genera **solo al pulsar «Compartir enlace»** (no se actualiza el hash en cada cambio, para no contaminar el historial). Se copia al portapapeles con toast.
- **Playground:** comparte HTML+CSS+JS+layout si el payload comprimido ≤ **8.000 caracteres**. Si lo supera, el diálogo explica el límite y ofrece **Exportar .html autocontenido** o **Exportar proyecto .json** (importable desde el gestor de proyectos).
- Tests: compresión/descompresión idempotente, enlaces truncados o dañados, versión desconocida, claves peligrosas.

### 3.8 Internacionalización (`vue-i18n`)

- Composition API (`useI18n`), `legacy: false`, locale por defecto y de *fallback* `es-ES`.
- Mensajes modulares: `src/i18n/locales/es-ES/common.json` + un archivo por herramienta `src/tools/<id>/locales/es-ES.json`, ensamblados con `import.meta.glob` y cargados bajo demanda por locale y por herramienta.
- **Reglas:** ninguna cadena visible hardcodeada en plantillas o stores; claves jerárquicas (`tools.gradient.controls.angle`); pluralización y formato numérico/fecha vía `Intl`/vue-i18n; los códigos generados (CSS, Tailwind, HTML) **nunca** se traducen.
- `<html lang>` y `document.title` se actualizan al cambiar de locale.
- Script `pnpm i18n:check` (en CI): detecta claves faltantes, huérfanas o inconsistentes entre locales, y llamadas `t()` con claves inexistentes.
- El selector de idioma aparece en Configuración, deshabilitado mientras solo exista `es-ES`.
- Monaco: la UI de Monaco se mantiene en inglés en v1 (los mensajes de Monaco requieren paquetes de idioma aparte); documentado como limitación conocida.

### 3.9 Enrutamiento, 404 y despliegue en GitHub Pages

- `createWebHistory(import.meta.env.BASE_URL)`; `base` en `vite.config.ts` = `process.env.VITE_BASE ?? (mode === 'production' ? '/frontkit/' : '/')` (permite forks sin tocar código).
- Build: copiar `dist/index.html` → `dist/404.html`. Trade-off documentado: los deep links responden HTTP 404 (con el contenido de la SPA), aceptable al ser una app sin SEO de contenido. Alternativa descartada: `createWebHashHistory`.
- **Resiliencia a despliegues:** escuchar `vite:preloadError`; ante fallo de carga de chunk, recargar **una sola vez** (guardia en `sessionStorage`) y mostrar aviso si persiste.
- `onErrorCaptured` + componente `ToolErrorBoundary` por herramienta: muestra error, botón *Reintentar* y *Restablecer estado de esta herramienta*.

### 3.10 Tema y anti-FOUC

- Script inline en `index.html` que lee `localStorage['frontkit:theme']` y `matchMedia`, y aplica `.dark` en `<html>` antes del primer pintado.
- `useTheme` mantiene sincronía con `matchMedia('(prefers-color-scheme: dark)')` en modo `system`, y con el store.

### 3.11 Interfaz global y componentes compartidos

- **Sidebar:** Inicio/Catálogo, Configuración, Acerca de; bloque Favoritos; herramientas por categoría; colapsable en escritorio, *drawer* en móvil/tablet.
- **Header:** título y categoría; botón de búsqueda (Ctrl/Cmd+K); cambio de tema; enlace a GitHub.
- **Command Palette:** patrón ARIA *dialog + combobox + listbox*; búsqueda **insensible a acentos y mayúsculas** (`normalize('NFD')`); resultados agrupados (Herramientas, Acciones, Recientes); **acciones**: cambiar tema, exportar datos, restablecer herramienta actual, copiar salida, compartir enlace; navegación ↑/↓/Enter/Esc con *focus trap* y retorno de foco.
- **HomeView:** buscador, filtros por categoría, «Solo favoritos», «Con salida Tailwind»; tarjetas con icono, badges (Tailwind, Beta, Próximamente) y favorito.
- **SettingsView:** Apariencia, Idioma, Editor, Preferencias de generadores, Almacenamiento (barra de uso, exportar, importar, limpiar caché de herramientas, restablecer de fábrica con confirmación).
- **AboutView:** descripción, licencia MIT, política de privacidad («sin telemetría ni cookies; todo se queda en tu navegador»), atribuciones, versión y enlace al repositorio.
- **ToolWorkspace.vue:** barra de herramientas (Presets, Aleatorio, Deshacer/Rehacer, Restablecer, Compartir, Favorito), controles, preview con selector de fondo (blanco, oscuro, ajedrez, personalizado) y aviso de compatibilidad (`CSS.supports`) cuando el navegador no soporte lo previsualizado (OKLCH, `color-mix`, `@property`).
- **CodeOutputPanel.vue:** pestañas dinámicas (CSS, Tailwind, HTML, JSON…), resaltado con `highlight.js/core`, copiar, descargar y contador de líneas/caracteres. Región `aria-live` para confirmar la copia.

## 4. Playground HTML / CSS / JS

**Ruta:** `/tools/playground` · **Categoría:** `code` · **Etapa:** 1b · **Uso recomendado:** tablet o escritorio (en móvil se fuerza el layout de pestañas).

### 4.1 Carga de Monaco

- `monaco-editor` y `emmet-monaco-es` se cargan **solo** con `import()` dinámico al entrar en la ruta, en un chunk aparte.
- Importar la API de Monaco y únicamente los lenguajes y contribuciones necesarios (HTML, CSS, JavaScript) en lugar del paquete completo ⚠️.
- Workers con la sintaxis nativa de Vite (`new Worker(new URL(...), { type: 'module' })`) para `editor.worker`, `html.worker`, `css.worker` y `ts.worker` (este último da el autocompletado de JavaScript). Definir `self.MonacoEnvironment.getWorker` por *label*. Sin `json.worker`.
- Verificar en el despliegue real de GitHub Pages que las URLs de los workers respetan `base: '/frontkit/'` (criterio de aceptación de la Etapa 1b).
- Registrar `emmetHTML`, `emmetCSS` y `emmetJSX` antes de crear los editores; **verificar compatibilidad** de `emmet-monaco-es` con la versión de Monaco fijada ⚠️ (spike).
- Mientras carga: *skeleton* con indicador accesible; si falla, mensaje de error con *Reintentar*.

### 4.2 Editores

- Tres modelos independientes (HTML, CSS, JS; sin preprocesadores en v1).
- Resaltado, numeración, plegado, autocompletado, emparejamiento, *Format Document*, Emmet con Tab.
- Configuración sincronizada con `useSettingsStore` (fuente, tabulación, *word wrap*, minimapa, tema `vs` / `vs-dark`).
- Los editores se destruyen (`dispose`) al salir de la ruta para liberar memoria.

### 4.3 Previsualización y seguridad

- `<iframe sandbox='allow-scripts allow-modals allow-forms'>` **sin** `allow-same-origin`: el origen es opaco y el código del usuario no puede acceder a IndexedDB, `localStorage` ni cookies de FrontKit.
- `srcdoc` generado con HTML + `<style>` + `<script>`. El JS del usuario se escapa para que `</script>` no rompa el documento y se envuelve en `try/catch` que reporta errores a la consola.
- **CSP:** FrontKit no define CSP por `<meta>` en el documento padre, porque los `srcdoc` la heredarían y romperían el código del usuario (por ejemplo, estilos o scripts en línea). Decisión explícita y documentada en `SECURITY.md`. El aislamiento se basa en el *sandbox*. ⚠️
- Ejecución: automática con *debounce* configurable (350 ms por defecto) o manual (botón Ejecutar / Ctrl+Enter).

### 4.4 Consola integrada

- Script puente inyectado en el iframe que intercepta `console.log/info/warn/error/clear`, `window.onerror` y `unhandledrejection`.
- Mensajes por `postMessage` al padre. En el padre se valida `event.source === iframe.contentWindow` y un **nonce** de sesión incluido en cada mensaje (en un *sandbox* sin `allow-same-origin` el `event.origin` es `'null'` y no sirve como validación).
- Serialización segura en el iframe: objetos con profundidad y tamaño limitados, detección de referencias circulares, errores con `name/message/stack`, nodos DOM como `<tag#id.class>`, funciones, `Symbol`, `BigInt`, `undefined`.
- Límite de mensajes (por ejemplo, 1.000 entradas con rotación) y de frecuencia para evitar saturar el padre.
- Panel inferior colapsable con contadores de errores/avisos, filtro por nivel, búsqueda y botón Limpiar. Región `aria-live` política *polite* para errores.

### 4.5 Protección frente a bucles infinitos

- **Instrumentación** del JS del usuario con `acorn`: se inserta un contador en `for`, `while` y `do...while`; al superar un umbral de tiempo o iteraciones se lanza un error controlado («Bucle posiblemente infinito detectado»). Opción desactivable en Configuración.
- **Guardia de arranque:** antes de ejecutar se escribe `meta.playgroundRunning = true` en IndexedDB y se borra al recibir el mensaje `ready` del iframe. Si al abrir el playground el *flag* sigue activo (la pestaña se congeló), **no se autoejecuta** el proyecto y se muestra un aviso con botón *Ejecutar de todos modos*.
- Si falla el *parseo* de `acorn` (sintaxis no soportada), se ejecuta sin instrumentar y se informa.

### 4.6 Layout y proyectos

- Layouts conmutables: **Columnas**, **Lateral** y **Pestañas**, con divisores redimensionables por arrastre y por teclado (flechas, con `role='separator'` y `aria-valuenow`).
- Gestor de proyectos en IndexedDB: autoguardado de la sesión actual, nuevo, guardar con nombre, duplicar, renombrar, eliminar, **exportar .html autocontenido**, **exportar/importar .json**.
- Plantillas: En blanco, Tarjeta animada, Grid básico, Contador JS.
- Compartir: ver 3.7 (fragmento si cabe; si no, archivo).
- Atajos: Ctrl/Cmd+Enter ejecutar, Ctrl/Cmd+S guardar, Ctrl/Cmd+Shift+F formatear.

## 5. Generador de Gradientes CSS

**Ruta:** `/tools/gradient` · **Categoría:** `color-tokens` · **Etapa:** 1a

### 5.1 Estado

- `type`: `linear | radial | conic`; `repeating`: boolean.
- `interpolation`: `default | srgb | oklab | oklch | hsl | lab | lch` + `hueMethod` (`shorter | longer | increasing | decreasing`) para espacios polares. Por defecto `oklab` (mejor degradado sin «zonas grises»).
- `angle` (0–360; en conic es `from`), `radialShape`, `radialSize`, `position {x,y}`.
- `stops`: `{ id, color, opacity, position, position2? }` — `position2` permite **hard stops** (dos posiciones para el mismo color). Mínimo 2.
- `hints`: array de *color hints* (punto medio de transición entre dos paradas, en %).

### 5.2 Controles

- Tipo, toggle Repetir, selector de espacio de interpolación con vista previa comparativa.
- Barra de stops interactiva (arrastrar, clic para añadir con color interpolado, selección, edición de color/opacidad/posición, eliminar, invertir, distribuir). **Alternativa por teclado:** cada marcador es un `role='slider'` focuseable (flechas ±1 %, Shift ±10 %, Supr elimina, Enter edita).
- Dial circular para el ángulo (con campo numérico equivalente y atajos 0/45/90/135/180). Pad XY para el centro (con inputs numéricos y flechas).
- Aviso si `CSS.supports` indica que el espacio de interpolación elegido no está soportado.
- Botón «Usar colores de Paleta» (lee el *handoff*, ver 15).

### 5.3 Salidas

- **CSS:** `background: linear-gradient(in oklch 135deg, ...)`; con opción `background-clip: text` + `color: transparent`.
- **Tailwind ≥ 4.1:** `bg-linear-to-r`, `bg-linear-<ángulo>`, `bg-radial`, `bg-conic` con modificador de interpolación (`/oklch`) y `from-*/via-*/to-*` cuando hay ≤ 3 paradas simples sin hard stops, hints ni alfa; en caso contrario, sintaxis arbitraria exacta `bg-[linear-gradient(...)]` pasando por `lib/tailwind`. ⚠️ Verificar los nombres de utilidades contra la versión fijada.
- Presets: Sunset, Ocean Blue, Aurora Boreal, Neon Cyber, Soft Pastel, Dark Mesh. Aleatorio: armonías generadas en OKLCH.

## 6. Generador de Text-Shadow y Box-Shadow

**Ruta:** `/tools/shadow` · **Categoría:** `effects` · **Etapa:** 1a

- **Estado:** `mode` (`box | text`), `layers[]` (`enabled, inset, offsetX, offsetY, blur, spread, color, opacity`), `previewConfig` (fondo, color del elemento, color del texto, radio, texto de muestra, forma `square | card | circle`).
- **Controles:** multicapa (añadir, duplicar, reordenar con botones y arrastre, visibilidad, eliminar), sliders con campo numérico: Offset X/Y (−100 a 100), Blur (0–150), Spread (−50 a 100, solo box), color y opacidad, Inset (solo box). Cambiar de modo conserva las capas compatibles.
- **CSS:** `box-shadow` / `text-shadow` formateado por capas; capas desactivadas se omiten.
- **Tailwind:** detección contra la escala **v4** (`shadow-2xs`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl` y sus equivalentes `inset-shadow-*` y `text-shadow-*` de 4.1) comparando valores normalizados; si no hay coincidencia, `shadow-[...]` / `text-shadow-[...]` arbitrario. ⚠️ Verificar los valores exactos de cada escalón en la versión fijada; el test de compilación real (sección 18) lo comprueba.
- **Presets:** Elevación suave (niveles 1–4), Neumorfismo claro/oscuro, Brutalismo, Glow neón, Tarjeta flotante.

## 7. Generador de Border y Border-Radius

**Ruta:** `/tools/border` · **Categoría:** `effects` · **Etapa:** 1a

- **Estado:** `border` (vinculado o por lado: ancho, estilo, color, opacidad), `radius` (modo `simple | organic`, unidad `px | % | rem`, 4 esquinas u 8 radios), `outline` (activar, ancho, estilo, color, offset).
- **Orden documentado y testeado:** `border-radius: TL TR BR BL / TL TR BR BL` (horizontales / verticales), por lo que los 8 valores del modo orgánico se serializan como `tlh trh brh blh / tlv trv brv blv`.
- **Controles:** candado de lados; ancho 0–32 px; estilos `solid, dashed, dotted, double, groove, ridge, inset, outset, none`; modo orgánico con tiradores arrastrables sobre el canvas (y 8 inputs numéricos como alternativa de teclado); outline con offset −20 a 40 px.
- **CSS:** colapsa a `border:` y `border-radius:` en una línea cuando los valores coinciden; si no, desglosa solo lo necesario.
- **Tailwind:** clases por lado (`border-t-2`, `border-x-4`…), `border-dashed`, color con alfa (`border-black/50`), `rounded-*` estándar o `rounded-[...]` arbitrario con `lib/tailwind`; outline (`outline-2 outline-offset-4`).
- **Presets:** Pill, Tarjeta estándar, Círculo, Blob orgánico, Marco doble retro.

## 8. Generador Visual de CSS Grid y Flexbox

**Ruta:** `/tools/layout` · **Categoría:** `layout` · **Etapa:** 2

### 8.1 Estado

- `system`: `flex | grid`; `flexContainer` (dirección, *wrap*, `justify-content`, `align-items`, `align-content`, gaps, unidad); `gridContainer` (columnas/filas como `TrackDefinition[]`, gaps, `autoFlow`, alineaciones `justify/align/place-items` y `place-content`, y **`areas`**).
- `TrackDefinition`: `{ value, unit: 'fr' | 'px' | '%' | 'auto' | 'min-content' | 'max-content' | 'minmax' | 'repeat-auto', min?, max?, repeatMode?: 'auto-fit' | 'auto-fill' }` para soportar `repeat(auto-fit, minmax(200px, 1fr))`.
- `areas`: matriz de nombres sobre la rejilla (`grid-template-areas`). Cada ítem puede asignarse a un área (`grid-area`) en lugar de usar líneas/spans.
- `items[]`: `flexGrow, flexShrink, flexBasis, alignSelf, order, colStart, colSpan, rowStart, rowSpan, justifySelf, placeSelf, area`.
- `responsive`: `{ enabled, breakpoints: { base, sm?, md?, lg? } }` donde cada breakpoint contiene **sobreescrituras parciales** del contenedor y de los ítems. El viewport del preview (`full | desktop 1024 | tablet 768 | mobile 375`) selecciona qué breakpoint se edita.

### 8.2 Controles

- Selector Flex/Grid; inspector con pestañas Contenedor / Ítem seleccionado (clic en caja del preview).
- Grid: constructor de pistas (añadir/eliminar, editar, `repeat(N, 1fr)`, `auto-fit/auto-fill`), editor visual de **áreas** (pintar celdas con nombre) y span por ítem.
- Flex: iconos de eje que rotan con `flex-direction`.
- Canvas: añadir/eliminar ítem, guías y numeración, **arrastrar para reordenar ítems** (con alternativa de teclado: seleccionar + Alt+flechas) y para redimensionar *spans*.

### 8.3 Salidas

- **HTML + CSS nativo:** clases `.container` e `.item-*` solo para ítems con estilos propios; si `responsive.enabled`, CSS *mobile-first* con `@media (min-width: ...)`.
- **HTML + Tailwind:** `flex`, `flex-col`, `justify-between`, `grid`, `grid-cols-3`, `gap-4`, `col-span-2`; prefijos responsive `sm:`, `md:`, `lg:` según los breakpoints; valores arbitrarios `[...]` solo si no existe utilidad estándar; `grid-template-areas` como `grid-areas-[...]`/arbitrario ⚠️ (verificar soporte en la versión fijada; si no existe, emitir `[grid-template-areas:'a_b']`).
- Presets: Holy Grail, Bento Grid, Navbar + Acciones, Galería responsive, Sidebar + Main, Centrado perfecto.

## 9. Generador de Paletas de Color

**Ruta:** `/tools/palette` · **Categoría:** `color-tokens` · **Etapa:** 2

- **Estado:** `mode` (`harmony | scale`), `baseColor`, `harmonyType` (complementary, analogous, triadic, tetradic, split-complementary, monochromatic), `swatches[]` (`id, name, color, locked`), `colorBlindnessPreview`, `contrastMethod` (`wcag | apca`).
- **Generación en OKLCH** (luminosidad perceptual uniforme), con mapeo a gamut sRGB para la salida HEX; la salida puede darse también en `oklch()`.
- **Armonías:** 3–10 colores; escala tonal de 11 pasos (50–950) con curva de luminosidad configurable.
- **Controles:** color base (picker + HEX/RGB/HSL/OKLCH), aleatorio (barra espaciadora o botón) respetando bloqueados, edición de L/C/H por color, reordenar y renombrar tokens, copiar con un clic.
- **Contraste:** matriz texto/fondo con ratio **WCAG 2.1** (AA/AAA normal y grande) y, en modo APCA, valor **Lc** con indicación del tamaño/peso de fuente recomendado ⚠️ (verificar versión y constantes del algoritmo APCA-W3).
- **Daltonismo:** protanopia, deuteranopia, tritanopia y acromatopsia sobre las tarjetas de muestra (matrices en `lib/color`).
- **Salidas:** CSS variables, Tailwind v4 `@theme { --color-brand-50: ... }`, JSON, SCSS.
- **Integración:** «Enviar a Tokens» y «Enviar a Gradiente» (sección 15).

## 10. Generador de Tokens CSS

**Ruta:** `/tools/tokens` · **Categoría:** `color-tokens` · **Etapa:** 2

### 10.1 Estado

- `prefix` (por ejemplo `fk`, o vacío).
- `colors`: `primary, secondary, accent, background, surface, text, textMuted, border, success, warning, error, info`. **Cada color tiene variante `light` y `dark` obligatorias** (no opcionales); al crear uno nuevo se propone una variante oscura derivada automáticamente en OKLCH.
- `typography`: `fontSans`, `fontMono`, `baseSizePx`, `scaleRatio`, `lineHeightBody`, `lineHeightHeading`, y `fluid: { enabled, minViewportPx, maxViewportPx, minScaleRatio, maxScaleRatio }` para tipografía fluida con `clamp()`.
- `spacing`: `basePx` y `steps: number[]` donde **cada paso es un multiplicador de `basePx`** (por ejemplo `[0.25, 0.5, 1, 1.5, 2, 3, 4, 6, 8]`), nombrado `1…n`.
- `radii` (`sm, md, lg, full`) y `shadows` (`sm, md, lg`), con opción de importarlas desde las herramientas Shadow y Border (sección 15).

### 10.2 Controles y preview

- Editor lateral en acordeones/pestañas: Colores, Tipografía, Espaciado, Radios y elevación.
- UI Kit interactivo (botones primario/secundario/outline/deshabilitado, tarjeta, inputs, badges, alertas) que consume las variables generadas en vivo, con conmutador Light/Dark. El UI Kit se aloja en un contenedor con *scope* de variables para no afectar a la app.
- Indicador de contraste (WCAG/APCA según preferencia) para los pares `text/background`, `text/surface` y `primary/background`.

### 10.3 Salidas

- **CSS:** `:root { ... }` y `[data-theme='dark'] { ... }` (opcionalmente `@media (prefers-color-scheme: dark)`).
- **Tailwind v4:** bloque `@theme { ... }` con espacios de nombres estándar (`--color-*`, `--font-*`, `--text-*`, `--spacing`, `--radius-*`, `--shadow-*`) y variante oscura mediante `.dark`.
- **JSON:** formato **W3C Design Tokens (DTCG)** con claves `$value`, `$type` y `$description`; grupos anidados.
- **SCSS:** variables y mapas.
- Presets: Minimal Slate, Vibrant SaaS, Editorial Serif, High Contrast.

## 11. Generador de CSS Transform

**Ruta:** `/tools/transform` · **Categoría:** `effects` · **Etapa:** 3

- **Estado:** `mode` (`2d | 3d`); `translateX/Y/Z` (px o %); `rotate`, `rotateX/Y/Z` (deg); `scaleX/Y/Z` con `lockAspect`; `skewX/Y`; `perspective`; `perspectiveOrigin`; `transformOrigin` (X/Y/Z); `transformStyle` (`flat | preserve-3d`); `backfaceVisibility` (`visible | hidden`); y **`order`**: lista ordenable de las funciones activas, porque el orden de las funciones de `transform` altera el resultado (se documenta en la UI con un aviso y se refleja en el CSS).
- **Controles:** sliders con campo numérico y botón de reset a valor neutro; matriz 3×3 para `transform-origin`; lista de funciones reordenable por arrastre y con botones subir/bajar.
- **Preview:** elemento fantasma punteado en la posición original, punto de `transform-origin`, rejilla de perspectiva opcional en 3D.
- **Salidas:** CSS (`transform`, `transform-origin`, `perspective`, `perspective-origin`, `transform-style`, `backface-visibility`) y Tailwind: `translate-*`, `rotate-*`, `scale-*`, `skew-*`, `origin-*`, y las utilidades 3D de v4 (`rotate-x-*`, `rotate-y-*`, `translate-z-*`, `perspective-*`, `transform-3d`, `backface-hidden`) ⚠️ verificar nombres en la versión fijada. Si el orden de funciones no coincide con el orden fijo con que Tailwind compone la transformación, se emite `transform-[...]` arbitrario y se avisa.

## 12. Generador de CSS Filter

**Ruta:** `/tools/filter` · **Categoría:** `effects` · **Etapa:** 3

- **Estado:** `target` (**`filter | backdrop-filter`**), `blur`, `brightness`, `contrast`, `grayscale`, `hueRotate`, `invert`, `opacity`, `saturate`, `sepia`, `dropShadow` (solo en `filter`), `sampleImage` (`landscape | portrait | svg-transparent | custom`).
- **Funcionamiento:** solo se emiten los filtros que difieren del valor neutro. En modo `backdrop-filter` el preview coloca el elemento sobre un fondo con detalle (imagen/patrón) y el elemento semitransparente.
- **Imagen local:** `URL.createObjectURL`, nunca sale del navegador; no se persiste ni se incluye en el enlace de compartir (se muestra aviso).
- **Comparador antes/después** con divisor arrastrable y accesible por teclado (`role='slider'`).
- **Salidas:** CSS y Tailwind (`blur-*`, `brightness-*`, `backdrop-blur-*`, `backdrop-saturate-*`… o `filter-[...]` / `backdrop-filter-[...]`).
- Presets: Vintage, Noir B&N, Cyberpunk, Cálido, **Cristal esmerilado** (usa `backdrop-filter` y activa ese objetivo automáticamente).

## 13. Generador de Animaciones CSS

**Ruta:** `/tools/animation` · **Categoría:** `animation` · **Etapa:** 3

- **Estado:** `name`, `duration`, `delay`, `iterationCount`, `direction`, `fillMode`, `playState` (`running | paused`), `timing` (`{ kind: 'preset' | 'cubic-bezier' | 'steps' | 'linear', ... }`) y `keyframes[]` (`id`, `percentage`, props: `translateX/Y`, `rotate`, `scale`, `opacity`, `backgroundColor?`, `borderRadius?`).
- **Funciones de timing:** presets (`ease`, `ease-in-out`…), **`cubic-bezier()`** editable en SVG con dos tiradores, **`steps(n, jump-*)`** y **`linear()`** para efectos tipo muelle/rebote (generador de paradas a partir de una curva de muelle con parámetros de masa/rigidez/amortiguación).
- **Timeline:** clic para crear fotogramas, arrastrar para cambiar el porcentaje, edición de propiedades; alternativa por teclado (focus + flechas, Supr, Enter).
- **Barra de reproducción:** Play/Pause/Reiniciar, velocidad 0.5×/1×/2×, elemento de prueba (cuadrado, botón, texto, icono).
- **`prefers-reduced-motion`:** el preview respeta la preferencia del sistema (con control para forzar la reproducción) y **toda salida incluye opcionalmente el snippet** `@media (prefers-reduced-motion: reduce) { .animate-x { animation: none; } }`, activado por defecto.
- **Salidas:**
  - **CSS:** `@keyframes <name> { ... }` + clase `.animate-<name>`.
  - **Tailwind v4:** en v4 los `@keyframes` **se declaran dentro del bloque `@theme`** junto con la variable `--animate-<name>`; la salida es un único bloque `@theme { --animate-<name>: <name> 1s ease-in-out infinite; @keyframes <name> { ... } }` listo para pegar en el CSS principal, más el uso `animate-<name>` y la variante `motion-reduce:animate-none`. ⚠️
- Presets: Fade In Up, Bounce, Pulse, Shake, Spin, Float.

## 14. Limpieza y Minimización de CSS

**Ruta:** `/tools/css-minifier` · **Categoría:** `optimization` · **Etapa:** 3

### 14.1 Motor

- **Minificar:** `csso` (opciones `restructure`, eliminación de comentarios y reglas vacías). Se ejecuta en un **Web Worker** para no bloquear la UI, con límite de entrada configurable (por defecto 2 MB) y cancelación.
- **Limpiar/Formatear:** `csso` **no incluye formateador con indentación configurable** ⚠️. Se implementa con `css-tree` (parseo a AST) y un *printer* propio (indentación 2/4 espacios, una declaración por línea, saltos entre reglas, comentarios opcionales). Se conserva el CSS moderno (anidamiento, `@layer`, `@container`) tal cual lo parsea `css-tree`.
- **Spike (Etapa 0):** comparar este enfoque con `lightningcss-wasm` (soporte de *nesting* moderno y minificación); elegir uno y documentar el motivo (tamaño del chunk, fidelidad y errores).

### 14.2 Estado y UI

- Estado: `inputCss`, `mode` (`minify | clean`), `options` (`removeComments`, `restructure`, `removeEmptyRules`, `indentSize`).
- Entrada por pegado o arrastrar un `.css` (con *drop zone* accesible y botón «Seleccionar archivo» equivalente); lectura local.
- Métricas en vivo: tamaño original/final, % ahorrado, tiempo de proceso; errores de sintaxis con **línea y columna** y salto a la posición en el editor de entrada.
- Salida: copiar y descargar `.min.css` / `.clean.css`. Los editores de entrada/salida reutilizan Monaco (carga diferida) o `<textarea>` si el usuario no lo necesita en móvil.
- Los archivos no se persisten en IndexedDB (solo opciones y modo).

## 15. Integración entre herramientas (*handoff*)

- Almacén `handoff.inbox` en IndexedDB con `{ from, to, kind, payload, createdAt }` (caduca a las 24 h; se valida con esquema).
- Flujos soportados: Paleta → Tokens (colores y escala), Paleta → Gradiente (paradas), Sombras/Bordes → Tokens (`shadows`, `radii`).
- UI: botón «Enviar a…» en la herramienta origen y banner «Importar desde Paleta» en la herramienta destino con vista previa del contenido; nunca se aplica automáticamente.

## 16. Requisitos transversales

### 16.1 Accesibilidad (desde la Etapa 0)

- Objetivo: **WCAG 2.2 nivel AA**.
- Todos los controles personalizados (dial, barra de stops, pad XY, editor Bézier, timeline, divisores, comparador) tienen **alternativa por teclado y roles/atributos ARIA definidos en su diseño**, no a posteriori.
- Foco visible, orden lógico, *focus trap* en diálogos y Command Palette, restauración de foco, `aria-live` para confirmaciones (copiar, compartir, errores).
- Respeto de `prefers-reduced-motion` y `prefers-color-scheme`; contraste mínimo AA en toda la UI propia (validado en el tema claro y oscuro).
- Componentes base reutilizables en `src/lib/a11y/` (slider personalizado, 2D pad, lista reordenable) con tests de teclado.
- Auditoría con `axe` en los tests e2e para cada herramienta (sin violaciones serias).

### 16.2 Compatibilidad de navegadores

- Soportados: versiones modernas de Chrome/Edge, Firefox y Safari que cumplan el mínimo de Tailwind v4 (Safari 16.4+, Chrome 111+, Firefox 128+) ⚠️ verificar contra la versión fijada.
- Detección de características con `CSS.supports` (OKLCH, `color-mix`, `@property`, `backdrop-filter`, `linear()`); si el navegador no soporta lo que se previsualiza, aviso no bloqueante en el preview. La salida de código no se ve afectada.
- Sin navegadores antiguos ni IE; Playwright cubre Chromium, Firefox y WebKit en pruebas de humo.

### 16.3 Soporte móvil y responsive

La aplicación es **totalmente responsive**; el uso móvil se considera «suficiente» (todo es usable, sin optimizar la experiencia táctil de edición avanzada).

| Herramienta | Móvil | Tablet/Escritorio |
| --- | --- | --- |
| Catálogo, Configuración, Acerca de | Completo | Completo |
| Gradiente, Sombras, Bordes, Transform, Filter | Controles apilados sobre el preview; salida en pestaña inferior | Dos columnas |
| Paleta, Tokens | Acordeones y UI Kit apilado | Dos columnas |
| Layout | Usable, canvas con scroll; arrastre limitado (se prioriza el inspector) | Completo |
| Animation | Timeline con scroll horizontal | Completo |
| CSS Minifier | Usable con `<textarea>` | Completo |
| Playground | Solo layout Pestañas; aviso «Mejor en pantalla grande» | Completo |

- Objetivos táctiles mínimos de 24×24 px (WCAG 2.2) en controles; arrastre con *pointer events* (`setPointerCapture`), sin depender de *hover*.
- `minViewport` del registro alimenta el aviso de usabilidad.

### 16.4 Rendimiento (presupuestos)

- JS inicial (shell + vendor + i18n común): **≤ 150 KB gzip**.
- Chunk de cada herramienta (sin compartidos): **≤ 60 KB gzip**; Monaco y sus workers **nunca** en el chunk inicial.
- LCP del catálogo < 2,5 s en perfil móvil de Lighthouse; CLS < 0,1; sin *long tasks* > 200 ms al mover controles (cálculos pesados en Worker o con `requestAnimationFrame`).
- Verificación en CI mediante script de tamaño de *bundle* (falla si se excede) y Lighthouse CI (Etapa 4).

### 16.5 Privacidad y seguridad

- Sin telemetría, analíticas, cookies ni peticiones a terceros en tiempo de ejecución (sin CDNs: fuentes y recursos autoalojados).
- Política visible en `/about` y `README`; `SECURITY.md` con proceso de reporte.
- Todo dato externo (hash de compartir, importación de backup, `handoff`, archivos) se valida con esquemas antes de usarse; nunca se usa `v-html` con contenido del usuario.
- Aislamiento del código de usuario únicamente en el *sandbox* del playground (sección 4.3).

## 17. Estructura de carpetas

```text
frontkit/
├── .github/
│   ├── workflows/ci.yml, deploy.yml
│   ├── dependabot.yml
│   └── ISSUE_TEMPLATE/, PULL_REQUEST_TEMPLATE.md
├── e2e/                      # Playwright (deep link 404, share URL, playground, axe)
├── public/favicon.svg
├── scripts/                  # i18n-check, bundle-size, licenses (about), copy-404
├── src/
│   ├── assets/main.css       # @import 'tailwindcss'; @custom-variant dark; @theme
│   ├── components/
│   │   ├── layout/ (AppShell, SidebarNav, TopHeader, CommandPalette)
│   │   ├── shared/ (ToolWorkspace, CodeOutputPanel, ToolErrorBoundary,
│   │   │            ColorPickerInput, RangeSlider, Pad2D, SortableList, ShareDialog)
│   │   └── ui/ (BaseButton, BaseCard, BaseBadge, ToastContainer, Dialog)
│   ├── composables/ (useClipboard, useShareState, useTheme, useHistory, usePersistedState)
│   ├── core/
│   │   ├── registry.ts
│   │   └── storage/ (db.ts, migrations.ts, backup.ts, sync.ts)
│   ├── i18n/ (index.ts, locales/es-ES/common.json)
│   ├── lib/
│   │   ├── color/ (culori wrapper, contrast wcag/apca, cvd matrices, scales)
│   │   ├── tailwind/ (escape, standard-class detection, formatters)
│   │   ├── css/ (serializers)
│   │   └── a11y/ (keyboard slider, 2D pad, sortable)
│   ├── router/index.ts
│   ├── stores/ (settings.ts, tools.ts, notifications.ts)
│   ├── tools/<id>/          # index.vue, logic.ts, schema.ts, presets.ts,
│   │                        # locales/es-ES.json, logic.spec.ts, tailwind.spec.ts
│   ├── views/ (HomeView, SettingsView, AboutView, NotFoundView)
│   ├── App.vue
│   └── main.ts
├── biome.json, index.html, package.json, pnpm-lock.yaml
├── tsconfig.json, tsconfig.app.json, vite.config.ts, vitest.config.ts, playwright.config.ts
├── .nvmrc, .editorconfig
└── LICENSE (MIT), README.md, CONTRIBUTING.md, CODE_OF_CONDUCT.md, SECURITY.md
```

## 18. Estrategia de testing

### 18.1 Unitarios (Vitest)

- **Obligatorios** para toda la lógica pura (`logic.ts`) de cada herramienta: dado un estado, se generan exactamente el CSS y las clases Tailwind esperadas. Casos límite mínimos por herramienta:
  - Gradiente: 2 vs N paradas, hard stops, hints, alfa, `repeating`, espacios de interpolación.
  - Sombras: 1 capa vs multicapa, capas desactivadas, `inset`, coincidencia con la escala v4.
  - Bordes: lados vinculados vs independientes, orden de los 8 radios, unidades.
  - Layout: pistas `minmax()` y `auto-fit`, `grid-template-areas`, overrides responsive.
  - Paleta/Tokens: ida y vuelta de color, escala 50–950, contraste WCAG/APCA con valores de referencia, DTCG válido.
  - Animación: `cubic-bezier`, `steps`, `linear()`, `@theme` con `@keyframes` interno.
  - Minificador: CSS inválido (línea/columna), CSS moderno, entradas vacías y muy grandes.
- **Property-based tests** (por ejemplo `fast-check`) en `lib/color`: conversiones ida y vuelta dentro de tolerancia, rangos válidos, idempotencia del mapeo de gamut.
- **Core:** `storage` con `fake-indexeddb` (migraciones, corrupción, cuota, import/export, concurrencia entre pestañas simulada), `useShareState` (idempotencia, truncado, claves peligrosas, versión), filtros de `useToolsStore` (incluida búsqueda sin acentos), `registry` (ids, rutas, claves i18n), `i18n:check`.
- **Componentes** (`@vue/test-utils`): HomeView, CodeOutputPanel, ToolWorkspace, CommandPalette (teclado y ARIA), componentes `a11y` (slider, pad, sortable).

### 18.2 Salida Tailwind verificada con compilación real

- Test que toma las clases generadas por cada herramienta, las compila con la API `compile` de `tailwindcss` (con `loadStylesheet` apuntando a `node_modules`) y comprueba que producen CSS (es decir, que las clases existen) y que el CSS resultante es equivalente a la salida nativa en los casos canónicos. ⚠️ Verificar la firma de la API en la versión fijada.

### 18.3 End-to-end (Playwright)

- Deep link `/frontkit/tools/gradient` tras recarga (servidor de preview que emula 404 → `404.html`).
- Compartir: generar enlace, abrirlo en contexto limpio, estado idéntico; enlace dañado no rompe.
- Playground: carga de Monaco y workers bajo `base: '/frontkit/'`, Emmet, ejecución, consola, error de usuario, bucle infinito detectado, aislamiento del *sandbox* (el iframe no puede leer IndexedDB).
- Persistencia: recarga conserva estado; exportar e importar backup.
- Accesibilidad: `axe` por herramienta y navegación completa por teclado de un control personalizado por herramienta.
- Smoke en Firefox y WebKit.

## 19. Hoja de ruta por etapas

### Etapa 0 — Fundaciones y *spikes*

- Repositorio con pnpm, Vue 3, TS estricto, Vite, Tailwind 4.x, Pinia, Vue Router, vue-i18n, Vitest, Playwright y Biome; archivos del repo (LICENSE MIT, README, CONTRIBUTING, etc.).
- Core: `registry`, `storage` (IndexedDB + migraciones + backup + sync), `useShareState`, stores, `ToolWorkspace` base, `CodeOutputPanel`, `AppShell`, `CommandPalette`, `HomeView`, `SettingsView`, `AboutView`, `NotFoundView`, anti-FOUC, `ToolErrorBoundary`, recarga ante `ChunkLoadError`.
- Librerías: `lib/color`, `lib/tailwind`, `lib/css`, `lib/a11y` y contrato `ToolLogic<S>`.
- CI (`ci.yml`, `deploy.yml`), Dependabot, scripts `i18n:check` y de tamaño de bundle.
- **Spikes con criterio de salida explícito** (cada uno documentado en `docs/decisions/`):
  1. **Biome + `.vue`**: configuración final o fallback con `overrides`.
  2. **Monaco + Vite + `base: '/frontkit/'`**: workers y Emmet funcionando en un despliegue real de prueba; tamaño del chunk.
  3. **Compilación Tailwind en Vitest** funcionando.
  4. **Formateador CSS**: `css-tree` + *printer* propio vs `lightningcss-wasm`.
  5. **IndexedDB** con `idb` y `fake-indexeddb` en Vitest y happy-dom.
  6. **Nombres de utilidades Tailwind** (gradientes, 3D, sombras de texto, `grid-template-areas`) contra la versión fijada.

### Etapa 1a — Generadores base

- Gradiente, Sombras y Bordes con salida Tailwind, presets, historial, compartir y persistencia. Valida la arquitectura de `ToolWorkspace` y `ToolLogic`.

### Etapa 1b — Playground

- Monaco + Emmet, iframe *sandbox*, consola, protección de bucles, proyectos en IndexedDB, exportaciones y compartir por fragmento. Se despliega aparte para no bloquear 1a.

### Etapa 2 — Color, layout y sistemas de diseño

- Layout (con *areas*, responsive y arrastre), Paletas (OKLCH, WCAG/APCA, daltonismo), Tokens (DTCG, fluid type) y *handoff* entre herramientas.

### Etapa 3 — Efectos, animación y optimización

- Transform, Filter, Animation (`steps`, `linear()`, reduced-motion) y CSS Minifier (Worker).

### Etapa 4 — Pulido, offline y escalabilidad

- `vite-plugin-pwa` con `navigateFallback` y estrategia de actualización clara (aviso «Nueva versión disponible» con acción *Actualizar*); **Monaco y workers en caché de ejecución (*runtime caching*), no en precache**.
- Auditoría final de accesibilidad y Lighthouse CI con presupuestos.
- Documentación de contribución: cómo añadir una herramienta (plantilla `pnpm new:tool <id>` que genera carpeta, `logic.ts`, `schema.ts`, `locales/` y tests base).
- Añadir un segundo idioma de prueba (por ejemplo `en`) para validar la arquitectura i18n, sin necesidad de publicarlo.

## 20. CI/CD

- **`ci.yml`** en `pull_request` y `push`: `pnpm install --frozen-lockfile` → `biome check .` → `vue-tsc --noEmit` → `pnpm i18n:check` → `pnpm test --run` → `pnpm build` → comprobación de tamaño de bundle → Playwright e2e (contra `vite preview` con base `/frontkit/`).
- **`deploy.yml`** solo en `push` a `main`: build, copia `index.html` → `404.html`, `actions/upload-pages-artifact` y `actions/deploy-pages`.
- Permisos mínimos: `contents: read`, y en el job de despliegue `pages: write` e `id-token: write`; `environment: github-pages`.
- `concurrency` por rama (cancelar en PR, no cancelar el despliegue en curso).
- Caché de pnpm, `pnpm/action-setup` y versión de Node desde `.nvmrc`.
- Acciones fijadas por versión mayor (o SHA) y actualizadas con Dependabot.

## 21. Definition of Done por herramienta

Una herramienta se considera terminada cuando cumple **todo** lo siguiente:

1. `logic.ts` puro con tests (casos límite incluidos) y esquema valibot con `migrate`.
2. Salida CSS **y** Tailwind verificadas (incluido test de compilación real) y salidas adicionales según su sección.
3. Teclado y ARIA completos en todos los controles; `axe` sin violaciones serias.
4. Persistencia del último estado, presets propios, historial (deshacer/rehacer) y *share URL* (cuando aplique) con validación.
5. Todas las cadenas en i18n (`i18n:check` verde); sin textos hardcodeados.
6. Presets incluidos y botón Aleatorio (si aplica).
7. Responsive comprobado en 375, 768 y 1280 px.
8. Chunk dentro del presupuesto de tamaño; carga diferida verificada.
9. Aviso de compatibilidad (`CSS.supports`) cuando proceda.
10. Entrada en el registro, documentación breve en el README y prueba e2e de humo.

## 22. Riesgos y supuestos

| Riesgo / supuesto | Mitigación |
| --- | --- |
| Soporte de Vue en Biome inestable | Spike en Etapa 0, versión exacta fijada, fallback con `overrides` |
| Peso de Monaco y workers bajo la base `/frontkit/` | Chunk diferido, solo workers necesarios, e2e en preview con base real, *runtime caching* en PWA |
| Compatibilidad `emmet-monaco-es` con Monaco | Spike; fijar versiones compatibles; plan B: integración Emmet propia o paquete alternativo |
| Cambios de nombres/utilidades en Tailwind | Tests de compilación real, versión mínima 4.1 documentada |
| Fallos de IndexedDB (modo privado, cuota) | Modo en memoria, avisos, exportación de emergencia |
| Congelación por bucles infinitos | Instrumentación con `acorn` + guardia de arranque |
| APCA: algoritmo y constantes en evolución | Aislado en `lib/color`, con valores de referencia en tests y versión citada |
| 404 en *deep links* de GitHub Pages | Aceptado y documentado; alternativa hash descartada |
| Alcance amplio (11 herramientas) | Etapas incrementales y DoD estricto; 1a valida la arquitectura antes de 1b |

**Supuestos adoptados** (revisables): payload máximo de compartir del playground de 8.000 caracteres; historial de 100 pasos; límite de entrada del minificador de 2 MB; *handoff* con caducidad de 24 h; UI de Monaco en inglés en v1; ningún segundo idioma publicado hasta la Etapa 4.

## 23. Ampliación del catálogo: 20 nuevas herramientas

Esta ampliación **no sustituye** nada de las secciones 1–22: las extiende. Donde choca con una regla existente, se indica de forma explícita en 23.3 y **prevalece esta sección**.

### 23.1 Decisiones de diseño de la ampliación

- **Orden por dependencias y riesgo:** primero las herramientas de texto/datos (lógica pura), después tipografía y formas, luego las que procesan archivos (SVG, ZIP, imágenes) y por último los conversores CSS/HTML, que son los más heurísticos.
- **Solapamientos resueltos:** el «constructor de formas orgánicas» ya existe como modo *organic* de Border (sección 7). Se convierte en la herramienta dedicada **Blob** y ambos comparten el mismo componente `OrganicRadiusEditor.vue` y la misma lógica en `lib/css/radius.ts` (sin duplicar). Border conserva un enlace «Abrir en Blob». Del mismo modo, Type Scale y Fluid Type comparten el cálculo de `clamp()`, y el optimizador SVG y el generador de sprites comparten `lib/svg/`.
- **Corrección técnica importante (BEM/anidamiento):** el CSS Nesting **nativo no admite concatenar sufijos** (`&__title` o `&--danger` son válidos en SCSS, **no** en CSS nativo). Los conversores generan SCSS con `&__x` y, en CSS nativo, usan `& .bloque__x` o dejan el selector plano, con informe de especificidad (ver 28.1).
- **Honestidad de los resultados:** las simulaciones de redes sociales y los conversores heurísticos se presentan como **aproximaciones con informe de lo no convertido**, nunca como «exactas».
- **Privacidad primero:** todo se procesa en local. Solo hay **dos excepciones con consentimiento explícito** (Font Pairing y la URL de imagen de Meta Tags, ver 23.3).

### 23.2 Catálogo ampliado

Categorías nuevas: `data`, `typography`, `assets`, `html`, `refactor` (las demás reutilizan las existentes).

| id | Ruta | Categoría | Etapa | Móvil | Entrada persistida | Compartir enlace |
| --- | --- | --- | --- | --- | --- | --- |
| `json` | `/tools/json` | data | 5 | Usable | ≤ 100 KB | Solo opciones |
| `decoder` | `/tools/decoder` | data | 5 | Usable | **Nunca** (sensible) | **No** |
| `mock-data` | `/tools/mock-data` | data | 5 | Usable | Esquema | Esquema + semilla |
| `lorem` | `/tools/lorem` | typography | 5 | Completo | Opciones | Sí |
| `readability` | `/tools/readability` | typography | 5 | Completo | ≤ 100 KB | Opciones + texto ≤ 1.000 car. |
| `fluid-type` | `/tools/fluid-type` | typography | 5 | Completo | Sí | Sí |
| `type-scale` | `/tools/type-scale` | typography | 5 | Completo | Sí | Sí |
| `font-pairing` | `/tools/font-pairing` | typography | 6 | Completo | Sí | Sí |
| `blob` | `/tools/blob` | effects | 6 | Completo | Sí | Sí |
| `clip-path` | `/tools/clip-path` | effects | 6 | Completo | Sí (sin imagen) | Sí |
| `backgrounds` | `/tools/backgrounds` | effects | 6 | Completo | Sí | Sí |
| `svg-optimizer` | `/tools/svg-optimizer` | assets | 7 | Usable | ≤ 100 KB | No |
| `svg-sprite` | `/tools/svg-sprite` | assets | 7 | Usable | Archivos en IndexedDB (opt-in) | No |
| `favicon` | `/tools/favicon` | assets | 7 | Usable | Solo opciones | Solo opciones |
| `meta-tags` | `/tools/meta-tags` | html | 7 | Completo | Sí | Sí (sin imagen local) |
| `table-builder` | `/tools/table-builder` | html | 7 | Usable | Sí | Sí si ≤ 8.000 car. |
| `css-converter` | `/tools/css-converter` | refactor | 8 | Tablet+ | ≤ 100 KB | No |
| `bem` | `/tools/bem` | refactor | 8 | Tablet+ | ≤ 100 KB | No |
| `smacss` | `/tools/smacss` | refactor | 8 | Tablet+ | ≤ 100 KB | No |
| `stacking` | `/tools/stacking` | layout | 8 | Tablet+ | Escenario | Sí |

### 23.3 Cambios transversales al core

**Registro (`ToolDefinition`).** Se amplían `category` (con las cinco nuevas) y `phase` (`5 | 6 | 7 | 8`) y se añaden tres campos:

```ts
sensitive: boolean;                 // true: nunca se persiste, comparte, exporta ni entra en el historial
inputKind: 'none' | 'text' | 'files';
externalRequests?: 'google-fonts' | 'remote-image';  // exige consentimiento explícito
```

**Contrato `ToolLogic<S>`.** Se añaden `transient: (keyof S)[]` (campos de entrada voluminosos que no forman parte del estado persistido por defecto), `shareExclude: (keyof S)[]` y `limits: { maxInputBytes, maxFiles?, maxFileBytes? }`. Los límites se validan antes de procesar y muestran un error accesible y traducido.

**Persistencia de entradas.** Nuevo ajuste en Configuración: «Recordar el contenido de entrada» (activado por defecto, **desactivado y bloqueado** en herramientas `sensitive`). Solo se persisten entradas ≤ 100 KB. Nuevo object store `iconSets` (blobs SVG del generador de sprites, solo con opt-in; el backup los **excluye** salvo que se marque «incluir archivos»).

**Enmienda a 16.5 (privacidad).** La regla «sin peticiones a terceros» admite exactamente dos excepciones, ambas **desactivadas por defecto**, con diálogo de consentimiento que explica qué se envía (la IP del usuario al tercero) y revocables en Configuración (`settings.consents`):

1. Font Pairing: carga de fuentes desde Google Fonts.
2. Meta Tags: previsualizar una imagen desde una URL remota (la subida local no requiere consentimiento).

Un test e2e con Playwright intercepta la red y comprueba que **no sale ninguna petición** sin consentimiento.

**Librerías internas nuevas.**

| Módulo | Contenido | Lo usan |
| --- | --- | --- |
| `lib/css-ast/` | Parseo, recorrido y serialización con `css-tree` | minifier, css-converter, bem, smacss |
| `lib/rename/` | Motor de renombrado de clases (mapa antiguo → nuevo) en CSS y HTML | bem, smacss |
| `lib/svg/` | Saneado, `svgo`, extracción de colores, conversión a React/Vue/Svelte, `<symbol>` | svg-optimizer, svg-sprite, favicon |
| `lib/zip/` | Empaquetado con `fflate` en Worker | favicon, svg-sprite, smacss, mock-data |
| `lib/text/` | Caracteres invisibles, limpieza, métricas de legibilidad | lorem, readability |
| `lib/json/` | Parseo con posición de error, reparación, diff estructural, JSON Patch, inferencia de tipos TS | json, mock-data |
| `lib/css/fluid.ts`, `lib/css/radius.ts` | `clamp()` y radios orgánicos con su normalización | fluid-type, type-scale, blob, border |

**Componentes compartidos nuevos.** `FileDropZone.vue` (zona de arrastre **con botón equivalente**, validación por extensión y firma de archivo, límites), `useWorker` (pool con cancelación y progreso), `ZipDownloadButton.vue`, `SplitDiffView.vue`.

**Dependencias nuevas** (⚠️ verificar versión, licencia y tamaño en el spike de cada etapa): `svgo` (build de navegador), `fflate`, `jsonc-parser`, `@faker-js/faker` (solo locales `es` y `en`, importados dinámicamente dentro de un Worker), lenguajes extra de `highlight.js/core` (`typescript`, `xml`, `scss`).

**Presupuestos de rendimiento (ampliación de 16.4).** La regla de 60 KB gzip por herramienta admite estas excepciones documentadas, siempre en chunks diferidos: `mock-data` ≤ 150 KB, `svg-optimizer` y `svg-sprite` ≤ 120 KB (chunk `svgo` compartido), `json` ≤ 80 KB (el *diff editor* de Monaco reutiliza el chunk del playground), `font-pairing` ≤ 40 KB para el catálogo estático.

**Seguridad común** a las herramientas que procesan contenido ajeno: nunca `v-html` ni `innerHTML` con la entrada del usuario; el HTML se analiza con `DOMParser` (`text/html`, no ejecuta scripts); el SVG se sanea (sin `<script>`, `<foreignObject>`, atributos `on*`, `href` externos ni `javascript:`) y se previsualiza como `<img>` con `blob:`/`data:` URI, no en línea; límite de tamaño y de número de archivos; descompresión limitada (sin leer ZIPs de entrada).

**Catálogo con 31 herramientas.** Chips de categoría con contador y scroll horizontal, ordenación (nombre, recientes, favoritas), grupos colapsables en el *sidebar* y ranking del Command Palette que prioriza favoritas y recientes.

## 24. Datos y texto (Etapa 5)

### 24.1 Formateador, validador y comparador JSON

**Ruta:** `/tools/json` · **Categoría:** `data`

- **Estado:** `mode` (`format | diff`), `left`, `right` (transitorios), `options` (`indent: 2 | 4 | 'tab'`, `sortKeys`, `allowComments`, `tolerant`), `diffOptions` (`ignoreKeyOrder` por defecto `true`, `ignoreArrayOrder`, `arrayKey` para emparejar por una clave como `id`, `ignorePaths[]`, `numericEquality`).
- **Validación:** error con línea, columna y fragmento resaltado en español; sugerencias de **reparación previsualizable** (comillas simples, comas finales, claves sin comillas, comentarios, `NaN`/`undefined`) que el usuario aplica o descarta; nunca se «arregla» en silencio.
- **Precisión numérica:** `JSON.parse` pierde precisión por encima de 2^53; la herramienta lo detecta y avisa, y conserva los enteros grandes como texto en la vista de árbol y en el formateo.
- **Vista de árbol** plegable con tipos, ruta JSON copiable (`$.items[2].id`) y contadores.
- **Diff estructural:** clasifica `added`, `removed`, `changed`, `typeChanged` y `moved` (si hay `arrayKey`) con su ruta; filtros por tipo; resumen con contadores. Segunda vista de **diff de texto** con el *diff editor* de Monaco (carga diferida). Todo en Worker; límite 5 MB por lado.
- **Salidas:** JSON formateado/minificado, **tipos TypeScript inferidos**, **JSON Patch (RFC 6902)** del diff e informe en Markdown.
- **Tests:** casos dorados de errores de sintaxis; propiedad `diff(a, a) = ∅`; propiedad «aplicar `patch(a, b)` a `a` produce `b`»; claves duplicadas; enteros grandes.

### 24.2 Decodificador de JWT y parámetros de URL

**Ruta:** `/tools/decoder` · **Categoría:** `data` · **`sensitive: true`**

- Dos pestañas: **JWT** y **URL**. Los tokens son datos sensibles: **no se persisten, no se comparten, no entran en el historial ni en backups**, y un aviso fijo lo indica. Sin peticiones de red.
- **JWT:** decodificación Base64URL de `header` y `payload` con JSON formateado; **fechas** `exp`, `iat`, `nbf` en hora local y UTC con tiempo relativo (`Intl.RelativeTimeFormat`) y estado «válido / caducado / aún no válido»; explicación de *claims* estándar. Aviso destacado: **decodificar no es verificar**. Verificación opcional de firma en local con WebCrypto (HS256/384/512 con secreto, RS/ES con clave pública PEM); el secreto vive solo en memoria. Alertas: `alg: none`, tokens sin `exp`, algoritmos débiles.
- **URL:** desglose en protocolo, host, puerto, ruta, *query* y *hash* con `URL` y `URLSearchParams`; parámetros repetidos y arrays, valores decodificados, edición de parámetros con reconstrucción de la URL, codificar/decodificar componente; detección de valores que parecen JWT, Base64 o JSON anidado con acción «decodificar».
- **Salidas:** JSON de la URL o del token, copiar partes.
- **Tests:** vectores de JWT de referencia, Base64URL con relleno ausente, URLs con caracteres Unicode y parámetros repetidos, token mal formado sin lanzar excepción.

### 24.3 Generador de datos falsos (Mock Data)

**Ruta:** `/tools/mock-data` · **Categoría:** `data`

- **Estado:** `fields[]` (`id`, `name`, `type`, `options`, `nullablePercent`, `unique`), `count` (1–1.000; botones rápidos 10/50/100/500), `seed`, `locale` (`es-ES` por defecto, `en-US`), `format`.
- **Tipos de campo:** `uuid` (v4 con `crypto.randomUUID`; v7 opcional), `autoincrement`, nombre/apellido/nombre completo, `email` **coherente con el nombre**, usuario, **avatar generado en local** (SVG de iniciales o identicon como *data URI*, sin servicios externos), fecha/fecha-hora (rango y formato ISO/epoch), teléfono, dirección y ciudad, empresa, cargo, frase de Lorem, entero/decimal con rango, booleano, `enum` con pesos, IPv4, URL, color, **patrón personalizado** (`USR-{####}`), **referencia a otro campo** y objetos/arrays anidados (profundidad ≤ 3).
- **Semilla:** misma semilla ⇒ mismos datos (PRNG determinista propagado a Faker); botón Regenerar. Restricciones de unicidad con reintentos y error claro si es imposible.
- **Salidas:** `.json`, **NDJSON**, `.csv` y **`.ts`** con `export interface` inferida y `export const <nombre>: <Tipo>[]` (opción `as const`); vista previa de las 20 primeras filas; descarga y copia.
- **Proceso:** en Worker con barra de progreso; sin bloquear la UI.
- **Plantillas:** Usuarios, Productos, Artículos de blog, Pedidos. Integración: «Enviar a Table Builder» (*handoff*).
- **Tests:** determinismo por semilla, unicidad, referencias, anidados, escape CSV, tipos TS válidos.

### 24.4 Generador de Lorem Ipsum y limpiador de texto

**Ruta:** `/tools/lorem` · **Categoría:** `typography`

- **Generador:** modos `párrafos | frases | palabras | caracteres` con cantidad exacta; en caracteres se corta en límite de palabra o exacto (opción); texto clásico latino o «texto de relleno en español»; formato de salida texto plano, HTML (`<p>`, listas, encabezados) o Markdown; semilla opcional; botón «empezar con *Lorem ipsum dolor sit amet*».
- **Probador de truncado:** muestra el texto en cajas de anchura ajustable con `line-clamp-N`, `text-overflow: ellipsis` y una sola línea, y emite el CSS correspondiente (`-webkit-line-clamp` + `line-clamp`) y la clase Tailwind `line-clamp-2`.
- **Limpiador:** al pegar se leen `text/html` y `text/plain`. Acciones: quitar formato, **eliminar caracteres invisibles** (U+200B, U+FEFF, U+00AD, U+2060…), NBSP → espacio, comillas tipográficas → rectas (opcional), colapsar espacios y saltos, normalizar a Markdown. **Visor de invisibles** que marca cada carácter oculto y cuenta cuántos se quitaron; el HTML pegado se sanea con lista blanca vía `DOMParser`.
- **Tests:** longitud exacta en caracteres con Unicode (contar por *grapheme clusters*), limpieza de pegados reales de Word y Notion (fixtures), idempotencia.

### 24.5 Inspector de legibilidad y ancho de línea

**Ruta:** `/tools/readability` · **Categoría:** `typography`

- **Estado:** `text`, `fontFamily` (pila del sistema o fuente local del usuario), `fontSize`, `lineHeight`, `letterSpacing`, `wordSpacing`, `maxWidthCh`.
- **Medición real:** se mide con `Range.getClientRects()` cuántos caracteres hay **realmente** por línea (`ch` solo aproxima) y se muestran media, mínima y máxima, con guía visual y regla en `ch`. Aviso cuando se sale de **45–75** (ideal ≈ 66).
- **Comprobaciones:** interlineado, espaciado entre párrafos, letras y palabras frente a **WCAG 1.4.12** (1,5 · 2 · 0,12em · 0,16em), con simulación «aplicar los mínimos».
- **Métricas del texto:** palabras, caracteres, tiempo de lectura estimado y, para español, índice **Szigriszt-Pazos (INFLESZ)** ⚠️ (documentar la fórmula y su fuente).
- **Salidas:** CSS (`max-width: 66ch`…) y Tailwind (`max-w-[66ch] text-lg leading-relaxed tracking-normal`, con detección de utilidades estándar).
- **Tests:** medición con *mock* de `getClientRects`, fórmulas con textos de referencia, detección de rangos.

## 25. Tipografía (Etapas 5 y 6)

### 25.1 Calculadora de tipografía fluida (`clamp()`)

**Ruta:** `/tools/fluid-type` · **Categoría:** `typography` · **Etapa:** 5

- **Estado:** `property` (`font-size` por defecto; también `padding`, `margin`, `gap`, `width`… para «espaciado fluido»), `min`, `max`, `minViewport`, `maxViewport`, `unit` (`rem | px`), `rootFontSize` (16), `rows[]` (varios tamaños a la vez con nombre, p. ej. `text-sm … text-4xl`).
- **Fórmula** (todo en px y luego convertido):
  - `pendiente = (max − min) / (vwMax − vwMin)`
  - `intercepto = min − pendiente × vwMin`
  - `clamp(min, intercepto + pendiente × 100vw, max)`
  - Ejemplo de referencia (16→24 px entre 320 y 1280 px): `clamp(1rem, 0.8333rem + 0.8333vw, 1.5rem)`. Se usa como caso dorado en los tests.
- **Accesibilidad:** la salida usa **`rem` + `vw`** (no solo `vw`) para que el zoom del usuario funcione; se avisa cuando `max` supera ≈ 2,5× `min` por riesgo de fallo del criterio WCAG 1.4.4 ⚠️ (verificar y citar la regla).
- **Preview:** control deslizante de ancho de pantalla con el valor calculado en vivo, **gráfica** tamaño-vs-ancho y texto de muestra; modo comparación contra tamaño fijo.
- **Salidas:** CSS (`font-size: clamp(...)`), Tailwind (`text-[clamp(...)]` y bloque `@theme { --text-fluid-lg: clamp(...) }`), SCSS (función `fluid($min, $max, $vwMin, $vwMax)`), JSON.
- **Tests:** caso dorado, `min = max`, `vwMin ≥ vwMax` (error de validación), unidades mixtas, redondeo estable a 4 decimales.

### 25.2 Generador de escalas tipográficas

**Ruta:** `/tools/type-scale` · **Categoría:** `typography` · **Etapa:** 5

- **Estado:** `baseSize`, `ratio` (preajustes: Minor Second 1,067 · Major Second 1,125 · Minor Third 1,2 · Major Third 1,25 · Perfect Fourth 1,333 · Augmented Fourth 1,414 · Perfect Fifth 1,5 · Golden Ratio 1,618 · personalizada), `stepsDown` (0–3), `stepsUp` (0–10), `naming` (`xs…9xl` o `step--2…step-8`), `lineHeight` por paso (valor o regla: más ajustado cuanto mayor), `roundTo` (1 px o rejilla de 4 px), `fontFamily` (pila del sistema o fuente local del usuario).
- **Modo fluido** (estilo Utopia): `base` y `ratio` distintos en el viewport mínimo y en el máximo; cada paso genera su `clamp()` con el motor de 25.1.
- **Preview:** jerarquía `h1`–`h6`, párrafo, `small` y etiqueta con el texto editable, y tabla de tamaños en px/rem.
- **Salidas:** variables CSS (`--step-0`), Tailwind v4 `@theme { --text-base: ...; --text-base--line-height: ...; }`, SCSS, JSON DTCG. Integración: «Enviar a Tokens» sustituye la sección tipografía (*handoff*, sección 15).
- **Tests:** potencias exactas de la razón, redondeo, nombres de paso, modo fluido coherente con `fluid-type`.

### 25.3 Probador de combinaciones de fuentes (*Font Pairing*)

**Ruta:** `/tools/font-pairing` · **Categoría:** `typography` · **Etapa:** 6 · **`externalRequests: 'google-fonts'`**

- **Privacidad:** cargar fuentes desde Google Fonts hace que Google reciba la IP del usuario. Por eso es **opt-in**: hasta aceptar el consentimiento, la herramienta muestra pilas de sistema y la tipografía solo se *describe*. El consentimiento es revocable en Configuración.
- **Catálogo sin API en tiempo de ejecución:** un JSON estático (`family`, `category`, `weights`, `italic`, `axes`, `subsets`) generado en *build* por un script (con la API de desarrollador de Google Fonts y clave solo en local o en un *secret* de CI) y versionado en el repositorio; carga diferida, ≤ 40 KB gzip. Cada fuente se carga **solo con los pesos elegidos** y `display=swap`.
- **Estado:** `heading { family, weight, italic }`, `body { family, weight }`, `sizes` (enlazables a Type Scale), `lineHeight`, `previewScene` (`product-card | login | nav | article`), `locks`.
- **Preview real:** cuatro escenas de UI construidas con los componentes del propio UI Kit (tarjeta de producto, formulario de acceso, menú, artículo) dentro de un contenedor aislado; conmutador claro/oscuro.
- **Ayuda a elegir:** filtro por categoría y subconjunto (por ejemplo `latin-ext` para español), sugerencias de pareja por contraste (serif + sans) o misma superfamilia, aleatorio respetando bloqueos, aviso de fuentes sin cursiva o sin los pesos pedidos.
- **Salidas:** `<link>` con `preconnect`, alternativa `@import`, `font-family` con **pila de respaldo** (y `size-adjust` opcional ⚠️), Tailwind `@theme { --font-heading: ...; --font-body: ...; }` y **alternativa autoalojada** con `@fontsource` (comando `pnpm add @fontsource-variable/<familia>` y los `import`), recomendada por privacidad y rendimiento.
- **Tests:** generación de URLs de Google Fonts (pesos ordenados, ejes variables, escape), pilas de respaldo, **e2e: sin petición de red sin consentimiento**.

## 26. Formas y fondos (Etapa 6)

### 26.1 Constructor de formas orgánicas (*Blob*)

**Ruta:** `/tools/blob` · **Categoría:** `effects`

- **Estado:** `radii` (8 valores en %: `tlh, trh, brh, blh / tlv, trv, brv, blv`), `symmetry` (`none | horizontal | vertical | both`), `seed`, `complexity`, `size`, `fill` (color, degradado o imagen local), `animate` (A → B).
- **Normalización de radios (clave):** el navegador **reduce proporcionalmente todos los radios** si la suma de dos radios adyacentes supera la longitud del lado. Con factor `f = min(1, 100/(tlh+trh), 100/(trv+brv), 100/(brh+blh), 100/(tlv+blv))`, el radio real es `r × f`. El editor **dibuja la forma real aplicando `f`** y muestra un indicador («radios reducidos ×0,71») para que lo que se ve coincida con lo que se copia. Se testea con valores límite.
- **Controles:** 8 tiradores arrastrables sobre el borde del lienzo (`role='slider'`, flechas ±1 %, Shift ±10 %) y 8 campos numéricos equivalentes; aleatorio con semilla, botón «suavizar» y «más irregular», presets (Gota, Huevo, Nube, Guijarro, Pétalo).
- **Salidas:** CSS `border-radius: 30% 70% 70% 30% / 30% 30% 70% 70%`; Tailwind `rounded-[30%_70%_70%_30%/30%_30%_70%_70%]`; **SVG con `<path>` de Bézier** (para usos fuera de CSS) y `clip-path: path()`; **animación morph** A → B como `@keyframes` (con envío a la herramienta Animation).
- **Compartición de código:** el mismo `OrganicRadiusEditor.vue` se reutiliza en Border (modo orgánico).

### 26.2 Generador visual de recortes con `clip-path`

**Ruta:** `/tools/clip-path` · **Categoría:** `effects`

- **Estado:** `shape` (`polygon | inset | circle | ellipse`), `points[]` (en %, o px con aviso de que no es responsive), `inset { t, r, b, l, radius }`, `circle { r, cx, cy }`, `snap` (off, 1, 5, 10 %), `mirror` (`h | v | both`), `previewTarget` (`sample | local-image | box`).
- **Edición:** arrastrar vértices, **añadir vértice haciendo clic sobre una arista**, eliminar (mín. 3), tabla de vértices editable (alternativa de teclado: seleccionar vértice y flechas), zona exterior atenuada, rejilla opcional. Pointer events con `setPointerCapture`; deshacer/rehacer.
- **Plantillas:** triángulo, trapecio, paralelogramo, rombo, pentágono, hexágono, octógono, estrella, flecha, chevron, burbuja de diálogo, cruz, diagonal.
- **Salidas:** CSS `clip-path: polygon(50% 0%, 100% 100%, 0% 100%)`; Tailwind `[clip-path:polygon(50%_0%,100%_100%,0%_100%)]` ⚠️ (verificar utilidades disponibles); **SVG `<clipPath clipPathUnits='objectBoundingBox'>`** equivalente para usos en SVG.
- **Tests:** serialización con porcentajes y redondeo, `inset round`, simetría, vértices fuera de rango.

### 26.3 Generador de fondos: mesh gradients y patrones SVG

**Ruta:** `/tools/backgrounds` · **Categoría:** `effects`

- **Modo Mesh:** `baseColor` + `points[]` (`x, y, color, size, opacity`) arrastrables. Salida **solo CSS** con capas `radial-gradient(at X% Y%, color 0, transparent 50%)`; versión **SVG** con `feGaussianBlur` para desenfoque más suave; capa opcional de **grano** (`feTurbulence`). Aleatorio con armonías en OKLCH y entrada desde Paleta (*handoff*).
- **Modo Patrón:** tipos `dots`, `grid`, `lines`, `diagonal`, `checker`, `waves`, `zigzag`, `triangles`, `hex`. Controles: escala, grosor, color, opacidad, rotación, fondo. Los patrones simples se emiten con **gradientes CSS** (más ligeros); los complejos con **SVG**.
- **Codificación SVG:** se ofrece **URL-encoded (por defecto, ≈ 30 % más corto)** y **Base64** (a petición), con aviso si el *data URI* supera 4 KB.
- **Salidas:** `background-image` + `background-size`/`background-repeat`; **Tailwind** `bg-[url('data:image/svg+xml,...')]` con escape vía `lib/tailwind`; descarga **`.svg`** y **`.png`** (con `canvas`).
- **Rendimiento:** aviso de coste con muchas capas desenfocadas; render del preview con `will-change` controlado.
- **Tests:** serialización de gradientes, escape del *data URI* (`#`, comillas, espacios), equivalencia visual de patrones en casos dorados (comparación de SVG normalizado).

## 27. Assets, HTML y SEO (Etapa 7)

### 27.1 Optimizador y limpiador de SVG

**Ruta:** `/tools/svg-optimizer` · **Categoría:** `assets`

- **Entrada:** `FileDropZone` (arrastrar o seleccionar; uno o varios `.svg`, ≤ 2 MB cada uno) o pegado de código. Procesado con `svgo` en Worker (⚠️ comprobar el build de navegador en el spike).
- **Estado:** `options` (`removeMetadata`, `removeComments`, `removeEditorsNSData` para `inkscape:`/`sodipodi:`/`sketch:`, `removeTitle` y `removeDesc` **desactivados por defecto por accesibilidad**, `cleanupIds` con `prefixIds`, `floatPrecision` 0–6, `multipass`, `removeDimensions`), **`viewBox` siempre conservado** (el preset por defecto de svgo se ajusta para no eliminarlo), `colors[]` y `target`.
- **Panel de colores:** lista de colores detectados con número de usos; sustituir uno a uno con selector; **«Convertir a `currentColor`»** (aviso si el icono es multicolor y se perdería información).
- **Vista previa:** antes/después sobre fondo ajedrez y claro/oscuro, mostrada con `<img>` y *blob URL* del SVG **saneado** (nunca en línea), con ahorro en bytes y %.
- **Salidas (`target`):** SVG optimizado, **React** (`.tsx` con `SVGProps<SVGSVGElement>`, atributos en camelCase, `class` → `className`, `style` string → objeto, `xlink:href` → `href`, `{...props}`, `width='1em' height='1em'` opcional), JSX, **Vue** (SFC con `v-bind='$attrs'`), **Svelte** (5 por defecto, con alternativa Svelte 4 ⚠️), y *data URI* para CSS. El nombre del componente sale del archivo en PascalCase.
- **Lote:** varios archivos con tabla de resultados y descarga en ZIP.
- **Tests:** *fixtures* reales exportados de Figma, Illustrator, Inkscape y Sketch; conversión a JSX válida (se compila en el test); el SVG con `<script>` o `onload` se sanea; `viewBox` preservado.

### 27.2 Generador de sprites SVG y visor de iconos locales

**Ruta:** `/tools/svg-sprite` · **Categoría:** `assets`

- **Entrada:** hasta 200 archivos y 5 MB en total, con `FileDropZone`. Opcional: guardar el conjunto en IndexedDB (`iconSets`) para volver a abrirlo.
- **Pipeline por icono:** saneado → `svgo` (compartido con 27.1) → conversión a `<symbol id viewBox>`. El `id` sale del nombre de archivo en *kebab-case*, con resolución de colisiones (`-2`); si falta `viewBox` se deriva de `width/height` y se avisa; se eliminan `width/height` y `xmlns` internos; los `id` internos (degradados, `clipPath`) se **prefijan** con el id del icono para evitar choques; detección y eliminación de duplicados idénticos.
- **Colores:** opción global y por icono para convertir `fill`/`stroke` a `currentColor`, con aviso en iconos multicolor.
- **Catálogo visual:** rejilla con búsqueda, tamaño y color de prueba (`currentColor`), botón de **un clic para copiar** `<svg class='icon' aria-hidden='true'><use href='#id' /></svg>`; opción accesible con `role='img'` y `aria-label`/`<title>`.
- **Salidas (ZIP con `fflate`):** `sprite.svg`, `catalog.html` autocontenido, **`icons.d.ts`** (`type IconName = 'home' | ...`) y, opcional, un componente `<Icon name>` para React o Vue.
- **Nota técnica visible en la UI:** `<use href='sprite.svg#id'>` **solo funciona en el mismo origen**; para otros casos se recomienda incrustar el sprite en línea.
- **Tests:** colisiones de nombres, prefijado de ids, `viewBox` ausente, duplicados, tamaño de lote, sprite renderizable.

### 27.3 Generador de favicons e iconos PWA

**Ruta:** `/tools/favicon` · **Categoría:** `assets`

- **Entrada:** PNG, JPG, WebP o SVG (idealmente cuadrada ≥ 512 px; error si < 192 px, aviso si no es cuadrada). Se aplica la orientación EXIF. Todo en local con `createImageBitmap` y `OffscreenCanvas` en Worker ⚠️ (alternativa: `canvas` en hilo principal); reducción por pasos para mejor calidad.
- **Estado:** `padding`, `backgroundColor` (para iconos opacos), `maskable { enabled, backgroundColor }`, `appName`, `shortName`, `themeColor`, `backgroundColor`, `display` (`standalone` por defecto), `startUrl`, `basePath` (`/` o `/frontkit/`).
- **Archivos generados:**
  - `favicon.ico` (multitamaño 16, 32 y 48 con PNG incrustados), `icon-16.png`, `icon-32.png`.
  - `apple-touch-icon.png` de **180×180 sin transparencia** (iOS rellena con negro si hay alfa).
  - `icon-192.png`, `icon-512.png` y `icon-512-maskable.png` con **zona segura del 80 %** (el contenido queda dentro del círculo central).
  - `icon.svg` si el origen es SVG (con modo oscuro opcional vía `prefers-color-scheme`).
  - **`manifest.webmanifest`** (el nombre `manifest.json` también se admite como opción) con `icons` y `purpose` (`any` / `maskable`).
- **Etiquetas `<link>`:** el conjunto moderno mínimo (`icon` `.ico` `sizes='32x32'`, `icon` SVG, `apple-touch-icon`, `manifest`) más `theme-color`, con rutas según `basePath`.
- **Previews:** pestaña del navegador, pantalla de inicio de iOS/Android y máscaras (círculo, *squircle*, redondeada) para validar la versión *maskable*.
- **Salida:** ZIP (`fflate`) y descargas individuales; copia del bloque HTML.
- **Tests:** estructura binaria del ICO (cabecera y directorio), dimensiones de cada PNG, ausencia de alfa en el icono de Apple, manifest válido, zona segura.

### 27.4 Previsualizador de Open Graph y *Meta Tags*

**Ruta:** `/tools/meta-tags` · **Categoría:** `html` · **`externalRequests: 'remote-image'`**

- **Estado:** `title`, `description`, `url` (canónica), `siteName`, `locale`, `type` (`website | article`), `image` (**subida local** o URL remota con consentimiento), `imageAlt`, `twitter { card, site, creator }`, `themeColor`, `robots`, y campos de `article` (`published_time`, `author`).
- **Previews:** X (`summary_large_image` y `summary`), LinkedIn, WhatsApp, Discord y genérica de Facebook/Open Graph. Se presentan como **simulaciones aproximadas** con fecha de última verificación visible: las plataformas **cachean** y cambian su diseño; se enlaza a los depuradores oficiales cuando existan ⚠️.
- **Lista de comprobación:** título ≈ 60 caracteres, descripción ≈ 155, `og:image` **absoluta**, proporción ≈ 1,91:1 (1200×630), peso razonable, `alt` presente, `canonical` absoluta; cada regla indica su plataforma y gravedad (aviso o error).
- **Salida:** bloque `<head>` con `charset`, `viewport`, `title`, `description`, `canonical`, `og:*` (incluidos `og:image:width/height/alt`), `twitter:*`, `theme-color` y `robots`; atributos escapados.
- **Privacidad:** la imagen remota solo se pide tras aceptar el consentimiento; la local no sale del navegador y **no** se incluye en el enlace compartido.
- **Tests:** escape de HTML en atributos, reglas de la lista, omisión de etiquetas vacías, coherencia `og`/`twitter`.

### 27.5 Constructor visual de tablas HTML accesibles y responsivas

**Ruta:** `/tools/table-builder` · **Categoría:** `html`

- **Estado:** `caption` (obligatoria, con aviso si falta), `columns[]` (`header`, `align`, `type`, `priority`, `sticky`), `rows[][]`, `rowHeaders` (la primera columna como `<th scope='row'>`), `footer`, `responsive { mode, breakpointPx }`, `sortable`, `striped`, `density`.
- **Edición:** rejilla de datos con teclado (flechas, Enter, Tab), pegado desde Excel/Sheets (TSV) y CSV, y entrada desde Mock Data (*handoff*).
- **Modos responsivos:**
  1. **Scroll horizontal:** contenedor `role='region'` con `aria-labelledby` y `tabindex='0'` para que sea alcanzable por teclado.
  2. **Columna fija:** primera columna `position: sticky` con fondo opaco y sombra de borde.
  3. **Tarjetas:** bajo el punto de corte cada fila se convierte en una tarjeta con `td::before { content: attr(data-label) }`; como `display: block` puede **perder la semántica de tabla** en algunos lectores de pantalla, la salida **restaura los roles** (`role='table'`, `rowgroup`, `row`, `cell`, `columnheader`) ⚠️ y oculta `thead` de forma visual, no con `display: none`.
  4. **Ocultar por prioridad:** columnas de baja prioridad se ocultan en pantallas pequeñas.
- **Accesibilidad:** `scope` correcto, `aria-sort` si hay ordenación (con `<button>` en el encabezado y un pequeño *snippet* JS opcional), sin celdas de encabezado vacías, contraste de los estilos generados; panel de **comprobación a11y** con cada regla.
- **Salidas:** HTML + CSS y HTML + Tailwind (`max-md:` y `before:content-[attr(data-label)]`); el preview usa un contenedor redimensionable para simular anchos.
- **Tests:** estructura semántica (`caption`, `thead/tbody/tfoot`, `scope`), cada modo responsivo, roles en tarjetas, escape de contenido, `axe` sobre el HTML generado.

## 28. Refactor y diagnóstico de CSS/HTML (Etapa 8)

Principio común: son herramientas **heurísticas y deterministas** (sin IA, sin red). Cada una entrega siempre un **informe** de lo convertido, lo dudoso y lo no convertido, y un paso de **revisión** antes de aplicar cambios que puedan romper estilos. Se apoyan en `lib/css-ast/` y `lib/rename/`, se ejecutan en Worker (salvo el análisis de HTML, que usa `DOMParser` en el hilo principal con límite de 200 KB) y se prueban con *fixtures* dorados.

### 28.1 Convertidor de CSS a CSS Nesting nativo, SCSS o Tailwind

**Ruta:** `/tools/css-converter` · **Categoría:** `refactor`

- **Estado:** `inputCss` (transitorio), `target` (`native-nesting | scss | tailwind-apply`), `options` (`bemStrategy`, `preserveSpecificity`, `maxDepth`, `unknownProps`, `breakpoints`).
- **A CSS Nesting nativo:**
  - Agrupa por selector compuesto inicial: `.card:hover` → `&:hover`, `.card .title` → `& .title`, `.card > p` → `& > p`, `.card.is-active` → `&.is-active`; `@media`/`@supports` que apuntan al mismo selector pasan a anidarse **dentro** de la regla.
  - **BEM y `&__x`:** el CSS nativo **no permite** `&__title`. Estrategias: `keep-flat` (por defecto: `.card__title` queda plano y conserva la especificidad), `nest-descendant` (`.card { & .card__title {...} }`, que **sube la especificidad** de 0,1,0 a 0,2,0 y se avisa) y `scss` (sí admite `&__title` y `&--danger`).
  - **Cascada:** se conserva el orden relativo; si agrupar obliga a mover una regla por encima de otra que comparte propiedades, **no se agrupa** y se informa.
  - **Listas de selectores:** no se anida bajo `.a, .b` (el `&` se comporta como `:is()` con la especificidad del más alto) salvo opción explícita.
  - Aviso de compatibilidad de *nesting* nativo por navegador ⚠️ (verificar tabla de soporte) y opción de emitir siempre `&` para selectores de tipo.
- **A Tailwind v4 (`@apply`):** tabla de equivalencias versionada en `lib/tailwind/mappings/` (espaciado en múltiplos de 0,25 rem, `display`, flex/grid básicos, tipografía, colores que **coinciden exactamente** con la paleta por defecto, bordes, radios, sombras, posición, tamaños, opacidad, transiciones). Pseudoclases → variantes (`:hover` → `hover:`), `@media (min-width: …)` → `sm:`/`md:`/`lg:` cuando coincide con el *theme*, `prefers-color-scheme: dark` → `dark:`, `!important` → `!`. Lo que no tiene utilidad se emite como **propiedad arbitraria** `[prop:valor]` o se lista como no convertido (opción). Salida: bloques `.btn { @apply px-4 py-2 …; }` y una tabla «selector → clases». Fuera de alcance: comparar el resultado visual (no hay HTML de entrada).
- **Informe:** reglas convertidas/no convertidas, cambios de especificidad, propiedades sin equivalencia, reordenaciones evitadas.
- **Tests:** *fixtures* BEM, selectores combinados, `@media` anidados, cascada preservada (el CSS resultante se **aplana de nuevo y se compara** con el original), mapeos de Tailwind con compilación real (secciones 13/18.2).

### 28.2 Convertidor de HTML a arquitectura BEM

**Ruta:** `/tools/bem` · **Categoría:** `refactor`

- **Estado:** `inputHtml`, `inputCss?` (opcional, para reescribirlo), `options` (`elementSep: '__'`, `modifierSep: '--'`, `case: 'kebab'`, `namespace` como `c-`, `keepUnknownClasses`, `keepStateClasses`, `addClassesToSemanticTags`), `dictionary` (equivalencias editables: `red → danger`, `green → success`, `blue → primary`, `yellow → warning`, `sm/small`, `lg/large`) y `overrides` por nodo.
- **Algoritmo:**
  1. Análisis con `DOMParser` y árbol de nodos con sus clases.
  2. **Bloques:** elemento raíz con clase, o con nombre «tipo bloque» (`card`, `btn`, `nav`, `modal`, `form`…), o subárbol reutilizable con identidad propia. Sin clase útil, el nombre se infiere de la etiqueta/rol ARIA.
  3. **Elementos:** los descendientes con clase pasan a `bloque__elemento`. **Siempre planos** (nunca `card__body__title`).
  4. **Bloques anidados** (un `.btn` dentro de `.card`): se ofrece **mezcla** (`class='card__button btn'`) o elemento puro, con la mezcla como propuesta si el hijo tiene sus propios elementos.
  5. **Modificadores:** `btn-red` se descompone en base + valor y se traduce con el diccionario a `--danger`; las clases de estado `is-*`/`has-*` se conservan (opción).
- **Revisión obligatoria:** árbol con «clase original → clase nueva», tipo (bloque/elemento/modificador/ignorar) editable, advertencias (colisión con clases existentes, ambigüedad) y casilla por nodo. No se aplica nada hasta confirmar.
- **Salidas:** HTML reescrito (conservando atributos y clases no BEM si se pide); **esqueleto CSS plano**; **SCSS anidado** (`&__title`, `&--danger`); **tabla de mapeo** (JSON/CSV); y, si se pegó CSS, **CSS reescrito** con `lib/rename` (los selectores complejos como `.card .title` se marcan con un comentario `/* revisar */` en lugar de adivinar).
- **Tests:** *fixtures* con tarjetas, formularios, navegaciones y listas; idempotencia (pasar el resultado otra vez no lo cambia); no se pierden atributos ni contenido.

### 28.3 Organizador y clasificador automático SMACSS

**Ruta:** `/tools/smacss` · **Categoría:** `refactor`

- **Estado:** `inputCss` (transitorio), `classification` (por regla/grupo, editable), `options` (`output: 'layers' | 'files'`, `groupModulesBy: 'owner' | 'single'`, `splitMixedRules`, `renameWithPrefixes`).
- **Clasificación por puntuación** (cada regla suma señales; gana la categoría con más puntos, empate → Module; se muestra **confianza** alta/media/baja):

| Categoría | Señales de selector | Señales de declaraciones |
| --- | --- | --- |
| Base | Elementos, `:root`, `*`, atributos sin clase, `@font-face` | Reseteos, tipografía base |
| Layout | `l-*`, `layout`, `grid`, `container`, `wrapper`, `row`/`col`, regiones `header/main/aside/footer` | `display: flex/grid` de contenedor, `float`, `position` con `inset`, `grid-*`, `width`/`max-width` estructural |
| Module | Clases de componente (por defecto) | Modelo de caja y tipografía de un componente |
| State | `.is-*`, `.has-*`, `.active`, `.disabled`, `.open`, `[aria-expanded]`, `[disabled]` | Cambios de visibilidad o estado |
| Theme | `.theme-*`, `[data-theme]` | Solo `color`, `background`, `border-color`, `box-shadow`, `font-family`, `fill`/`stroke` |

- **Reglas especiales:** `:hover/:focus` permanecen con su módulo (configurable); `@keyframes` se asocian al módulo que los usa; las variables de `:root` van a Base (a Theme si cuelgan de `[data-theme]`).
- **Reglas mixtas:** `splitMixedRules` (desactivado, marcado como **experimental**) separa las declaraciones de un mismo selector entre Layout/Module/Theme.
- **Prefijos:** `l-`, `is-`, `has-`, `theme-` son **opt-in** y generan un mapa de renombrado con aviso de que el HTML debe actualizarse; con HTML pegado, `lib/rename` lo reescribe.
- **Cascada:** reorganizar cambia el orden de origen. Por defecto se emite **un archivo con `@layer base, layout, module, state, theme;`**, que fija la prioridad independientemente del orden (nota: lo **no incluido en capas gana a lo que está en capas**). La alternativa `files` genera `base.css`, `layout.css`, `modules/*.css`, `state.css`, `theme.css` y `main.css` con `@import` ordenado, y descarga ZIP (`fflate`). Un **informe de riesgo de cascada** señala propiedades en conflicto entre categorías.
- **Revisión:** tabla de reglas con categoría, confianza y selector de categoría por fila (alternativa de teclado al arrastre).
- **Tests:** *fixtures* de hojas reales (Bootstrap reducido, CSS heredado), `@media` anidados, estabilidad de la clasificación, equivalencia de cascada tras reunir las capas.

### 28.4 Simulador de `position: sticky` y contextos de apilamiento

**Ruta:** `/tools/stacking` · **Categoría:** `layout` · **Uso:** tablet o escritorio

- **Modelo (lógica pura):** árbol de nodos `{ id, label, parentId, styles }` con `position`, `top`, `z-index`, `overflow`, `transform`, `opacity`, `isolation`, `filter`, `will-change`, `contain`, `display`, `height`, `mix-blend-mode`. Funciones puras y testeables:
  - `createsStackingContext(node, parent)`: raíz, posicionado con `z-index ≠ auto`, `fixed`/`sticky`, hijo de flex/grid con `z-index ≠ auto`, `opacity < 1`, `transform`/`filter`/`perspective`/`clip-path`/`mask` ≠ `none`, `isolation: isolate`, `mix-blend-mode ≠ normal`, `will-change` de esas propiedades, `contain: layout/paint` y `container-type` ⚠️ (contrastar con la lista de MDN en el spike).
  - `buildStackingTree` y `paintOrder` según el orden de pintado de CSS 2.1 (apéndice E).
  - `diagnoseSticky(tree, id)`: sin `top/bottom` definido, un ancestro con `overflow` distinto de `visible` que pasa a ser el contenedor de scroll, padre sin altura sobrante, `display: contents`, elementos de tabla, ancestro `transform`/`contain` en `fixed`…
  - `diagnoseZIndex(tree, a, b)`: por qué `z-index: 9999` pierde frente a otro elemento (contextos de apilamiento distintos) indicando el **ancestro que crea el contexto**.
- **UI:** selector de **escenarios** (≈ 10: *sticky* dentro de `overflow: hidden`, *sticky* en flex con `align-items: stretch`, `transform` que crea contexto, `z-index` sin posición, `opacity < 1`, `isolation`, `fixed` dentro de `transform`…); árbol editable (`role='tree'`) con interruptores por propiedad; vista previa real con scroll y barras; panel **«Por qué no funciona»** (✓ / ✗ con el nodo culpable resaltado al pasar el ratón) y árbol de contextos con **orden de pintado**; botón **«Aplicar corrección sugerida»** y copia del HTML/CSS del escenario.
- **Validación contra el motor real:** el test e2e de Playwright ejecuta cada escenario, hace scroll y usa `getBoundingClientRect` y `elementFromPoint` para **comprobar que el diagnóstico coincide con el comportamiento del navegador**, en Chromium, Firefox y WebKit.
- **Modo avanzado «Analizar mi HTML»** (hito opcional de la Etapa 8): se pega HTML/CSS en un iframe *sandbox*, se calculan los estilos con `getComputedStyle`, se devuelven por `postMessage` (con nonce) y se pasan por los mismos diagnosticadores.
- **Compartir:** escenario completo por fragmento. **i18n:** las explicaciones son claves con parámetros, no cadenas concatenadas.

## 29. Hoja de ruta ampliada, calidad y riesgos de la ampliación

### 29.1 Etapas 5–8 (posteriores a la v1.0)

La Etapa 4 (PWA, auditoría, base extensible) sigue siendo el hito de la **v1.0**. Las nuevas etapas son versiones menores. La PWA debe **excluir del precache** los chunks de `svgo`, `faker` y Monaco (caché de ejecución), y `pnpm new:tool` genera ya la plantilla con `limits`, `transient` y `sensitive`.

| Etapa | Contenido | Criterio de salida |
| --- | --- | --- |
| 5 — Datos, texto y tipografía fluida | `json`, `decoder`, `mock-data`, `lorem`, `readability`, `fluid-type`, `type-scale`; `lib/json`, `lib/text`, `lib/css/fluid`, `useWorker`, `FileDropZone` (versión mínima) | DoD cumplida; Workers estables; prueba e2e de que `decoder` no persiste ni comparte |
| 6 — Tipografía aplicada y formas | `font-pairing` (con consentimiento), `blob` (+ refactor de Border), `clip-path`, `backgrounds`; `lib/css/radius` | Test e2e de «sin red sin consentimiento»; normalización de radios verificada |
| 7 — Assets y HTML | `svg-optimizer`, `svg-sprite`, `favicon`, `meta-tags`, `table-builder`; `lib/svg`, `lib/zip` | Saneado SVG auditado; ICO/ZIP validados; `axe` sobre las tablas generadas |
| 8 — Refactor y diagnóstico | `css-converter`, `bem`, `smacss`, `stacking`; `lib/css-ast`, `lib/rename` | Equivalencia de cascada en *fixtures*; diagnóstico validado contra navegadores reales |

### 29.2 Calidad y pruebas específicas

- **Pruebas de equivalencia:** los conversores se verifican «aplanando» la salida y comparándola con la entrada (cascada y especificidad), no solo con *snapshots*.
- **Fuzzing ligero** sobre parsers (`json`, `css-ast`, SVG saneado) con entradas malformadas: nunca excepciones no controladas, siempre error accesible.
- **Rendimiento:** pruebas con entradas grandes (JSON 5 MB, CSS 1 MB, 200 SVG) midiendo que la UI no se bloquea (> 200 ms de *long task*).
- **Privacidad:** e2e de red (sin peticiones sin consentimiento) y de persistencia (`sensitive` no escribe en IndexedDB).

### 29.3 Ampliación de la Definition of Done (sección 21)

11. Límites de entrada declarados en `limits` y errores accesibles y traducidos.
12. Procesado pesado en Worker con progreso y cancelación.
13. Entrada voluminosa tratada como `transient`; `sensitive` y `shareExclude` correctos.
14. Herramientas heurísticas: **informe de resultados**, revisión previa cuando haya riesgo y *fixtures* dorados.
15. Ninguna petición de red sin consentimiento y chunk dentro del presupuesto (o excepción documentada en 23.3).

### 29.4 Riesgos y supuestos de la ampliación

| Riesgo / supuesto | Mitigación |
| --- | --- |
| El catálogo pasa a 31 herramientas y crece el mantenimiento | Etapas con criterio de salida, plantilla `pnpm new:tool`, librerías compartidas |
| `svgo` en navegador, tamaño o compatibilidad | Spike al inicio de la Etapa 7; presupuesto específico; alternativa: conjunto reducido de plugins propios |
| Faker pesa demasiado | Solo locales necesarios, Worker, chunk diferido; plan B: generadores propios con listas es-ES |
| Las previews sociales envejecen | Etiquetadas como aproximadas con fecha, enlaces a depuradores oficiales, revisión semestral |
| Los conversores rompen la cascada | Equivalencia verificada, informe de riesgo, `@layer` por defecto, revisión previa |
| Dos peticiones de terceros contradicen la promesa de privacidad | Opt-in explícito, desactivado por defecto, e2e de red, alternativa autoalojada documentada |
| APIs de Tailwind/CSS modernas (`shape()`, `@scope`, nuevas utilidades) cambian | Tests de compilación real y avisos de compatibilidad; nuevos formatos de salida se añaden sin tocar las herramientas |

### 29.5 Decisiones que conviene confirmar

1. **Orden de etapas 5–8** (¿prefieres adelantar `svg-optimizer` o `meta-tags`?).
2. **Font Pairing con Google Fonts opt-in** frente a ofrecer solo fuentes autoalojadas.
3. **Excepciones de presupuesto** (Faker, svgo) o generadores propios más ligeros.
4. **«Analizar mi HTML»** del simulador: ¿en alcance de la Etapa 8 o aplazado?
5. **Prefijos SMACSS** (`l-`, `is-`…): se dejan como opt-in; ¿quieres que sean el comportamiento por defecto?

## 30. Ampliación II: siete herramientas adicionales

Extiende las secciones 1–29 con siete herramientas más (catálogo total: **38**). Mantiene todas las reglas anteriores (privacidad, Workers, `ToolLogic`, DoD de las secciones 21 y 29.3). Donde hay conflicto, prevalece esta sección.

### 30.1 Catálogo de la ampliación

| id | Ruta | Categoría | Etapa | Móvil | Entrada persistida | Compartir enlace |
| --- | --- | --- | --- | --- | --- | --- |
| `color-converter` | `/tools/color-converter` | color-tokens | 9 | Completo | Sí | Sí |
| `encoders` | `/tools/encoders` | data | 9 | Completo | ≤ 100 KB (salvo claves) | Solo opciones |
| `css-reset` | `/tools/css-reset` | code | 9 | Completo | Sí | Sí |
| `transitions` | `/tools/transitions` | animation | 10 | Usable | Sí | Sí |
| `container-queries` | `/tools/container-queries` | layout | 10 | Usable | Sí | Sí |
| `image-optimizer` | `/tools/image-optimizer` | assets | 11 | Usable | Solo opciones | No |
| `a11y-audit` | `/tools/a11y-audit` | html | 11 | Tablet+ | ≤ 100 KB | No |

### 30.2 Cambios transversales

- **`ToolLogic.neverPersist: (keyof S)[]`:** campos que **jamás** se escriben en IndexedDB, enlaces ni backups, aunque la herramienta no sea `sensitive` (por ejemplo, la clave HMAC de `encoders`).
- **Dependencias nuevas** (⚠️ verificar versión, licencia y tamaño): códecs WASM para imágenes (por ejemplo la familia `@jsquash/*`: JPEG, WebP, AVIF, PNG optimizado), `axe-core` (licencia MPL-2.0: se incluye en `/about` con su atribución y no se modifica).
- **Presupuestos (ampliación de 16.4 y 23.3):** cada códec de `image-optimizer` se descarga **bajo demanda** al elegir el formato (≤ 1 MB gzip por códec, fuera del precache y con aviso de peso antes de la primera descarga); `axe-core` ≤ 200 KB gzip en chunk diferido. La PWA los excluye del precache (*runtime caching*).
- **Reutilización:** `transitions` comparte el editor de Bézier/`linear()` con Animation; `color-converter` usa `lib/color`; `a11y-audit` reutiliza el *sandbox* y el protocolo de `postMessage` con nonce del Playground (sección 4.3–4.4); `css-reset` usa `lib/css-ast`.
- **Privacidad:** ninguna de las siete hace peticiones de red; los enlaces a documentación externa se muestran como texto/enlace normal (no se precargan).

### 30.3 Conversor y comprobador de color

**Ruta:** `/tools/color-converter` · **Categoría:** `color-tokens` · **Etapa:** 9

- **Entrada:** cualquier color CSS (HEX 3/4/6/8, `rgb()`, `hsl()`, `hwb()`, `lab()`, `lch()`, `oklab()`, `oklch()`, `color(display-p3 …)`, nombre) con alfa, más **cuentagotas** (`EyeDropper`, solo donde exista ⚠️).
- **Equivalencias:** todos los formatos anteriores copiables con un clic, el **nombre CSS más cercano** y la **utilidad de la paleta por defecto de Tailwind más cercana** (por distancia en OKLab, con el escalón, p. ej. `blue-500`) ⚠️ verificar valores v4.
- **Gamut:** indicador si el color queda fuera de sRGB (típico en OKLCH/P3), HEX **mapeado** reduciendo croma (algoritmo de *gamut mapping* de CSS Color 4) y aviso según `matchMedia('(color-gamut: p3)')`.
- **Contraste:** frente a un segundo color, ratio **WCAG 2.1** y **APCA Lc** con insignias AA/AAA y botón «ajustar luminosidad hasta cumplir AA» (modifica L en OKLCH conservando H y C).
- **`color-mix()`:** dos colores, porcentaje y espacio (`srgb`, `oklab`, `oklch`) con salida `color-mix(in oklch, A 40%, B)` y valor resuelto.
- **Variaciones:** tintes/sombras y claros/oscuros en pasos de OKLCH.
- **Modo lote:** se pega CSS y se **convierten todos los colores** al formato elegido (con `lib/css-ast`), con recuento y lista de los no convertibles.
- **Integración:** enviar a Paleta, Gradiente y Tokens (*handoff*, sección 15).
- **Tests:** ejemplos de referencia de CSS Color 4, ida y vuelta entre espacios (propiedad), mapeo de gamut, valores límite de alfa.

### 30.4 Optimizador y conversor de imágenes

**Ruta:** `/tools/image-optimizer` · **Categoría:** `assets` · **Etapa:** 11

- **Entrada:** PNG, JPG, WebP, AVIF, hasta 30 imágenes y 100 MB en total (error por imagen > 50 megapíxeles); el SVG se deriva al optimizador SVG. Todo en local y en Worker con `createImageBitmap` y `OffscreenCanvas`.
- **Estado:** `format` (`webp | avif | jpeg | png`), `quality` (por formato), `resize { width, height, lockAspect, fit, allowUpscale: false }`, `metadata` (`strip` por defecto; opción de conservar el perfil ICC), `responsive { enabled, widths: [320, 640, 960, 1280, 1920], formats }`, `placeholder` (`none | dominant | blurhash-like`).
- **Codificación:** WebP/JPEG/PNG con `convertToBlob` cuando el navegador lo soporte; **AVIF y JPEG/PNG optimizados con códecs WASM** cargados bajo demanda. Se **aplica la orientación EXIF** y se elimina el resto de metadatos (GPS incluido) al recodificar; un aviso lo explica.
- **Comparador antes/después** con divisor accesible, tamaños y % de ahorro; barra de progreso y cancelación por imagen.
- **Conjunto responsivo:** genera una imagen por ancho (sin superar el original ni duplicar anchos) y formato, y el **ZIP** (`fflate`) con ellas.
- **Salidas:** bloque `<picture>` con `<source type srcset sizes>` y `<img width height loading='lazy' decoding='async' alt>` (las dimensiones evitan saltos de maquetación), `sizes` editable con ayuda, clases Tailwind y marcador de posición (color dominante o miniatura de ≈ 20 px en *data URI*).
- **Tests:** dimensiones exactas, sin ampliación, anchos únicos, salida decodificable, ausencia de EXIF (comprobación de marcadores), HTML `<picture>` válido, límite de megapíxeles.

### 30.5 Codificadores y utilidades de texto

**Ruta:** `/tools/encoders` · **Categoría:** `data` · **Etapa:** 9 · `neverPersist: ['hmacKey', 'hashInput']`

Pestañas independientes, todo local:

- **Base64:** texto ↔ Base64 / Base64URL (seguro con UTF-8), archivo → *data URI* con vista previa de imagen; detección de entrada inválida.
- **URL:** `encodeURIComponent` frente a `encodeURI` y codificación de formulario (`+` por espacio), con explicación de la diferencia.
- **Entidades HTML:** escapado mínimo o completo, entidades con nombre o numéricas, y decodificación.
- **Hash:** SHA-1/256/384/512 con WebCrypto sobre texto o archivo (hasta 100 MB), **HMAC** con clave; MD5 solo como opción marcada «inseguro, solo para sumas de comprobación» ⚠️ (librería aparte).
- **UUID/ULID:** v4, v7 y ULID, en lote.
- **Timestamp Unix:** segundos/milisegundos ↔ ISO, local y UTC, selector de zona horaria, tiempo relativo y reloj «ahora»; detección automática de 10 u 13 dígitos.
- **Regex (sabor JavaScript):** patrón, banderas, texto de prueba, coincidencias resaltadas, grupos y nombrados, vista previa de sustitución y lista de *tokens* explicada. Se ejecuta en **Worker con tiempo límite (≈ 500 ms) y `terminate()`** para evitar el *backtracking* catastrófico, con aviso.
- **Escapes:** cadenas JSON y secuencias Unicode.
- **Tests:** vectores conocidos de cada hash y HMAC, Base64URL sin relleno, UUID v7 monótono, regex con patrón patológico (corta sin bloquear), huso horario y cambio de hora.

### 30.6 Transiciones, *scroll snap* y animaciones por scroll

**Ruta:** `/tools/transitions` · **Categoría:** `animation` · **Etapa:** 10

- **Transiciones:** lista de propiedades (`opacity`, `transform`, `background-color`…), cada una con duración, retardo y *timing* (preajustes, `cubic-bezier`, `steps`, `linear()` con el editor compartido), `transition-behavior: allow-discrete` y disparador del preview (hover, foco, clic o cambio de clase). Salida CSS y Tailwind (`transition-[opacity,transform] duration-200 ease-[…]`) con la variante `motion-reduce`.
- **Scroll snap:** `scroll-snap-type` (eje y `mandatory | proximity`), `scroll-snap-align`, `scroll-snap-stop`, `scroll-padding`, `scroll-margin`; preview de carrusel con N elementos y *gap*. Salida CSS y Tailwind (`snap-x snap-mandatory`, `snap-start`, `scroll-pl-*`), con nota de accesibilidad (foco por teclado y controles no dependientes del gesto).
- **Animaciones por scroll:** `animation-timeline: scroll()` y `view()`, `animation-range`, con preajustes (barra de progreso de lectura, aparición al entrar en vista, parallax suave). Detección con `CSS.supports('animation-timeline: scroll()')` ⚠️; la salida incluye siempre `@supports` y un **respaldo** sin animación, y la variante `prefers-reduced-motion`. Entrada desde Animation («usar este `@keyframes`»).
- **Tests:** serialización de listas de transición, orden de propiedades, `@supports` presente, valores de `animation-range`, compilación Tailwind real (sección 18.2).

### 30.7 Generador de Container Queries y `@scope`

**Ruta:** `/tools/container-queries` · **Categoría:** `layout` · **Etapa:** 10

- **Pestaña Container Queries:**
  - Estado: `container { name, type: 'inline-size' | 'size' | 'normal' }` (con la forma abreviada `container: nombre / tipo`), `rules[]` (condición `min-width`/`max-width`/rango, y estilos aplicados a elementos hijos) y `previewWidth`.
  - **Contenedor redimensionable** por arrastre y por teclado (flechas ±10 px, Shift ±50 px) que muestra qué reglas `@container` están activas en cada momento, con insignias de las condiciones cumplidas.
  - **Unidades de contenedor** `cqw`, `cqh`, `cqi`, `cqb`, `cqmin`, `cqmax` con calculadora que muestra su valor en px para el ancho actual.
  - Plantillas: tarjeta que cambia de columna a fila, barra lateral adaptable, rejilla automática, componente de navegación.
  - Consultas de estilo (`@container style(--x: y)`) como opción **experimental** marcada con aviso de compatibilidad ⚠️.
  - Salidas: CSS y **Tailwind v4** (`@container`, `@container/nombre`, variantes `@sm:`, `@md:`, `@md/nombre:` y `@min-[…]:`) ⚠️ verificar nombres en la versión fijada.
- **Pestaña `@scope`:**
  - Estado: `root` (selector), `limit` (límite inferior, «agujero de rosquilla»), `rules[]` y HTML de muestra editable.
  - El preview **resalta los elementos afectados** por cada regla, muestra la **proximidad** que decide el conflicto entre dos ámbitos y usa `:scope`.
  - Panel explicativo breve frente a CSS Nesting y selectores descendientes.
  - Detección de soporte con `CSS.supports` y salida con respaldo cuando proceda ⚠️.
- **Tests:** serialización de `@container` con nombre/sin nombre y rangos, conversión de unidades `cq*`, plantillas válidas en `css-tree`, equivalencia de clases Tailwind mediante compilación real.

### 30.8 Generador de CSS Reset a medida

**Ruta:** `/tools/css-reset` · **Categoría:** `code` · **Etapa:** 9

- **Estado:** `base` (`modern | minimal | opinionated | preflight-complement`), `rules[]` (cada una con `enabled`), `layer` (`reset` o sin capa), `minify`, `comments`.
- **Reglas propias, no copiadas:** el catálogo se redacta desde cero (inspirado en prácticas habituales, sin reproducir *resets* de terceros) para evitar problemas de licencia. Cada regla tiene `id`, selector, declaraciones, **explicación** (i18n), **nivel de riesgo** (`seguro | con criterio | experimental`) y categoría. Ejemplos del catálogo:
  - `box-sizing: border-box` universal y reseteo de márgenes.
  - `text-size-adjust` en `html`; `line-height` base y `min-height: 100dvh` en `body`.
  - Medios (`img`, `picture`, `video`, `canvas`, `svg`) como bloque con `max-width: 100%`.
  - Controles de formulario con `font: inherit`; `textarea` con `resize: vertical`.
  - `text-wrap: balance` en títulos y `pretty` en párrafos; `overflow-wrap` seguro.
  - `:focus-visible` con contorno visible por defecto; `[hidden]` efectivo.
  - `prefers-reduced-motion` (animaciones y `scroll-behavior`), `scroll-behavior: smooth` solo con `no-preference`.
  - `color-scheme`, `interpolate-size: allow-keywords` (experimental ⚠️), `isolation: isolate` en el contenedor raíz.
- **Aviso Tailwind:** Tailwind v4 ya incluye *Preflight*; el preset `preflight-complement` genera **solo lo que Preflight no cubre** para evitar duplicados.
- **Preview:** página de muestra con y sin reset lado a lado y recuento de reglas activas; edición de reglas con la herramienta de nombres y comentarios.
- **Salidas:** `reset.css` (con `@layer reset { … }`), versión minificada y bloque `@layer base { … }` para Tailwind. Integración con Tokens (`color-scheme`, fuentes base).
- **Tests:** la salida se parsea sin errores con `css-tree`, el envoltorio de capa es correcto, no hay declaraciones duplicadas, la versión minificada es equivalente a la normal.

### 30.9 Auditor de accesibilidad de HTML pegado

**Ruta:** `/tools/a11y-audit` · **Categoría:** `html` · **Etapa:** 11 · **Uso:** tablet o escritorio

- **Entrada:** fragmento o documento HTML (≤ 500 KB) y CSS opcional. Por defecto se **eliminan los `<script>` del usuario**; ejecutar sus scripts es una opción explícita y desactivada.
- **Ejecución aislada:** `axe-core` (chunk diferido, ⚠️ verificar licencia MPL-2.0 y tamaño) se inyecta en un iframe `sandbox='allow-scripts'` **sin `allow-same-origin`**. El informe vuelve por `postMessage` validando `event.source` y un nonce (mismo protocolo que el Playground, sección 4.4). Sin peticiones de red.
- **Configuración:** conjuntos de reglas (`wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`, `best-practice`), ancho del viewport, esquema claro/oscuro (afecta al contraste) y *locale* de axe en español ⚠️.
- **Resultados:**
  - Agrupados por impacto (crítico, grave, moderado, leve) con regla, descripción, **cómo corregir** y enlace a la documentación.
  - Elementos afectados con fragmento de código y **resaltado en el preview**; búsqueda aproximada de la línea en la entrada (aproximada, porque axe devuelve selectores).
  - Recuento de reglas superadas, **«a revisar manualmente»** (*incomplete*) y no aplicables; **no hay «puntuación» inventada**.
  - Lista breve de comprobaciones manuales que axe no cubre (orden de foco, uso solo con teclado, textos alternativos con sentido).
- **Exportar:** informe en JSON, Markdown y HTML.
- **Integración:** botón «Auditar» en las salidas HTML de Table Builder, Layout y Meta Tags, que envía el código mediante *handoff*.
- **Tests:** *fixtures* con infracciones conocidas (falta de `alt`, contraste bajo, etiqueta de formulario ausente, encabezados desordenados) que deben producir los identificadores de regla esperados; e2e de aislamiento (un script del usuario **no** puede leer IndexedDB ni el DOM de la app) y de red vacía.

### 30.10 Hoja de ruta, calidad y riesgos de la Ampliación II

| Etapa | Contenido | Criterio de salida |
| --- | --- | --- |
| 9 — Utilidades diarias | `color-converter`, `encoders`, `css-reset` | Vectores de referencia correctos; regex con tiempo límite verificado; `neverPersist` comprobado en e2e |
| 10 — Movimiento y layout moderno | `transitions`, `container-queries` | Salida Tailwind compilada de verdad; avisos de compatibilidad con `CSS.supports` |
| 11 — Imágenes y auditoría | `image-optimizer`, `a11y-audit` | Códecs bajo demanda con aviso de peso; aislamiento del auditor verificado; chunks fuera del precache |

- **DoD:** se aplican las secciones 21 y 29.3, más: pestañas o modos independientes con estado propio, y **degradación controlada** cuando una API del navegador no exista (`EyeDropper`, `animation-timeline`, AVIF).
- **Pruebas específicas:** comparación de resultados de color con una implementación de referencia, fuzzing ligero de la gramática de `color-mix`/`color()`, *fixtures* de imágenes con orientación EXIF y perfiles ICC, y *golden files* del informe de axe.

| Riesgo | Mitigación |
| --- | --- |
| Peso de los códecs WASM y de `axe-core` | Carga bajo demanda con aviso, fuera del precache, presupuestos documentados |
| Compatibilidad desigual de `@scope`, `animation-timeline`, `style()` y AVIF | Detección con `CSS.supports`/capacidades del navegador, salida con respaldo y avisos |
| MD5 y hashes débiles pueden inducir a error | Etiquetado «inseguro», explicación visible y SHA-256 como opción por defecto |
| Regex catastrófica bloquea la pestaña | Worker con límite de tiempo y `terminate()` |
| Licencia de `axe-core` (MPL-2.0) y de los códecs | Revisión en el spike de la Etapa 11; atribución en `/about`; sin modificar el código fuente de terceros |
| El catálogo (38 herramientas) crece más que la capacidad de mantenerlo | Etapas incrementales, `pnpm new:tool`, librerías compartidas y DoD estricto |

## 31. HTML Cleaner & Converter Kit

**Ruta:** `/tools/html-cleaner` · **id:** `html-cleaner` · **Categoría:** `html` · **Etapa:** 7 (se añade al alcance de la Etapa 7 de la sección 29.1; catálogo total: **39 herramientas**) · **Móvil:** usable · **Compartir enlace:** solo opciones (nunca la entrada)

Se aplican todas las reglas anteriores (privacidad, `ToolLogic`, DoD de las secciones 21 y 29.3, `neverPersist`). Donde hay conflicto, prevalece esta sección.

### 31.1 Propósito, alcance y decisiones

Recibe HTML «sucio» (scraping, editores WYSIWYG, Microsoft Word, Google Docs, correos electrónicos), lo **sanea**, lo **normaliza** y lo exporta como **HTML limpio**, **Markdown** (`.md`) o **texto plano** (`.txt`).

Decisiones y ajustes respecto al planteamiento inicial:

- **Extracción desde URL: fuera de la v1.** Un navegador no puede descargar páginas ajenas por las restricciones de CORS, y la única vía sería un *proxy* de terceros, que rompe la promesa de privacidad («sin backend, sin peticiones a terceros», sección 16.5). Alternativas que sí se ofrecen: pegar el código fuente, **pegar contenido copiado de una página renderizada** (el portapapeles aporta `text/html`) y cargar un archivo `.html`/`.htm`. Queda como decisión a confirmar (31.9) una futura opción *opt-in* con *proxy* configurado por el usuario.
- **Motor basado en el DOM del navegador** (`DOMParser`), no en un analizador independiente: permite `querySelectorAll` para los selectores del usuario y reutiliza el mismo análisis sintáctico que el navegador. Consecuencia: **no se ejecuta en Worker** (el DOM no existe allí). Es una **excepción documentada** al punto 12 de la DoD (29.3); se compensa con procesado **troceado** (cede el hilo entre fases y lotes de nodos), barra de progreso, cancelación y límite de entrada de 2 MB.
- **Tests de esta herramienta con `jsdom`** (⚠️ verificar) y un corpus de *fixtures*; la seguridad se valida además en el navegador real con Playwright (31.8).
- **Reutilización:** el limpiador de pegados de Lorem (24.4) pasa a usar esta misma canalización con el preajuste `pegado-mínimo` (`lib/html/`), sin duplicar código.
- **Dependencias nuevas** (⚠️ verificar versión, licencia y tamaño): `turndown` (Markdown) y `dompurify` (segunda capa de seguridad). Chunk diferido con presupuesto ≤ 90 KB gzip; atribuciones en `/about`.

### 31.2 Arquitectura del pipeline

Cuatro fases **secuenciales e independientes**. Cada una es una función pura sobre el árbol y sus opciones, devuelve su **informe** y puede ejecutarse o detenerse por separado (la UI permite ver el resultado intermedio de cada fase):

```ts
type PhaseResult = { report: PhaseReport; warnings: Warning[] };
type Phase<O> = (doc: Document, options: O, ctx: PipelineContext) => PhaseResult;

// 1 ingest(raw | file | clipboard) -> Document
// 2 sanitize(doc, SanitizeOptions)  -> elimina código peligroso y etiquetas no estructurales
// 3 normalize(doc, NormalizeOptions) -> atributos, estilos en línea, nodos vacíos, estructura
// 4 serialize(doc, SerializeOptions) -> html | markdown | text
```

- **Informe acumulado:** recuentos por categoría (scripts, estilos, atributos, comentarios, nodos vacíos, píxeles de seguimiento, parámetros de seguimiento eliminados…), reducción de tamaño (bytes y %), avisos y histograma de etiquetas antes y después.
- **Determinismo e idempotencia:** misma entrada y opciones, misma salida; `limpiar(limpiar(x))` es igual a `limpiar(x)`.
- **Actualización:** automática con *debounce* (300 ms) hasta 200 KB; por encima, ejecución manual.
- **Preajustes** (conjuntos de opciones): **Word**, **Google Docs**, **Correo (newsletter)**, **Scraping / artículo**, **Editor WYSIWYG**, **Mínimo seguro** (solo fase 2 obligatoria), **Estricto semántico** y **Personalizado**. Se **detecta la fuente por huellas** (`docs-internal-guid`, `MsoNormal`, `mso-`, `urn:schemas-microsoft-com:office`, `<meta name='Generator' content='Microsoft Word'>`, `gmail_quote`) y se **sugiere** el preajuste sin aplicarlo automáticamente.

### 31.3 Fase 1 — Ingesta

- **Pegado de código** en un editor (Monaco diferido o `<textarea>` en móvil).
- **Pegado enriquecido:** un botón/zona «Pegar contenido copiado» lee el portapapeles (`text/html` y, como respaldo, `text/plain`) para el caso Word/Docs/web.
- **Archivos:** `.html`, `.htm`, `.xhtml`, con `FileDropZone` (arrastrar o seleccionar, ≤ 2 MB). **Codificación:** BOM → `<meta charset>` → UTF-8, con selector manual (por ejemplo `windows-1252`) usando `TextDecoder`.
- **Opcional (hito 2 de la Etapa 7):** archivos `.eml` extrayendo la parte `text/html` (MIME con *quoted-printable* y *base64*), sin adjuntos.
- **Análisis:** `DOMParser` en modo `text/html`, que no ejecuta scripts ni carga recursos. Se conserva el HTML original para el *diff*. Si el fragmento está mal formado, se informa de que **el analizador lo ha corregido**.
- **Contexto:** `baseUrl` opcional para convertir URLs relativas en absolutas (útil con contenido extraído de una web).

### 31.4 Fase 2 — Saneamiento (*sanitization*)

Dos capas con propósitos distintos:

**Capa A — Seguridad (siempre activa, no desactivable).** Elimina o neutraliza:

- `<script>`, `<noscript>`, `<iframe>`, `<frame>`, `<frameset>`, `<object>`, `<embed>`, `<applet>`, `<base>`, `<template>`, `<link>` ejecutables o de importación y `<meta http-equiv='refresh'>`.
- Atributos de eventos `on*` y atributos `srcdoc`.
- URLs con esquema `javascript:`, `vbscript:` o `data:` (salvo `data:image/png|jpeg|gif|webp` en `img[src]`) en `href`, `src`, `srcset`, `action`, `formaction`, `xlink:href` y `poster`.
- Contenido activo de `<svg>` y `<math>` (`script`, `foreignObject`, `use` externo, animaciones que modifican `href`).
- **Lista blanca estricta** de etiquetas y atributos para la salida, en lugar de lista negra: lo que no está permitido se elimina (conservando su texto cuando proceda).

**Defensa en profundidad:** la salida HTML se pasa por **`DOMPurify`** con una configuración equivalente a la lista blanca como **segunda red de seguridad** (si procesa más de 2 MB se omite el preview y se avisa). Si `DOMPurify` elimina algo que la capa A no había quitado, se registra un **aviso de seguridad** (señal de posible fallo en la capa A). Además, un **control de estabilidad** (serializar → volver a analizar → serializar) detecta posibles *mutation XSS*: si el resultado no es estable, se vuelve a limpiar y se avisa.

**Capa B — Ruido estructural (configurable por preajuste).**

| Grupo | Opciones |
| --- | --- |
| Cabecera y metadatos | Eliminar `<head>`, `<title>`, `<meta>`, `<link>`; conservar el título si se exporta a Markdown con *frontmatter* |
| Estilos | Eliminar `<style>` y hojas enlazadas |
| Comentarios | Eliminar comentarios, incluidos los **condicionales de Office** (`<!--[if mso]>`, `<![if !supportLists]>`) y los de bloque de WordPress (`<!-- wp:paragraph -->`) |
| Etiquetas de Office | Eliminar `<o:p>`, `<w:*>`, `<v:*>`, bloques `<xml>` |
| Presentación obsoleta | Eliminar `<font>`, `<center>`, `<marquee>`, `<blink>` conservando su contenido |
| Formularios | Quitar `<form>`, `<input>`, `<button>`, `<select>`, `<textarea>` (por defecto en scraping y correo) |
| Elementos ocultos | Quitar nodos con `hidden`, `display:none`, `visibility:hidden` en estilo en línea |
| Seguimiento | Quitar **píxeles de seguimiento** (`img` de 1×1 o con dimensiones 0, o de dominios típicos de *tracking*) |
| Boilerplate de página | Quitar `nav`, `footer`, `aside`, `header`, anuncios y comentarios; **«Extraer contenido principal»**: usa `<main>`/`<article>` si existen o una heurística de densidad de texto y de enlaces, con vista previa del nodo elegido y control manual |
| Selectores del usuario | **«Mantener solo»** (un selector CSS) y **«Eliminar elementos que coincidan»** (lista de selectores), con validación y recuento de coincidencias |

### 31.5 Fase 3 — Normalización del DOM

**Atributos (lista blanca por etiqueta).** Se conservan solo los útiles: globales `lang`, `dir`, `title`; `a[href]` (con `target`/`rel` gestionados); `img[src|alt|width|height|srcset|sizes]`; tablas `colspan`, `rowspan`, `scope`, `headers`; `ol[start|reversed|type]`, `li[value]`, `blockquote[cite]`, `time[datetime]`, `abbr[title]`, `code[class='language-*']`. Opciones: `id` (quitar o conservar), `class` (quitar todas, conservar, o **quitar solo las de Office** `Mso*`), `data-*` (se quitan por defecto), `aria-*` y `role` (se conservan por defecto por accesibilidad). Se eliminan atributos de presentación obsoletos (`align`, `bgcolor`, `valign`, `border`, `cellpadding`, `cellspacing`, `width` en tablas…).

**Estilos en línea.** Por defecto se eliminan todos, pero antes se pueden **convertir en semántica** (opción activada en Word/Docs):

| Estilo | Resultado |
| --- | --- |
| `font-weight: bold \| 700` | `<strong>` |
| `font-style: italic` | `<em>` |
| `text-decoration: underline` | `<u>` (opcional) |
| `text-decoration: line-through` | `<s>` |
| `vertical-align: super \| sub` | `<sup>` / `<sub>` |

**Casos específicos de origen:**

- **Google Docs:** desenvolver el `<b style='font-weight:normal' id='docs-internal-guid-…'>` que envuelve todo el contenido; quitar `<p>` internos de los `<li>`; reconstruir listas anidadas.
- **Word:** convertir `MsoNormal` y similares en `<p>`; **reconstruir listas reales** (`<ul>`/`<ol>`) a partir de párrafos con `MsoListParagraph`, `mso-list` o viñetas/numeración escritas como texto, usando el nivel indicado; retirar `<o:p>&nbsp;</o:p>`.
- **Correo:** **desmaquetar tablas de maquetación** (sin `<th>`, anidadas, con `role='presentation'` o sin datos tabulares) convirtiéndolas en bloques; conservar las tablas de datos. Quitar `gmail_quote` o dejarlo como `blockquote` según opción.

**Enlaces e imágenes:**

- Quitar `<a>` sin `href` o con `href` vacío conservando el texto; añadir `rel='noopener noreferrer'` si `target='_blank'` (o quitar `target`).
- **Quitar parámetros de seguimiento** (`utm_*`, `fbclid`, `gclid`, `mc_cid`, `mc_eid`…) y **desenvolver redirecciones** conocidas (por ejemplo `google.com/url?q=…` o *Safe Links* de Outlook) recuperando la URL original.
- Aplicar `baseUrl` a rutas relativas. Las imágenes `data:` en Base64 se conservan, se eliminan o se avisa según tamaño (umbral configurable).

**Texto y espacios.** Entidades normalizadas; `&nbsp;` → espacio normal (opción, con excepción entre número y unidad si se desea); espacios colapsados fuera de `pre`, `code` y `textarea`; **caracteres invisibles** eliminados (reutiliza `lib/text`, 24.4); comillas tipográficas → rectas (opcional); `<br><br>` → nuevo párrafo (opción) y `<br>` finales eliminados.

**Nodos vacíos y estructura:**

- Eliminación **recursiva** de inline vacíos (`span`, `b`, `i`, `u`, `a`, `font`) y de bloques vacíos o con solo `&nbsp;` (`p`, `div`, `li`, `h1`–`h6`), conservando los vacíos significativos (`td`, `th`, `img`, `br`, `hr`).
- `span` sin atributos desenvueltos; inline idénticos adyacentes **fusionados** (`<b>a</b><b>b</b>` → `<b>ab</b>`); `div` con solo contenido en línea → `<p>` (o desenvolver `div` según opción); `<b>`→`<strong>` y `<i>`→`<em>` (opción).
- **Encabezados:** detección opcional de «falsos títulos» (`<p><strong>…</strong></p>` o `font-size` grande) → `<h2>` (desactivada por defecto), **desplazamiento de nivel** (por ejemplo h1→h2) y **normalización de la jerarquía** para no saltar niveles.

### 31.6 Fase 4 — Serialización y exportación

Opciones comunes: **fin de línea** LF o CRLF, descarga con nombre y extensión (`.html`, `.md`, `.txt`), copia al portapapeles y contador de líneas, caracteres y palabras.

**HTML limpio.**

- Formato: *pretty-print* (sangría 2/4) o minificado; solo `<body>` (por defecto) o documento completo con `<!doctype html>`, `lang` y `<meta charset>`.
- Escapado mínimo y consistente (`&amp; &lt; &gt; &quot;`), comillas dobles en atributos, orden estable de atributos, elementos vacíos como `<br>` o `<br />` según opción.
- Resaltado con `highlight.js/core` (lenguaje `xml`).

**Markdown** (motor `turndown` con reglas propias ⚠️ verificar):

- Opciones: encabezados ATX o setext; viñetas `-` o `*`; énfasis `*` o `_`; bloques de código con \`\`\` o \~\~\~ y lenguaje tomado de `language-*`; enlaces en línea o por referencia; salto de línea con dos espacios o con barra invertida; `hr` como `---`; **escapado** de caracteres especiales de Markdown en el texto.
- **GFM:** tablas, listas de tareas (`- [ ]`), tachado y *autolinks*.
- **Elementos sin equivalente:** política configurable (**mantener como HTML**, **descartar** o **solo texto**). Las **tablas complejas** (con `colspan`/`rowspan` o bloques dentro de celdas) no caben en GFM: se mantienen como tabla HTML o se aplanan, y se registra un aviso.
- **Frontmatter YAML** opcional (`title` tomado de `<title>` o del primer `h1`, `source`, `date`).
- Imágenes con `![alt](src 'title')`; aviso si falta `alt`.

**Texto plano:**

- Bloques separados por una línea en blanco; `<br>` como salto; `<pre>` preservado literalmente.
- Listas con ` -  ` o `•` y numeradas con sangría por nivel; citas con prefijo ` >  ` (opción).
- **Tablas:** columnas separadas por tabuladores o alineadas en ASCII.
- **Enlaces:** `texto (url)`, solo texto o **notas al pie** numeradas `[1]` al final; imágenes como texto alternativo o eliminadas.
- Encabezados en texto normal, subrayados con `=`/`-` o en mayúsculas; ajuste de línea (sin ajuste, 72 u 80 columnas) y compactación de líneas en blanco; entidades decodificadas y espacios invisibles normalizados.

### 31.7 Interfaz y estado

- **Distribución:** Entrada | Opciones e informe | Salida (en móvil, pestañas). Pestañas de salida: **HTML**, **Markdown**, **Texto**, **Vista previa**, **Diferencias** (original frente a resultado con `SplitDiffView`/Monaco diferido) e **Informe**.
- **Vista previa:** `<iframe sandbox=''>` (sin scripts, sin formularios, sin ventanas emergentes) con `srcdoc`. A diferencia del Playground, aquí el contenido es **nuestro HTML ya saneado** y no código a ejecutar, así que el propio `srcdoc` incluye una política CSP restrictiva por `<meta>` (`default-src 'none'; img-src data:; style-src 'unsafe-inline'`) y el atributo `referrerpolicy='no-referrer'`. **Las imágenes remotas no se cargan por defecto** (evita activar píxeles de seguimiento); un interruptor explícito lo permite, avisando de que se harán peticiones externas.
- **Informe:** recuentos por categoría y fase, reducción de tamaño, histograma de etiquetas antes y después, avisos (HTML corregido por el analizador, tablas complejas en Markdown, imágenes Base64 pesadas, inestabilidad de serialización, aviso de seguridad de `DOMPurify`), con enlaces para saltar al fragmento afectado en el *diff*.
- **Estado (`HtmlCleanerState`):** `input` (transitorio y en `neverPersist`, porque el contenido pegado de un correo o documento puede incluir datos personales; se puede activar su persistencia en Configuración), `inputMeta { source, filename, encoding }`, `preset`, `sanitize { … }`, `normalize { … }`, `output { format, html, markdown, text }`, `baseUrl`, `stopAtPhase`.
- **Compartir enlace:** solo el preajuste y las opciones, nunca la entrada.
- **Teclado y accesibilidad:** atajos para pegar, copiar la salida y cambiar de pestaña; resultados anunciados en una región `aria-live` («Limpieza completada: 38 % menos»); sin dependencia del arrastre.

### 31.8 Seguridad, rendimiento y pruebas

- **Nunca `v-html`** ni `innerHTML` con la entrada o la salida; el texto se muestra en editores o como texto, y el preview solo en el iframe descrito.
- **Rendimiento:** límite de 2 MB; procesado troceado con cesión de hilo entre fases y lotes de nodos; objetivo de **sin tareas largas > 200 ms** en un documento de 2 MB; cancelación inmediata.
- **Corpus de pruebas (*fixtures*):** Word (Windows y Mac), Google Docs (listas anidadas, tablas), correos de Gmail y Outlook (tablas de maquetación, *Safe Links*), exportaciones de Notion, WordPress clásico y Gutenberg, y artículos de Medium/Substack guardados.
- **Seguridad:** corpus de **XSS** (subconjunto de OWASP y vectores de *mutation XSS* con `svg`, `math`, `style` y `noscript`) que debe producir **cero contenido ejecutable**; test e2e en Chromium, Firefox y WebKit que carga la salida en un iframe y verifica que no se ejecuta nada ni sale ninguna petición de red.
- **Propiedades:** idempotencia; **conservación del texto visible** (salvo elementos eliminados explícitamente) con *property-based testing*; la salida siempre se analiza sin errores.
- **Markdown:** *golden files* por preajuste y comprobación de que al volver a convertir Markdown a HTML en el test el texto coincide.
- **E2E:** pegado real con `text/html` desde el portapapeles (Playwright), carga de archivos con distintas codificaciones, descargas con nombre y extensión correctos.

### 31.9 Integraciones, riesgos y decisiones por confirmar

- **Integraciones (*handoff*, sección 15):** «Enviar a BEM», «Auditar accesibilidad» (30.9) y «Importar tabla» en Table Builder (una tabla HTML limpia se convierte en filas y columnas editables); el limpiador de Lorem comparte la canalización.

| Riesgo | Mitigación |
| --- | --- |
| Un fallo del saneamiento permite XSS | Lista blanca, `DOMPurify` como segunda capa, control de estabilidad, corpus de XSS en CI y e2e en tres motores |
| Pérdida de contenido por limpieza excesiva | Informe y *diff* visibles, opciones por fase, conservación de texto verificada por propiedad |
| Reconstrucción de listas de Word imprecisa | *Fixtures* reales de Word, avisos por nivel inconsistente, opción de desactivarla |
| Markdown con tablas o HTML sin equivalente | Política configurable y avisos explícitos |
| Rendimiento con documentos grandes sin Worker | Límite de 2 MB, procesado troceado, cancelación, prueba de rendimiento en CI |
| Peticiones accidentales desde el preview | `sandbox` vacío, CSP en el `srcdoc`, imágenes remotas desactivadas por defecto |

**Decisiones que conviene confirmar:**

1. **Extracción desde URL:** se deja fuera de la v1 por CORS y privacidad. ¿Prefieres aplazarla, o una opción *opt-in* con un *proxy* configurado por el usuario?
2. **Soporte de `.eml`:** ¿hito de la Etapa 7 o fuera de alcance?
3. **`DOMPurify` como segunda capa:** añade una dependencia (≈ 20 KB gzip ⚠️); ¿la aceptas o prefieres solo la lista blanca propia?
4. **Persistencia de la entrada:** desactivada por defecto por contener posibles datos personales; ¿la quieres activada por defecto como en el resto de herramientas?

## 32. Kit integrador 1: CSS Starter Kit (plantilla CSS)

**Ruta:** `/tools/starter-kit` · **id:** `starter-kit` · **Categoría:** `kits` (nueva) · **Etapa:** 12 · **Móvil:** usable (asistente por pasos) · **Compartir enlace:** solo configuración (sin contribuciones)

Se aplican todas las reglas anteriores. Este kit y el de la sección 33 elevan el catálogo a **41 herramientas** y son los primeros que **consumen** el resultado de las demás en lugar de generar un único fragmento.

### 32.1 Propósito y principios

Genera una **plantilla CSS completa y lista para usar** (reset, tokens, tipografía, layout, componentes, utilidades, movimiento, tema oscuro y página de demostración) **ensamblando lo que el usuario ya ha diseñado con el resto de herramientas**.

- **Sin duplicar lógica:** el kit no reimplementa generadores; solo compone contribuciones de otras herramientas y añade el «pegamento» (orden de capas, nombres, colisiones, demo y revisión).
- **Todo es sustituible:** cada pieza puede venir de una herramienta, de un preajuste incluido o desactivarse.
- **Resultado revisable y verificable:** nada se exporta sin pasar por un informe de calidad (32.7).
- **Privacidad y offline:** todo local, sin peticiones de red.

### 32.2 Cómo colaboran las herramientas: contribuciones y proyecto activo

Tres mecanismos complementarios, que amplían el *handoff* de la sección 15:

1. **Proyecto de diseño activo:** un contenedor persistente (`designProjects` en IndexedDB) con nombre, prefijo, puntos de ruptura y las contribuciones recibidas. El **chip «Proyecto: …»** de la cabecera permite crear, cambiar, duplicar y eliminar proyectos. Los proyectos se exportan e importan como `.frontkit-project.json` y entran en el backup.
2. **«Añadir al proyecto»:** botón en la barra de `ToolWorkspace` (solo visible si hay proyecto activo y la herramienta declara contribuciones). Guarda una **instantánea** de la salida y del estado de la herramienta en una *ranura* (por ejemplo, las sombras actuales como `--shadow-*`).
3. **Enlace vivo (opcional):** una ranura puede quedar **vinculada al último estado guardado** de la herramienta en lugar de a una instantánea, y se refresca al abrir el Starter Kit (con indicador «desactualizado» y botón «Actualizar»). Por defecto se usan instantáneas, que son reproducibles.

**Contrato de contribución** (nuevo campo opcional en `ToolLogic<S>`):

```ts
type ContributionKind =
  | 'reset' | 'tokens' | 'typography' | 'fonts' | 'effects' | 'motion'
  | 'layout' | 'component' | 'background' | 'shape' | 'icons' | 'head' | 'breakpoints';

interface Contribution {
  id: string;                    // estable: 'shadow:elevation-2'
  kind: ContributionKind;
  layer: 'reset' | 'tokens' | 'base' | 'layout' | 'components' | 'utilities' | 'themes';
  css: string;                   // CSS nativo
  tailwind?: string;             // @theme / @layer base|components
  scss?: string;
  tokens?: DtcgFragment;         // fragmento W3C Design Tokens
  provides: string[];            // custom properties o clases que define
  requires: string[];            // lo que necesita (p. ej. '--color-primary')
  source: { tool: string; stateHash: string; at: number };
}

// En ToolLogic<S>: contribution?: (state: S, ctx: ProjectContext) => Contribution[];
```

- Las contribuciones se validan con valibot y se rechazan si hay inyección evidente (`</style>`, `@import` externo, `url()` remoto): **nada de red**.
- `provides`/`requires` permiten **resolver dependencias** (por ejemplo, un componente que requiere `--color-primary`) y detectar huecos.
- El registro suma `contributes?: ContributionKind[]` a `ToolDefinition` y la categoría `kits`.

**Matriz de colaboración:**

| Herramienta | Ranura / tipo | Qué aporta a la plantilla |
| --- | --- | --- |
| `css-reset` (30.8) | `reset` | Hoja de reinicio ya seleccionada |
| `tokens` (10), `palette` (9), `color-converter` (30.3) | `tokens` | Colores claro/oscuro, espaciado, radios, sombras; escalas tonales (la herramienta de conversión no contribuye, solo normaliza valores) |
| `type-scale` (25.2), `fluid-type` (25.1) | `typography` | Escala y `clamp()` por paso |
| `font-pairing` (25.3) | `fonts` | Variables `--font-*`, etiquetas `<link>` (o `@fontsource`) para el demo |
| `shadow`, `border`, `gradient` | `effects` | `--shadow-*`, `--radius-*`, `--gradient-*` |
| `transform`, `filter`, `blob`, `clip-path` | `shape` / `effects` | Clases de utilidad nombradas (`.u-shape-blob-1`, `.u-clip-arrow`) |
| `backgrounds` (26.3) | `background` | Patrones y malla como utilidades `.u-bg-*` |
| `animation`, `transitions` (30.6) | `motion` | `@keyframes`, `--transition-*`, variante `prefers-reduced-motion` |
| `layout` (8), `container-queries` (30.7), `stacking` (28.4) | `layout` / `component` | Patrones de maquetación nombrados, reglas `@container`, escala de `z-index` sugerida |
| `responsive-kit` (33) | `breakpoints`, `layout` | Puntos de ruptura del proyecto y reglas responsive por región |
| `table-builder` (27.5) | `component` | CSS de tablas accesibles y sus modos responsivos |
| `svg-sprite` (27.2) | `icons` | Referencia al sprite y clase `.icon` con `currentColor` |
| `favicon` (27.3), `meta-tags` (27.4) | `head` | Etiquetas `<head>` que se incluyen en la página de demostración |

**Herramientas que actúan sobre el resultado** (no contribuyen, **procesan** la plantilla final): `css-minifier` (versión `.min.css`), `bem` y `smacss` (reorganización opcional), `css-converter` (variante SCSS o Tailwind), `a11y-audit` (auditoría de la demo) y `html-cleaner` (no interviene).

### 32.3 Arquitectura de la plantilla

**Orden de capas** (declarado **una sola vez** al inicio y alineado con SMACSS, 28.3):

```css
@layer reset, tokens, base, layout, components, utilities, themes;
```

| Capa | Contenido | Equivalencia SMACSS |
| --- | --- | --- |
| `reset` | Reinicio | Base |
| `tokens` | Variables de diseño (`:root`, `[data-theme='dark']`) | Theme / Base |
| `base` | Estilos de elementos (tipografía, enlaces, formularios básicos, `:focus-visible`) | Base |
| `layout` | Contenedor, rejilla, patrones de página, puntos de ruptura | Layout |
| `components` | Botón, tarjeta, formulario, alerta, etc. (BEM) | Module + State |
| `utilities` | Utilidades `.u-*` mínimas | State / Layout |
| `themes` | Variantes de tema (`[data-theme]`) | Theme |

Las utilidades **sin capa** ganarían a todo lo que está en capas; por eso las utilidades **se declaran dentro de `utilities`** y solo se permite `!important` en reglas de accesibilidad (`.u-visually-hidden`, `prefers-reduced-motion`).

**Estructura del paquete exportado:**

```text
mi-proyecto/
├── css/
│   ├── main.css                 # orden de capas + @import con layer()
│   ├── 00-reset.css
│   ├── 01-tokens.css            # :root y [data-theme='dark']
│   ├── 02-base.css
│   ├── 03-layout.css
│   ├── 04-components/ (button.css, card.css, form.css, …)
│   ├── 05-utilities.css
│   ├── 06-themes.css
│   ├── styles.css               # bundle sin @import (recomendado en producción)
│   └── styles.min.css
├── tailwind/theme.css           # alternativa @theme + @layer base/components
├── scss/ (_tokens.scss, _mixins.scss, main.scss)
├── tokens.json                  # W3C Design Tokens
├── index.html                   # página de demostración (guía de estilo)
└── README.md                    # uso, capas, créditos de herramientas, decisiones
```

- **`@import` en producción** genera cascadas de peticiones: el paquete incluye `main.css` (modular, para desarrollo) y `styles.css` **ya empaquetado**; el README lo explica.
- **Objetivos (`target`):** `css` (por defecto), `scss` (parciales con `&__elemento` y mixins de breakpoints) y `tailwind4` (`@theme` + `@layer base` y `@layer components`). Los objetivos se obtienen por el motor de `css-converter` (28.1) y `lib/tailwind` y su cobertura se informa en la revisión.
- **Nomenclatura:** `prefix` configurable (vacío por defecto), variables `--{prefix}-color-primary`, componentes en **BEM** (`.btn`, `.btn--primary`, `.card__title`), utilidades `.u-*`, estados `.is-*`/`.has-*`.
- **Anidamiento nativo:** opción desactivada por defecto (con aviso de compatibilidad y de que no admite `&__x`, 28.1).

### 32.4 Flujo del asistente (8 pasos)

Cada paso muestra el estado de sus ranuras: **«De Sombras (actualizado)»**, **«De Sombras (desactualizado)»**, **«Preajuste»**, **«Desactivado»** o **«Falta»**, con enlace para abrir la herramienta de origen y volver.

1. **Proyecto:** nombre, prefijo, arquitectura (`capas` por defecto, `smacss` o `mínima`), objetivo, idioma de la demo, soporte de modo oscuro (sí/no/solo sistema).
2. **Fundamentos:** reset (de `css-reset` o preajuste) y **tokens** (de `tokens`/`palette`, con contraste evaluado en vivo).
3. **Tipografía:** de `type-scale`/`fluid-type` y `font-pairing`; vista previa con el UI Kit.
4. **Layout y breakpoints:** contenedor, rejilla, patrones de `layout`, puntos de ruptura (de `responsive-kit` o preajuste Tailwind/Bootstrap/Material).
5. **Componentes:** selección de recetas (32.5) y de efectos (`shadow`, `border`, `gradient`) que se mapean a variantes.
6. **Movimiento y fondos:** `transitions`, `animation`, `backgrounds`, formas; con `prefers-reduced-motion` incluido siempre.
7. **Demo y revisión:** generación de `index.html` y del informe de calidad.
8. **Exportar:** ZIP, copiar archivo por archivo, descarga de `styles.css`/`styles.min.css`, o «Enviar a…» BEM, SMACSS, Minificador.

### 32.5 Recetas de componentes (BEM, accesibles y basadas en tokens)

Las recetas están **redactadas desde cero para FrontKit (MIT)**, sin reproducir librerías de terceros. Reglas comunes a todas:

- **Solo tokens, nunca valores literales:** cada receta declara `requires` (por ejemplo `--color-primary`, `--radius-md`, `--shadow-sm`); si falta uno, el asistente lo señala y propone el valor por defecto del preajuste.
- **Estados completos:** `:hover` (solo bajo `@media (hover: hover)`), `:focus-visible`, `:active`, `[disabled]`/`[aria-disabled='true']`, y `[aria-invalid='true']` en formularios.
- **Accesibilidad:** objetivos táctiles ≥ 24×24 px (WCAG 2.2) con recomendación de 44 px en acciones principales; foco visible con contraste suficiente; soporte de `@media (forced-colors: active)` y de `prefers-reduced-motion`; el modo oscuro se obtiene **solo cambiando tokens**.
- **Variantes controlables:** tamaño (`--sm`, `--lg`), énfasis (`--primary`, `--secondary`, `--outline`, `--ghost`, `--danger`) y las **elevaciones/radios/bordes** que el usuario trajo de `shadow`, `border` y `gradient`.

| Receta | Elementos y variantes | Notas de accesibilidad |
| --- | --- | --- |
| Botón | `.btn`, `--primary/--secondary/--outline/--ghost/--danger`, `--sm/--lg`, `--icon`, estado de carga | `<button>` nativo; contraste del texto sobre cada variante comprobado |
| Tarjeta | `.card`, `__media`, `__body`, `__title`, `__actions`, `--horizontal`, `--interactive` | Tarjeta interactiva con un único enlace «estirado» |
| Formulario | `.field`, `__label`, `__control`, `__hint`, `__error`, `.check`, `.switch` | `label` asociado, error enlazado con `aria-describedby`, estilos en `[aria-invalid]` |
| Alerta | `.alert`, `--info/--success/--warning/--danger` | Icono más texto, nunca solo color |
| Insignia | `.badge`, variantes semánticas | Contraste del texto garantizado |
| Navegación | `.nav`, `__list`, `__link`, `[aria-current='page']`, `.skip-link` | Enlace de salto y estado actual visible |
| Tabla | `.table`, `--striped`, `--compact`, `--responsive` | Reutiliza la salida de `table-builder` |
| Diálogo | `.dialog` sobre `<dialog>`, `::backdrop` | Foco gestionado por el elemento nativo |
| Pestañas | `.tabs`, `__tab`, `__panel` | Estilos para `role='tablist'`; el comportamiento JS no se incluye |
| Acordeón | `.accordion` sobre `<details>`/`<summary>` | Sin JavaScript |

### 32.6 Utilidades mínimas (opcional, con *tree-shaking* por selección)

Solo se genera lo que el usuario marca y **solo con los pasos de escala usados**:

- Espaciado `.u-m*`, `.u-p*`, `.u-gap-*` a partir de la escala de tokens.
- Visualización y alineación: `.u-hidden`, `.u-flex`, `.u-grid`, `.u-text-center`, `.u-truncate`, `.u-line-clamp-2`.
- Patrones de layout: `.u-container`, `.u-stack` (separación vertical con `gap`), `.u-cluster`, `.u-aspect-16-9`.
- Accesibilidad: `.u-visually-hidden`, `.u-skip-link`.
- Formas y fondos traídos de `blob`, `clip-path` y `backgrounds` (`.u-shape-*`, `.u-bg-*`).
- No se compite con Tailwind: con objetivo `tailwind4` **no se generan utilidades** (se usan las de Tailwind).

### 32.7 Página de demostración y revisión de calidad

**`index.html` (guía de estilo viva):** muestra paleta, tipografía, escala de espaciado, sombras/radios, cada componente seleccionado en todas sus variantes y estados, ejemplos de layout y de puntos de ruptura, e incorpora el `<head>` de `meta-tags`/`favicon` si existen. Incluye un **conmutador claro/oscuro** (un pequeño script propio que fija `data-theme` y lo recuerda en `localStorage` del *usuario final*, no de FrontKit) y respeta `prefers-color-scheme`.

**Informe de revisión (se ejecuta antes de exportar):**

| Comprobación | Gravedad si falla |
| --- | --- |
| El CSS de cada archivo y del *bundle* se analiza sin errores (`css-tree`) | Error |
| `@layer` con el orden declarado **una sola vez** y todo el CSS dentro de capas | Error |
| Todas las ranuras resueltas (`requires` ⊆ `provides`) | Error |
| Paridad claro/oscuro: cada token de color tiene valor en ambos temas | Error |
| Contraste AA (WCAG 2.1, y APCA si se eligió) de los pares texto/fondo de los componentes | Error / aviso |
| Colisiones: mismas variables o selectores definidos por dos herramientas, indicando la procedencia | Aviso (con elección de cuál prevalece) |
| Especificidad máxima ≤ 0,2,0 fuera de utilidades; sin `!important` salvo accesibilidad | Aviso |
| `:focus-visible` presente en todos los componentes interactivos | Error |
| `prefers-reduced-motion` presente si hay movimiento | Error |
| Tamaño (bruto y estimado gzip con `CompressionStream`) frente a un presupuesto (30 KB gzip por defecto) | Aviso |
| **Auditoría de accesibilidad de la demo** con el motor de `a11y-audit` (30.9), tema claro y oscuro y tres anchos | Error / aviso |
| Resumen de compatibilidad por característica usada (`@layer`, anidamiento, OKLCH, `@container`, `color-mix`) con `CSS.supports` ⚠️ | Informativo |
| Cobertura del objetivo `tailwind4`/`scss` (qué no se pudo convertir) | Aviso |

Cada fallo enlaza con la herramienta o ranura que lo origina («Ajustar en Tokens»).

### 32.8 Estado, persistencia y límites

- **`StarterKitState`:** `project { name, prefix, architecture, target, darkMode, lang }`, `slots: Record<SlotId, { source: 'snapshot' | 'live' | 'preset' | 'off'; contributionIds: string[]; presetId?: string }>`, `components { enabled[], overrides }`, `utilities { enabled[], steps }`, `options { nesting, minify, includeScss, includeTailwind, budgetKb }`, `stopAtStep`.
- **IndexedDB:** nuevo *object store* `designProjects` (`{ id, name, schemaVersion, createdAt, updatedAt, config, contributions, starterKit }`) con **migración de la versión de base de datos** y pruebas de migración; límite de 2 MB por proyecto. La contribución guarda su CSS, de modo que el proyecto es **reproducible aunque cambien las herramientas**.
- **Enlace compartido:** solo `config` y los preajustes elegidos (no las contribuciones, por tamaño); las contribuciones viajan en el `.frontkit-project.json`.
- **Determinismo:** misma configuración y contribuciones producen **exactamente los mismos archivos** (orden estable de reglas, sin marcas de tiempo salvo opción explícita en el README).

### 32.9 Pruebas y DoD del kit

- **Contribuciones:** cada herramienta que contribuye lleva tests de snapshot de sus objetos `Contribution` (CSS válido, `provides`/`requires` correctos).
- **Plantilla:** *golden files* por arquitectura y objetivo; estructura exacta del ZIP; el *bundle* equivale a los módulos importados (se compara el CSS aplanado); la versión minificada equivale a la normal.
- **Propiedades:** idempotencia de la composición, ausencia de colisiones silenciosas y resolución de dependencias independiente del orden de llegada.
- **Calidad visual y a11y:** e2e que abre `index.html` en Chromium, Firefox y WebKit, claro y oscuro, a 375, 768 y 1280 px, y ejecuta `axe` sin infracciones serias; captura de pantalla de referencia (*visual regression*) por preajuste.
- **Tailwind:** compilación real del objetivo `tailwind4` (sección 18.2).
- **Migraciones:** de la versión anterior de la base de datos a la que añade `designProjects`.
- **DoD adicional:** (16) toda herramienta de la matriz 32.2 implementa y prueba `contribution`; (17) ninguna contribución puede introducir recursos remotos; (18) el kit funciona sin conexión.

## 33. Kit integrador 2: Responsive Kit (diseño responsive con media queries)

**Ruta:** `/tools/responsive-kit` · **id:** `responsive-kit` · **Categoría:** `kits` · **Etapa:** 12a · **Móvil:** usable (se recomienda tablet o escritorio) · **Compartir enlace:** configuración y estilos si caben en 8.000 caracteres comprimidos; si no, archivo `.json`

### 33.1 Propósito, alcance y decisiones

Permite **diseñar, convertir y auditar** el comportamiento responsive de una página con **media queries**, a nivel de página y de sistema de puntos de ruptura. Se diferencia de las herramientas existentes:

- `layout` (sección 8) edita el responsive **de un único contenedor** Flex/Grid; `container-queries` (30.7) resuelve el responsive **por componente**. Este kit trabaja a escala de **página** y de **sistema de breakpoints**, y los consume ambos.

Tres modos de trabajo (pestañas) y un asistente opcional:

1. **Breakpoints:** definir el sistema de puntos de ruptura del proyecto.
2. **Diseñar:** maquetar una página por regiones y definir cambios en cada breakpoint con previsualización multi-ancho.
3. **Analizar y convertir:** revisar CSS existente, detectar problemas y convertirlo (por ejemplo, *desktop-first* a *mobile-first*).
4. *(Hito opcional)* **Asistente de breakpoints por contenido.**

Decisiones de diseño:

- **Mobile-first por defecto**, con unidades **`em`/`rem`** en las condiciones para que el zoom y el tamaño de fuente del usuario se respeten. Nota visible en la UI: en una *media query*, `em`/`rem` son relativos al **tamaño de fuente inicial del navegador**, no al `font-size` que declare la página.
- **Las variables CSS no pueden usarse dentro de una condición `@media`** (`@media (min-width: var(--bp-md))` no es válido). Por eso el kit no genera esa forma y ofrece las alternativas de 33.2 (SCSS, `@custom-media`, `@theme` de Tailwind).
- **La previsualización usa `<iframe>` reales**, porque las *media queries* se evalúan contra el viewport del documento y no contra un contenedor. Para ver condiciones que el navegador no permite forzar (`prefers-color-scheme`, `hover`, `print`…) se usa **simulación por reescritura** (33.3).
- **El HTML de las vistas previas siempre lo genera FrontKit** (o pasa por `html-cleaner`); el CSS del usuario nunca ejecuta código.

### 33.2 Modo Breakpoints

- **Estado:** `breakpoints[]` (`id`, `name`, `min`, `unit: 'px' | 'em' | 'rem'`), `strategy` (`mobile-first | desktop-first`), `syntax` (`legacy | range`), `fractionalGap` (para *desktop-first*), y el punto base implícito en 0.
- **Preajustes** ⚠️ verificar valores: Tailwind v4 (`sm 40rem`, `md 48rem`, `lg 64rem`, `xl 80rem`, `2xl 96rem`), Bootstrap 5 (`576`, `768`, `992`, `1200`, `1400` px), clases de ventana de Material (`600`, `840`, `1200`, `1600` px), «Mínimo» (3 puntos) y «Personalizado».
- **Validaciones:** orden ascendente, sin duplicados, separación mínima de 120 px entre puntos, máximo 8, nombres válidos.
- **Sintaxis:** `legacy` (`min-width`/`max-width`) o **rango** (`(40em <= width < 48em)`, ⚠️ verificar soporte). En *desktop-first* se corrige el **hueco fraccionario** (`max-width: 767.98px` o sintaxis de rango) para evitar que un ancho de 767,5 px quede sin estilo.
- **Salidas del sistema:** mapa y *mixin* SCSS (`@include mq(md)`), `@custom-media --md (min-width: 48em);` (requiere PostCSS ⚠️), bloque `@theme { --breakpoint-md: 48rem; }` de Tailwind v4 ⚠️, JSON DTCG y tabla comentada en CSS.
- **Integración:** los breakpoints se guardan en el **proyecto activo** y los usan `layout`, `container-queries`, `table-builder` y el Starter Kit (sección 32).

### 33.3 Modo Diseñar

**Modelo (lógica pura):**

- `elements[]`: `{ id, tag, className, parentId, content }` (texto, imagen *placeholder* o región).
- `rules`: `Record<elementId, Record<'base' | breakpointId | featureId, Partial<Props>>>`.
- `Props` (lista blanca): `display`, `flexDirection`, `flexWrap`, `justifyContent`, `alignItems`, `gap`, `gridTemplateColumns` (con `TrackDefinition` de la sección 8), `order`, `width`, `maxWidth`, `padding`, `margin`, `fontSize` (con opción de enlazar a `fluid-type`), `textAlign`, `aspectRatio`, `hidden`.
- **Resolución mobile-first:** el valor en un breakpoint es el definido allí o el del más cercano menor. La UI muestra **«definido aquí»** o **«heredado de md»**, con acciones *restablecer a heredado*, *copiar de otro breakpoint* y *aplicar a todos los mayores*.
- **Plantillas de página:** Landing, Artículo/Blog, Panel (*dashboard*), Catálogo de productos y Formulario en varias columnas. Las regiones se pueden añadir, duplicar, reordenar, renombrar y cambiar de etiqueta semántica.
- **Ocultar contenido:** `display: none` lo retira también para las tecnologías de apoyo; se avisa de que no debe usarse para contenido esencial.

**Previsualización multi-ancho:**

- De 1 a 4 *frames* (iframes `sandbox` con `srcdoc`) con anchos **vinculados a los breakpoints** o libres; zoom para ajustar a la pantalla (escala del contenedor, no del viewport del iframe), rotación vertical/horizontal y lista de tamaños de referencia (solo dimensiones, sin marcas) ⚠️.
- **Regla** con marcadores de cada breakpoint, y redimensionado de un frame por arrastre y por **teclado** (flechas ±1 px, Shift ±10 px, `role='separator'`).
- **Etiqueta de estado** por frame: breakpoint activo y **lista de consultas activas**, calculada con una función pura `evaluateMediaQuery(query, entorno)` (ancho, alto, orientación, resolución…), verificada contra el navegador real en los tests.
- **Actualización fluida:** los iframes incluyen un pequeño *puente* propio (con nonce) que sustituye el `<style>` al recibir un mensaje, sin recargar ni perder el scroll; el contenido del usuario no puede ejecutar scripts.
- **Condiciones de tipo (no de ancho):** `prefers-color-scheme: dark`, `prefers-reduced-motion`, `orientation`, `(hover: hover) and (pointer: fine)`, `(pointer: coarse)`, `prefers-contrast: more`, `forced-colors`, `print`, `min-resolution: 2dppx`, `display-mode: standalone`. Cada una se puede **simular** con interruptores: se reescribe la condición a `all` solo en el CSS de la vista previa (`lib/css/media-simulate.ts`, sobre `css-ast`); el CSS exportado conserva la condición real.

**Comprobaciones automáticas de accesibilidad y robustez:** tamaño de fuente inferior a 16 px en el breakpoint base, objetivos táctiles menores de 24 px en `a`/`button`, breakpoints en `px` con aviso de preferir `em`, presencia de `<meta name='viewport' content='width=device-width, initial-scale=1'>` (y aviso si se intenta `maximum-scale=1` o `user-scalable=no`), y contenido oculto en pantallas pequeñas.

**Salidas:**

1. **CSS mobile-first:** estilos base y bloques `@media (min-width: …)` en orden ascendente, seguidos de los bloques de características y, al final, `print`. Opción de **agrupar por breakpoint** o de **colocar junto a cada elemento**.
2. **CSS desktop-first** (alternativa) con `max-width` y corrección de huecos.
3. **SCSS** con `@include mq(md)` y el mapa de breakpoints.
4. **HTML + Tailwind** con prefijos responsive (`flex-col md:flex-row lg:grid lg:grid-cols-3`), apoyado en la tabla de equivalencias de `lib/tailwind` (28.1); lo que no tiene utilidad se emite como variante con propiedad arbitraria (`md:[display:contents]`); las condiciones de tipo se traducen a variantes como `dark:`, `motion-reduce:`, `print:`, `landscape:`, `pointer-coarse:` ⚠️ verificar nombres en la versión fijada.
5. **HTML del andamiaje** con clases BEM.
6. **Contribución** al Starter Kit (`breakpoints` y `layout`).

### 33.4 Modo Analizar y convertir

**Entrada:** CSS pegado o cargado (≤ 1 MB, en Worker con `lib/css-ast`) y, opcionalmente, HTML de muestra para la verificación.

**Análisis (`lib/css/mq-analyze.ts`):**

- **Inventario** de todas las consultas (condición, número de reglas y declaraciones, peso), clasificación de la **estrategia** (mobile-first, desktop-first o mixta) y mezcla de unidades.
- **Álgebra de intervalos** sobre el eje del ancho para detectar **solapamientos**, **huecos** (con tolerancia de 0,02 px) y consultas **contradictorias o muertas** (`min` mayor que `max`).
- **Duplicados equivalentes** una vez normalizado (`768px` y `48em` con base 16 px) y **puntos casi iguales** (767/768/769 px) con propuesta de unificación hacia el sistema de breakpoints.
- Avisos de **legado**: `only screen and`, `device-width`/`device-height` (obsoletos), `-webkit-min-device-pixel-ratio` (→ `min-resolution`), `!important` dentro de consultas.

**Acciones (cada una con vista previa de *diff* y casilla para aplicarla):**

- Normalizar unidades (`px` → `em`/`rem`, con base configurable) y limpiar sintaxis heredada.
- Convertir a **sintaxis de rango** (y a la inversa).
- **Unificar breakpoints** cercanos mediante una tabla de equivalencias editable.
- **Corregir huecos fraccionarios.**
- **Consolidar** bloques con la misma condición, **solo cuando es seguro** respecto a la cascada (mismo criterio que 28.1: no se mueve una regla por encima de otra que comparta propiedades y pueda sobrescribirla; si no es seguro, se informa).
- **Convertir *desktop-first* a *mobile-first*:** para el patrón habitual (estilos base de escritorio y `@media (max-width: A)` que los sobrescribe), el valor de móvil pasa a ser el base y el original de escritorio se mueve a `@media (min-width: A+1px)`, tratando niveles anidados de forma recursiva. **Solo se aplica automáticamente en los casos demostrablemente equivalentes** (mismo selector, mismas propiedades, sin diferencias de especificidad ni `!important`); el resto se marca como **revisión manual** con la explicación.

**Verificación de equivalencia:** un botón ejecuta, en un iframe `sandbox='allow-scripts'` sin `allow-same-origin` y con un script propio, el CSS original y el convertido sobre el HTML de muestra (o un DOM sintético a partir de los selectores simples encontrados), barre los anchos de 320 a 1920 px con paso de 16 px **más los límites ±1 px de cada breakpoint**, y compara los estilos calculados. Informa de las diferencias por selector y ancho (comunicación por `postMessage` con nonce; scripts del usuario eliminados con `html-cleaner`).

### 33.5 Asistente de breakpoints por contenido (hito opcional)

A partir del HTML y CSS del usuario, un iframe aislado recorre los anchos de 280 a 1920 px (paso de 8 px, por lotes con `requestAnimationFrame`, límite de 10 s y cancelación) y mide:

- Desbordamiento horizontal del documento y de elementos respecto a su contenedor.
- Longitud de línea real de los bloques de texto (fuera de **45–75** caracteres).
- Saltos de línea indeseados en navegaciones y barras de acciones.
- Imágenes ampliadas por encima de su tamaño natural.

Resultado: un **mapa de calor por ancho** con los rangos problemáticos y una **lista de breakpoints sugeridos** (inicio de cada rango, redondeado y convertido a `em`), con salto a ese ancho en la previsualización. Es una **ayuda orientativa**, no sustituye el criterio del diseñador; se indica en la UI.

### 33.6 Estado, persistencia y presupuesto

- **`ResponsiveKitState`:** `tab` (`breakpoints | design | analyze`), `breakpoints` (o referencia a los del proyecto activo), `strategy`, `syntax`, `elements[]`, `rules`, `frames[]` (anchos, zoom, orientación), `simulated` (condiciones simuladas), `analyze { inputCss (transitorio), options, selectedActions[] }`.
- **Persistencia:** el estado de diseño y los breakpoints se guardan en IndexedDB (y en el proyecto activo si lo hay); la entrada CSS de *Analizar* es transitoria (≤ 100 KB si el usuario permite recordarla).
- **Presupuesto:** chunk ≤ 80 KB gzip (excluye `css-ast` y `lib/tailwind` compartidos); el Worker de análisis se carga bajo demanda.

### 33.7 Accesibilidad y usabilidad del propio kit

- Cada *frame* de vista previa tiene `title` descriptivo (por ejemplo «Vista a 768 px») y la lista de consultas activas se anuncia en una región `aria-live` *polite* al cambiar de ancho con el teclado.
- Redimensionado, reordenación de regiones y edición de reglas disponibles **sin ratón** (selección + flechas + Alt para mover); sin dependencia del arrastre ni de *hover*.
- Los marcadores de breakpoint y las insignias «definido aquí / heredado» no dependen solo del color.

### 33.8 Pruebas

- **Lógica pura:** resolución mobile-first, orden de salida, corrección de huecos fraccionarios, sintaxis de rango, `evaluateMediaQuery` con tablas de verdad, álgebra de intervalos (propiedad: tras normalizar no hay huecos ni solapes inesperados).
- **Evaluador de cascada simplificado** (`evaluateAtWidth(reglas, elemento, ancho)`, solo selectores de clase): *property-based testing* de que la conversión *desktop-first* → *mobile-first*, la consolidación y la unificación de breakpoints **no cambian el valor final de ninguna propiedad en ningún ancho** de un conjunto muestreado (incluidos los límites ±1 px).
- **Contra el navegador real (Playwright, Chromium/Firefox/WebKit):** la lista de consultas activas del modelo coincide con `matchMedia` dentro de un iframe a varios anchos; la verificación de equivalencia detecta una conversión deliberadamente defectuosa; la simulación por reescritura activa y desactiva reglas como se espera.
- **Salidas:** *golden files* de CSS, SCSS, HTML+Tailwind y *mixins*; compilación real de las clases Tailwind (sección 18.2); el CSS generado se analiza sin errores.
- **Rendimiento:** cuatro frames con edición continua sin tareas largas > 200 ms; análisis de 1 MB de CSS en Worker con progreso.
- **Accesibilidad:** `axe` sobre la interfaz del kit y navegación por teclado de las tres pestañas.

### 33.9 Integraciones y DoD del kit

- **Integraciones (*handoff*, sección 15):** «Usar breakpoints del proyecto» en `layout`, `container-queries` y `table-builder`; «Enviar a Starter Kit»; «Enviar a Minificador / BEM / SMACSS»; «Auditar» el HTML del andamiaje con `a11y-audit`; enlace de los tamaños de fuente a `fluid-type`.
- **DoD adicional:** (19) la lógica de conversión incluye siempre su prueba de equivalencia de cascada; (20) toda salida muestra la advertencia de que las variables CSS no se usan en condiciones `@media` cuando el usuario intenta hacerlo.

## 34. Hoja de ruta, riesgos y decisiones de los kits integradores

### 34.1 Etapa 12 (posterior a las Etapas 5–11)

| Hito | Contenido | Criterio de salida |
| --- | --- | --- |
| 12.0 — Infraestructura | Categoría `kits`; almacén `designProjects` con **migración de la base de datos**; chip de proyecto activo; botón «Añadir al proyecto» en `ToolWorkspace`; contrato `contribution` en `ToolLogic` y validación; almacén de breakpoints del proyecto | Tests de migración; las contribuciones se validan y rechazan recursos remotos; el backup incluye proyectos |
| 12.1 — Contribuciones | Cada herramienta de la matriz 32.2 implementa `contribution` (una PR pequeña por herramienta) | Snapshot tests de `Contribution` por herramienta |
| 12a — Responsive Kit | Modos Breakpoints, Diseñar y Analizar/Convertir; verificación de equivalencia; asistente por contenido como **hito opcional** | Equivalencia de cascada demostrada por propiedad y por navegador real; `matchMedia` coincide con el modelo |
| 12b — Starter Kit | Asistente de 8 pasos, recetas, utilidades, demo e informe de calidad; objetivos `css`, `scss` y `tailwind4` | ZIP reproducible byte a byte; `axe` sin infracciones serias en la demo (claro/oscuro, 3 anchos); compilación Tailwind real |

Orden y dependencias: **12.0 → 12.1 → 12a → 12b** (el Starter Kit consume breakpoints y layout del Responsive Kit). Los chunks de los dos kits se mantienen fuera del precache de la PWA salvo el *shell*; el presupuesto de `starter-kit` es ≤ 70 KB gzip con las recetas CSS cargadas por demanda.

### 34.2 Riesgos y mitigaciones

| Riesgo | Mitigación |
| --- | --- |
| El Starter Kit solo es tan bueno como las contribuciones: choques de nombres o valores | `provides`/`requires`, informe de colisiones con procedencia, elección explícita de cuál prevalece |
| Contribuciones obsoletas respecto a la herramienta de origen | Instantáneas por defecto (reproducibles), enlace vivo opcional con indicador «desactualizado» |
| La conversión *desktop-first* → *mobile-first* altera la cascada | Solo conversión automática en casos demostrablemente equivalentes, verificación de equivalencia y revisión manual del resto |
| Las previsualizaciones con iframes son pesadas | Máximo 4 frames, actualización por mensajes con *debounce*, *throttling* en dispositivos lentos |
| Las condiciones de tipo no se pueden forzar en el navegador | Simulación por reescritura solo en la vista previa y aviso de que es una simulación |
| El alcance crece (41 herramientas, dos kits que dependen de muchas) | Orden 12.0 → 12b, DoD estricto, fijación de contribuciones en snapshot tests y plantilla `pnpm new:tool` actualizada con `contribution` |
| Duplicación con `layout`, `container-queries`, `smacss` y `css-converter` | Los kits **reutilizan** su lógica en `lib/`, sin reimplementarla; la matriz 32.2 define la frontera |

### 34.3 Decisiones que conviene confirmar

1. **Enlace vivo de ranuras** (además de las instantáneas): ¿lo quieres desde la primera versión o solo instantáneas?
2. **Alcance de las recetas** (10 componentes, sin JavaScript): ¿añadir o quitar alguno (por ejemplo, *tooltip* o *breadcrumb*)?
3. **Objetivo `tailwind4` del Starter Kit:** ¿solo `@theme` y capas base, o también componentes con `@apply`?
4. **Asistente de breakpoints por contenido (33.5):** ¿dentro de la Etapa 12a o aplazado a una versión posterior?
5. **Posición de los kits en la interfaz:** ¿una sección «Kits» destacada en el catálogo y en el *sidebar*, o integrados dentro de «Código»?

## 35. Kit integrador 3: Form Designer (diseñador de formularios HTML)

**Ruta:** `/tools/form-builder` · **id:** `form-builder` · **Categoría:** `kits` · **Etapa:** 13 · **Móvil:** usable (el lienzo se adapta; se recomienda tablet o escritorio para maquetar) · **Compartir enlace:** modelo comprimido si cabe en 8.000 caracteres; si no, archivo `.frontkit-form.json`

Se aplican todas las reglas anteriores. Eleva el catálogo a **42 herramientas**. Es el tercer kit integrador: reutiliza los tokens, los breakpoints y las contribuciones del proyecto activo (sección 32.2), el motor de auditoría (30.9), el limpiador de HTML (31), el editor de CSS de Monaco y los generadores de datos.

### 35.1 Propósito y principios

Construir visualmente **formularios HTML accesibles, responsive y totalmente personalizables en CSS**, y exportarlos como HTML semántico, CSS (o Tailwind), JavaScript opcional de validación y esquemas de validación para el servidor.

- **Accesibilidad como requisito del modelo, no como revisión posterior:** el modelo de datos no permite campos sin etiqueta, ids duplicados ni grupos de opciones sin `<fieldset>`/`<legend>`.
- **HTML nativo primero:** se usan los tipos de `<input>`, la validación de restricciones del navegador y `autocomplete`; el JavaScript es **mejora progresiva** (sin JS el formulario sigue funcionando y siendo válido).
- **Responsive por contenedor:** los formularios viven en tarjetas, diálogos y barras laterales, así que el diseño reacciona por defecto al **ancho del propio formulario** (`@container`), con opción de usar *media queries* con los breakpoints del proyecto.
- **CSS ajustable en dos niveles:** variables de diseño con controles visuales y un **editor de CSS avanzado** con capa de personalización preservada.
- **Sin backend:** FrontKit no recibe ni envía datos. El formulario exportado lleva el `action` que el usuario indique; la vista previa **no envía nada**.
- **Ida y vuelta:** el modelo se exporta/importa como JSON y se puede **importar un formulario HTML existente**.

### 35.2 Cambios transversales

- **Registro:** `contributes: ['component']` (el formulario se aporta al Starter Kit) y nuevo `ContributionKind` `'form'`.
- **IndexedDB:** nuevo *object store* `forms` (`{ id, name, schemaVersion, updatedAt, model }`) con **migración de la versión de la base de datos**, lista «Mis formularios» (crear, duplicar, renombrar, eliminar, exportar/importar) y límite de 1 MB por formulario; entra en el backup.
- **Librería interna `lib/forms/`:** modelo y esquema valibot, serializadores (HTML, CSS, Tailwind, SCSS), generador de JavaScript, generadores de esquemas, importador de HTML y reglas de auditoría del modelo. Lógica pura y testeable.
- **Presupuesto:** chunk ≤ 110 KB gzip (excepción documentada, ampliación de 16.4); el editor de CSS reutiliza el chunk de Monaco y los esquemas/plantillas se cargan bajo demanda.

### 35.3 Modelo de datos (`FormModel`)

```ts
interface FormModel {
  schemaVersion: number;
  meta: { name: string; action: string; method: 'get' | 'post' | 'dialog'; enctype?: string;
          autocomplete: 'on' | 'off'; novalidate: boolean; target?: string; lang: string };
  nodes: FormNode[];                         // árbol ordenado
  steps?: StepDef[];                         // formulario por pasos (opcional)
  rules: ConditionalRule[];                  // mostrar/ocultar/requerir según valores
  validation: ValidationConfig;
  layout: LayoutConfig;                      // base de respuesta, rejilla, etiquetas
  style: StyleConfig;                        // tokens + preajuste + CSS personalizado
  naming: { prefix: string; bem: boolean };
}

type FormNode = FieldNode | ChoiceGroupNode | GroupNode | RowNode | StaticNode | ActionsNode;
```

- **`FieldNode`:** `id`, `name`, `control` (`input | textarea | select | output | …`), `type`, `label` (obligatorio), `hint`, `placeholder`, `defaultValue`, `required`, `disabled`, `readonly`, `autocomplete` (token estándar), `inputmode`, `enterkeyhint`, `min/max/step`, `minlength/maxlength`, `pattern` y `patternMessage`, `multiple`, `accept`, `list` (opciones de `<datalist>`), `rows`, `spellcheck`, `autocapitalize`, `span` por contenedor/breakpoint, `labelPosition`, `className` extra y `data-*` permitidos.
- **`ChoiceGroupNode`:** `kind` (`radio | checkbox | select | switch | segmented | rating`), `legend`, `options[]` (`label`, `value`, `disabled`, `checked`, `group`), `layout` (vertical, horizontal, rejilla de N columnas).
- **`GroupNode`:** `<fieldset>` con `<legend>` obligatoria (puede ocultarse visualmente, nunca eliminarse).
- **`RowNode`:** fila de maquetación con hijos y reparto de columnas.
- **`StaticNode`:** título, párrafo, separador, aviso (`role='note'`).
- **`ActionsNode`:** botones `submit`, `reset`, `button` con alineación y, opcionalmente, barra de acciones fija en pantallas pequeñas.
- **Validaciones del modelo (siempre activas):** `id` y `name` únicos, etiqueta presente, `legend` en grupos, `autocomplete` válido para el tipo, rangos coherentes (`min ≤ max`), `pattern` compilable, `action` con esquema permitido (`https:` o ruta relativa; nunca `javascript:`).

### 35.4 Catálogo de campos y plantillas

**Paleta del diseñador** (con búsqueda y alta por teclado):

| Grupo | Elementos |
| --- | --- |
| Texto | Texto, área de texto, correo, teléfono, URL, contraseña (con botón mostrar/ocultar opcional), búsqueda, código de un solo uso (`autocomplete='one-time-code'`, `inputmode='numeric'`) |
| Números | Número, rango (`range` con `<output>`), moneda |
| Fecha y hora | `date`, `time`, `datetime-local`, `month`, `week` |
| Selección | Lista desplegable (con `optgroup` y múltiple), `datalist`, radios, casillas, **interruptor** (`role='switch'`), **control segmentado** (radios estilizados), **valoración** (radios con estrellas) |
| Archivos y otros | Archivo (con zona de arrastre estilizada sobre el `<input type='file'>` nativo), color, campo oculto, `<output>` calculado |
| Estructura | Grupo (`fieldset`), fila, paso, título, texto, separador, aviso |
| Acciones | Enviar, restablecer, botón, grupo de acciones |

**Catálogo de `autocomplete`:** lista de tokens estándar con ayuda (por ejemplo `given-name`, `family-name`, `email`, `tel`, `street-address`, `postal-code`, `bday`, `new-password`, `current-password`, `one-time-code`), sugerencia automática según etiqueta y tipo (criterio WCAG 1.3.5) y aviso al usar `autocomplete='off'` de forma indebida.

**Biblioteca de patrones** de validación editables (formato, no verificación): código postal español (5 dígitos), teléfono español, URL, usuario, hora y fecha. Para documentos como DNI/NIE o IBAN solo se valida el **formato**, con la nota de que la comprobación real corresponde al servidor. **No se imponen reglas de composición de contraseñas** (se recomienda longitud mínima y `autocomplete`).

**Plantillas** (redactadas en español y con i18n): Contacto, Inicio de sesión, Registro, Recuperar contraseña, Newsletter, Dirección de envío (con provincias y código postal), Reserva (fechas y personas), Solicitud de empleo (con archivo), Encuesta/NPS (valoración), Preferencias (interruptores), Búsqueda con filtros, Comentarios/feedback y Pago. En **Pago** solo se dibuja la maqueta con los `autocomplete='cc-*'` y un aviso visible: los datos de tarjeta deben gestionarse con los campos alojados del proveedor de pagos; FrontKit no sustituye esa integración.

### 35.5 Maquetación y diseño responsive

**Base de respuesta (`layout.basis`):**

- **`container` (por defecto):** el formulario declara `container-type: inline-size` y se adapta con `@container` a su **propio ancho**. Umbrales editables (por defecto `xs < 24rem`, `sm ≥ 24rem`, `md ≥ 36rem`, `lg ≥ 48rem`). Sin soporte de contenedores (`@supports not (container-type: inline-size)`) el formulario **degrada a una columna**, que sigue siendo plenamente usable.
- **`viewport`:** *media queries* `min-width` con los **breakpoints del proyecto activo** (sección 33.2) o un preajuste; para formularios a pantalla completa.

**Rejilla:** CSS Grid de 12 columnas (configurable a 6, 8 o 12), con `gap` en filas y columnas y **`span` por campo y por umbral** (1–12, o `auto`/`full`). Cada campo muestra «definido aquí / heredado» (como en 33.3) y puede **cambiar de orden** y **ocultarse** por umbral; si es obligatorio, **no se permite ocultarlo** y se avisa.

**Etiquetas (`labelPosition`, por umbral):**

| Opción | Comportamiento y notas |
| --- | --- |
| Arriba (por defecto) | La más legible y accesible |
| A la izquierda | En estrecho **colapsa automáticamente a «arriba»** |
| Flotante | Opción con **aviso de accesibilidad**: depende de `:placeholder-shown` y de `placeholder=' '`; la etiqueta nunca sustituye a la real, nunca queda por debajo de 12 px y se desactiva con `forced-colors` ⚠️ |
| Oculta visualmente | Solo si hay otra señal visible (icono con nombre accesible); se avisa |

**Otros ajustes de maquetación:** densidad (`compacta`, `cómoda`, `amplia`), anchura máxima del formulario, alineación y distribución de la barra de acciones (izquierda, derecha, extremos, ancho completo), **barra de acciones fija** opcional en pantallas pequeñas (con margen de seguridad `env(safe-area-inset-bottom)` para no tapar contenido) y filas que **se apilan** por debajo de un umbral.

**Previsualización responsive:** pestaña con **contenedor redimensionable** (arrastre y teclado ±1/±10 px, `role='separator'`) y, en modo viewport, **1–4 *frames* en iframes** reutilizando la infraestructura del Responsive Kit (33.3). Se muestran los umbrales activos y se puede simular `prefers-color-scheme`, `forced-colors` y `prefers-reduced-motion` (reescritura de condiciones, 33.3).

### 35.6 Sistema de estilo y ajuste del CSS

**Nivel 1 — Variables de diseño con controles visuales.** Todo el aspecto sale de custom properties de un único ámbito (`.form`), editables en paneles agrupados (con unidades `rem`/`px`, selector de color con comprobación de contraste y botón de restablecer por valor):

| Grupo | Variables (ejemplos) |
| --- | --- |
| Tipografía | `--form-font-family`, `--form-font-size`, `--label-size`, `--label-weight`, `--label-color`, `--hint-size`, `--hint-color` |
| Espaciado | `--form-gap`, `--field-gap`, `--control-padding-x`, `--control-padding-y`, `--control-height` |
| Controles | `--control-bg`, `--control-fg`, `--control-border-width`, `--control-border-color`, `--control-border-color-hover`, `--control-radius`, `--control-shadow`, `--placeholder-color` |
| Foco | `--focus-ring-width`, `--focus-ring-color`, `--focus-ring-offset` |
| Estados | `--error-color`, `--error-bg`, `--success-color`, `--disabled-opacity`, `--required-marker` |
| Opciones | `--choice-size`, `--choice-checked-bg`, `--switch-width`, `--rating-color` |
| Movimiento | `--transition-duration`, `--transition-timing` (con `prefers-reduced-motion`) |

- **Tema:** claro, oscuro y automático mediante `color-scheme` y variantes de tokens; `forced-colors` soportado.
- **Contraste en vivo:** texto frente a fondo (WCAG 1.4.3), **borde del control frente al fondo ≥ 3:1** (1.4.11), anillo de foco y mensajes de error; con APCA opcional. No se permite exportar un preajuste «Alto contraste» que incumpla sus propias garantías.
- **Preajustes de estilo** (redactados desde cero): Mínimo, Contorno, Relleno, Subrayado, Redondeado (píldora), Suave, Brutalista, Compacto, Alto contraste y Oscuro.
- **Importar del proyecto:** «Usar tokens del proyecto» enlaza `--control-radius`, `--focus-ring-color`, sombras, colores y fuentes con los tokens de `tokens`, `border`, `shadow`, `gradient` y `type-scale` (32.2); si faltan, se usan los valores del preajuste.

**Nivel 2 — Editor de CSS avanzado.**

- Monaco (diferido) con **CSS generado en solo lectura** (se regenera) y una **capa de personalización del usuario** (`@layer form-custom`) que **se conserva** al cambiar el modelo y gana siempre por orden de capas.
- Validación con `css-ast`, autocompletado de las variables y clases BEM disponibles, avisos de selectores que no existen en el HTML generado y de especificidad alta, y vista previa en vivo.
- **Estilos por elemento:** al seleccionar un campo se pueden añadir variantes (`.field--lg`, `.field--inline`), clases propias y valores locales de variables (`--control-radius` solo para ese campo).

**Arquitectura del CSS generado:**

```css
@layer form-base, form-layout, form-theme, form-custom;
/* form-base: reseteo local, controles, opciones, estados */
/* form-layout: rejilla, filas, etiquetas, acciones, @container */
/* form-theme: variables del preajuste y de los temas */
/* form-custom: personalización del usuario */
```

- Nomenclatura **BEM** con prefijo configurable: `.form`, `.form__row`, `.form__actions`, `.form__summary`, `.form__step`, `.field`, `.field__label`, `.field__control`, `.field__hint`, `.field__error`, `.field--invalid`, `.choice`, `.choice__input`, `.choice__label`, `.switch`, `.rating`.
- **Estados modernos con respaldo:** `:user-invalid` para marcar errores solo tras la interacción ⚠️ (con respaldo de la clase `.is-invalid` y `[aria-invalid='true']` que pone el JavaScript opcional), `:focus-visible`, `:disabled`, `:required`, `:placeholder-shown` y `:has()` para el estado del campo ⚠️ verificar compatibilidad con `CSS.supports`.
- **Controles nativos personalizados sin sustituirlos:** casillas, radios e interruptores usan `appearance: none` **sobre el `<input>` real** (se conservan teclado, foco y formularios nativos); `accent-color` como opción simple; marcas de obligatorio con texto («obligatorio») y no solo con color.
- En la salida con integración al Starter Kit, las capas se reubican dentro de `components` (32.3).

### 35.7 Interfaz del diseñador

**Pestañas principales:** **Constructor** · **Estilo** · **Código** · **Vista previa** · **Auditoría**.

- **Paleta** (izquierda), **lienzo** (centro) e **inspector** (derecha, con pestañas *Campo*, *Validación*, *Diseño*, *Condiciones*, *Estilo* y *Accesibilidad*). Además, un **esquema en árbol** (`role='tree'`) para navegar por la estructura.
- **Lienzo visual:** el formulario real renderizado, con superposición de selección. Se añaden campos **arrastrando desde la paleta o con teclado** (menú «Añadir campo aquí», Enter), se reordenan con arrastre o **Alt+↑/↓/←/→**, se duplican, agrupan y eliminan (Supr) con deshacer/rehacer (`useHistory`).
- **Edición rápida:** doble clic en una etiqueta para renombrarla, pegado de **opciones en lote** (una por línea, o CSV) y generación automática de `id`/`name` a partir de la etiqueta (estable al renombrar).
- **Vista previa real** (iframe `sandbox='allow-scripts'` **sin `allow-forms` ni `allow-same-origin`**): el formulario funciona, valida y muestra errores, pero **no puede enviarse**; un botón «Rellenar con datos de ejemplo» usa `mock-data`. El puente de actualización usa nonce como en 33.3.
- **Responsive:** conmutador de ancho/umbral en la barra del lienzo (33.3 y 35.5).
- **Atajos:** Ctrl/Cmd+K para añadir campo, Ctrl/Cmd+D duplicar, Ctrl/Cmd+Z/Shift+Z, Ctrl/Cmd+S guardar.

### 35.8 Validación, lógica condicional y pasos

**Validación:**

- **Modos:** `native` (solo restricciones HTML: `required`, `type`, `min/max`, `minlength`, `maxlength`, `pattern`, `step`) y `enhanced` (JavaScript opcional). Eventos de validación: `submit`, `blur` o `input`; por defecto, al enviar y luego en `blur`.
- **Mensajes propios** en el idioma del formulario (plantillas con parámetros como `{min}`), aplicados con `setCustomValidity`; por defecto, español.
- **Patrón de error accesible (modo `enhanced`):** `aria-invalid`, mensaje enlazado con `aria-describedby`, **resumen de errores** al enviar con enlaces a cada campo y **foco al resumen** (`role='alert'` o foco programático), anuncio *polite* en línea, sin `alert()`.
- **Anti-spam sin CAPTCHA:** campo trampa (*honeypot*) fuera de pantalla con `tabindex='-1'` y etiqueta visible solo para lectores si procede, y comprobación de tiempo mínimo opcionales. Se documenta que el servidor debe validar siempre y que la autenticación accesible (WCAG 3.3.8) desaconseja pruebas cognitivas ⚠️.

**Lógica condicional (`rules`):** reglas «si el campo A `=`/`≠`/`contiene`/`está vacío`… entonces **mostrar**, **ocultar**, **requerir**, **habilitar** o **deshabilitar** B». Es **mejora progresiva**: sin JavaScript, todos los campos permanecen visibles y válidos; con JavaScript, los ocultos se marcan con `hidden`, se **excluyen del envío** y de la validación, y los obligatorios que se ocultan dejan de serlo. Se detectan ciclos y referencias rotas en el modelo.

**Formularios por pasos:** cada paso es un `<fieldset>` dentro del mismo `<form>`; el JavaScript añade navegación (Anterior/Siguiente), **indicador de progreso accesible** (`<ol>` con `aria-current='step'`), validación por paso, gestión del foco al título del paso y resumen final opcional. Sin JavaScript se muestran todos los pasos apilados.

**JavaScript generado (opcional):** un único módulo ES **sin dependencias**, objetivo ≤ 3 KB gzip, sin atributos `on*` ni *inline handlers* (compatible con CSP estrictas), delegación de eventos y *feature detection*. Se ofrece como archivo `.js` o bloque `<script type='module'>`. Incluye únicamente los módulos usados (validación, condiciones, pasos, mostrar/ocultar contraseña, contador de caracteres).

### 35.9 Salidas de código

Pestaña **Código** con resaltado, copiar, descargar y contadores. Todas las salidas parten del mismo `FormModel` mediante funciones puras.

| Salida | Contenido |
| --- | --- |
| **HTML** | Formulario semántico: `<form>` con `action`, `method`, `novalidate` según el modo; `<label for>` asociada, `<fieldset>`/`<legend>`, `aria-describedby` hacia pistas y errores, `autocomplete`, `inputmode`, atributos de validación, resumen de errores y regiones de pasos. Opciones: solo el `<form>` o página completa de ejemplo, sangría 2/4 o minificado, atributos escapados siempre |
| **CSS** | Las cuatro capas de 35.6 (base, layout, theme, custom), en un archivo o por capas, minificable con el motor de `css-minifier` |
| **Tailwind v4** | HTML con utilidades (`grid grid-cols-1 @md:grid-cols-12 gap-4`, `@md:col-span-6`, `focus-visible:outline-2`…) apoyado en `lib/tailwind`, más un bloque `@theme` con los tokens; lo que no tiene utilidad se emite como valor arbitrario ⚠️ verificar variantes `@container` en la versión fijada |
| **SCSS** | Variables y parciales, obtenidos con el motor de `css-converter` (28.1) |
| **JavaScript** | Módulo opcional de 35.8, solo con lo necesario |
| **Marcado de framework** | **React (TSX)**, **Vue (SFC)** y **Svelte** con el formulario como componente de **marcado sin estado** (formulario no controlado que lee `FormData`), con tipos `FormValues` y manejador de envío vacío para que el usuario lo conecte |
| **Tipos y esquemas de servidor** | **Interfaz TypeScript** de los valores, **esquema `valibot`**, **esquema `zod`** y **JSON Schema** (2020-12 ⚠️) derivados del modelo (tipos, obligatoriedad, `min/max`, longitudes, `pattern`, `enum` a partir de opciones, formatos de correo/URL/fecha). Aviso visible: **la validación del cliente no sustituye a la del servidor** |
| **Modelo** | `.frontkit-form.json` para guardar, compartir y reimportar |
| **Contribución** | Componente `form` (CSS y tokens) para el Starter Kit (sección 32) |

- **Enlaces con otras herramientas:** «Enviar a Auditoría» (30.9), «Minificar» (14), «Convertir a BEM/SMACSS» (28), «Usar datos de Mock Data» para la vista previa y «Usar breakpoints del proyecto».
- **Descarga:** archivos individuales o ZIP (`lib/zip`) con `form.html`, `form.css`, `form.js`, `schema.*` y `README.md`.

### 35.10 Importar un formulario HTML existente

- **Entrada:** pegado o archivo `.html`. El código pasa antes por `html-cleaner` (31) con el preajuste «mínimo seguro» (se eliminan scripts y atributos peligrosos); los `<form>` se extraen por selector.
- **Interpretación:** controles estándar, `label` (por `for` o por envoltorio), `fieldset`/`legend`, `select`/`optgroup`, `datalist`, radios y casillas agrupados por `name`, botones, atributos de validación, `autocomplete` y ayudas. Un informe lista lo **entendido, lo aproximado y lo no reconocido** (los bloques no reconocidos se conservan como contenido estático *crudo* saneado).
- **No se importan** scripts ni estilos en línea; las clases se conservan como `className` y se avisa de la pérdida de estilo.
- **Vista previa de importación** antes de aplicar, con la opción de abrirlo como un formulario nuevo.
- **Pruebas:** estabilidad **HTML → modelo → HTML** en un corpus de formularios reales (contacto, registro, Bootstrap, Material, Gutenberg).

### 35.11 Auditoría de accesibilidad y calidad del formulario

Dos niveles, siempre disponibles y visibles en el inspector:

1. **Reglas sobre el modelo (instantáneas, sin ejecutar nada):**
   - Etiqueta ausente o solo con `placeholder`; ids o nombres duplicados; `legend` ausente.
   - Indicador de obligatorio solo por color; falta de nota «los campos marcados son obligatorios».
   - Campos de datos personales sin `autocomplete` (WCAG 1.3.5); `type` incoherente (correo con `type='text'`); `inputmode` recomendable.
   - `pattern` sin mensaje; `maxlength` que trunca datos sin aviso; `autocomplete='off'` en contraseñas; bloqueo de pegado.
   - Objetivos táctiles < 24 px; contraste de texto, bordes de control (3:1) y foco; etiqueta flotante con mal contraste; ocultar campos obligatorios en pantallas pequeñas.
   - Listas desplegables con muchas opciones (se sugiere `datalist` o búsqueda), campos de fecha divididos, y mensajes de error genéricos («inválido»).
2. **Auditoría completa con `axe-core`** (motor de 30.9, aislado) sobre el HTML generado en claro/oscuro y a tres anchos, con resultados enlazados al campo del lienzo y su corrección sugerida. Sin puntuación inventada.

Cada regla tiene gravedad, explicación en español y, cuando es posible, un botón **«Corregir»** que aplica el cambio al modelo (por ejemplo, añadir el `autocomplete` adecuado).

### 35.12 Seguridad y privacidad

- Nada sale del navegador: **no hay envío real**, ni siquiera en la vista previa (sin `allow-forms` en el `sandbox`).
- **Escapado estricto** de etiquetas, ayudas, opciones, valores por defecto y atributos al generar HTML, y validación de `action` (`https:` o ruta relativa; se rechazan `javascript:`, `data:` y similares) y de `target`.
- Nunca `v-html` con contenido del usuario; el lienzo renderiza desde el modelo mediante componentes, no mediante cadenas HTML.
- Aviso permanente sobre datos sensibles (pago, documentos de identidad): la herramienta solo define la maqueta y el formato.
- Sin peticiones de red, sin telemetría; el CSS personalizado se analiza y se rechazan `@import` y `url()` remotos en la capa del usuario.

### 35.13 Pruebas y Definition of Done del kit

- **Lógica pura (`lib/forms/`):** *golden files* de HTML, CSS, Tailwind, SCSS, JS y esquemas por plantilla; validaciones del modelo; resolución de reglas condicionales (propiedad: sin ciclos, estado coherente para cualquier combinación de valores).
- **Accesibilidad:** `axe` sobre el HTML de **cada plantilla y cada preajuste de estilo**, claro/oscuro, a 3 anchos de contenedor; pruebas de teclado del constructor (añadir, mover, eliminar y editar un campo **solo con teclado**).
- **JavaScript generado (jsdom y Playwright):** mensajes y `aria-invalid`, resumen de errores con foco, ocultar/mostrar campos, exclusión de ocultos del envío, pasos con progreso, tamaño del módulo bajo el presupuesto, **funcionamiento sin JS**.
- **Responsive (Playwright, Chromium/Firefox/WebKit):** el diseño cambia en los umbrales de contenedor esperados, el respaldo sin `@container` queda en una columna, la etiqueta a la izquierda colapsa a «arriba» en estrecho.
- **Esquemas:** datos válidos e inválidos generados con `mock-data` son aceptados/rechazados como corresponde por valibot, zod y JSON Schema.
- **Importación:** estabilidad HTML → modelo → HTML en el corpus; el informe clasifica correctamente lo no reconocido.
- **Seguridad:** vectores de XSS en etiquetas, opciones y valores por defecto escapados; `action` peligrosos rechazados; el `sandbox` impide el envío (test e2e).
- **Tailwind:** compilación real de las clases (sección 18.2).
- **Rendimiento:** modelo de 200 campos con edición fluida (sin tareas largas > 200 ms); regresión visual por preajuste.
- **DoD adicional:** (21) toda salida pasa `axe` sin infracciones serias; (22) las salidas funcionan **sin JavaScript** salvo las funciones explícitamente progresivas; (23) ninguna plantilla incluye datos reales ni dependencias remotas.

### 35.14 Hoja de ruta, riesgos y decisiones

**Etapa 13** (posterior a la Etapa 12; requiere la infraestructura 12.0 y el motor de auditoría de la Etapa 11):

| Hito | Contenido | Criterio de salida |
| --- | --- | --- |
| 13.1 — Núcleo | `FormModel` y esquema, catálogo de campos, HTML y CSS en una columna, almacén `forms` con migración, plantillas básicas | Golden files; `axe` limpio en plantillas |
| 13.2 — Responsive y estilo | Rejilla, umbrales por contenedor/viewport, etiquetas, variables con controles, preajustes de estilo y editor de CSS avanzado | Tests de umbrales en tres navegadores; contraste verificado |
| 13.3 — Comportamiento | Validación, reglas condicionales, pasos y módulo JavaScript | Funciona sin JS; tamaño ≤ 3 KB gzip; foco y anuncios correctos |
| 13.4 — Interoperabilidad | Importación de HTML, esquemas de servidor, marcado de framework, Tailwind/SCSS y contribución al Starter Kit | Estabilidad del *round-trip*; esquemas validados con datos de prueba |

| Riesgo | Mitigación |
| --- | --- |
| El alcance es el mayor de todo el catálogo | Cuatro hitos con criterios de salida; el núcleo se entrega antes de la lógica condicional y de la importación |
| Etiquetas flotantes y otros patrones con problemas de accesibilidad | Opciones marcadas con aviso, comprobaciones del modelo y auditoría con axe |
| Importar HTML arbitrario es impreciso | Saneado previo, informe de lo no entendido, conservación de bloques crudos y *round-trip* probado |
| Compatibilidad desigual de `@container`, `:user-invalid` y `:has()` | Respaldo a una columna, clase `.is-invalid`, detección con `CSS.supports` y avisos |
| Se usa el formulario con datos sensibles creyendo que FrontKit los protege | Avisos explícitos y recordatorio de validación en servidor |
| Duplicación con `layout`, `table-builder` y los kits anteriores | Reutilización de `lib/` y de la infraestructura de previsualización; frontera definida en 35.2 |

**Decisiones que conviene confirmar:**

1. **Base de respuesta por defecto:** ¿contenedor (propuesto) o viewport?
2. **Etiquetas flotantes:** ¿se incluyen como opción avisada (propuesto) o se excluyen por accesibilidad?
3. **Marcado de framework:** ¿React, Vue y Svelte desde la primera versión o solo HTML y uno de ellos?
4. **Esquemas de servidor** (valibot, zod, JSON Schema): ¿los tres, o solo valibot y JSON Schema?
5. **Plantilla de Pago:** ¿mantenerla solo como maqueta con aviso o retirarla?
6. **Importación de HTML en la v1 del kit:** ¿en el hito 13.4 (propuesto) o aplazada?
