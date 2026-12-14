import { readFileSync } from 'node:fs';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';
import pkg from './package.json' with { type: 'json' };

// A file URL cannot reliably import sibling ES modules. Embed the same two modules
// in the built demo so it can also run from disk without a local server.
function vanillaDemo() {
	/** @param {string} path */
	const inline = (path) => 'data:text/javascript;base64,' + readFileSync(path).toString('base64');
	const imports = {
		'./vanilla.js': inline('dist/vanilla.js'),
		'./demo-season.js': inline('src/demo-season.js')
	};
	return readFileSync('static/vanilla.html', 'utf8')
		.replace(
			'<!-- Local file entry -->',
			`<script type="importmap">${JSON.stringify({ imports })}</script>`
		)
		.replace(
			'<link rel="stylesheet" href="./season.css" />',
			`<style>${readFileSync('static/season.css', 'utf8')}</style>`
		);
}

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
						source: path === 'static/vanilla.html' ? vanillaDemo() : readFileSync(path)
					});
				}
			}
		}
	]
});
