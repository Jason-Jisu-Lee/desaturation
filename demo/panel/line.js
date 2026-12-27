DEMO.panels.push({
  name: 'Line',
  css: `
.rows { gap: 0; padding: 0; }
.top.end, .s .row { border-bottom: 2px solid var(--line); }
.s .row { padding: 0 24px; }
.s .row::before { content: ''; position: absolute; left: 0; bottom: -2px; width: calc(var(--p) * 100%); height: 2px; background: var(--off); }
.s .row .ic { background: currentColor; }
.s .row.can::before, .s .row.can::after { background: var(--accent); }
.s .row.can::after { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; }
.s .row.can .ic, .s .row.can .cost { color: var(--accent); }
.s .row.can:hover { background: color-mix(in srgb, var(--accent) 12%, transparent); }
.s .row.can:active { background: var(--accent); }
.s .row.can:active, .s .row.can:active :is(.ic, .lv, .cost) { color: var(--bg); }
.s .row.own { color: var(--dim); }
.s .btn, .s .btn:disabled { background: none; clip-path: none; padding: 0 10px; }
.s .btn:hover { color: var(--accent); box-shadow: inset 0 -2px var(--accent); }
.s .btn:active { background: var(--accent); color: var(--bg); }
.s .btn:disabled { color: var(--off); box-shadow: none; }
`,
})
