import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'
import { fileURLToPath, URL } from 'node:url'

const env = loadEnv('', process.cwd());
const { VITE_HOST, VITE_PORT } = env;

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  resolve: {
    // Alias explicito para que Vitest resuelva '@/' aunque su Vite interno
    // sea una version distinta a la del dev server.
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: VITE_HOST || 'localhost',
    port: Number(VITE_PORT) || 3000,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.ts',
    css: true,
  },
})
