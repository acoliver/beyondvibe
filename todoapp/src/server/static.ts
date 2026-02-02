import { file } from 'bun';
import { join } from 'path';

const PUBLIC_DIR = join(import.meta.dir, '../../public');
const CLIENT_DIR = join(import.meta.dir, '../client');
const INDEX_HTML = join(PUBLIC_DIR, 'index.html');

// Cache for bundled client code
let bundledClient: string | null = null;
let bundledCSS: string | null = null;

/**
 * Bundle the client-side React app
 */
async function bundleClient(): Promise<{ js: string; css: string }> {
  if (bundledClient && bundledCSS) {
    return { js: bundledClient, css: bundledCSS };
  }

  const result = await Bun.build({
    entrypoints: [join(CLIENT_DIR, 'index.tsx')],
    outdir: './dist',
    minify: false,
    sourcemap: 'inline',
    target: 'browser',
    define: {
      'process.env.NODE_ENV': '"development"',
    },
  });

  if (!result.success) {
    console.error('Build failed:', result.logs);
    throw new Error('Failed to bundle client');
  }

  // Read the bundled output
  for (const output of result.outputs) {
    const text = await output.text();
    if (output.path.endsWith('.js')) {
      bundledClient = text;
    } else if (output.path.endsWith('.css')) {
      bundledCSS = text;
    }
  }

  return { js: bundledClient || '', css: bundledCSS || '' };
}

/**
 * Serve static files or fall back to index.html for SPA routing
 */
export async function serveStatic(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const pathname = url.pathname;

  // Serve bundled JavaScript
  if (pathname === '/index.js') {
    try {
      const { js } = await bundleClient();
      return new Response(js, {
        headers: { 'Content-Type': 'application/javascript' },
      });
    } catch (error) {
      console.error('Bundle error:', error);
      return new Response(`console.error('Build failed: ${error}');`, {
        headers: { 'Content-Type': 'application/javascript' },
        status: 500,
      });
    }
  }

  // Serve bundled CSS
  if (pathname === '/index.css') {
    try {
      const { css } = await bundleClient();
      return new Response(css, {
        headers: { 'Content-Type': 'text/css' },
      });
    } catch (error) {
      console.error('CSS Bundle error:', error);
      return new Response('/* Build failed */', {
        headers: { 'Content-Type': 'text/css' },
        status: 500,
      });
    }
  }

  // Serve CSS from client styles directory
  if (pathname.startsWith('/styles/')) {
    const cssPath = join(CLIENT_DIR, pathname);
    const cssFile = file(cssPath);
    if (await cssFile.exists()) {
      return new Response(cssFile, {
        headers: { 'Content-Type': 'text/css' },
      });
    }
  }

  // Try to serve from public directory
  const filePath = join(PUBLIC_DIR, pathname);
  const exactFile = file(filePath);
  if (await exactFile.exists()) {
    const contentType = getContentType(pathname);
    return new Response(exactFile, {
      headers: { 'Content-Type': contentType },
    });
  }

  // Fall back to index.html for SPA routing
  const indexFile = file(INDEX_HTML);
  if (await indexFile.exists()) {
    return new Response(indexFile, {
      headers: { 'Content-Type': 'text/html' },
    });
  }

  return new Response('Not Found', { status: 404 });
}

function getContentType(path: string): string {
  if (path.endsWith('.html')) return 'text/html';
  if (path.endsWith('.css')) return 'text/css';
  if (path.endsWith('.js')) return 'application/javascript';
  if (path.endsWith('.json')) return 'application/json';
  if (path.endsWith('.png')) return 'image/png';
  if (path.endsWith('.jpg') || path.endsWith('.jpeg')) return 'image/jpeg';
  if (path.endsWith('.svg')) return 'image/svg+xml';
  return 'application/octet-stream';
}
