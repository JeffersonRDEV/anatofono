import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' permite publicar a pasta dist/ em qualquer servidor estático
export default defineConfig({
  plugins: [react()],
  base: './',
  server: { port: 5173, open: false },
});
