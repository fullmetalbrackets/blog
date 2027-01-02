import { getCollection } from 'astro:content';
import { getImage } from 'astro:assets';
import rss from '@astrojs/rss';
import { SITE_URL, SITE_TITLE, AUTHOR } from '@consts';

// types

export interface FeedItem {
  // must be identical every time this item appears in any feed.
  id: string;
  url: string;
  title: string;
  summary?: string;
  contentHtml?: string;
  published: Date;
  updated: Date;
  image?: string;
  tags?: string[];
}

export interface FeedConfig {
  name: string; // becomes /feeds/{name}/rss.xml, atom.xml, feed.json
  title: string;
  description: string;
  homeUrl: string;
  getItems: () => Promise<FeedItem[]>;
}

// helpers

const escapeXml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

// Feed readers can't resolve root-relative URLs inside content
const absolutize = (html: string) =>
  html.replace(/(src|href)="\/(?!\/)/g, `$1="${SITE_URL}/`);

// Strip site-only bits from rendered markdown: heading anchor links and buttons
const cleanRenderedHtml = (html: string) =>
  html
    .replace(/<a\b[^>]*class="[^"]*heading-link[^"]*"[^>]*>[\s\S]*?<\/a>/g, '')
    .replace(/<button\b[\s\S]*?<\/button>/g, '');

const stripTags = (html: string) =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const truncate = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;

const newestFirst = (a: FeedItem, b: FeedItem) =>
  b.updated.valueOf() - a.updated.valueOf();

const withPrefix = (items: FeedItem[], label: string): FeedItem[] =>
  items.map((item) => ({ ...item, title: `${label}: ${item.title}` }));

const decodeEntities = (value: string) =>
  value
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

// collection adapters

/*
canonical URLs with no trailing slash
(existing blog feeds use trailing slash in IDs)
*/
export async function getBlogItems(): Promise<FeedItem[]> {
  const posts = await getCollection('blog');
  return posts.map((e) => {
    const url = `${SITE_URL}/blog/${e.id}`;
    return {
      id: url,
      url,
      title: e.data.title,
      summary: e.data.description,
      published: e.data.pubDate,
      updated: e.data.updatedDate ?? e.data.pubDate,
      image: `${SITE_URL}/og/${e.id}.png`,
      tags: e.data.tags,
    };
  });
}

const typeName = {
  movie: 'Movie',
  tvshow: 'TV Show',
  book: 'Book',
  game: 'Game',
} as const;

const ratingLabel = {
  hated: 'Hated',
  disliked: 'Disliked',
  liked: 'Liked',
  loved: 'Loved',
  masterpiece: 'Masterpiece',
} as const;

export async function getLifestreamItems(limit = 50): Promise<FeedItem[]> {
  const entries = (await getCollection('lifestream'))
    .sort(
      (a, b) =>
        (b.data.updatedDate ?? b.data.pubDate).valueOf() -
        (a.data.updatedDate ?? a.data.pubDate).valueOf()
    )
    .slice(0, limit);

  return Promise.all(
    entries.map(async (e) => {
      const { data } = e;
      // Same URL form as the lifestream page's own canonical/schema (no trailing slash)
      const url = `${SITE_URL}/lifestream/${e.id}`;
      const poster = await getImage({
        src: data.image,
        width: 300,
        format: 'jpg',
        quality: 75,
      });
      const seasonLabel =
        data.season &&
        (/^\d+$/.test(data.season) ? `Season ${data.season}` : data.season);
      const details = [
        typeName[data.type],
        ratingLabel[data.rating],
        data.platform,
        seasonLabel,
      ]
        .filter(Boolean)
        .join(' · ');

      const contentHtml = absolutize(
        `<p><img src="${poster.src}" alt="${escapeXml(data.title)}" width="${poster.attributes.width}" height="${poster.attributes.height}" /></p>` +
          `<p>${escapeXml(details)}</p>` +
          cleanRenderedHtml(e.rendered?.html ?? '')
      );

      return {
        id: url,
        url,
        title: `${ratingLabel[data.rating]}: ${data.title}${seasonLabel ? ` (${seasonLabel})` : ''}`,
        summary: details,
        contentHtml,
        published: data.pubDate,
        updated: data.updatedDate ?? data.pubDate,
        image: `${SITE_URL}/og/${e.id}.png`,
        tags: [typeName[data.type]],
      };
    })
  );
}

export async function getLinkItems(): Promise<FeedItem[]> {
  const links = await getCollection('links');
  return links.map((e) => ({
    id: e.data.url,
    url: e.data.url,
    title: e.data.title,
    summary: e.data.description,
    published: e.data.pubDate,
    updated: e.data.pubDate,
    tags: [e.data.tag],
  }));
}

export async function getWikiItems(): Promise<FeedItem[]> {
  const wiki = await getCollection('wiki');
  return wiki.map((e) => {
    const url = `${SITE_URL}/wiki/${e.id}`;
    return {
      id: url,
      url,
      title: e.data.title,
      summary: e.data.description,
      published: e.data.pubDate,
      updated: e.data.updatedDate ?? e.data.pubDate,
      tags: [e.data.tag],
    };
  });
}

export async function getNowItems(): Promise<FeedItem[]> {
  const now = await getCollection('now');
  return now.map((e) => {
    const url = `${SITE_URL}/now/${e.id}`;
    const month = e.data.pubDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      timeZone: 'UTC',
    });
    return {
      id: url,
      url,
      title: `Now — ${month}`,
      published: e.data.pubDate,
      updated: e.data.pubDate,
    };
  });
}

// Notes dated up to this one were first published on ariel.lol. They keep their
// old URL as the feed ID so subscribers don't see them again as new.
const LAST_MIGRATED_NOTE = '2026-11-17';
const oldNoteId = (id: string) => `https://ariel.lol/posts/${id}/`;

// MDX entries have no rendered HTML, so convert the simple syntax notes use
const mdxNoteHtml = (body: string) =>
  body
    .replace(/^import .*$/gm, '')
    .replace(
      /(?:<span[^>]*>\s*)?<YouTube[^>]*\sid=['"]([\w-]+)['"][^>]*\/>(?:\s*<\/span>)?/g,
      '<a href="https://www.youtube.com/watch?v=$1">Watch on YouTube</a>'
    )
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\(([^)]*)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${p}</p>`)
    .join('');

export async function getNoteItems(): Promise<FeedItem[]> {
  const notes = await getCollection('notes');
  return notes.map((e) => {
    const url = `${SITE_URL}/notes/${e.id}`;
    // The original file, so animated GIFs stay animated
    const image = e.data.image
      ? new URL(e.data.image.src, SITE_URL).href
      : undefined;
    const alt = e.data.alt ?? '';
    // Images are dropped from the body and the main image is added once below.
    const body = absolutize(
      cleanRenderedHtml(e.rendered?.html ?? mdxNoteHtml(e.body ?? ''))
        .replace(/<img[^>]*>/g, '')
        .replace(/<p>\s*<\/p>/g, '')
    ).trim();
    const text = decodeEntities(stripTags(body))
      .replace(/\s*\(source\)\s*$/i, '')
      .trim();
    const contentHtml =
      (image
        ? `<p><img src="${escapeXml(image)}" alt="${escapeXml(alt)}" /></p>`
        : '') + body;
    return {
      id: e.id <= LAST_MIGRATED_NOTE ? oldNoteId(e.id) : url,
      url,
      // Dates as titles, like the old ariel.lol feeds
      title: e.data.pubDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
      }),
      summary: truncate(text, 280) || undefined,
      contentHtml: contentHtml || undefined,
      published: e.data.pubDate,
      updated: e.data.pubDate,
      image,
      tags: ['microblog'],
    };
  });
}

export async function getBlogrollItems(): Promise<FeedItem[]> {
  const entries = await getCollection('blogroll');
  return entries.map((e) => ({
    id: e.data.url,
    url: e.data.url,
    title: e.data.name,
    published: e.data.pubDate,
    updated: e.data.pubDate,
  }));
}

export async function getPostrollItems(): Promise<FeedItem[]> {
  const entries = await getCollection('postroll');
  return entries.map((e) => ({
    id: e.data.url,
    url: e.data.url,
    title: e.data.title,
    summary: `by ${e.data.author}`,
    published: e.data.pubDate,
    updated: e.data.pubDate,
  }));
}

export async function getFirehoseItems(limit = 100): Promise<FeedItem[]> {
  const groups = await Promise.all([
    getBlogItems(),
    getLinkItems().then((i) => withPrefix(i, 'Link')),
    getWikiItems().then((i) => withPrefix(i, 'Wiki')),
    getLifestreamItems(limit),
    getNowItems(),
    getNoteItems(),
    getBlogrollItems().then((i) => withPrefix(i, 'Blogroll')),
    getPostrollItems().then((i) => withPrefix(i, 'Postroll')),
  ]);
  return groups.flat().sort(newestFirst).slice(0, limit);
}

// registry — any feed here will have all three formats generated

export const feeds: Record<string, FeedConfig> = {
  lifestream: {
    name: 'lifestream',
    title: 'Lifestream',
    description:
      "All the media I've played, read, and watched. And what I thought of it.",
    homeUrl: `${SITE_URL}/lifestream`,
    getItems: () => getLifestreamItems(50),
  },
  links: {
    name: 'links',
    title: 'Links',
    description:
      'Links to websites, apps, services and tools that I use and recommend.',
    homeUrl: `${SITE_URL}/links`,
    getItems: async () => (await getLinkItems()).sort(newestFirst).slice(0, 50),
  },
  notes: {
    name: 'notes',
    title: 'Notes',
    description: 'Things and stuff that come from my brain.',
    homeUrl: `${SITE_URL}/notes`,
    getItems: async () => (await getNoteItems()).sort(newestFirst).slice(0, 50),
  },
  all: {
    name: 'all',
    title: 'Firehose',
    description: 'All content updates across the site, regardless of type',
    homeUrl: `${SITE_URL}/all`,
    getItems: () => getFirehoseItems(100),
  },
};

// serializers

export async function buildRss(feed: FeedConfig) {
  const items = await feed.getItems();
  return rss({
    title: `${SITE_TITLE} | ${feed.title}`,
    description: feed.description,
    site: SITE_URL,
    xmlns: {
      media: 'http://search.yahoo.com/mrss/',
      atom: 'http://www.w3.org/2005/Atom',
    },
    customData: `<atom:link href="${SITE_URL}/feeds/${feed.name}/rss.xml" rel="self" type="application/rss+xml" />`,
    items: items.map((i) => ({
      title: i.title,
      link: i.url,
      pubDate: i.published,
      description: i.summary,
      content: i.contentHtml,
      categories: i.tags,
      // A <guid> here replaces the default one (which is the link)
      customData:
        [
          i.id !== i.url
            ? `<guid isPermaLink="false">${escapeXml(i.id)}</guid>`
            : '',
          i.image
            ? `<media:content url="${escapeXml(i.image)}" medium="image" />`
            : '',
        ].join('') || undefined,
    })),
  });
}

export async function buildAtom(feed: FeedConfig) {
  const items = await feed.getItems();
  const feedUpdated = (
    items.length
      ? new Date(Math.max(...items.map((i) => i.updated.getTime())))
      : new Date()
  ).toISOString();

  const entries = items
    .map(
      (i) => `  <entry>
    <title>${escapeXml(i.title)}</title>
    <link rel="alternate" type="text/html" href="${escapeXml(i.url)}" />
    <id>${escapeXml(i.id)}</id>
    <published>${i.published.toISOString()}</published>
    <updated>${i.updated.toISOString()}</updated>${
      i.summary ? `\n    <summary>${escapeXml(i.summary)}</summary>` : ''
    }${
      i.contentHtml
        ? `\n    <content type="html">${escapeXml(i.contentHtml)}</content>`
        : ''
    }${(i.tags ?? [])
      .map((t) => `\n    <category term="${escapeXml(t)}" />`)
      .join('')}${
      i.image
        ? `\n    <media:content url="${escapeXml(i.image)}" medium="image" />`
        : ''
    }
  </entry>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/" xml:lang="en">
  <title>${escapeXml(`${SITE_TITLE} | ${feed.title}`)}</title>
  <subtitle>${escapeXml(feed.description)}</subtitle>
  <link rel="self" type="application/atom+xml" href="${SITE_URL}/feeds/${feed.name}/atom.xml" />
  <link rel="alternate" type="text/html" href="${escapeXml(feed.homeUrl)}" />
  <id>${SITE_URL}/feeds/${feed.name}/</id>
  <updated>${feedUpdated}</updated>
  <author>
    <name>${escapeXml(AUTHOR)}</name>
    <uri>${SITE_URL}</uri>
  </author>
${entries}
</feed>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' },
  });
}

export async function buildJson(feed: FeedConfig) {
  const items = await feed.getItems();
  const json = {
    version: 'https://jsonfeed.org/version/1.1',
    title: `${SITE_TITLE} | ${feed.title}`,
    description: feed.description,
    home_page_url: feed.homeUrl,
    feed_url: `${SITE_URL}/feeds/${feed.name}/feed.json`,
    authors: [{ name: AUTHOR, url: SITE_URL }],
    items: items.map((i) => ({
      id: i.id,
      url: i.url,
      title: i.title,
      summary: i.summary,
      // JSON Feed requires content_html or content_text on every item
      content_html:
        i.contentHtml ||
        `<p>${i.summary ? `${escapeXml(i.summary)} ` : ''}<a href="${escapeXml(i.url)}">Read more</a></p>`,
      date_published: i.published.toISOString(),
      date_modified: i.updated.toISOString(),
      image: i.image,
      tags: i.tags,
    })),
  };

  return new Response(JSON.stringify(json, null, 2), {
    headers: { 'Content-Type': 'application/feed+json; charset=utf-8' },
  });
}