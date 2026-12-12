import { readFileSync } from 'node:fs';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';
import pkg from './package.json' with { type: 'json' };

export default defineConfig({
	// Local artwork experiments in static/ must stay out of deployments.
	build: { copyPublicDir: false },
	plugins: [
		sveltekit({ adapter: adapter(), preprocess: vitePreprocess() }),
		{
			name: 'demo-assets',
			apply: 'build',
			generateBundle() {
				if (this.environment.name !== 'client') return;
				for (const path of [
					'static/favicon.png',
					...pkg.files.filter((f) => f.startsWith('static/'))
				]) {
					this.emitFile({
						type: 'asset',
						fileName: path.slice('static/'.length),
						source: readFileSync(path)
					});
				}
			}
		}
	]
});
