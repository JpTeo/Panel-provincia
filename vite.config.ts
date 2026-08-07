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
    // Puerto fijo en 3001 (no 3000): el 3000 lo pisa fácilmente cualquier otro proyecto
    // (ej. el backoffice corriendo en paralelo), y si `vercel dev` no puede tomar el 3000
    // arranca solo en otro puerto al azar, rompiendo este proxy en silencio. Arrancalo con
    // `vercel dev --listen 3001` para que coincida siempre.
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
})
