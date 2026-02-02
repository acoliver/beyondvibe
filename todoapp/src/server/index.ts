import { serve } from 'bun';
import { handleApiRequest } from './api';
import { serveStatic } from './static';

const PORT = process.env.PORT || 3000;

serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);
    
    // API routes
    if (url.pathname.startsWith('/api/')) {
      return handleApiRequest(req);
    }
    
    // Static files / SPA
    return serveStatic(req);
  },
});

console.log(`Todo Chat App running at http://localhost:${PORT}`);
