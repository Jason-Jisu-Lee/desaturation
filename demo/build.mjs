import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { build } from 'vite'

for (const [entry, page, title] of [['panel/play', 'game', 'Desaturation'], ['big/main', 'big', 'Desaturation, 16M pixels'], ['people/main', 'people', 'Desaturation, 16M people']]) {
  await build({ configFile: false, logLevel: 'warn', define: { BUILD: `'${Date.now()}'` }, build: { target: 'es2022', outDir: 'demo/out', assetsInlineLimit: 1e6, lib: { entry: `demo/${entry}.ts`, formats: ['iife'], name: 'demo' } } })
  const [css, js] = ['.css', '.js'].map(end => readFileSync('demo/out/' + readdirSync('demo/out').find(f => f.endsWith(end)), 'utf8'))
  writeFileSync(`demo/${page}.html`, `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<link rel="icon" href="data:,">
<style>${css}</style>
<body><script>${js.replaceAll('</script', '<\\/script')}</script>
`)
  rmSync('demo/out', { recursive: true })
}
writeFileSync('demo/stamp.js', `fresh(${Date.now()})\n`)
