import * as path from 'node:path'
import { defineConfig } from '@rspress/core'

export default defineConfig({
  root: path.join(__dirname, 'blog'),
  // 部署到 blog.lainelab.cn 根路径
  base: '/',
  lang: 'zh',
  title: 'Laine',
  description: 'Caring is not an advantage.',
  icon: '/favicon.ico',
  head: [
    [
      'link',
      {
        rel: 'alternate icon',
        href: '/favicon.ico',
        type: 'image/png',
        sizes: '32x32',
      },
    ],
  ],
  themeConfig: {
    socialLinks: [
      { icon: 'github', mode: 'link', content: 'https://github.com/LAINE001' },
    ],
    footer: {
      message: 'MIT Licensed',
    },
    // 隐藏所有 LLMS UI（复制 Markdown 按钮及 AI 工具下拉菜单）
    llmsUI: false,
  },
})
