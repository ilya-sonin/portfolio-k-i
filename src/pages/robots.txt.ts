import type { APIRoute } from 'astro';
const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
export const GET: APIRoute = ({site}) => new Response(site ? `User-agent: *\nAllow: ${base}\nSitemap: ${new URL(`${base}sitemap.xml`,site)}\n` : 'User-agent: *\nDisallow: /\n', {headers:{'Content-Type':'text/plain'}});
