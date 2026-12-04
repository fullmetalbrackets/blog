import { SITE_TITLE, SITE_DESCRIPTION } from '@consts';
import { getSortedPosts } from '@utils/collections';
import type { APIContext } from 'astro';

const AUTHOR_NAME = 'Ariel Diaz';

const escapeXml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

export async function GET(context: APIContext) {
  const posts = await getSortedPosts();
  const siteUrl = (context.site?.toString() ?? 'https://fullmetalbrackets.com').replace(/\/?$/, '/');

  const dates = posts.map((post) => new Date(post.data.pubDate));
  const feedUpdated = (
    dates.length ? new Date(Math.max(...dates.map((d) => d.getTime()))) : new Date()
  ).toISOString();

  const entries = posts
    .map((post) => {
      const url = `${siteUrl}blog/${post.id}/`;
      const published = new Date(post.data.pubDate).toISOString();
      return `  <entry>
    <title>${escapeXml(post.data.title)}</title>
    <link rel="alternate" type="text/html" href="${url}" />
    <id>${url}</id>
    <published>${published}</published>
    <updated>${published}</updated>
    <summary>${escapeXml(post.data.description ?? '')}</summary>
    <media:content url="${siteUrl}og/${post.id}.png" medium="image" type="image/png" width="1200" height="630" />
  </entry>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/" xml:lang="en">
  <title>${escapeXml(SITE_TITLE)}</title>
  <subtitle>${escapeXml(SITE_DESCRIPTION)}</subtitle>
  <link rel="self" type="application/atom+xml" href="${siteUrl}atom.xml" />
  <link rel="alternate" type="text/html" href="${siteUrl}" />
  <id>${siteUrl}</id>
  <updated>${feedUpdated}</updated>
  <author>
    <name>${escapeXml(AUTHOR_NAME)}</name>
    <uri>${siteUrl}</uri>
  </author>
${entries}
</feed>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' },
  });
}