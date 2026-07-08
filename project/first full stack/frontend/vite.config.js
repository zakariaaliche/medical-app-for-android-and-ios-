import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: "::",
    port: 5173,
  },
  define: {
    'process.env': {}
  },
  resolve: {
    alias: {
      '@': '/src', // Make sure this points to your `src` directory
    },
  },
})