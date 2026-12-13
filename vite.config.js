import { defineConfig } from 'vite';

export default defineConfig({
  // Relative asset paths work on https://USER.github.io/REPOSITORY/
  base: './',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    emptyOutDir: true
  }
});
