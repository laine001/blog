import { copyFileSync, existsSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const outDir = join(process.cwd(), 'doc_build')
const indexHtml = join(outDir, 'index.html')
const indexMd = join(outDir, 'index.md')
const blogHtml = join(outDir, 'blog.html')
const runtimeSource = join(process.cwd(), 'scripts', 'lagom-runtime.js')

if (!process.env.VERCEL) {
  console.log('[postbuild] skipped (not on Vercel)')
  process.exit(0)
}

if (!existsSync(indexHtml)) {
  console.error('[postbuild] doc_build/index.html not found')
  process.exit(1)
}

copyFileSync(indexHtml, blogHtml)
unlinkSync(indexHtml)
if (existsSync(indexMd)) unlinkSync(indexMd)

/* Lagom 页脱离 Rspress 客户端路由：去掉 JS 入口，内联原生交互脚本 */
const runtime = readFileSync(runtimeSource, 'utf8')
for (const [file, key] of [
  ['lagom.html', 'laine-night'],
  ['lagom2.html', 'laine2-night'],
]) {
  const target = join(outDir, file)
  if (!existsSync(target)) continue

  let html = readFileSync(target, 'utf8')
  html = html.replace(/<script defer src="\/static\/js\/[^"]+"><\/script>/g, '')
  html = html.replace(/<link rel="preload"[^>]*\/static\/js\/[^>]*>/g, '')
  html = html.replace(
    '</body>',
    `<script>${runtime.replace('__NIGHT_KEY__', key)}</script>\n  </body>`
  )
  writeFileSync(target, html)
}

console.log('[postbuild] index -> blog, index files removed, lagom runtime injected')
