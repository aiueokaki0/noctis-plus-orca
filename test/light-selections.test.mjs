import test from 'node:test'
import assert from 'node:assert/strict'
import { contrast, mix, read } from '../scripts/theme.mjs'

const lilac = read('themes/lilac.json').tokens

// OKLab on a 0–100 lightness scale, for perceptual distances and OKLCH hue.
function lab(color) {
  const [r, g, b] = color.slice(1).match(/../g).map(x => parseInt(x, 16) / 255)
    .map(x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  ].map(x => x * 100)
}

function distance(a, b) {
  const other = lab(b)
  return Math.hypot(...lab(a).map((x, i) => x - other[i]))
}

function checkHue(color, source) {
  const [, a, b] = lab(color), [, x, y] = lab(source)
  const degrees = Math.atan2(a * y - b * x, a * x + b * y) * 180 / Math.PI
  assert.ok(Math.abs(degrees) < 3, color + ' shifted from ' + source + ' by ' + degrees + '°')
}

// Contrast ratios alone can't distinguish a darker highlight from a lighter one.
function darkerContrast(base, highlight) {
  assert.ok(contrast(highlight, '#fff') > contrast(base, '#fff'), highlight + ' must be darker than ' + base)
  return contrast(base, highlight)
}

function navigation(t) {
  const row = t['--sidebar-accent'] ?? t['--accent']
  // Orca 1.4.311 uses the full accent for a Bot chat and this mix for a focused agent pane.
  const focused = mix(t['--sidebar-foreground'], row, 0.12)
  return { sidebar: t['--sidebar'], tab: t['--tab-active'], row, focused }
}

for (const { id, path } of read('orca-plugin.json').contributes.themes) {
  const { base, tokens: t } = read(path)
  if (base !== 'light') continue
  const palette = read('palettes/' + id + '.json').colors

  test(id + ': text selection stands out on native chat surfaces at least as much as Lilac', () => {
    if (id === 'lilac') assert.equal(t['--chat-selection'], '#d7d3f3')
    if (id === 'lux') assert.equal(t['--chat-selection'], '#c5e2e5')
    checkHue(t['--chat-selection'], palette['list.inactiveSelectionBackground'])
    for (const key of ['--background', '--chat-inline-code', '--chat-user-message']) {
      const minimum = darkerContrast(lilac[key], lilac['--chat-selection'])
      assert.ok(darkerContrast(t[key], t['--chat-selection']) >= minimum, key)
      assert.ok(distance(t[key], t['--chat-selection']) >= distance(lilac[key], lilac['--chat-selection']), key)
    }
  })

  if (id === 'lux') {
    test('lux: keep the cream sidebar and original cyan tab with a separate Bot highlight', () => {
      const actual = navigation(t)
      assert.deepEqual(actual, {
        sidebar: '#f9f1e1', tab: '#d2f3f9', row: '#d7eff5', focused: '#cbe0e3'
      })
      for (const row of [actual.row, actual.focused]) assert.ok(contrast(t['--foreground'], row) >= 4.5)
    })
    continue
  }

  test(id + ': Bot chat, focused agent and active tab follow Lilac’s light-to-dark order', () => {
    const actual = navigation(t), reference = navigation(lilac)
    checkHue(actual.tab, palette['list.hoverBackground'])
    checkHue(actual.row, palette['list.hoverBackground'])
    for (const [a, b] of [['sidebar', 'row'], ['sidebar', 'tab'], ['sidebar', 'focused'], ['row', 'tab']]) {
      const target = darkerContrast(reference[a], reference[b])
      assert.ok(Math.abs(darkerContrast(actual[a], actual[b]) - target) < 0.015, a + ' / ' + b)
      const delta = distance(actual[a], actual[b]) - distance(reference[a], reference[b])
      assert.ok(Math.abs(delta) < 0.7, a + ' / ' + b + ' distance')
    }
    darkerContrast(actual.row, actual.focused)
    darkerContrast(actual.focused, actual.tab)
    for (const row of [actual.row, actual.focused]) assert.ok(contrast(t['--foreground'], row) >= 4.5)
  })
}
