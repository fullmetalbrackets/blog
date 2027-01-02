import type { APIRoute } from 'astro';
import { getSortedNotes } from '@utils/collections';

// Rendered on request, so each visit gets a different note
export const prerender = false;

export const GET: APIRoute = async () => {
  const notes = await getSortedNotes();
  const note = notes[Math.floor(Math.random() * notes.length)];

  return new Response(null, {
    status: 302,
    headers: {
      Location: note ? `/notes/${note.id}` : '/notes',
      'Cache-Control': 'no-store',
    },
  });
};