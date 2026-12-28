import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const prerender = false;

export const GET: APIRoute = async () => {
  const entries = await getCollection('lifestream');
  const entry = entries[Math.floor(Math.random() * entries.length)];

  return new Response(null, {
    status: 302,
    headers: {
      Location: `/lifestream/${entry.id}`,
      'Cache-Control': 'no-store',
    },
  });
};