import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, type Connect, type Plugin} from 'vite';
import {handleVisitors, memoryStore} from './api/_visitors.mjs';

/** Answers /api/visitors on this computer, where Vercel functions do not run. Restarting resets the number. */
function localVisitors(): Plugin {
  const store = memoryStore();
  const answer: Connect.NextHandleFunction = (req, res, next) => {
    const headers = new Headers();
    for (const name of ['cookie', 'user-agent', 'sec-fetch-site']) {
      const value = req.headers[name];
      if (typeof value === 'string') headers.set(name, value);
    }
    handleVisitors(new Request('http://localhost/api/visitors', {method: req.method, headers}), store)
      .then(async (reply) => {
        res.statusCode = reply.status;
        reply.headers.forEach((value, name) => res.setHeader(name, value));
        res.end(await reply.text());
      })
      .catch(next);
  };
  return {
    name: 'local-visitors',
    configureServer: (server) => void server.middlewares.use('/api/visitors', answer),
    configurePreviewServer: (server) => void server.middlewares.use('/api/visitors', answer),
  };
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      localVisitors(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client'],
    },
    build: {
      // Fonts stay files, so only the ones a page needs are fetched.
      assetsInlineLimit: 0,
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
