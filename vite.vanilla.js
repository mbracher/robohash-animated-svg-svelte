import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';

// Both browser modules are standalone. Only custom sets need the XML parser.
/** @type {Record<string, string>} */
const licenses = {
	vanilla: `js-sha512
${readFileSync('node_modules/js-sha512/LICENSE.txt', 'utf8')}`,
	'svg-set': `saxes
${readFileSync('LICENSE-saxes', 'utf8')}
xmlchars
${readFileSync('node_modules/xmlchars/LICENSE', 'utf8')}`
};

export default defineConfig({
	publicDir: false,
	build: {
		emptyOutDir: false,
		rolldownOptions: {
			output: {
				banner: (chunk) => `/*! ${licenses[chunk.name]} */`
			}
		},
		lib: {
			entry: { vanilla: 'src/lib/vanilla.ts', 'svg-set': 'src/lib/svg-set.ts' },
			formats: ['es'],
			fileName: (_format, name) => name + '.js'
		}
	}
});
