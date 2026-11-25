import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'   // 1. add this line at the top

export default defineConfig({
  plugins: [react(), tailwindcss()],           // 2. add tailwindcss() here
})