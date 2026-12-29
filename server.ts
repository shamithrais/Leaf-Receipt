import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { buildSystemInstruction, processBreakdownRequest } from './src/utils/breakdownService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Load verified ingredient list so the model prefers names from foods.json
const foodsPath = path.resolve(__dirname, 'data', 'foods.json');
let foodNames: string[] = [];
try {
  const raw = JSON.parse(fs.readFileSync(foodsPath, 'utf-8')) as Record<string, unknown>;
  foodNames = Object.keys(raw);
} catch (err) {
  console.error('Failed to read data/foods.json:', err);
}

const SYSTEM_INSTRUCTION = buildSystemInstruction(foodNames);

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/breakdown', async (req: Request, res: Response) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const result = await processBreakdownRequest(req.body?.meal, ip, SYSTEM_INSTRUCTION);
    res.status(result.status).json(result.body);
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Leaf Receipt server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
