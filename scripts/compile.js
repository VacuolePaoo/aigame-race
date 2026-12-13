const { buildSync } = require('esbuild');
const fs = require('fs');
const license = fs.readFileSync('node_modules/three/LICENSE', 'utf8');
buildSync({
  entryPoints: ['engine/entry.js'],
  bundle: true,
  loader: { '.webp': 'dataurl' },
  minify: true,
  format: 'iife',
  target: 'es2022',
  outfile: 'js/renderer.js',
  banner: { js: `/* Generated from engine/ by scripts/compile.js.\n${license}\n*/` },
});
