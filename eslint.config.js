import eslint from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default tseslint.config(
    {
        ignores: [
            '**/dist/**',
            '**/node_modules/**',
            'demo/dist/**',
            'packages/rotata/dist/**',
            'packages/react/dist/**'
        ]
    },
    eslint.configs.recommended,
    ...tseslint.configs.recommended,
    {
        files: ['**/*.{ts,tsx}'],
        plugins: {
            'react-hooks': reactHooks
        },
        rules: {
            ...reactHooks.configs.recommended.rules,
            '@typescript-eslint/no-unused-vars': [
                'error',
                { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }
            ],
            '@typescript-eslint/no-explicit-any': 'off',
            '@typescript-eslint/consistent-type-imports': [
                'error',
                { prefer: 'type-imports', fixStyle: 'inline-type-imports' }
            ]
        }
    },
    {
        files: ['packages/rotata/src/rotata.ts'],
        rules: {
            'no-var': 'off',
            '@typescript-eslint/no-this-alias': 'off'
        }
    },
    {
        files: [
            'packages/rotata/src/testing/**/*.ts',
            '**/*.test.ts',
            '**/*.test.tsx',
            '**/*.integration.test.ts'
        ],
        rules: {
            '@typescript-eslint/no-non-null-assertion': 'off'
        }
    },
    prettier
);
