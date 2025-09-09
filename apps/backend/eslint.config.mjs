// @ts-check
import eslint from '@eslint/js';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  // 0) Ignorar archivos que no deben pasar por TS
  {
    ignores: [
      'eslint.config.mjs',
      'prisma/seed.cjs',
      'prisma/seed.ts',            
    ],
  },

  // 1) Reglas base de JS
  eslint.configs.recommended,

  // 2) Reglas TS con type-check (se aplican y *luego* afinamos languageOptions)
  ...tseslint.configs.recommendedTypeChecked,

  // 3) Prettier para todo
  eslintPluginPrettierRecommended,

  // 4) Forzar que .cjs/.js NO usen el parser de TS (usar el parser por defecto - espree)
  {
    files: ['**/*.cjs', '**/*.js'],
    languageOptions: {
      sourceType: 'commonjs',
      ecmaVersion: 2022,
      globals: {
        ...globals.node,
        ...globals.jest,
      },
    },
  },

  // 5) Opciones del lenguaje para TS (solo afectan a .ts/.tsx)
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.jest,
      },
      sourceType: 'commonjs',
      parserOptions: {
        projectService: true,
        allowDefaultProject: true,   
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },

  // 6) Reglas del proyecto
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-floating-promises': 'warn',
      '@typescript-eslint/no-unsafe-argument': 'warn',
    },
  },
);
