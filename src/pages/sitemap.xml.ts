import type { APIRoute } from 'astro';
export const GET: APIRoute = async ({site}) => {
const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
const paths = ['', 'portfolio/'];
return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${site ? paths.map(path=>`<url><loc>${new URL(base+path,site).href}</loc></url>`).join('') : ''}</urlset>`, {headers:{'Content-Type':'application/xml'}});
};
