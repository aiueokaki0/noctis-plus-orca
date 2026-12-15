import test from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { read, makeTheme, contrast } from '../scripts/theme.mjs'

const manifest = read('orca-plugin.json')
const scopes = read('palettes/scopes.json')
const chat = read('chat.json')
const variants = manifest.contributes.themes
const simple = new Set(Object.values(scopes).flat().filter(x => !/\s/.test(x)))

test('content only, with three Noctis and seven Light Plus themes', () => {
  assert.equal(manifest.execution, 'data')
  assert.deepEqual(Object.keys(manifest.contributes), ['themes'])
  assert.deepEqual(variants.map(v => v.id).sort(),
    ['amber', 'copper', 'coral', 'hibernus', 'lilac', 'lux', 'rose', 'slate', 'teal', 'verdant'])
  assert.equal(variants[0].id, 'lilac')
  assert.equal(Object.values(scopes).flat().length, 673)
  assert.equal(simple.size, 331)
})

for (const { id, path } of variants) {
  const theme = read(path)
  const palette = read('palettes/' + id + '.json')
  const config = { ...chat.light, ...chat.overrides[id] }
  const t = theme.tokens
  test(id + ': reproducible, within 16 KiB, original canvas and text', () => {
    assert.equal(theme.base, 'light')
    assert.deepEqual(theme, makeTheme(palette, config))
    assert.ok(statSync(new URL('../' + path, import.meta.url)).size <= 16384)
    for (const [token, original] of Object.entries({
      background: 'editor.background', foreground: 'editor.foreground',
      'editor-surface': 'editor.background', sidebar: 'sideBar.background',
      'tab-active': 'tab.activeBackground', 'tab-inactive': 'tab.inactiveBackground',
      primary: 'button.background', 'editor-selection': 'editor.selectionBackground'
    })) assert.equal(t['--' + token], palette.colors[original])
    for (const [token, color] of Object.entries(config)) {
      if (color != null) assert.equal(t['--chat-' + token], color)
    }
  })

  test(id + ': text, navigation and chat colors meet contrast thresholds', () => {
    const check = (a, b, min = 4.5) => assert.ok(contrast(t['--' + a], t['--' + b]) >= min, a + ' / ' + b)
    for (const surface of ['background', 'card', 'chat-user-message', 'chat-code-block']) check('foreground', surface)
    for (const surface of ['primary', 'accent', 'sidebar', 'tab-active', 'tab-inactive', 'host-badge',
      'muted', 'popover', 'chat-inline-code', 'chat-selection']) check(surface + '-foreground', surface)
    for (const surface of ['background', 'chat-user-message']) check('chat-bold-foreground', surface)
    for (const surface of ['background', 'chat-code-block']) check('chat-muted-foreground', surface)
    for (const surface of ['background', 'chat-user-message', 'chat-inline-code']) check('text-link', surface)
    for (const key of Object.keys(t).filter(k => k.startsWith('--git-decoration-'))) check(key.slice(2), 'sidebar', 3)
  })

  test(id + ': all simple selectors retain style and legible source colors', () => {
    const actual = new Map()
    for (const { scope, settings } of theme.tokenColors) {
      for (const name of scope) {
        assert(!actual.has(name))
        actual.set(name, settings)
      }
    }
    assert.deepEqual(new Set(actual.keys()), simple)
    const expected = new Map()
    for (const [group, names] of Object.entries(scopes)) {
      for (const name of names) expected.set(name, { ...expected.get(name), ...palette.syntax[group] })
    }
    for (const [name, settings] of actual) {
      const original = expected.get(name)
      assert.equal(settings.fontStyle, original.fontStyle, name)
      if (!original.foreground) continue
      assert.ok(contrast(settings.foreground, t['--editor-surface']) >= 3, name)
      if (contrast(original.foreground, t['--editor-surface']) >= 3) {
        assert.equal(settings.foreground, original.foreground, name)
      }
    }
  })
}

test('chat overrides leave syntax and the source palette intact', () => {
  const palette = read('palettes/lilac.json')
  const original = structuredClone(palette)
  const theme = makeTheme(palette, { 'user-message': '#DCD9FC' })
  const custom = makeTheme(palette, { 'user-message': '#FFF0E0', 'code-block': '#fafaff' })
  assert.equal(theme.tokens['--chat-user-message'], '#DCD9FC')
  assert.equal(custom.tokens['--chat-user-message'], '#FFF0E0')
  assert.equal(custom.tokens['--chat-code-block'], '#fafaff')
  assert.deepEqual(custom.tokenColors, theme.tokenColors)
  assert.deepEqual(palette, original)
  assert.throws(() => makeTheme(palette, { 'user-message': '#000000' }), /4.5:1/)
  assert.throws(() => makeTheme(palette, { 'user-message': 'var(--primary)' }), /hex/)
  assert.throws(() => makeTheme(palette, { message: '#abcdef' }), /Unknown chat/)
})
