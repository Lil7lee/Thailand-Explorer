import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Relative Pfade: funktioniert lokal und unter https://<user>.github.io/<repo>/
  base: './',
  plugins: [react(), tailwindcss()],
});
