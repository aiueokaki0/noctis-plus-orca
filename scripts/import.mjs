// Re-import the two VS Code extensions. Shared scope lists are stored only once.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = file => JSON.parse(readFileSync(file, 'utf8'))
const save = (file, data) => writeFileSync(resolve(root, file), JSON.stringify(data, null, 2) + '\n')
const [original, plus] = process.argv.slice(2)
if (!original || !plus) throw Error('Pass the Noctis extension directory followed by the additional themes directory')

let scopes
const palettes = new Map()
for (const [directory, source] of [[original, 'liviuschera.noctis'], [plus, 'aiueokaki0.noctis-light-plus']]) {
  const extension = read(resolve(directory, 'package.json'))
  assert.equal(extension.publisher + '.' + extension.name, source)
  for (const { path, uiTheme, label } of extension.contributes.themes) {
    const { name, type, colors, tokenColors } = read(resolve(directory, path))
    assert.equal(label, name)
    // The Lilac file itself says dark. VS Code registers it as "vs" (light).
    const base = { vs: 'light', 'vs-dark': 'dark' }[uiTheme]
    assert.ok(base)
    const id = name.split(' ').at(-1).toLowerCase()
    assert.match(id, /^[a-z]+$/)
    assert(!palettes.has(id))
    const lists = Object.fromEntries(tokenColors.map(r => [r.name, r.scope]))
    scopes ??= lists
    assert.deepEqual(lists, scopes)
    assert.deepEqual(Object.keys(lists), tokenColors.map(r => r.name))
    const syntax = Object.fromEntries(tokenColors.map(r => [r.name, r.settings]))
    palettes.set(id, { source, version: extension.version, path, name, type, base, colors, syntax })
  }
}
mkdirSync(resolve(root, 'palettes'), { recursive: true })
save('palettes/scopes.json', scopes)
for (const [id, data] of palettes) save('palettes/' + id + '.json', data)
console.log('Imported', palettes.size, 'palettes and', Object.values(scopes).flat().length, 'selectors')
