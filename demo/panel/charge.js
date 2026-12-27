DEMO.panels.push({
  name: 'Charge',
  css: `
.rows { gap: 10px; }
.top.end, .rows { background: none; border: 0; }
.s .row { background: var(--bg); color: var(--c); overflow: hidden; }
.s .row:disabled { color: color-mix(in srgb, var(--c) 70%, var(--dim)); }
.s .row::before { content: ''; position: absolute; z-index: -1; inset: 0; width: calc(var(--p) * 100%); background: color-mix(in srgb, var(--c) 24%, var(--bg)); }
.s .row .ic { background: currentColor; }
.s .row .lv { color: inherit; }
.s .row.can { color: var(--bg); background: var(--c); }
.s .row.can::before { background: var(--c); }
.s .row.can:hover::before { background: color-mix(in srgb, var(--c) 80%, #fff); }
.s .row.can:active::before { background: #fff; }
.s .row.own { color: var(--c); }
.s .btn { background: var(--bg); box-shadow: inset 0 0 0 2px var(--line); clip-path: none; }
.s .btn:hover { background: var(--line); }
.s .btn:active { background: var(--text); color: var(--bg); }
.s .btn:disabled { background: var(--bg); }
`,
})
