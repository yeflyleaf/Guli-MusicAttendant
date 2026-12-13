import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

export default defineConfig({
  plugins: [
    vue(),
    ...(process.env.VITEST ? [] : [vueDevTools()]),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData(source: string, filename: string) {
          const normalized = filename.replace(/\\/g, '/')
          if (
            normalized.endsWith('/assets/styles/variables.scss') ||
            normalized.endsWith('/assets/styles/theme-tokens.scss')
          ) {
            return source
          }
          return `@use "@/assets/styles/variables.scss" as *;\n${source}`
        },
      },
    },
  },
})
