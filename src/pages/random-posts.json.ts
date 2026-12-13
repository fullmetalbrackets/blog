export const prerender = true;

import { getSortedPosts } from '@utils/collections';

const EXCLUDE_TAGS = ['nuxt', 'netlify', 'markdown'];

export async function GET() {
  const posts = (await getSortedPosts()).filter(
    (p) => !p.data.tags.some((tag) => EXCLUDE_TAGS.includes(tag))
  );
  return new Response(
    JSON.stringify(
      posts.map((p) => ({
        id: p.id,
        title: p.data.title,
        description: p.data.description,
        tags: p.data.tags,
      }))
    ),
    { headers: { 'Content-Type': 'application/json' } }
  );
}