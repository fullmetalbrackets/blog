import type { APIContext } from 'astro';
import { feeds, buildJson } from '@utils/feeds';

export const prerender = true;

export const getStaticPaths = () =>
  Object.keys(feeds).map((name) => ({ params: { name } }));

export const GET = ({ params }: APIContext) => buildJson(feeds[params.name!]);