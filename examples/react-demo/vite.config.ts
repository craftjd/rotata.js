import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const dir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
    plugins: [react()],
    publicDir: path.resolve(dir, '../../demo/assets'),
    resolve: {
        alias: {
            rotata: path.resolve(dir, '../../packages/rotata/src/index.ts'),
            '@rotata/react': path.resolve(dir, '../../packages/react/src/index.ts')
        }
    },
    server: {
        port: 5174,
        open: true
    },
    build: {
        outDir: 'dist',
        emptyOutDir: true
    }
});