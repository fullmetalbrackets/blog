export interface Page {
  href: string;
  title: string;
  description: string;
  event: string;
  explore?: boolean;
  updated?: string;
}

export const pages: Page[] = [
  {
    href: '/all',
    title: 'All',
    description:
      'A firehose of all updated content across the site, regardless of type.',
    event: 'explore-all',
  },
  {
    href: '/blog',
    title: 'Blog',
    description: 'Long-form posts like tutorials, how-to guides and more.',
    event: 'explore-blog',
  },
  {
    href: '/blog/updated',
    title: 'Blog - Updated',
    description:
      'See blog posts with updates, sorted by most recently updated.',
    event: 'explore-updated',
    explore: false,
  },
  {
    href: '/blog/years',
    title: 'Blog - Years',
    description: 'See blog posts by year published.',
    event: 'explore-years',
    explore: false,
  },
  {
    href: '/blank',
    title: 'Blank',
    description: 'This page is intentionally left blank.',
    event: 'explore-blank',
  },
  {
    href: '/blogroll',
    title: 'Blogroll',
    description:
      'A list of super cool personal sites and blogs that I follow, and you should too.',
    event: 'explore-blogroll',
  },
  {
    href: '/categories',
    title: 'Categories',
    description: 'View blog posts by category.',
    event: 'explore-categories',
  },
  {
    href: '/changelog',
    title: 'Changelog',
    description: 'A log of major changes made to this site over the years.',
    event: 'explore-changelog',
  },
  {
    href: '/colophon',
    title: 'Colophon',
    description:
      'How this site is made, with what tools, supporting what technologies, etc.',
    event: 'explore-colophon',
  },
  {
    href: '/concerts',
    title: 'Concerts',
    description:
      "A list of concerts, operas and live music events I've been to over the years.",
    event: 'explore-concerts',
  },
  {
    href: '/explore',
    title: 'Explore',
    description: 'Explore all of the pages on fullmetalbrackets.com',
    event: 'explore-explore',
    explore: false,
  },
  {
    href: '/feeds',
    title: 'Feeds',
    description:
      'Subscribe to blog posts, links, notes and lifestream entries on the site with your newsreader.',
    event: 'explore-feeds'
  },
  {
    href: '/games',
    title: 'Games',
    description: 'My video game collection by platform.',
    event: 'explore-games',
  },
  {
    href: '/lifestream',
    title: 'Lifestream',
    description:
      "All the media I've played, read, and watched. And what I thought of it.",
    event: 'explore-lifestream',
  },
  {
    href: '/links',
    title: 'Links',
    description:
      'Links to websites, apps, services and tools that I use and recommend.',
    event: 'explore-links',
  },
  {
    href: '/notes',
    title: 'Notes',
    description:
      'Syndicated feed of my microblog where I post short-form content.',
    event: 'explore-notes',
  },
  {
    href: '/now',
    title: 'Now',
    description:
      "What I've been up to lately and what's on my mind. Updated every few months or so.",
    event: 'explore-now',
  },
  {
    href: '/postroll',
    title: 'Postroll',
    description:
      'Articles, blog posts and other writings from across the web that I liked and thought worth sharing.',
    event: 'explore-postroll',
  },
  {
    href: '/privacy',
    title: 'Privacy',
    description: 'Read the privacy policy for this website.',
    event: 'explore-privacy',
  },
  {
    href: '/random',
    title: 'Random',
    description: 'Click here to go to a random root-level page.',
    event: 'explore-random',
  },
  {
    href: '/reading',
    title: 'Reading',
    description: "A list of books and graphic novels that I'm currently reading, have previously read, and plan to read soon.",
    event: 'explore-reading',
  },
  {
    href: '/search',
    title: 'Search',
    description:
      "Search within the site for blog posts, wiki articles, lifestream entries and slashpages.",
    event: 'explore-search',
  },
  {
    href: '/self-hosted',
    title: 'Self-hosted',
    description: 'Information about the apps and services that I self-host.',
    event: 'explore-selfhosted',
  },
  {
    href: '/stats',
    title: 'Stats',
    description: 'Statistics and data about this site and its content.',
    event: 'explore-stats',
  },
  {
    href: '/style',
    title: 'Style',
    description: 'Markdown style guide for the website.',
    event: 'explore-style',
  },
  {
    href: '/uses',
    title: 'Uses',
    description:
      'Details on the computer hardware and smart home devices I use.',
    event: 'explore-uses',
  },
  {
    href: '/wiki',
    title: 'Wiki',
    description:
      'My personal wiki with homelab documentation, config files, scripts, etc.',
    event: 'explore-wiki',
  },
  {
    href: '/verify',
    title: 'Verify',
    description:
      'Verify my identity online across different services and social media.',
    event: 'explore-verify',
  },
];
