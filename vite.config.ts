import tailwind from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { readFile } from 'node:fs/promises'
import { defineConfig, transformWithEsbuild, type Plugin } from 'vite'

// The sandbox builds a srcdoc from raw strings, so Vite's normal JS/CSS
// minification never sees the embedded sources.
function minifyDesignerSources(): Plugin {
  return {
    name: 'minify-form-designer-sources',
    enforce: 'pre',
    apply: 'build',
    async load(id) {
      const [path, query] = id.split('?')
      if (!query || !new URLSearchParams(query).has('raw') ||
        !/\/tools\/form-builder\/designer\/.+\.(css|js)$/.test(path)) return
      const source = await readFile(path, 'utf8')
      const { code } = await transformWithEsbuild(source, path, {
        loader: path.endsWith('.css') ? 'css' : 'js', minify: true,
        target: 'es2022', sourcemap: false,
      })
      return 'export default ' + JSON.stringify(code)
    },
  }
}

export default defineConfig(({ mode }) => ({
  base: process.env.VITE_BASE ?? (mode === 'production' ? '/frontkit/' : '/'),
  plugins: [minifyDesignerSources(), vue(), tailwind()],
  worker: { format: 'es', rollupOptions: { output: { chunkFileNames: 'assets/worker-chunk-[name]-[hash].js' } } },
  build: {
    manifest: true,
    rollupOptions: { output: { manualChunks: { emmet: ['emmet'] } } },
  },
}))
