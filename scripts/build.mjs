import { mkdirSync, writeFileSync } from 'node:fs'
import { makeTheme, makeTerminalTheme, read } from './theme.mjs'

const variants = [
  'lilac', 'lux', 'hibernus', 'rose', 'verdant', 'amber', 'slate', 'coral', 'teal', 'copper',
  'noctis', 'azureus', 'bordo', 'obscuro', 'sereno', 'uva', 'viola', 'minimus'
]
const chat = read('chat.json')
const manifest = read('orca-plugin.json')
const output = new Map()

for (const key of Object.keys(chat)) {
  if (!['light', 'dark', 'overrides'].includes(key)) throw Error('Unknown chat group: ' + key)
}
for (const key of Object.keys(chat.overrides)) {
  if (!variants.includes(key)) throw Error('Unknown chat variant: ' + key)
}

const themes = [], terminalThemes = []
for (const id of variants) {
  const palette = read('palettes/' + id + '.json')
  const title = palette.name.replace(/^Noctis\b/, 'Noctis Plus')
  const config = { ...chat[palette.base], ...chat.overrides[id] }
  function add(entries, directory, theme) {
    const path = directory + '/' + id + '.json'
    const json = JSON.stringify(theme, null, directory === 'terminal' ? 2 : 0) + '\n'
    if (Buffer.byteLength(json) > 16384) throw Error(path + ' exceeds 16 KiB')
    entries.push({ id, title, path })
    output.set(path, json)
  }
  try {
    add(themes, 'themes', makeTheme(palette, config))
    add(terminalThemes, 'terminal', makeTerminalTheme(palette))
  } catch (error) {
    throw Error(id + ': ' + error.message)
  }
}

Object.assign(manifest.contributes, { themes, terminalThemes })
output.set('orca-plugin.json', JSON.stringify(manifest, null, 2) + '\n')
mkdirSync(new URL('../terminal/', import.meta.url), { recursive: true })
for (const [path, data] of output) writeFileSync(new URL('../' + path, import.meta.url), data)
console.log('Generated', themes.length, 'app and', terminalThemes.length, 'terminal themes')
