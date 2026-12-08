import { json } from '../_catalogo.js';
import { vitrine } from '../_produtos.js';

const CATS = { LEN: 'Lenços', CAM: 'Camisetas' };

export async function onRequestGet({ env }) {
  const produtos = (await vitrine(env)).filter(p => p.fotos.length).map(({ doc, cod, skus, ...p }) => p);
  let cats = {};
  try {
    const { results } = await env.DB.prepare("SELECT id, data FROM docs WHERE col = 'categorias'").all();
    cats = Object.fromEntries(results.map(r => [r.id, JSON.parse(r.data).nome]));
  } catch {}
  const categorias = [...new Set(produtos.map(p => p.cat))].map(id => ({ id, nome: cats[id] || CATS[id] || id }));
  const r = json({ produtos, categorias });
  r.headers.set('cache-control', 'public, max-age=30');
  return r;
}
