import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

/**
 * 兼容双模式访问：
 * 1. HTTP/HTTPS 服务器部署（上传解压后的网页链接）
 * 2. 本地双击打开 dist/index.html（file:// 协议，绕开 ES Module CORS 限制）
 */
function fileProtocolCompatPlugin() {
  return {
    name: 'file-protocol-compat',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml(html) {
      const scripts = []
      let out = html.replace(/<script\b([^>]*?)src="([^"]+)"([^>]*)><\/script>/gi, (_, a, src, b) => {
        if (/type="module"/i.test(a) || /type="module"/i.test(b)) {
          scripts.push(`<script defer src="${src}"></script>`)
          return ''
        }
        return `<script${a}src="${src}"${b}></script>`
      })
      out = out.replace(/\s+crossorigin(?:="[^"]*")?/gi, '')
      if (scripts.length) {
        out = out.replace('</body>', `    ${scripts.join('\n    ')}\n  </body>`)
      }
      return out
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [vue(), fileProtocolCompatPlugin()],
  server: {
    port: 5173,
    open: true,
    proxy: {
      '/api': {
        target: process.env.VITE_PROXY_TARGET || 'http://10.1.6.130',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    emptyOutDir: true,
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        format: 'iife',
        inlineDynamicImports: true,
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
})
