import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import svelte from 'eslint-plugin-svelte';
import ts from 'typescript-eslint';

export default [
	{ ignores: ['.svelte-kit/**', 'build/**', 'dist/**', 'package/**'] },
	js.configs.recommended,
	...ts.configs.recommended,
	...svelte.configs.recommended,
	{
		files: ['**/*.svelte'],
		languageOptions: { parserOptions: { parser: ts.parser } },
		rules: {
			'no-undef': 'off' // Checked by TypeScript via svelte-check
		}
	},
	...svelte.configs.prettier,
	prettier
];
