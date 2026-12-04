import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configuração do Vite.
// Não fixamos "base": o sistema de publicação (GitHub Pages) informa o
// subcaminho correto na hora do build.
export default defineConfig({
  plugins: [react()],
  test: {
    // Ambiente jsdom para testes de DOM e localStorage
    environment: 'jsdom',
    globals: false,
  },
});
