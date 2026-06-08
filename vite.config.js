import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('react-globe') || id.includes('three')) return 'vendor-globe'
          if (id.includes('@supabase'))  return 'vendor-supabase'
          if (id.includes('i18next') || id.includes('react-i18next')) return 'vendor-i18n'
          if (id.includes('leaflet'))   return 'vendor-leaflet'
          if (id.includes('react-dom') || id.includes('react-router')) return 'vendor-react'
        },
      },
    },
  },
})
