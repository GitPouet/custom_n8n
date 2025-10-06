import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'node:path';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    lib: {
      entry: path.resolve(__dirname, 'src/userscript.ts'),
      name: 'N8NUXEnhancerUserscript',
      fileName: () => 'n8n-ux-enhancer.user.js',
      formats: ['es'],
    },
    rollupOptions: {
      output: {
        banner: `// ==UserScript==\n// @name         n8n UX Enhancer\n// @namespace    https://github.com/your-org/n8n-ux-enhancer\n// @version      0.1.0\n// @description  Enhanced workflow explorer for n8n\n// @match        *://*/workflow/*\n// @grant        none\n// ==/UserScript==\n`,
      },
    },
  },
});
