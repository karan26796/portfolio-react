import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from 'redis';

/**
 * How many times each wallpaper has been downloaded.
 *
 *   GET  /api/wallpaper-downloads?ids=2,3,4   → { counts: { "2": 14, "3": 0, … } }
 *   POST /api/wallpaper-downloads { id: 2 }   → { count: 15 }
 *
 * Counts live in Redis, one key per photo (`wallpaper:downloads:<id>`).
 * The Redis database connected to the Vercel project sets REDIS_URL, and this
 * talks to it directly. An Upstash store's REST URL and token work too, if
 * that's what's connected instead. With neither, this answers 503 and the
 * page simply hides the count.
 */

const redisUrl = () => process.env.REDIS_URL;
const url = () => process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = () => process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const configured = () => Boolean(redisUrl() || (url() && token()));

// One connection per running instance, opened on first use and kept for
// the requests after it.
let client: Promise<ReturnType<typeof createClient>> | null = null;
const connection = () => {
    if (!client) {
        const c = createClient({ url: redisUrl(), socket: { connectTimeout: 5000 } });
        c.on('error', (e) => console.error('[wallpaper-downloads] redis', e));
        client = c.connect().catch((e) => {
            client = null;
            throw e;
        }) as Promise<ReturnType<typeof createClient>>;
    }
    return client;
};

const key = (id: number) => `wallpaper:downloads:${id}`;

/** Photo numbers are small positive integers; anything else is refused. */
const validId = (v: unknown): number | null => {
    const n = Number(v);
    return Number.isInteger(n) && n > 0 && n < 1000 ? n : null;
};

async function redis(command: (string | number)[]) {
    if (redisUrl()) {
        const c = await connection();
        return c.sendCommand(command.map(String));
    }
    const res = await fetch(url()!, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(command),
    });
    if (!res.ok) throw new Error(`Upstash ${res.status}`);
    const data = (await res.json()) as { result?: unknown; error?: string };
    if (data.error) throw new Error(data.error);
    return data.result;
}

// A light brake on one visitor inflating a count: at most a handful of
// downloads a minute from one address. Per instance only, which is enough to
// stop a refresh-and-click loop.
const recent = new Map<string, number[]>();
const tooMany = (ip: string) => {
    const now = Date.now();
    const hits = (recent.get(ip) || []).filter((t) => now - t < 60_000);
    hits.push(now);
    recent.set(ip, hits);
    return hits.length > 10;
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
    if (!configured()) {
        return res.status(503).json({ error: 'Download counts are not set up' });
    }

    try {
        if (req.method === 'GET') {
            const ids = String(req.query?.ids ?? (new URL(req.url || '', 'http://x').searchParams.get('ids') || ''))
                .split(',')
                .map(validId)
                .filter((n): n is number => n !== null)
                .slice(0, 60);
            if (!ids.length) return res.status(400).json({ error: 'No ids' });
            const values = (await redis(['MGET', ...ids.map(key)])) as (string | null)[];
            const counts: Record<string, number> = {};
            ids.forEach((id, i) => (counts[id] = Number(values[i]) || 0));
            res.setHeader('Cache-Control', 'no-store');
            return res.status(200).json({ counts });
        }

        if (req.method === 'POST') {
            const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
            const id = validId(body.id);
            if (id === null) return res.status(400).json({ error: 'Bad id' });
            const ip = ((req.headers['x-forwarded-for'] as string) || '').split(',')[0].trim() || 'unknown';
            if (tooMany(ip)) {
                const current = Number(await redis(['GET', key(id)])) || 0;
                return res.status(200).json({ count: current, throttled: true });
            }
            const count = Number(await redis(['INCR', key(id)]));
            return res.status(200).json({ count });
        }

        return res.status(405).json({ error: 'Method not allowed' });
    } catch (error) {
        console.error('[wallpaper-downloads]', error);
        return res.status(502).json({ error: 'Count store unavailable' });
    }
}
