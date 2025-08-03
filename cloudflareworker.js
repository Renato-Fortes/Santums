// Cloudflare Workers adapter for Santums backend
// This file converts the Express server to work with Cloudflare Workers

import { createRequestHandler } from '@remix-run/cloudflare';

// Import your Express app routes
import { app } from './server/index.js';

export default {
  async fetch(request, env, ctx) {
    try {
      // Handle CORS preflight requests
      if (request.method === 'OPTIONS') {
        return new Response(null, {
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET,HEAD,POST,OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type,Authorization',
          },
        });
      }

      // Convert Cloudflare Worker request to Node.js request format
      const url = new URL(request.url);
      const pathname = url.pathname;
      
      // Handle API routes
      if (pathname.startsWith('/api/')) {
        // Route to your Express handlers
        // This is a simplified version - you'll need to adapt your Express routes
        
        const headers = {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        };

        // Example route handling
        if (pathname === '/api/health') {
          return new Response(
            JSON.stringify({ status: 'ok', timestamp: new Date().toISOString() }),
            { headers }
          );
        }

        // Add more route handlers here based on your server/routes.ts
        
        return new Response(
          JSON.stringify({ error: 'Route not found' }),
          { status: 404, headers }
        );
      }

      // Serve static files (frontend)
      return env.ASSETS.fetch(request);
      
    } catch (error) {
      return new Response(
        JSON.stringify({ error: 'Internal Server Error' }),
        { 
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }
  },
};