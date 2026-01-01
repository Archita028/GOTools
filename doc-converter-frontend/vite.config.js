import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite' // Import Tailwind v4

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(), // Activate Tailwind v4
  ],
})