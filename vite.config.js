import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig(({ command, isPreview }) => ({
  plugins: [svelte()],
  base: command === 'build' || isPreview ? '/algorithm-visual-learning/' : '/',
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor-chart', test: /node_modules[\\/]chart\.js/ },
            { name: 'vendor-three', test: /node_modules[\\/]three/ },
          ],
        },
      },
    },
  },
}));
