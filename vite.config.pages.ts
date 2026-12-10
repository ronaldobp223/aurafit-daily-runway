import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const basePath = process.env.VITE_BASE_PATH || '/aurafit-daily-runway/';

export default defineConfig({
  root: path.resolve(__dirname, 'src/client'),
  publicDir: path.resolve(__dirname, 'public'),
  base: basePath,
  define: {
    'import.meta.env.VITE_STATIC_PAGES': JSON.stringify('true'),
  },
  plugins: [
    react(),
    tailwind(),
    {
      name: 'emit-gh-pages-nojekyll',
      closeBundle() {
        const outDir = path.resolve(__dirname, 'dist/pages');
        if (fs.existsSync(outDir)) {
          fs.writeFileSync(path.join(outDir, '.nojekyll'), '');
        }
      },
    },
  ],
  build: {
    outDir: path.resolve(__dirname, 'dist/pages'),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        index: path.resolve(__dirname, 'src/client/index.html'),
        game: path.resolve(__dirname, 'src/client/game.html'),
      },
    },
  },
});
