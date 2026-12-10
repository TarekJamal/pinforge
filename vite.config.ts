import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    watch: {
      // Old backups contain locked build artifacts (fonts, dist chunks) that make
      // the Windows file watcher throw EBUSY and kill the dev server. They are
      // not part of the app, so never watch them.
      ignored: ['**/__V1_Before*/**'],
    },
  },
})
