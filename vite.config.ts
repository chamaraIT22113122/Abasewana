import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'

const DEFAULT_SITE_URL = 'https://chamarait22113122.github.io/Abasewana'

/**
 * Keeps canonical URLs, sitemap.xml, robots.txt, and llms.txt in sync with
 * VITE_SITE_URL (defaulting to the GitHub Pages deployment URL) so there is
 * never a hardcoded domain mismatch.
 */
function seoSiteUrlPlugin(siteUrl: string): Plugin {
  const cleanUrl = siteUrl.replace(/\/+$/, '')
  const today = new Date().toISOString().slice(0, 10)

  return {
    name: 'abasewana-seo-site-url',
    transformIndexHtml(html) {
      return html.replace(/__SITE_URL__/g, cleanUrl)
    },
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist')
      const filesToPatch = ['robots.txt', 'sitemap.xml', 'llms.txt', 'llms-full.txt']
      for (const fileName of filesToPatch) {
        const filePath = path.join(distDir, fileName)
        if (!fs.existsSync(filePath)) continue
        const content = fs
          .readFileSync(filePath, 'utf8')
          .replace(/__SITE_URL__/g, cleanUrl)
          .replace(/__BUILD_DATE__/g, today)
        fs.writeFileSync(filePath, content, 'utf8')
      }
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const siteUrl = (env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '')

  return {
    base: '/Abasewana/',
    plugins: [react(), tailwindcss(), seoSiteUrlPlugin(siteUrl)],
  }
})
