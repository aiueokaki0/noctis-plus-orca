import test from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { read, makeTerminalTheme, contrast, mix } from '../scripts/theme.mjs'

const { themes, terminalThemes } = read('orca-plugin.json').contributes
const colors = ['Black', 'Red', 'Green', 'Yellow', 'Blue', 'Magenta', 'Cyan', 'White']

test('every app palette has exactly one matching terminal theme', () => {
  assert.equal(terminalThemes.length, 18)
  assert.deepEqual(terminalThemes, themes.map(({ id, title }) =>
    ({ id, title, path: 'terminal/' + id + '.json' })))
  assert.equal(new Set(terminalThemes.map(t => t.title)).size, 18)
  assert.equal(terminalThemes.find(t => t.id === 'noctis').title, 'Noctis Plus')
})

for (const { id, path } of terminalThemes) {
  const palette = read('palettes/' + id + '.json')
  const { colors: c, base } = palette
  const file = read(path)
  const t = file.terminal

  test(id + ': terminal preserves canvas, text and cursor with a visible selection', () => {
    assert.deepEqual(file, makeTerminalTheme(palette))
    assert.equal(file.schemaVersion, 1)
    assert.equal(file.mode, read('themes/' + id + '.json').base)
    assert.ok(statSync(new URL('../' + path, import.meta.url)).size <= 16384)
    assert.equal(Object.keys(t).length, 22)
    for (const value of Object.values(t)) assert.match(value, /^#[\da-f]{6}$/i)
    assert.equal(t.background, c['terminal.background'])
    assert.equal(t.foreground, c['terminal.foreground'])
    assert.equal(t.cursor, c['terminalCursor.foreground'])
    assert.equal(t.cursorAccent, c['terminalCursor.background'])
    assert.ok(contrast(t.foreground, t.background) >= 4.5)
    assert.ok(contrast(t.cursor, t.background) >= 4.5)
    assert.ok(contrast(t.cursor, t.cursorAccent) >= 4.5)
    assert.ok(contrast(t.selectionForeground, t.selectionBackground) >= 4.5)
    assert.ok(contrast(t.background, t.selectionBackground) >= 1.18)
    if (id === 'lilac') assert.equal(t.selectionBackground, '#d0ccef')
    if (base === 'dark') {
      const color = c['editor.selectionBackground']
      assert.equal(t.selectionBackground, mix(color.slice(0, 7), t.background, parseInt(color.slice(7), 16) / 255))
    }
  })

  test(id + ': sixteen distinct and readable ANSI inks, preserving legible originals', () => {
    const inks = new Set()
    for (const name of colors) {
      const standard = name.toLowerCase()
      const bright = 'bright' + name
      for (const [key, source] of [[standard, 'terminal.ansi' + name], [bright, 'terminal.ansiBright' + name]]) {
        const color = t[key]
        assert.ok(contrast(color, t.background) >= 4.5, key)
        if (contrast(c[source], t.background) >= 4.5) assert.equal(color, c[source])
        inks.add(color)
      }
      if (base === 'light') {
        assert.ok(contrast(t[standard], t.background) >= 5.7)
        assert.ok(contrast(t[standard], '#fff') > contrast(t[bright], '#fff'))
      } else if (name === 'Black') {
        assert.ok(contrast(t.brightBlack, t.background) >= 5.7)
      }
    }
    assert.equal(inks.size, 16)
  })
}
