import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { handleExtract } from './routes/extract.js';
import { handleGenerate } from './routes/generate.js';

const app = new Hono();

// CORS
app.use('/api/*', cors({
  origin: (origin, c) => {
    const allowed = c.env.ALLOWED_ORIGIN || 'http://localhost:5173';
    // Allow multiple origins separated by comma
    return allowed.split(',').map(s => s.trim()).includes(origin) ? origin : null;
  },
  allowMethods: ['POST', 'OPTIONS'],
  allowHeaders: ['Content-Type'],
}));

// Routes
app.post('/api/extract', handleExtract);
app.post('/api/generate', handleGenerate);

// Health check
app.get('/api/health', (c) => c.json({ status: 'ok' }));

export default app;
