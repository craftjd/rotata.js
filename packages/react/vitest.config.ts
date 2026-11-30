import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const dir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
    resolve: {
        alias: [
            {
                find: 'rotata/testing',
                replacement: path.resolve(dir, '../rotata/src/testing/index.ts')
            },
            {
                find: 'rotata',
                replacement: path.resolve(dir, '../rotata/src/index.ts')
            },
            {
                find: '@rotata/react/chrome.css',
                replacement: path.resolve(dir, 'styles/rotata-chrome.css')
            }
        ]
    },
    test: {
        environment: 'happy-dom',
        include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
        setupFiles: ['./src/test/setup.ts'],
        coverage: {
            provider: 'v8',
            include: ['src/rotata/**/*.ts', 'src/rotata/**/*.tsx'],
            exclude: ['src/**/*.test.ts', 'src/**/*.test.tsx', 'src/test/**'],
            reporter: ['text', 'lcov'],
            thresholds: {
                lines: 75,
                functions: 70,
                branches: 60,
                statements: 75
            }
        }
    }
});
