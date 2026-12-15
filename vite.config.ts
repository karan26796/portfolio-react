import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { readFileSync, writeFileSync } from 'fs';
import type { IncomingMessage, ServerResponse } from 'http';

type VercelLikeResponse = ServerResponse & {
  status: (code: number) => VercelLikeResponse;
  json: (body: unknown) => void;
  send: (body: string) => void;
};

function createVercelResponse(res: ServerResponse): VercelLikeResponse {
  const vercelRes = res as VercelLikeResponse;

  vercelRes.status = (code: number) => {
    res.statusCode = code;
    return vercelRes;
  };

  vercelRes.json = (body: unknown) => {
    if (!res.headersSent) {
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(body));
    }
  };

  vercelRes.send = (body: string) => {
    if (!res.headersSent) {
      res.end(body);
    }
  };

  return vercelRes;
}

function readRequestBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolveBody, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk) => {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    });
    req.on('end', () => resolveBody(Buffer.concat(chunks).toString('utf-8')));
    req.on('error', reject);
  });
}

function vercelApiDevPlugin(): Plugin {
  let devServer: ViteDevServer;

  return {
    name: 'vercel-api-dev',
    enforce: 'pre',
    configureServer(server) {
      devServer = server;

      server.middlewares.use(async (req, res, next) => {
        const pathname = req.url?.split('?')[0];

        // The wallpaper details form (/wallpapers/details) reads and saves
        // src/data/wallpaperDetails.json through this. Dev server only: the
        // built site has no such endpoint.
        if (pathname === '/__dev/wallpaper-details') {
          const path = resolve(process.cwd(), 'src/data/wallpaperDetails.json');
          try {
            if (req.method === 'POST') {
              const data = JSON.parse(await readRequestBody(req));
              if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Expected an object');
              writeFileSync(path, JSON.stringify(data, null, 2) + '\n');
            }
            res.setHeader('Content-Type', 'application/json');
            res.end(readFileSync(path, 'utf8'));
          } catch (error) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: String(error) }));
          }
          return;
        }
        const routes: Record<string, string> = {
          '/api/chat': 'api/chat.ts',
          '/api/github-contributions': 'api/github-contributions.ts',
          '/api/wallpaper-downloads': 'api/wallpaper-downloads.ts',
        };
        const file = pathname ? routes[pathname] : undefined;
        if (!file) {
          return next();
        }

        try {
          const env = loadEnv('development', process.cwd(), '');
          if (env.GEMINI_API_KEY) {
            process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
          }
          for (const name of ['REDIS_URL', 'KV_REST_API_URL', 'KV_REST_API_TOKEN', 'UPSTASH_REDIS_REST_URL', 'UPSTASH_REDIS_REST_TOKEN']) {
            if (env[name]) process.env[name] = env[name];
          }

          if (req.method !== 'GET' && req.method !== 'HEAD') {
            const bodyText = await readRequestBody(req);
            if (bodyText) {
              (req as IncomingMessage & { body?: unknown }).body = JSON.parse(bodyText);
            }
          }

          const mod = await devServer.ssrLoadModule(resolve(process.cwd(), file));
          const handler = mod.default as (
            req: IncomingMessage & { body?: unknown },
            res: VercelLikeResponse
          ) => Promise<void>;

          await handler(req, createVercelResponse(res));
        } catch (error) {
          console.error(`[vercel-api-dev] ${pathname} error:`, error);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                error: 'Dev API error',
                details: error instanceof Error ? error.message : String(error),
              })
            );
          }
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [vercelApiDevPlugin(), react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
    target: 'es2020',
  },
  server: {
    port: 3000,
    open: true,
    host: true,
    allowedHosts: ['.loca.lt', '.ngrok.io', '.ngrok-free.app', '.ngrok-free.dev', '.trycloudflare.com'],
  },
  preview: {
    port: 3000,
  },
  ssr: {
    noExternal: ['@google/generative-ai'],
  },
});
