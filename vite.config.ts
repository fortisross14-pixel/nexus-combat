import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import type {Plugin} from 'vite';

/** Writes sw.js into the build with the list of every built file, so installing the app saves the whole game for offline play. */
function offlineWorker():Plugin{
 return {name:'nexus-offline-worker',apply:'build',generateBundle(_opts,bundle){
  const files=[...Object.keys(bundle),'manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','icons/apple-touch-icon.png','icons/favicon-32.png'].filter(f=>!f.endsWith('.map')).map(f=>`./${f}`);
  const version=createHash('sha1').update(files.sort().join('|')).digest('hex').slice(0,10);
  const source=readFileSync('src/pwa/sw.js','utf8').replace('__VERSION__',version).replace('...__FILES__',files.map(f=>JSON.stringify(f)).join(','));
  this.emitFile({type:'asset',fileName:'sw.js',source});
 }};
}
// Relative asset paths: the same build works on GitHub Pages (served from /<repo-name>/) and on Vercel (served from /).
export default defineConfig({base:'./',plugins:[react(),offlineWorker()],test:{testTimeout:30000,environment:'node',include:['tests/**/*.test.ts']}});
