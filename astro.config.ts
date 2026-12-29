import { defineConfig, fontProviders } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import { remarkReadingTime } from './src/utils/remark-reading-time.ts';
import rehypeExternalLinks from 'rehype-external-links';
import remarkDirective from 'remark-directive';
import remarkDirectiveSugar from 'remark-directive-sugar';
import rehypeCodeblockCopy from './src/utils/rehype-codeblock-copy.ts';
import rehypeSlug from 'rehype-slug';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import cloudflare from '@astrojs/cloudflare';
import { napiImageService } from '@astrojs/image-napi';

export default defineConfig({
  site: 'https://fullmetalbrackets.com',

  trailingSlash: 'never',

  build: {
    inlineStylesheets: 'always',
  },

  integrations: [
    mdx(),
    sitemap(),
    {
      name: 'prerender-mdx-pages',
      hooks: {
        'astro:route:setup': ({ route }) => {
          if (
            route.component.startsWith('src/pages/') &&
            route.component.endsWith('.mdx')
          ) {
            route.prerender = true;
          }
        },
      },
    },
  ],

  prefetch: true,

  markdown: {
    syntaxHighlight: 'prism',
    processor: unified(
      {
        rehypePlugins: [
          rehypeSlug,
          [
            rehypeAutolinkHeadings,
            {
              behavior: 'append',
              test: ['h2', 'h3'],
              properties: (node: { tagName: any; }) => ({
                class: `${node.tagName} heading-link`,
                ariaLabel: 'Copy link to this section',
                title: 'Copy link to this section',
              }),
              content: {
                type: 'element',
                tagName: 'span',
                properties: { className: ['link-icon'] },
                children: [
                  {
                    type: 'element',
                    tagName: 'svg',
                    properties: {
                      width: 16,
                      height: 16,
                      viewBox: '0 0 24 24',
                      fill: 'none',
                      stroke: 'currentColor',
                      strokeWidth: 2,
                      strokeLinecap: 'round',
                      strokeLinejoin: 'round',
                      ariaHidden: 'true',
                    },
                    children: [
                      { type: 'element', tagName: 'path', properties: { d: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71' }, children: [] },
                      { type: 'element', tagName: 'path', properties: { d: 'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71' }, children: [] },
                    ],
                  },
                ],
              },
            },
          ],
          [
            rehypeExternalLinks,
            {
              target: '_blank',
              rel: ['noopener', 'noreferrer'],
            },
          ],
          rehypeCodeblockCopy,
        ],
        remarkPlugins: [remarkReadingTime, remarkDirective, remarkDirectiveSugar],
      },
    )
  },

  compressHTML: true,

  redirects: {
    '/blog/tailscale/': {
      status: 301,
      destination:
        '/blog/comprehensive-guide-tailscale-securely-access-home-network/',
    },
    '/shelf/': {
      status: 301,
      destination: '/lifestream/',
    },
    '/shelf/movies': {
      status: 301,
      destination: '/lifestream/',
    },
    '/shelf/tvshows/': {
      status: 301,
      destination: '/lifestream/',
    },
    '/digest/': {
      status: 301,
      destination: '/lifestream/',
    },
    '/digest/movies': {
      status: 301,
      destination: '/lifestream/',
    },
    '/digest/tvshows/': {
      status: 301,
      destination: '/lifestream/',
    },
    '/lifestream/older/tvshows': {
      status: 301,
      destination: '/lifestream/',
    },
    '/lifestream/older/movies': {
      status: 301,
      destination: '/lifestream/',
    },
    '/lifestream/older': {
      status: 301,
      destination: '/lifestream/',
    },
    '/blog/youtube-90-minute-ads-on-tv-apps': {
      status: 301,
      destination: '/blog/youtube-90-second-ads-on-tv-apps',
    },
    '/blog/migrate-adguardhome-glinet-flint2-docker-container': {
      status: 301,
      destination: '/blog/migrate-adguardhome-glinet-flint2-libre-sweet-potato',
    },
    '/wiki/wan-ip-detector-homeassistant': {
      status: 301,
      destination:
        '/blog/create-custom-home-assistant-entity-to-detect-changes-public-ip',
    },
    '/blog/oracle-cloud-free-tier': {
      status: 301,
      destination: '/blog/oci-free-tier-breakdown',
    },
    '/blog/breaking-down-the-free-tier-of-oracle-cloud-infrastructure': {
      status: 301,
      destination: '/blog/oci-free-tier-breakdown',
    },
    '/blog/oracle-free-tier-2026': {
      status: 301,
      destination: '/blog/oci-free-tier-breakdown',
    },
    '/oracle-cloud-free-tier-breakdown': {
      status: 301,
      destination: '/blog/oci-free-tier-breakdown',
    },
    '/oracle-cloud-free-tier': {
      status: 301,
      destination: '/blog/oci-free-tier-breakdown',
    },
    '/blog/streamers-are-becoming-like-cable-and-video-games-prices-are-ridiculous-so-i-went-back-to-pirating-like-the-old-days': {
      status: 301,
      destination: '/blog/how-to-safely-and-cheaply-pirate-movies-tv-shows-books-and-video-games',
    },
    '/subscribe': { status: 301, destination: '/feeds' },
    '/rss': { status: 301, destination: '/feeds' },
  },
  fonts: [
    {
      name: 'Atkinson Hyperlegible Next',
      cssVariable: '--main-font',
      provider: fontProviders.fontsource(),
      weights: [400, 700, 800],
      styles: ['normal', 'italic'],
      subsets: ['latin'],
      fallbacks: [
        'system-ui',
        '-apple-system',
        'BlinkMacSystemFont',
        'Segoe UI',
        'Roboto',
        'Oxygen',
        'Ubuntu',
        'Cantarell',
        'Open Sans',
        'Helvetica Neue',
        'sans-serif',
      ],
    },
    {
      name: 'Atkinson Hyperlegible Mono',
      cssVariable: '--code-font',
      provider: fontProviders.fontsource(),
      weights: [400],
      styles: ['normal', 'italic'],
      subsets: ['latin'],
      fallbacks: [
        'system-ui',
        '-apple-system',
        'BlinkMacSystemFont',
        'Segoe UI',
        'Roboto',
        'Oxygen',
        'Ubuntu',
        'Cantarell',
        'Open Sans',
        'Helvetica Neue',
        'sans-serif',
      ],
    },
    {
      name: 'Nunito',
      cssVariable: '--sub-font',
      provider: fontProviders.fontsource(),
      weights: [400, 700, 800, 900],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: [
        'system-ui',
        '-apple-system',
        'BlinkMacSystemFont',
        'Roboto',
        'Oxygen',
        'Ubuntu',
        'sans-serif',
      ],
      display: 'fallback',
    },
  ],
  output: 'server',
  adapter: cloudflare({
    imageService: 'compile',
    prerenderEnvironment: 'node',
  }),
  vite: {
    build: {
      cssMinify: 'esbuild',
      minify: false,
    }
  },
  image: {
    service: {
      build: napiImageService({
        jpeg: { quality: 100 },
        webp: { lossless: true },
        avif: { quality: 100, speed: 10 },
      }),
      runtime: { entrypoint: '@astrojs/cloudflare/image-service-workerd' },
    },
    remotePatterns: [
      { protocol: 'https', hostname: 'ariel.lol' },
    ],
  },
  experimental: { incrementalBuild: true }
});
