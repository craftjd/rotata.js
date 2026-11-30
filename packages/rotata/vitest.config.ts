import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        environment: 'node',
        include: ['src/**/*.test.ts', 'src/**/*.integration.test.ts'],
        coverage: {
            provider: 'v8',
            include: ['src/lib/**/*.ts', 'src/rotata.ts'],
            exclude: ['src/testing/**'],
            reporter: ['text', 'lcov'],
            thresholds: {
                lines: 50,
                functions: 55,
                branches: 45,
                statements: 50
            }
        }
    }
});
