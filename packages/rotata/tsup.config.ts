import { defineConfig } from 'tsup';

export default defineConfig([
    {
        entry: ['src/index.ts'],
        format: ['esm', 'cjs'],
        dts: true,
        sourcemap: true,
        clean: true,
        outDir: 'dist'
    },
    {
        entry: ['src/browser.ts'],
        format: ['iife'],
        globalName: 'Rotata',
        sourcemap: true,
        outDir: 'dist',
        outExtension: () => ({ js: '.global.js' })
    },
    {
        entry: { testing: 'src/testing/index.ts' },
        format: ['esm', 'cjs'],
        dts: true,
        sourcemap: true,
        outDir: 'dist',
        external: ['vitest']
    }
]);
