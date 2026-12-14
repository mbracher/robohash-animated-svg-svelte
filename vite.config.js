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
			configureServer(server) {
				// Serve the current TypeScript source during development.
				server.middlewares.use((request, _response, next) => {
					if (request.url === '/vanilla.js') request.url = '/src/lib/vanilla.ts';
					if (request.url === '/demo-season.js') request.url = '/src/demo-season.js';
					next();
				});
			},
			generateBundle() {
				if (this.environment.name !== 'client') return;
				for (const path of [
					'static/favicon.png',
					'static/vanilla.html',
					'static/season.css',
					'src/demo-season.js',
					'dist/vanilla.js',
					...pkg.files.filter((f) => f.startsWith('static/'))
				]) {
					this.emitFile({
						type: 'asset',
						fileName: path.split('/').pop(),
						source: readFileSync(path)
					});
				}
			}
		}
	]
});
