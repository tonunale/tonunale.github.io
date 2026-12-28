// The Pages artifact contains only the allowlisted public gateway files.
import { mkdir, readdir, copyFile } from 'node:fs/promises'
const names = ['index.html', 'favicon.svg', 'studio.js', 'CNAME']
await mkdir('dist', { recursive: true })
if ((await readdir('dist')).some((name) => !names.includes(name))) {
  throw new Error(
    'Move the old dist directory outside this checkout before building the sign-in gateway.',
  )
}
for (const name of names) await copyFile('portal/' + name, 'dist/' + name)
