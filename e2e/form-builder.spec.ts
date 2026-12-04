import { expect, test } from '@playwright/test'
import { runInNewContext } from 'node:vm'
import { readFile } from 'node:fs/promises'
import { unzipSync, strFromU8 } from 'fflate'
import * as valibot from 'valibot'
import { compileTemplate, parse } from 'vue/compiler-sfc'
import ts from 'typescript'

test('importa, conserva, simula y exporta un formulario', async ({ page }) => {
  await page.goto('tools/form-builder')
  const frame = page.frameLocator('iframe[title^="FormForge"]')
  await expect(frame.locator('#project-name-input')).toBeVisible()
  await page.getByRole('button', { name: 'Importar HTML' }).click()
  await page
    .getByLabel('Código del formulario')
    .fill(
      '<form name="Inscripción"><label for="correo">Correo</label><input required id="correo" type="email" name="correo"><input name="ciudad" list="ciudades" class="ubicacion" aria-describedby="ayuda"><small id="ayuda">Puedes escribir otra ciudad.</small><datalist id="ciudades"><option value="Granada"></option></datalist><button>Enviar</button></form>',
    )
  await page.getByRole('button', { name: 'Revisar HTML' }).click()
  await expect(page.getByRole('dialog')).toContainText('3 campos')
  await page.getByRole('button', { name: 'Abrir en el diseñador' }).click()
  await expect(frame.locator('#project-name-input')).toHaveValue('Inscripción')
  await frame.locator('#btn-save').click()
  await page.reload()
  await expect(frame.locator('#project-name-input')).toHaveValue('Inscripción')
  await frame.locator('#btn-preview').click()
  await expect(frame.locator('#modal-preview')).toBeVisible()
  await expect(
    frame.locator('#interactive-preview-container input[type=email]'),
  ).toBeVisible()
  await frame.locator('#modal-preview [data-close-modal]').first().click()
  await frame.locator('#btn-export-modal').click()
  const download = page.waitForEvent('download')
  await frame.locator('#exp-zip').click()
  const zip = await download
  expect(zip.suggestedFilename()).toMatch(/\.zip$/i)
  const path = await zip.path()
  if (!path) throw Error('Falta el archivo ZIP')
  const files = unzipSync(await readFile(path))
  const schema = JSON.parse(strFromU8(files['schema.json']))
  const fragment = strFromU8(files['form.html'])
  expect(fragment).toContain('ubicacion')
  expect(fragment).toContain('Puedes escribir otra ciudad.')
  expect(fragment).toContain('<datalist')
  expect(fragment).toContain('Granada')
  for (const component of ['Formulario.tsx', 'Formulario.vue', 'Formulario.svelte']) {
    expect(strFromU8(files[component])).toContain('new FormData(')
    expect(strFromU8(files[component])).toContain('correo')
  }
  const { descriptor, errors } = parse(strFromU8(files['Formulario.vue']))
  expect(errors).toEqual([])
  expect(compileTemplate({ id: 'form', filename: 'Formulario.vue', source: descriptor.template!.content }).errors).toEqual([])
  expect(ts.transpileModule(strFromU8(files['Formulario.tsx']), {
    fileName: 'Formulario.tsx', reportDiagnostics: true, compilerOptions: { jsx: ts.JsxEmit.ReactJSX },
  }).diagnostics).toEqual([])
  expect(schema.required).toEqual(['correo'])
  expect(schema.properties.correo).toMatchObject({ type: 'string', format: 'email' })
  expect(strFromU8(files['form-values.ts'])).toContain('"correo": string')
  expect(strFromU8(files['schema.zod.ts'])).toContain('z.string().email()')
  expect(strFromU8(files['README.md'])).toContain('servidor')
  const body = strFromU8(files['schema.valibot.ts'])
    .replace('import * as v from "valibot"', '')
    .replace('export const formSchema =', '')
  const formSchema = runInNewContext(body, { v: valibot })
  expect(valibot.safeParse(formSchema, { correo: 'persona@example.org' }).success).toBe(true)
  expect(valibot.safeParse(formSchema, { correo: 'incorrecto' }).success).toBe(false)
  const individual = page.waitForEvent('download')
  await frame.locator('#exp-schema').click()
  expect((await individual).suggestedFilename()).toBe('schema.json')
})

test('el formulario exportado permite completar los tres pasos con y sin JavaScript', async ({ page, browser }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('tools/form-builder')
  const editor = page.frameLocator('iframe[title^="FormForge"]')
  await editor.locator('[data-left-tab=templates]').click()
  await editor.locator('[data-load-template=multipaso]').click()
  await editor.locator('#btn-export-modal').click()
  const pending = page.waitForEvent('download')
  await editor.locator('#exp-single').click()
  const path = await (await pending).path()
  if (!path) throw Error('Falta el formulario exportado')
  const html = await readFile(path, 'utf8')
  for (const javaScriptEnabled of [false, true]) {
    const context = await browser.newContext({ javaScriptEnabled })
    try {
      const form = await context.newPage()
      await form.setContent(html)
      const steps = form.locator('fieldset[data-step-panel]:visible')
      await expect(steps).toHaveCount(javaScriptEnabled ? 1 : 3)
      if (javaScriptEnabled) {
        await form.locator('#ms_name').fill('Persona de prueba')
        await form.locator('#ms_email').fill('persona@example.org')
        await form.locator('#ms_pass').fill('ejemplo123')
        await form.getByRole('button', { name: 'Siguiente' }).click()
        await expect(form.locator('legend:focus')).toHaveText('Perfil')
        await expect(form.locator('[aria-current=step]')).toContainText('Perfil')
      } else {
        await expect(form.locator('[type=submit]')).toBeVisible()
        await expect(form.locator('[data-step-next]')).toBeHidden()
      }
    } finally { await context.close() }
  }
})

test('edita desde la paleta y abre el inspector en móvil', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('tools/form-builder')
  const frame = page.frameLocator('iframe[title^="FormForge"]')
  await expect(frame.locator('#btn-toggle-left')).toBeVisible()
  await frame.locator('#btn-toggle-left').click()
  const fields = frame.locator('[data-field-uid]')
  const before = await fields.count()
  await frame.locator('[data-add-type=email]').click()
  await expect(fields).toHaveCount(before + 1)
  await frame.locator('#btn-toggle-right').click()
  await expect(frame.locator('#panel-right')).toHaveClass(/open/)
  await frame
    .locator('#inspector-body [data-fprop=label]')
    .fill('Correo profesional')
  await frame.locator('#inspector-body [data-fprop=label]').press('Tab')
  await expect(fields.last()).toContainText('Correo profesional')
})

test('recupera espacio y sincroniza el tema sin modificar el formulario', async ({ page }) => {
  await page.setViewportSize({ width: 1680, height: 1000 })
  await page.goto('tools/form-builder')
  const frame = page.frameLocator('iframe[title^="FormForge"]')
  const stage = frame.locator('#canvas-stage')
  await expect(frame.locator('[data-field-uid]').first()).toBeVisible()
  const rect = () => stage.evaluate(el => ({ width: el.clientWidth, height: el.clientHeight }))
  const initial = await rect()
  await frame.locator('#switch-tools').click()
  await expect(frame.locator('.topbar')).toBeHidden()
  expect((await rect()).height).toBeGreaterThan(initial.height)
  await frame.locator('#switch-tools').click()
  const code = await frame.locator('#code-viewer').textContent()
  await frame.locator('#switch-fields').click()
  await expect(frame.locator('#panel-left')).toBeHidden()
  expect((await rect()).width).toBeGreaterThan(initial.width + 100)
  await frame.locator('#btn-toggle-code').click()
  await expect(frame.locator('#code-drawer')).toBeHidden()
  expect((await rect()).height).toBeGreaterThan(initial.height + 100)
  await frame.locator('#focus-canvas').click()
  await expect(frame.locator('#panel-right')).toBeHidden()
  await expect(frame.locator('.topbar')).toBeHidden()
  await frame.locator('#focus-canvas').click()
  await expect(frame.locator('#panel-right')).toBeVisible()
  await expect(frame.locator('#panel-left')).toBeHidden()
  await frame.locator('#switch-fields').click()
  await frame.locator('#btn-toggle-code').click()
  expect(await rect()).toEqual(initial)
  await page.evaluate(() => {
    document.documentElement.classList.add('dark')
    document.documentElement.dataset.accent = 'ocean'
  })
  await expect(frame.locator('html')).toHaveAttribute('data-ui-theme', 'dark')
  await expect(frame.locator('.topbar')).toHaveCSS('background-color','rgb(29, 40, 34)')
  await expect(frame.locator('#btn-export-modal')).toHaveCSS('background-color','rgb(157, 219, 245)')
  await expect(frame.locator('#code-viewer')).toHaveText(code!)
})

test('agrupa campos en el lienzo, la vista previa y el HTML exportado', async ({ page }) => {
  await page.setViewportSize({ width: 1680, height: 1000 })
  await page.goto('tools/form-builder')
  const f = page.frameLocator('iframe[title^="FormForge"]')
  const stage = f.locator('#canvas-stage')
  await f.locator('[data-add-type=fieldset]').click()
  await f.locator('[data-add-type=url]').click()
  await expect(stage.locator('fieldset input[type=url]')).toHaveCount(1)
  await f.locator('[data-add-type=group]').click()
  await f.locator('[data-add-type=email]').dragTo(stage.locator('.ff-group-box .group-target'))
  await expect(stage.locator('.ff-group-box input[type=email]')).toHaveCount(1)
  await f.getByLabel('Grupo contenedor').selectOption({ index: 1 })
  await expect(stage.locator('fieldset input[type=email]')).toHaveCount(1)
  await page.reload()
  await expect(stage.locator('fieldset input[type=url]')).toHaveCount(1)
  await f.locator('#btn-preview').click()
  await expect(f.locator('#modal-preview fieldset input[type=url]')).toBeVisible()
  await f.locator('#modal-preview [data-close-modal]').first().click()
  const source = await f.locator('#code-viewer').textContent()
  expect(await page.evaluate(html => !!new DOMParser().parseFromString(html, 'text/html').querySelector('fieldset input[type=url]'),source ?? '')).toBe(true)
  const width = await stage.evaluate(el => el.clientWidth)
  await f.locator('#resize-right').focus()
  await f.locator('#resize-right').press('ArrowRight')
  expect(await stage.evaluate(el => el.clientWidth)).toBeGreaterThan(width)
  for (const size of [1680,1280,1024,390]) {
    await page.setViewportSize({width:size,height:900})
    for (const selector of ['#panel-center','#canvas-stage','.code-tabs','.code-content-wrap']) {
      const overflow = await f.locator(selector).evaluate(el => el.scrollWidth - el.clientWidth)
      expect(overflow, `${selector} a ${size}px`).toBeLessThanOrEqual(1)
    }
  }
})
