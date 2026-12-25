import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// L'API du site n'envoie pas de CORS : proxy pour le développement uniquement.
const proxy = { '/api': { target: 'https://modawana.app', changeOrigin: true } };

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  server: { port: 5173, proxy },
  preview: { port: 4173, proxy },
});
