import { autorizado, json } from '../../_catalogo.js';

export async function onRequestGet({ request, env }) {
  if (!autorizado(request, env)) return json({ erro: 'Senha incorreta.' }, 401);
  const { results } = await env.DB.prepare('SELECT * FROM pedidos ORDER BY id DESC LIMIT 2000').all();
  return json({ pedidos: results.map(p => ({ ...p, itens: JSON.parse(p.itens || '[]') })) });
}
