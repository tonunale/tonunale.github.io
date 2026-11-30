import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// User site: https://tonunale.github.io/  (repo tonunale.github.io → base '/')
export default defineConfig({
  base: '/',
  plugins: [react()],
  server: {
    watch: {
      usePolling: true,
      interval: 300,
    },
  },
})
