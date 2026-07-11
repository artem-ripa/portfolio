import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // examples/jsm імпорти не мають тягти другу копію three
  resolve: {
    dedupe: ['three'],
  },
  server: {
    port: 5199,
  },
})
