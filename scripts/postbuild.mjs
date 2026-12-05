import { copyFileSync, existsSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'

const outDir = join(process.cwd(), 'doc_build')
const indexHtml = join(outDir, 'index.html')
const indexMd = join(outDir, 'index.md')
const blogHtml = join(outDir, 'blog.html')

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
console.log('[postbuild] index.html -> blog.html, root index files removed')
