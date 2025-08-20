import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Run the admin frontend on a different port to avoid conflicts
  server: {
    port: 3001,
  }
})
