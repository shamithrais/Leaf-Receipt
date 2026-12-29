import fs from 'fs';
import path from 'path';
import type { IncomingMessage, ServerResponse } from 'http';
import { buildSystemInstruction, processBreakdownRequest } from '../src/utils/breakdownService.ts';

interface VercelReq extends IncomingMessage {
  body?: unknown;
  headers: Record<string, string | string[] | undefined>;
  socket: IncomingMessage['socket'];
}

interface VercelRes extends ServerResponse {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
}

let cachedInstruction: string | null = null;

function getSystemInstruction(): string {
  if (cachedInstruction) return cachedInstruction;
  let foodNames: string[] = [];
  try {
    const foodsPath = path.join(process.cwd(), 'data', 'foods.json');
    const raw = JSON.parse(fs.readFileSync(foodsPath, 'utf-8')) as Record<string, unknown>;
    foodNames = Object.keys(raw);
  } catch (err) {
    console.error('Failed to read data/foods.json:', err);
  }
  cachedInstruction = buildSystemInstruction(foodNames);
  return cachedInstruction;
}

export default async function handler(req: VercelReq, res: VercelRes): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed.' });
    return;
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
  }

  const forwarded = req.headers['x-forwarded-for'];
  const ip =
    (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : undefined) ||
    req.socket?.remoteAddress ||
    'unknown';

  const rawMeal =
    body && typeof body === 'object' ? (body as { meal?: unknown }).meal : undefined;

  const result = await processBreakdownRequest(rawMeal, ip, getSystemInstruction());
  res.status(result.status).json(result.body);
}
