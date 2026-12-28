import { readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { build } from 'vite'

await build({ configFile: false, logLevel: 'warn', define: { BUILD: `'${Date.now()}'` }, build: { target: 'es2022', outDir: 'demo/out', assetsInlineLimit: 1e6, lib: { entry: 'demo/panel/play.ts', formats: ['iife'], name: 'demo' } } })
const [css, js] = ['.css', '.js'].map(end => readFileSync('demo/out/' + readdirSync('demo/out').find(f => f.endsWith(end)), 'utf8'))
writeFileSync('demo/game.html', `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Desaturation</title>
<link rel="icon" href="data:,">
<style>${css}</style>
<body><script>${js.replaceAll('</script', '<\\/script')}</script>
`)
writeFileSync('demo/stamp.js', `fresh(${Date.now()})\n`)
rmSync('demo/out', { recursive: true })
