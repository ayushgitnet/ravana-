import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [tailwindcss()],
  // Windows can briefly lock screenshots while they are being written.
  server: { watch: { ignored: ['**/docs/**', '**/dist/**'] } },
})
