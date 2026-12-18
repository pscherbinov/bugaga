import { copyFile, mkdir, readdir, rm } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
// Only this subdirectory belongs to the CI build. Other dist folders are LAN previews.
const output = join(root, 'dist', 'bugaga')
const modules = await readdir(join(root, 'src'), { withFileTypes: true })
const files = [
  'index.html', 'style.css', 'assets/favicon.svg',
  'assets/icons/Claude.png', 'assets/icons/DeepSeek.ico', 'assets/icons/GPT.webp',
  ...modules.filter(file => file.isFile() && file.name.endsWith('.js')).map(file => 'src/' + file.name)
]

await rm(output, { recursive: true, force: true })
await mkdir(join(output, 'src'), { recursive: true })
await mkdir(join(output, 'assets', 'icons'), { recursive: true })
for (const file of files) await copyFile(join(root, file), join(output, file))
console.log('Packaged ' + files.length + ' files in dist/bugaga')
