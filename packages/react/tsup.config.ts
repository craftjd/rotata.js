import { defineConfig } from 'tsup';

export default defineConfig({
    entry: ['src/index.ts'],
    format: ['esm', 'cjs'],
    dts: true,
    sourcemap: true,
    clean: true,
    external: ['react', 'react-dom', 'rotata'],
    outDir: 'dist',
    injectStyle: true,
    esbuildOptions(options) {
        options.loader = {
            ...options.loader,
            '.css': 'css'
        };
    }
});
