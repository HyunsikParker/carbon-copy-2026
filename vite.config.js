import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [react(), tailwind()],
  build: {
    target: 'es2022',
    outDir: 'docs',
    assetsInlineLimit: 0,
    sourcemap: false,
    modulePreload: { polyfill: false }
  }
})
