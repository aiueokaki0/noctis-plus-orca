import { readFileSync } from 'node:fs'

export const read = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url), 'utf8'))
const scopes = read('palettes/scopes.json')

function rgb(hex) {
  if (!/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) throw Error('Expected an opaque hex color: ' + hex)
  const value = hex.length === 4 ? hex.slice(1).replace(/./g, '$&$&') : hex.slice(1)
  return value.match(/../g).map(x => parseInt(x, 16))
}

function luminance(hex) {
  const [r, g, b] = rgb(hex).map(x => x / 255)
    .map(x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
  return r * 0.2126 + g * 0.7152 + b * 0.0722
}

export function contrast(a, b) {
  const x = luminance(a), y = luminance(b)
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

// Keep the original whenever possible. Search both directions in 1/255 steps.
function readable(original, surfaces, minimum = 4.5) {
  const passes = color => surfaces.every(bg => contrast(color, bg) >= minimum)
  if (passes(original)) return original
  const channels = rgb(original)
  for (let step = 1; step <= 255; step++) {
    for (const end of [0, 255]) {
      const candidate = '#' + channels.map(x => Math.round(x + (end - x) * step / 255)
        .toString(16).padStart(2, '0')).join('')
      if (passes(candidate)) return candidate
    }
  }
  throw Error('No readable color for ' + surfaces.join(', '))
}

// Merge foreground and fontStyle per selector, retaining later settings. Orca
// cannot match descendants. Group equal styles to fit the 16 KiB theme limit.
function syntaxRules({ syntax, colors }) {
  const selectors = new Map()
  for (const [name, list] of Object.entries(scopes)) {
    const settings = { ...syntax[name] }
    if (settings.foreground) {
      settings.foreground = readable(settings.foreground, [colors['editor.background']], 3)
    }
    for (const scope of list) {
      if (/\s/.test(scope)) continue
      selectors.set(scope, { ...selectors.get(scope), ...settings })
    }
  }
  const groups = new Map()
  for (const [scope, settings] of selectors) {
    const key = JSON.stringify(settings)
    if (!groups.has(key)) groups.set(key, { scope: [], settings })
    groups.get(key).scope.push(scope)
  }
  return [...groups.values()]
}

function chatTokens(c, config) {
  const bg = c['editor.background'], fg = c['editor.foreground']
  const values = {
    'user-message': c['list.hoverBackground'],
    'bold-foreground': fg,
    'muted-foreground': c.descriptionForeground,
    'inline-code': c['tab.inactiveBackground'],
    'inline-code-foreground': c['textPreformat.foreground'],
    'inline-code-border': c['tab.border'],
    'code-block': c['textCodeBlock.background'],
    'selection': c['list.inactiveSelectionBackground'],
    'selection-foreground': fg
  }
  for (const [key, value] of Object.entries(config)) {
    if (!Object.hasOwn(values, key)) throw Error('Unknown chat key: ' + key)
    if (value === null) continue
    rgb(value)
    values[key] = value
  }
  for (const key of ['user-message', 'code-block']) {
    if (contrast(fg, values[key]) < 4.5) throw Error(key + ' needs 4.5:1 contrast with ' + fg)
  }
  const user = values['user-message'], inline = values['inline-code']
  const pairs = {
    'bold-foreground': [bg, user],
    'muted-foreground': [bg, values['code-block']],
    'inline-code-foreground': [inline],
    'selection-foreground': [values.selection]
  }
  for (const [key, surfaces] of Object.entries(pairs)) {
    const color = readable(values[key], surfaces)
    if (config[key] && color !== values[key]) throw Error(key + ' needs 4.5:1 contrast')
    values[key] = color
  }
  const tokens = Object.fromEntries(Object.entries(values).map(([k, v]) => ['--chat-' + k, v]))
  tokens['--text-link'] = readable(c['textLink.foreground'], [bg, user, inline, values['code-block']])
  return tokens
}

export function makeTheme(palette, config) {
  const { base, colors: c } = palette
  const bg = c['editor.background'], fg = c['editor.foreground']
  const sidebar = c['sideBar.background'], bar = c['editorGroupHeader.tabsBackground']
  const tokens = {
    '--background': bg,
    '--editor-surface': bg,
    '--foreground': fg,
    '--editor-selection': c['editor.selectionBackground'],
    '--card': bar,
    '--popover': c['menu.background'],
    '--popover-foreground': readable(c['menu.foreground'], [c['menu.background']]),
    '--primary': c['button.background'],
    '--primary-foreground': readable(c['button.foreground'], [c['button.background']]),
    '--muted': bg,
    '--muted-foreground': readable(c.descriptionForeground, [bg]),
    '--accent': c['list.hoverBackground'],
    '--accent-foreground': c['list.hoverForeground'],
    '--border': c['panel.border'],
    '--input': c['input.border'],
    '--ring': c['editorCursor.foreground'],
    '--sidebar': sidebar,
    '--sidebar-foreground': readable(c['sideBar.foreground'], [sidebar]),
    '--host-badge': c['badge.background'],
    '--host-badge-foreground': readable(c['badge.foreground'], [c['badge.background']]),
    '--tab-bar': bar,
    '--tab-active': c['tab.activeBackground'],
    '--tab-active-foreground': readable(c['tab.activeForeground'], [c['tab.activeBackground'], bar]),
    '--tab-inactive': c['tab.inactiveBackground'],
    '--tab-inactive-foreground': readable(c['tab.inactiveForeground'], [c['tab.inactiveBackground']]),
    '--split-divider': c['editorGroup.border'],
    '--diff-added': c['gitDecoration.addedResourceForeground'],
    '--diff-removed': c['gitDecoration.deletedResourceForeground'],
    '--diff-added-emphasis': c['diffEditor.insertedTextBackground'],
    '--diff-removed-emphasis': c['diffEditor.removedTextBackground'],
    ...chatTokens(c, config)
  }
  for (const kind of ['added', 'modified', 'deleted', 'untracked', 'ignored']) {
    const color = c['gitDecoration.' + kind + 'ResourceForeground']
    tokens['--git-decoration-' + kind] = readable(color.slice(0, 7), [sidebar], 3)
  }
  return { schemaVersion: 1, base, tokens, tokenColors: syntaxRules(palette) }
}
