import * as esbuild from 'esbuild';
import { existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const isWatch = process.argv.includes('--watch');
const isDev = process.argv.includes('--dev') || isWatch;

const outdir = join(__dirname, 'behavior_packs/enchant_mod_BP/scripts');

// Ensure output directory exists
if (!existsSync(outdir)) {
  mkdirSync(outdir, { recursive: true });
}

const buildOptions = {
  entryPoints: ['src/main.ts'],
  bundle: true,
  outfile: join(outdir, 'main.js'),
  format: 'esm',
  target: 'es2021',
  platform: 'neutral',
  minify: !isDev,
  sourcemap: isDev ? 'inline' : false,
  external: [
    '@minecraft/server',
    '@minecraft/server-ui',
    '@minecraft/server-gametest',
    '@minecraft/server-admin',
    '@minecraft/server-net'
  ],
  logLevel: 'info',
  banner: {
    js: '// Enchant Mod - Custom Enchantments for Minecraft Bedrock\n// Built with esbuild\n'
  }
};

async function build() {
  try {
    if (isWatch) {
      const ctx = await esbuild.context(buildOptions);
      await ctx.watch();
      console.log('Watching for changes...');
    } else {
      const result = await esbuild.build(buildOptions);
      console.log('Build complete!');
      if (result.errors.length > 0) {
        console.error('Build errors:', result.errors);
      }
    }
  } catch (error) {
    console.error('Build failed:', error);
    process.exit(1);
  }
}

build();
