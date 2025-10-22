import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'


// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: [['babel-plugin-react-compiler']],
      },
    }),
  ],
  test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: './src/setupTests.ts',
    },

  server: {
    proxy: {
      '/api': {
        target: 'https://marleythawan.app.n8n.cloud/webhook/api',
        changeOrigin: true, 
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})
