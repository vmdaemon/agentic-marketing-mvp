import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    __APP_VERSION__: JSON.stringify(
      (() => {
        try {
          const versionPath = path.resolve(__dirname, '..', 'VERSION')
          return fs.readFileSync(versionPath, 'utf-8').trim() || '0.0.0'
        } catch {
          return '0.0.0'
        }
      })(),
    ),
  },
})
