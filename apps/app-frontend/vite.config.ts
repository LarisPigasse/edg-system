import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import type { Plugin, ProxyOptions } from 'vite';
import type { ClientRequest } from 'http';
import path from 'path';

/**
 * app-frontend — portale utenti.
 *
 * I pacchetti @edg/ui e @edg/auth sono workspace locali consumati come sorgente
 * TypeScript: nessuno step di build intermedio, e una modifica al design system
 * si vede subito con l'hot reload.
 */

/** L'Origin del browser non deve sopravvivere al proxy: oltre il salto la
 *  richiesta è server-to-server e il gateway rifiuterebbe un'origine non elencata. */
const stripBrowserOrigin: ProxyOptions['configure'] = proxy => {
  proxy.on('proxyReq', (proxyReq: ClientRequest) => {
    proxyReq.removeHeader('origin');
    proxyReq.removeHeader('referer');
  });
};

/** Con VITE_HMR=off Vite non ha più la sua connessione (ws), ma il suo client
 *  nel browser prova lo stesso ad aprirla: la richiesta resterebbe appesa e,
 *  quando il telefono va alla fotocamera, il suo ECONNRESET senza gestore fa
 *  cadere il server. Qui la si chiude subito: il client lo scrive in console
 *  e non ricarica la pagina. Le connessioni dei proxy non si toccano. */
const chiudiConnessioneVite = (): Plugin => ({
  name: 'edg-chiudi-connessione-vite',
  configureServer(server) {
    server.httpServer?.on('upgrade', (req, socket) => {
      if (!/vite-(hmr|ping)/.test(String(req.headers['sec-websocket-protocol'] ?? ''))) return;
      socket.on('error', () => {});
      socket.destroy();
    });
  },
});

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  // VITE_HMR=off: prove dal telefono senza la connessione di Vite (vedi server)
  const senzaConnessione = env.VITE_HMR === 'off';
  const platformTarget = env.VITE_PROXY_TARGET || 'http://localhost';
  const logServiceTarget = env.VITE_PROXY_LOG_TARGET || 'http://localhost:4001';

  return {
    plugins: [react(), tailwindcss(), ...(senzaConnessione ? [chiudiConnessioneVite()] : [])],

    server: {
      host: '0.0.0.0',
      port: 5174,
      strictPort: true,
      watch: { usePolling: true, interval: 1000 },
      // VITE_HMR=off per le prove dal telefono: tornando dalla fotocamera la
      // connessione di Vite cade e al ritorno Vite ricarica la pagina (in
      // produzione non esiste). Spegnere l'HMR non basta, il browser si
      // collega lo stesso: con VITE_HMR=off si toglie del tutto la connessione (ws).
      hmr: !senzaConnessione,
      ...(senzaConnessione ? { ws: false as const } : {}),
      allowedHosts: ['app.edg.local', 'app-frontend', 'localhost', '.localhost', 'api-gateway', 'host.docker.internal'],
      headers: { 'Cache-Control': 'no-cache' },
      proxy: {
        '/auth': { target: platformTarget, changeOrigin: true, secure: false, configure: stripBrowserOrigin },
        '/api': { target: platformTarget, changeOrigin: true, secure: false, configure: stripBrowserOrigin },
        '/log-api': {
          target: logServiceTarget,
          changeOrigin: true,
          secure: false,
          configure: stripBrowserOrigin,
          rewrite: p => p.replace(/^\/log-api/, ''),
        },
      },
    },

    resolve: {
      alias: { '@': path.resolve(__dirname, './src') },
    },

    build: { outDir: 'dist', sourcemap: false, minify: 'esbuild', chunkSizeWarningLimit: 1000 },
    preview: { port: 5174, strictPort: true },
  };
});
