import { getCollection, render } from 'astro:content';

// Get all blog posts sorted by date descending
export async function getSortedPosts() {
  return (await getCollection('blog'))
    .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf())
    .map((post) => ({
      ...post,
      data: {
        ...post.data,
        tags: [...post.data.tags].sort((a, b) => a.localeCompare(b)),
      },
    }));
}

// Get all blog posts with reading time attached
export async function getPostsWithReadingTime() {
  const posts = await getSortedPosts();
  return Promise.all(
    posts.map(async (post) => {
      const { remarkPluginFrontmatter } = await render(post);
      return {
        ...post,
        readingTime: remarkPluginFrontmatter.readingTime as string,
      };
    })
  );
}

// Get posts filtered by tag
export async function getPostsByTag(tag: string) {
  const posts = await getSortedPosts();
  return posts.filter((post) => post.data.tags.includes(tag));
}

// Get all posts grouped by year
export async function getPostsByYearMap() {
  const posts = await getPostsWithReadingTime();
  return posts.reduce(
    (acc, post) => {
      const year = post.data.pubDate.getFullYear().toString();
      if (!acc[year]) acc[year] = [];
      acc[year].push(post);
      return acc;
    },
    {} as Record<string, Awaited<ReturnType<typeof getPostsWithReadingTime>>>
  );
}

// Get all tags with post counts, sorted alphabetically
export async function getSortedTags() {
  const posts = await getSortedPosts();
  const tagCounts: Record<string, number> = {};
  posts.forEach((post) => {
    post.data.tags?.forEach((tag) => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });
  });
  return Object.entries(tagCounts)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => a.tag.localeCompare(b.tag));
}

// Get related posts by id
export async function getRelatedPosts(ids: (string | undefined)[]) {
  const posts = await getSortedPosts();
  return posts.filter((post) => ids.includes(post.id));
}

// Get a single post by id
export async function getPostById(id: string) {
  const posts = await getSortedPosts();
  return posts.find((post) => post.id === id);
}

// Get all links sorted by date descending
export async function getSortedLinks() {
  return (await getCollection('links')).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );
}

// Get all lifestream entries sorted by date descending
export async function getLifestream() {
  return (await getCollection('lifestream')).sort((a, b) => {
    const aDate = a.data.updatedDate ?? a.data.pubDate;
    const bDate = b.data.updatedDate ?? b.data.pubDate;
    return bDate.valueOf() - aDate.valueOf();
  });
}

// Get all entries in postroll by date descending
export async function getSortedPostroll() {
  return (await getCollection('postroll')).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );
}

// Get all entries in blogroll by date descending
export async function getBlogroll() {
  return (await getCollection('blogroll'))
    .map((entry) => ({ id: entry.id, ...entry.data }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

// Get all notes by date descending
export async function getSortedNotes() {
  return (await getCollection('notes')).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );
}

// Get sanitized notes
export function cleanNoteContent(body: string | undefined): string {
  return (body ?? '')
    .replace(/^import .*$/gm, '')
    .replace(/<span class=['"]yt['"]>[\s\S]*?<\/span>/g, '')
    .replace(/<YouTube[^>]*\/>|<img[^>]*>|!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/<a[^>]*>([\s\S]*?)<\/a>/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(?<![\w*])[*_]([^*_\n]+)[*_](?![\w*])/g, '<em>$1</em>')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${p}</p>`)
    .join('');
}

export type Post = Awaited<ReturnType<typeof getPostsWithReadingTime>>[number];
export type SortedPost = Awaited<ReturnType<typeof getSortedPosts>>[number];
export type Tag = { tag: string; count: number };
export type Blogroll = Awaited<ReturnType<typeof getBlogroll>>[number];
export type YearMap = Awaited<ReturnType<typeof getPostsByYearMap>>;