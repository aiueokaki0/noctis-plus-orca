import { readFileSync } from 'node:fs'

export const read = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url), 'utf8'))
const scopes = read('palettes/scopes.json')
// --text-link in brezinben.noctis 1.0.0 (Orca community mirror cc62c015).
const noctisLinks = {
  'Noctis Lilac': '#007989',
  'Noctis Lux': '#007d8d',
  'Noctis Hibernus': '#007b8b'
}
// Preserve the Plus 0.2.6 inks that would otherwise lighten with the bubbles.
const plusLinks = {
  'Noctis Rose': '#a74267',
  'Noctis Verdant': '#337257',
  'Noctis Teal': '#226f69'
}
// Match Lilac's distances from the sidebar, except for Lux's cyan-on-cream palette.
// Lux keeps its original list.hoverBackground for the active tab.
const lightHighlights = {
  'Noctis Lux':      { row: '#d7eff5' },
  'Noctis Hibernus': { tab: '#b2daf3', row: '#d5e9f6' },
  'Noctis Rose':     { tab: '#fdc4da', row: '#fedde9' },
  'Noctis Verdant':  { tab: '#b6e0c6', row: '#d5eede' },
  'Noctis Amber':    { tab: '#ebcf9b', row: '#f4e2c2' },
  'Noctis Slate':    { tab: '#bdd7e5', row: '#d8e8f1' },
  'Noctis Coral':    { tab: '#ffc5b1', row: '#ffddd1' },
  'Noctis Teal':     { tab: '#ace0da', row: '#cfeeea' },
  'Noctis Copper':   { tab: '#f3c69f', row: '#f5dcc7' }
}

function rgb(hex) {
  if (!/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) throw Error('Expected an opaque hex color: ' + hex)
  const value = hex.length === 4 ? hex.slice(1).replace(/./g, '$&$&') : hex.slice(1)
  return value.match(/../g).map(x => parseInt(x, 16))
}

// Orca's native chat uses color-mix(in srgb, ...) for links and code.
export function mix(a, b, weight) {
  const other = rgb(b)
  return '#' + rgb(a).map((x, i) => Math.round(x * weight + other[i] * (1 - weight))
    .toString(16).padStart(2, '0')).join('')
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

const ansiNames = ['Black', 'Red', 'Green', 'Yellow', 'Blue', 'Magenta', 'Cyan', 'White']

function over(color, background) {
  if (/^#[\da-f]{8}$/i.test(color)) {
    return mix(color.slice(0, 7), background, parseInt(color.slice(7), 16) / 255)
  }
  rgb(color)
  return color
}

export function makeTerminalTheme({ base, colors: c }) {
  const background = c['terminal.background']
  const foreground = c['terminal.foreground']
  // Flatten VS Code's translucent selections over the terminal, as Noctis does.
  const editorSelection = over(c['editor.selectionBackground'], background)
  const selectionBackground = contrast(editorSelection, background) >= 1.2
    ? editorSelection
    : mix(editorSelection, over(c['selection.background'], background), 0.5)
  const terminal = {
    background, foreground,
    cursor: c['terminalCursor.foreground'],
    cursorAccent: c['terminalCursor.background'],
    selectionBackground,
    selectionForeground: readable(foreground, [selectionBackground])
  }
  // Leave room for brighter variants without washing out their text.
  for (const name of ansiNames) {
    const key = name.toLowerCase()
    terminal[key] = readable(c['terminal.ansi' + name], [background], base === 'light' ? 5.7 : 4.5)
    const brightMin = base === 'dark' && name === 'Black' ? 5.7 : 4.5
    terminal['bright' + name] = readable(c['terminal.ansiBright' + name], [background], brightMin)
  }
  return { schemaVersion: 1, mode: base, terminal }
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

function chatTokens({ base, name, colors: c }, config) {
  const bg = c['editor.background'], fg = c['editor.foreground']
  const dark = base === 'dark'
  const canvas = dark ? mix(fg, bg, 0.05) : bg
  // Orca drops Noctis's low-contrast #e9a149 and uses --chat-code-foreground.
  // Use the rendered ink directly so the app keeps our inline background too.
  const codeInk = dark ? c['textPreformat.foreground'] : mix(fg, bg, 0.85)
  const values = {
    'user-message': dark ? mix(over(c['editor.selectionBackground'], bg), bg, 0.7) : c['list.hoverBackground'],
    'bold-foreground': fg,
    'muted-foreground': c.descriptionForeground,
    'inline-code': c['tab.inactiveBackground'],
    'inline-code-foreground': codeInk,
    'inline-code-border': c['tab.border'],
    'code-block': dark ? c['terminal.background'] : c['textCodeBlock.background'],
    'selection': dark ? mix(c['editorCursor.foreground'], bg, 0.27) : c['list.inactiveSelectionBackground'],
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
    'bold-foreground': [canvas, user],
    'muted-foreground': [canvas, values['code-block']],
    'inline-code-foreground': [inline],
    'selection-foreground': [values.selection]
  }
  for (const [key, surfaces] of Object.entries(pairs)) {
    const color = readable(values[key], surfaces)
    if (config[key] && color !== values[key]) throw Error(key + ' needs 4.5:1 contrast')
    values[key] = color
  }
  const tokens = Object.fromEntries(Object.entries(values).map(([k, v]) => ['--chat-' + k, v]))
  const link = dark ? c['textLink.foreground'] : noctisLinks[name] ??
    readable(plusLinks[name] ?? c['textLink.foreground'], [bg, user, inline, values['code-block']])
  const chatLink = mix(link, fg, 0.7)
  for (const surface of [canvas, user, inline, values['code-block']]) {
    if (contrast(chatLink, surface) < 4.5) throw Error('Chat link needs 4.5:1 contrast on ' + surface)
  }
  tokens['--text-link'] = link
  return tokens
}

export function makeTheme(palette, config) {
  const { base, colors: c } = palette
  const bg = c['editor.background'], fg = c['editor.foreground']
  const sidebar = c['sideBar.background'], bar = c['editorGroupHeader.tabsBackground']
  const lilac = palette.name === 'Noctis Lilac'
  const dark = base === 'dark'
  const popover = lilac ? '#e7e5f5' : c['menu.background']
  const hover = over(c['list.hoverBackground'], bg)
  const accent = lilac ? '#e4e0fd' : hover
  const highlight = lightHighlights[palette.name]
  const sidebarAccent = dark ? mix(accent, sidebar, 0.65) : highlight?.row ?? accent
  const primary = mix(c['button.background'], dark ? '#fff' : bg, 0.55)
  // Settings renders inactive navigation labels at 80% and group names at 65%.
  // The account dropdown uses the full ink over its normal and hovered surfaces.
  const navigationInk = dark ? readable(readable(fg, [sidebar], 9), [accent]) : readable(fg, [sidebar], 8)
  const tokens = {
    '--background': bg,
    '--editor-surface': bg,
    '--foreground': fg,
    '--editor-selection': c['editor.selectionBackground'],
    '--card': bar,
    '--popover': popover,
    '--popover-foreground': navigationInk,
    '--primary': primary,
    '--primary-foreground': readable(dark ? bg : fg, [primary], 5),
    '--muted': bg,
    '--muted-foreground': readable(c.descriptionForeground, [bg]),
    '--accent': accent,
    '--accent-foreground': c['list.hoverForeground'],
    '--border': c['panel.border'],
    '--input': c['input.border'],
    '--ring': c['editorCursor.foreground'],
    '--sidebar': sidebar,
    '--sidebar-foreground': readable(c['sideBar.foreground'], dark ? [sidebar, sidebarAccent] : [sidebar]),
    // Keep the original accent for Settings and worktrees.
    ...(!lilac && {
      '--sidebar-accent': sidebarAccent,
      '--worktree-sidebar-accent': accent
    }),
    '--worktree-sidebar-foreground': navigationInk,
    '--host-badge': c['badge.background'],
    '--host-badge-foreground': readable(c['badge.foreground'], [c['badge.background']]),
    '--tab-bar': sidebar,
    '--tab-active': highlight?.tab ?? hover,
    '--tab-active-foreground': dark ? '#f5f5f6' : '#26282b',
    '--tab-inactive': sidebar,
    '--tab-inactive-foreground': dark ? '#c7cace' : '#4b4e53',
    '--split-divider': c['editorGroup.border'],
    '--diff-added': c['gitDecoration.addedResourceForeground'],
    '--diff-removed': c['gitDecoration.deletedResourceForeground'],
    '--diff-added-emphasis': c['diffEditor.insertedTextBackground'],
    '--diff-removed-emphasis': c['diffEditor.removedTextBackground'],
    ...chatTokens(palette, config)
  }
  for (const kind of ['added', 'modified', 'deleted', 'untracked', 'ignored']) {
    const color = c['gitDecoration.' + kind + 'ResourceForeground']
    tokens['--git-decoration-' + kind] = readable(color.slice(0, 7), [sidebar], 3)
  }
  return { schemaVersion: 1, base, tokens, tokenColors: syntaxRules(palette) }
}
