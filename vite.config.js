//import { defineConfig } from 'vite'
//import { svelte } from '@sveltejs/vite-plugin-svelte'
//
//// https://vite.dev/config/
//export default defineConfig({
//  plugins: [svelte()],
//})

import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  plugins: [svelte(), viteSingleFile()],
  build: {
    cssCodeSplit: false, // Ensures CSS is inlined
    outDir: 'dist',
    assetsInlineLimit: 100000000, // Large enough to inline assets
  },
});
