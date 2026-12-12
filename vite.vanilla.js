import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

// Ship a single browser module alongside the declarations from svelte-package.
export default defineConfig({
	publicDir: false,
	build: {
		emptyOutDir: false,
		rolldownOptions: {
			output: {
				banner: `/*! js-sha512
${readFileSync('node_modules/js-sha512/LICENSE.txt', 'utf8')} */`
			}
		},
		lib: { entry: 'src/lib/vanilla.ts', formats: ['es'], fileName: () => 'vanilla.js' }
	}
});
