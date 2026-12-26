import { cp } from 'node:fs/promises';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// config.json stays at the repo root so it is easy to find; copy it into the build.
const copyConfig = {
  name: 'copy-config',
  apply: 'build',
  async closeBundle() {
    await cp('config.json', 'dist/config.json');
  },
};

export default defineConfig({ base: './', plugins: [react(), tailwindcss(), copyConfig] });
