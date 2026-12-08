import { autorizado, json } from '../../_catalogo.js';

export async function onRequestPost({ request, env }) {
  if (!autorizado(request, env)) return json({ erro: 'Senha incorreta.' }, 401);
  let d;
  try { d = await request.json(); } catch { return json({ erro: 'Pedido inválido.' }, 400); }
  const r = await env.DB.prepare('DELETE FROM pedidos WHERE num = ?').bind(String(d.num || '')).run();
  if (!r.meta.changes) return json({ erro: 'Pedido não encontrado.' }, 404);
  return json({ ok: true });
}
