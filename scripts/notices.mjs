import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

// Copy the license supplied with each piece of software in the published files.
const packages = [
  'react', 'react-dom', 'scheduler', 'framer-motion', 'motion-dom', 'motion-utils',
  '@phosphor-icons/react', '@fontsource-variable/geist', '@fontsource-variable/geist-mono',
  'tailwindcss',
]
const notices = packages.map(name => {
  const dir = join('node_modules', name)
  const { version } = JSON.parse(readFileSync(join(dir, 'package.json')))
  const license = ['LICENSE','LICENSE.md'].map(x=>join(dir,x)).find(existsSync)
  if (!license) throw new Error('Missing license: '+name)
  return name + ' ' + version + '\n\n' + readFileSync(license, 'utf8').trim().replace(/[ \t]+$/gm, '')
})
writeFileSync('docs/notices.txt', notices.join('\n\n' + '-'.repeat(68) + '\n\n') + '\n')

const csp = [
  "default-src 'none'", "img-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'",
  "font-src 'self'", "base-uri 'none'", "form-action 'none'", "connect-src 'none'",
].join('; ')
const file = 'docs/index.html'
const html = readFileSync(file, 'utf8').replace(/\n    <meta http-equiv="Content-Security-Policy"[^>]*>/g, '')
writeFileSync(file, html.replace('<head>', `<head>\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />`))
writeFileSync('docs/.nojekyll', '')
