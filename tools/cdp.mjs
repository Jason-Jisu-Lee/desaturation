import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

export const sleep = ms => new Promise(r => setTimeout(r, ms))

export async function open(w = 1280, h = 720) {
  const port = 9400 + (Math.random() * 400 | 0), prof = mkdtempSync(join(tmpdir(), 'cdp-'))
  const p = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--mute-audio', '--no-first-run', '--autoplay-policy=no-user-gesture-required', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, `--window-size=${w},${h}`, 'about:blank'], { stdio: 'ignore' })
  let list
  for (let i = 0; i < 60 && !list; i++) {
    await sleep(200)
    list = await fetch(`http://127.0.0.1:${port}/json`).then(r => r.json()).catch(() => null)
  }
  const ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl)
  await new Promise(r => ws.onopen = r)
  let id = 0
  const wait = new Map(), log = []
  ws.onmessage = e => {
    const m = JSON.parse(e.data)
    if (m.id) wait.get(m.id)(m), wait.delete(m.id)
    else if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) log.push(m.params.args.map(a => a.value ?? a.description).join(' '))
    else if (m.method === 'Runtime.exceptionThrown') log.push('EXC ' + (m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text))
  }
  const send = (method, params = {}) => new Promise(r => {
    wait.set(++id, r)
    ws.send(JSON.stringify({ id, method, params }))
  })
  await send('Runtime.enable')
  await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false })
  return {
    log, send,
    go: async url => {
      await send('Page.navigate', { url })
      await sleep(1500)
    },
    js: async s => {
      const r = await send('Runtime.evaluate', { expression: s, awaitPromise: true, returnByValue: true })
      if (r.result.exceptionDetails) throw Error(r.result.exceptionDetails.exception?.description ?? 'js')
      return r.result.result.value
    },
    shot: async file => {
      const r = await send('Page.captureScreenshot', { format: 'png' })
      writeFileSync(file, Buffer.from(r.result.data, 'base64'))
    },
    move: (x, y) => send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }),
    wheel: (x, y, deltaY) => send('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY }),
    click: async (x, y) => {
      for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 })
    },
    key: async k => {
      for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key: k, text: type === 'keyDown' && k.length === 1 ? k : undefined })
    },
    fps: () => send('Runtime.evaluate', { expression: 'new Promise(done => { let n = 0; const t0 = performance.now(); const f = () => { n++; performance.now() - t0 < 2000 ? requestAnimationFrame(f) : done(Math.round(n / 2)) }; requestAnimationFrame(f) })', awaitPromise: true, returnByValue: true }).then(r => r.result.result.value),
    close: async () => {
      send('Browser.close')
      await sleep(400)
      p.kill()
      await sleep(400)
      try { rmSync(prof, { recursive: true, force: true }) } catch {}
    },
  }
}
