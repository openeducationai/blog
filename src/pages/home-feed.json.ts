import type { APIRoute } from 'astro';
import { getImage } from 'astro:assets';
import classes from '../data/classes.json';
import { articlePath, getPublishedPosts } from '../lib/blog';

// Read by the padho.ai backend to put each post on Home for the classes it is written for. The classes live in
// data/classes.json, not in the article: editorial reviews sign each article's exact bytes.
const classesBySlug: Record<string, number[]> = classes;
export const GET: APIRoute = async ({ site }) => {
  const origin = site ?? new URL('https://padho.ai');
  const posts = await Promise.all((await getPublishedPosts()).map(async (post) => {
    const image = await getImage({ src: post.data.heroImage, width: 640, format: 'webp' });
    return {
      slug: post.id,
      title: post.data.title,
      description: post.data.description,
      url: new URL(articlePath(post.id), origin).href,
      image: new URL(image.src, origin).href,
      category: post.data.category,
      classes: classesBySlug[post.id] ?? [],
      published_at: post.data.pubDate.toISOString(),
    };
  }));
  return new Response(JSON.stringify({ posts }), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
