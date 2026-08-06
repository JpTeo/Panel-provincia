import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // En dev, las funciones de /api las sirve `vercel dev` aparte (ver README de
    // desarrollo). No corremos el frontend a través de `vercel dev` porque su
    // integración con Vite tiene bugs de parseo conocidos.
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
