import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Builds one ES module, ../site/intro.js, loaded after app.js by index.html.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: '../site',
    emptyOutDir: false,
    target: 'es2020',
    cssCodeSplit: false,
    modulePreload: false,
    rollupOptions: {
      input: 'src/main.jsx',
      output: { entryFileNames: 'intro.js', format: 'es' }
    }
  }
});
