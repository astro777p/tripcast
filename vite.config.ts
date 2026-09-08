import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import type { IncomingMessage, ServerResponse } from 'node:http';

type VercelHandler = (
  req: { method?: string; query: Record<string, string | string[]> },
  res: { status: (code: number) => { json: (body: unknown) => void } },
) => Promise<void>;

function queryFromUrl(url: string): Record<string, string> {
  const parsed = new URL(url, 'http://localhost');
  const query: Record<string, string> = {};
  parsed.searchParams.forEach((value, key) => {
    query[key] = value;
  });
  return query;
}

function adaptHandler(handler: VercelHandler) {
  return async (req: IncomingMessage, res: ServerResponse) => {
    let statusCode = 200;
    await handler(
      { method: req.method, query: queryFromUrl(req.url ?? '/') },
      {
        status(code: number) {
          statusCode = code;
          return {
            json(body: unknown) {
              res.statusCode = statusCode;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(body));
            },
          };
        },
      },
    );
  };
}

function localApiPlugin(): Plugin {
  return {
    name: 'local-vercel-api',
    configureServer(server) {
      server.middlewares.use((req: IncomingMessage, res: ServerResponse, next: () => void) => {
        const path = (req.url ?? '').split('?')[0];
        if (path !== '/api/geocode' && path !== '/api/forecast') {
          next();
          return;
        }

        void (async () => {
          try {
            if (path === '/api/geocode') {
              const { default: geocode } = await import('./api/geocode.js');
              await adaptHandler(geocode)(req, res);
              return;
            }
            const { default: forecast } = await import('./api/forecast.js');
            await adaptHandler(forecast)(req, res);
          } catch {
            res.statusCode = 502;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ error: 'api_failed' }));
          }
        })();
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), localApiPlugin()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  optimizeDeps: {
    include: ['weather-icons-animated', '@emotion/react', '@emotion/styled'],
  },
});
