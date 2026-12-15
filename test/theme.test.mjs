import test from 'node:test'
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { read, makeTheme, contrast, mix } from '../scripts/theme.mjs'

const manifest = read('orca-plugin.json')
const scopes = read('palettes/scopes.json')
const chat = read('chat.json')
const variants = manifest.contributes.themes
const darkIds = ['noctis', 'azureus', 'bordo', 'obscuro', 'sereno', 'uva', 'viola', 'minimus']
const simple = new Set(Object.values(scopes).flat().filter(x => !/\s/.test(x)))
const noctisChat = {
  // brezinben.noctis 1.0.0: link token, native link, native inline code.
  lilac: ['#007989', '#045580', '#2f2480'],
  lux: ['#007d8d', '#007180', '#266e76'],
  hibernus: ['#007b8b', '#00707e', '#256e77']
}

test('plugin and development package have the same release metadata', () => {
  const metadata = read('package.json')
  assert.equal(manifest.id, metadata.name)
  assert.equal(manifest.version, metadata.version)
  assert.equal(manifest.license, metadata.license)
  assert.equal(manifest.repository, 'https://github.com/aiueokaki0/noctis-plus-orca')
})

test('Noctis+ display names preserve the variant names and omit the suffix for the base theme', () => {
  assert.equal(manifest.name, 'Noctis+ for Orca')
  assert.ok(manifest.cover.alt.includes(manifest.name))
  for (const { id, title } of variants) {
    const suffix = id === 'noctis' ? '' : ' ' + id[0].toUpperCase() + id.slice(1)
    assert.equal(title, 'Noctis+' + suffix, id)
  }
})

test('content only, with ten light themes and the eight original Noctis dark themes', () => {
  assert.equal(manifest.execution, 'data')
  assert.deepEqual(Object.keys(manifest.contributes), ['themes', 'terminalThemes'])
  assert.deepEqual(variants.filter(v => !darkIds.includes(v.id)).map(v => v.id).sort(),
    ['amber', 'copper', 'coral', 'hibernus', 'lilac', 'lux', 'rose', 'slate', 'teal', 'verdant'])
  assert.deepEqual(variants.slice(10).map(v => v.id), darkIds)
  assert.equal(variants[0].id, 'lilac')
  assert.equal(Object.values(scopes).flat().length, 673)
  assert.equal(simple.size, 331)
})

for (const { id, path } of variants) {
  const theme = read(path)
  const palette = read('palettes/' + id + '.json')
  const dark = darkIds.includes(id)
  const config = { ...chat[palette.base], ...chat.overrides[id] }
  const t = theme.tokens
  const c = palette.colors
  const canvas = dark ? mix(t['--foreground'], t['--background'], 0.05) : t['--background']
  // Noctis for Orca flattens Azureus's translucent list color over editor.background.
  const hover = id === 'azureus' ? '#04395a' : c['list.hoverBackground']
  test(id + ': reproducible, within 16 KiB, original canvas and text', () => {
    assert.equal(theme.base, dark ? 'dark' : 'light')
    if (dark) assert.equal(palette.source, 'liviuschera.noctis')
    assert.equal(t['--tab-active'], hover)
    assert.deepEqual(theme, makeTheme(palette, config))
    assert.ok(statSync(new URL('../' + path, import.meta.url)).size <= 16384)
    for (const [token, original] of Object.entries({
      background: 'editor.background', foreground: 'editor.foreground',
      'editor-surface': 'editor.background', sidebar: 'sideBar.background',
      'tab-inactive': 'sideBar.background',
      'tab-bar': 'sideBar.background', card: 'editorGroupHeader.tabsBackground',
      'editor-selection': 'editor.selectionBackground'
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
    check('text-link', 'editor-surface')
    const chatLink = mix(t['--text-link'], t['--foreground'], 0.7)
    assert.ok(contrast(t['--chat-muted-foreground'], canvas) >= 4.5)
    assert.ok(contrast(chatLink, canvas) >= 4.5)
    if (dark) {
      assert.equal(t['--chat-inline-code-foreground'], c['textPreformat.foreground'])
      assert.equal(t['--text-link'], c['textLink.foreground'])
      assert.ok(contrast(t['--chat-user-message'], canvas) >= 1.10)
      assert.ok(contrast(t['--chat-user-message'], t['--chat-selection']) >= 1.35)
      assert.ok(contrast(t['--chat-user-message'], mix(t['--foreground'], canvas, 0.98)) >= 4.5)
    }
    for (const surface of ['background', 'chat-user-message', 'chat-inline-code', 'chat-code-block']) {
      assert.ok(contrast(chatLink, t['--' + surface]) >= 4.5, 'chat link / ' + surface)
    }
    if (noctisChat[id]) {
      assert.deepEqual([t['--text-link'], chatLink, t['--chat-inline-code-foreground']], noctisChat[id])
    }
    for (const key of Object.keys(t).filter(k => k.startsWith('--git-decoration-'))) check(key.slice(2), 'sidebar', 3)
  })

  test(id + ': sidebar labels, menu surfaces and enabled send button', () => {
    const sidebar = t['--sidebar'], ink = t['--worktree-sidebar-foreground']
    assert.ok(contrast(mix(ink, sidebar, 0.8), sidebar) >= 4.5)
    assert.ok(contrast(mix(ink, sidebar, 0.65), sidebar) >= (dark ? 4.5 : 3))
    assert.ok(contrast(ink, sidebar) > contrast(t['--sidebar-foreground'], sidebar))
    assert.equal(t['--popover'], id === 'lilac' ? '#e7e5f5' : c['menu.background'])
    assert.equal(t['--accent'], id === 'lilac' ? '#e4e0fd' : hover)
    assert.ok(contrast(t['--foreground'], t['--popover']) >= 4.5)
    assert.equal(t['--popover-foreground'], ink)
    assert.ok(contrast(ink, mix(dark ? '#fff' : '#000', t['--popover'], 0.08)) >= 4.5)
    assert.ok(contrast(ink, t['--accent']) >= 4.5)
    const disabled = mix(t['--foreground'], t['--background'], 0.12)
    assert.ok(contrast(t['--primary'], '#fff') < contrast(c['button.background'], '#fff'))
    assert.ok(contrast(t['--primary'], disabled) >= 1.25)
    assert.ok(contrast(t['--primary-foreground'], t['--primary']) >= 5)
  })

  test(id + ': Bot chat highlight stays distinct without changing the menu or Settings', () => {
    const row = t['--sidebar-accent'] ?? t['--accent']
    const worktree = t['--worktree-sidebar-accent'] ?? row
    assert.equal(worktree, t['--accent'])
    assert.ok(contrast(row, t['--sidebar']) >= 1.07)
    assert.ok(contrast(row, t['--accent-foreground']) >= 4.5)
    if (id === 'lilac') {
      assert.equal(row, '#e4e0fd')
      assert.equal(t['--tab-active'], '#d2ccff')
      assert.equal(t['--tab-bar'], '#edecf8')
    } else if (dark) {
      assert.equal(row, mix(hover, t['--sidebar'], 0.65))
      assert.ok(contrast(row, t['--sidebar-foreground']) >= 4.5)
      assert.ok(contrast(row, t['--sidebar']) < contrast(hover, t['--sidebar']))
    } else {
      assert.equal(t['--tab-active'], t['--accent'])
      assert.equal(row, mix(t['--tab-active'], '#fff', 0.25))
      assert.ok(contrast(row, '#fff') < contrast(t['--tab-active'], '#fff'))
    }
  })

  test(id + ': neutral tab titles remain legible when selected, inactive or hovered', () => {
    assert.equal(t['--tab-bar'], t['--sidebar'])
    assert.equal(t['--tab-inactive'], t['--sidebar'])
    const active = t['--tab-active-foreground'], inactive = t['--tab-inactive-foreground']
    assert.equal(active, dark ? '#f5f5f6' : '#26282b')
    assert.equal(inactive, dark ? '#c7cace' : '#4b4e53')
    for (const surface of [t['--tab-active'], t['--tab-inactive'], t['--tab-bar']]) {
      assert.ok(contrast(active, surface) > contrast(inactive, surface))
      assert.ok(contrast(inactive, surface) >= 4.5)
    }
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

test('light outgoing bubbles reuse lighter palette colors distinct from the canvas', () => {
  const sources = {
    lux: 'panel.background',
    hibernus: 'editor.snippetTabstopHighlightBorder',
    coral: 'editorSuggestWidget.selectedBackground',
    copper: 'editorSuggestWidget.selectedBackground'
  }
  const previous = {
    lilac: '#DCD9FC', lux: '#F5E6C7', hibernus: '#D2EBF0', rose: '#F6DCE7', verdant: '#D4EADB',
    amber: '#F6E1BB', slate: '#D7E4EC', coral: '#F9DBCF', teal: '#C5E9E5', copper: '#ECD8C7'
  }
  const colors = new Set()
  for (const { id, path } of variants) {
    if (darkIds.includes(id)) continue
    const t = read(path).tokens
    const c = read('palettes/' + id + '.json').colors
    const color = t['--chat-user-message']
    const source = id === 'lilac' ? t['--accent'] : c[sources[id] ?? 'list.hoverBackground']
    assert.equal(color, source.toUpperCase(), id)
    assert.ok(contrast(color, '#fff') < contrast(previous[id], '#fff'), id)
    assert.ok(contrast(color, t['--background']) >= 1.08, id)
    assert.ok(contrast(color, mix(t['--foreground'], t['--background'], 0.98)) >= 4.5, id)
    colors.add(color)
  }
  assert.equal(colors.size, 10)
})

test('lighter bubbles retain the original Noctis+ link colors', () => {
  for (const [id, ink] of Object.entries({ rose: '#a74267', verdant: '#337257', teal: '#226f69' })) {
    assert.equal(read('themes/' + id + '.json').tokens['--text-link'], ink)
  }
})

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
  assert.throws(() => makeTheme(palette, { 'user-message': '#ababab' }), /Chat link needs/)
  assert.throws(() => makeTheme(palette, { 'inline-code-foreground': '#e9a149' }), /4.5:1/)
  assert.equal(makeTheme(palette, { 'inline-code-foreground': '#203060' }).tokens['--chat-inline-code-foreground'], '#203060')
  assert.throws(() => makeTheme(palette, { 'user-message': 'var(--primary)' }), /hex/)
  assert.throws(() => makeTheme(palette, { message: '#abcdef' }), /Unknown chat/)
})
