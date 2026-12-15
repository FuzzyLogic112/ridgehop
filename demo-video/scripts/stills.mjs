// Renders preview stills without re-bundling for each one: node scripts/stills.mjs 80 200 ...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';

const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const opts = {serveUrl, id: 'RidgehopDemo', browserExecutable: process.env.CHROME || undefined};
const composition = await selectComposition(opts);
for (const f of process.argv.slice(2).map(Number)) {
  await renderStill({...opts, composition, frame: f, output: `out/stills/f${f}.png`});
  console.log('frame', f);
}
