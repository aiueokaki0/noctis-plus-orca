import { writeFileSync } from 'node:fs'
import { makeTheme, read } from './theme.mjs'

const variants = ['lilac', 'lux', 'hibernus', 'rose', 'verdant', 'amber', 'slate', 'coral', 'teal', 'copper']
const chat = read('chat.json')
const manifest = read('orca-plugin.json')
const output = new Map()

for (const key of Object.keys(chat)) {
  if (!['light', 'dark', 'overrides'].includes(key)) throw Error('Unknown chat group: ' + key)
}
for (const key of Object.keys(chat.overrides)) {
  if (!variants.includes(key)) throw Error('Unknown chat variant: ' + key)
}

manifest.contributes.themes = variants.map(id => {
  const palette = read('palettes/' + id + '.json')
  const path = 'themes/' + id + '.json'
  const title = 'Noctis Plus ' + palette.name.split(' ').at(-1)
  const config = { ...chat[palette.base], ...chat.overrides[id] }
  try {
    const theme = makeTheme(palette, config)
    const json = JSON.stringify(theme) + '\n'
    if (Buffer.byteLength(json) > 16384) throw Error('Exceeds 16 KiB')
    output.set(path, json)
  } catch (error) {
    throw Error(id + ': ' + error.message)
  }
  return { id, title, path }
})

output.set('orca-plugin.json', JSON.stringify(manifest, null, 2) + '\n')
for (const [path, data] of output) writeFileSync(new URL('../' + path, import.meta.url), data)
console.log('Generated', variants.length, 'themes')
