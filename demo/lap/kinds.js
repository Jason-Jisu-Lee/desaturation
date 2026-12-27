DEMO.sparks.push(
  {
    name: 'Fountain',
    move({ k, of, r, q }, t) {
      const a = -Math.PI * (0.2 + 0.6 * (k + r) / of), v = 0.7 + q * 0.6
      return [Math.cos(a) * v * DEMO.ease(t), Math.sin(a) * v * DEMO.ease(t) + 0.35 * t * t]
    },
  },
  {
    name: 'Pop',
    move({ k, of }, t, { turn }) {
      const a = -Math.PI * (k + 0.3 + turn * 0.4) / of, v = DEMO.ease(Math.min(1, t * 1.6))
      return [Math.cos(a) * v, Math.sin(a) * v]
    },
  },
  {
    name: 'Firework',
    move({ k, of, r }, t, { turn, side }) {
      const up = DEMO.ease(Math.min(1, t / 0.45)), a = (k + turn) / of * Math.PI * 2, v = DEMO.ease(DEMO.span(t, 0.4, 1)) * (0.5 + r * 0.2)
      return [side * up * turn * 0.25 + Math.cos(a) * v, -up * 0.85 + Math.sin(a) * v]
    },
  },
  {
    name: 'Jump',
    move({ k, of, r }, t) {
      const h = Math.sin(Math.min(1, t * (0.75 + r * 0.25)) * Math.PI * 0.7)
      return [(k - (of - 1) / 2) * 1.5 / of * DEMO.ease(Math.min(1, t * 2)), -h * (0.45 + r * 0.75)]
    },
  },
  {
    name: 'Pinwheel',
    move({ k, of }, t, { turn, side }) {
      const v = DEMO.ease(t), a = (k + turn) / of * Math.PI * 2 + side * v * 4
      return [Math.cos(a) * v * 0.6, -v * 0.7 + Math.sin(a) * v * 0.6]
    },
  },
  { name: 'Mix, a new one each time' },
)
