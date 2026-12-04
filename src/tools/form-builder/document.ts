import shell from './designer/shell.html?raw'
import uiCss from './designer/css/app.css?raw'
import themes from './designer/css/themes.css?raw'
import bridge from './designer/bridge.js?raw'
const scripts = import.meta.glob<string>('./designer/js/*.js', {
  eager: true,
  query: '?raw',
  import: 'default',
})
const order = [
  'fields',
  'templates',
  'state',
  'validation',
  'code-generator',
  'renderer',
  'contracts',
  'components',
  'export',
  'app',
]
export function designerDocument(
  token: string,
  values: Record<string, string>,
  appearance: { mode: string; colors: Record<string, string> },
) {
  const nonce = crypto.randomUUID()
  const script = (code: string) =>
    '<script nonce="' +
    nonce +
    '">' +
    code.replace(/<\/script/gi, '<\\/script') +
    '<\/script>'
  const seed = JSON.stringify({ token, values, appearance }).replaceAll('<', '\\u003c')
  const policy =
    "default-src 'none'; script-src 'nonce-" +
    nonce +
    "'; style-src 'unsafe-inline'; img-src data: blob:; form-action 'none'; base-uri 'none'"
  const markup =
    '<dialog id="confirm-clear"><p>¿Vaciar los campos? Puedes recuperarlos con Deshacer.</p><form method="dialog"><button type="submit" value="cancel">Cancelar</button><button type="submit" value="clear">Vaciar lienzo</button></form></dialog>'
  // A sandboxed frame cannot submit even a method=dialog form. Close it explicitly.
  const handlers =
    "document.querySelectorAll('#confirm-clear button').forEach(b=>b.onclick=e=>{e.preventDefault();b.closest('dialog').close(b.value)})"
  return shell
    .replace(
      '<!-- FRONTKIT_STYLES -->',
      () =>
        '<meta http-equiv="Content-Security-Policy" content="' +
        policy +
        '"><style>' +
        uiCss +
        '\n' +
        themes +
        '\n@media(max-width:640px){.topbar{overflow-x:auto}.topbar>*{flex-shrink:0}}</style>',
    )
    .replace(
      '<!-- FRONTKIT_SCRIPTS -->',
      () =>
        markup +
        '<script id="frontkit-seed" type="application/json" nonce="' +
        nonce +
        '">' +
        seed +
        '<\/script>' +
        script(bridge) +
        order
          .map((name) => script(scripts['./designer/js/' + name + '.js']))
          .join('') +
        script(handlers),
    )
}
