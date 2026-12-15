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
            { name: 'problems-catalog', test: /src[\\/]problems[\\/](?!.*implementations[\\/])/ },
            { name: 'structures-data', test: /src[\\/]structures[\\/]/ },
            { name: 'playback-films', test: /src[\\/](?:shared[\\/]playback|algorithms[\\/][^/]+[\\/]film\.ts)/ },
          ],
        },
      },
    },
  },
}));
