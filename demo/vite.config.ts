import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const dir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
    root: '.',
    publicDir: 'assets',
    resolve: {
        alias: {
            rotata: path.resolve(dir, '../packages/rotata/src/index.ts')
        }
    },
    server: {
        port: 5173,
        open: true
    },
    build: {
        outDir: 'dist',
        emptyOutDir: true
    }
});