import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        current: fileURLToPath(new URL('./index.html', import.meta.url)),
        astra: fileURLToPath(new URL('./astra-6.0/index.html', import.meta.url))
      }
    }
  }
})
