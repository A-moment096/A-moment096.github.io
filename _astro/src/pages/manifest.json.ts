import { getCollection } from 'astro:content';

// Article URLs for comparison with Hugo.
export async function GET() {
  const posts = await getCollection('posts');
  return Response.json(posts.map(p => '/' + p.id + '/').sort());
}
