import { createServer, type Server } from 'node:http';

import type { Logger } from '@lpa/observability';

import { createApp, type AppDependencies } from './app.js';

/**
 * HTTP server wrapper.
 *
 * Deliberately dependency-free: the experience plane only needs `node:http`.
 * Request handling, authorization and error mapping live in `app.ts` so they can
 * be tested without binding a socket.
 */

export interface RunningServer {
  readonly server: Server;
  readonly port: number;
  close(): Promise<void>;
}

export interface StartServerOptions {
  /** Overrides the configured port; 0 binds an ephemeral port (tests). */
  readonly port?: number;
  readonly host?: string;
}

export async function startServer(
  deps: AppDependencies & { readonly logger: Logger },
  options: StartServerOptions = {},
): Promise<RunningServer> {
  const handler = createApp(deps);
  const port = options.port ?? deps.config.api_port;
  const host = options.host ?? '127.0.0.1';

  const server = createServer((req, res) => {
    void handler(req, res).catch((cause: unknown) => {
      deps.logger.error('unhandled request failure', {
        component: 'api',
        message: cause instanceof Error ? cause.message : String(cause),
      });
      if (!res.headersSent) {
        res.writeHead(500, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: { code: 'PROVIDER_FAILURE', message: 'unhandled failure' } }));
      }
    });
  });

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => resolve());
  });

  const address = server.address();
  const boundPort = typeof address === 'object' && address !== null ? address.port : port;

  deps.logger.info('api listening', { component: 'api', port: boundPort, env: deps.config.env });

  return {
    server,
    port: boundPort,
    close: async () => {
      await new Promise<void>((resolve, reject) => {
        server.close((error) => (error === undefined || error === null ? resolve() : reject(error)));
      });
    },
  };
}
