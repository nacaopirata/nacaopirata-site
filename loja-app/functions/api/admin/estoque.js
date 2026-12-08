import { autorizado, json, CATALOGO } from '../../_catalogo.js';

// Movimentos de estoque: entrada (+) e saída (-) lançadas à mão.
// Peças de pedidos entram na conta direto no painel, pelo status de cada pedido.
const criar = env => env.DB.prepare(`CREATE TABLE IF NOT EXISTS estoque_mov (
  id INTEGER PRIMARY KEY AUTOINCREMENT, criado TEXT NOT NULL,
  produto TEXT NOT NULL, tam TEXT NOT NULL, qtd INTEGER NOT NULL, obs TEXT)`).run();

export async function onRequestGet({ request, env }) {
  if (!autorizado(request, env)) return json({ erro: 'Senha incorreta.' }, 401);
  await criar(env);
  const { results } = await env.DB.prepare('SELECT * FROM estoque_mov ORDER BY id DESC LIMIT 5000').all();
  return json({ catalogo: CATALOGO, movimentos: results });
}

export async function onRequestPost({ request, env }) {
  if (!autorizado(request, env)) return json({ erro: 'Senha incorreta.' }, 401);
  let d;
  try { d = await request.json(); } catch { return json({ erro: 'Pedido inválido.' }, 400); }
  await criar(env);
  if (d.acao === 'apagar') {
    await env.DB.prepare('DELETE FROM estoque_mov WHERE id = ?').bind(Number(d.id) || 0).run();
    return json({ ok: true });
  }
  const p = CATALOGO[d.produto];
  if (!p) return json({ erro: 'Produto inválido.' }, 400);
  if (!p.tams.includes(d.tam)) return json({ erro: 'Tamanho inválido.' }, 400);
  const q = Math.trunc(Number(d.qtd));
  if (!q || Math.abs(q) > 10000) return json({ erro: 'Quantidade inválida.' }, 400);
  await env.DB.prepare('INSERT INTO estoque_mov (criado, produto, tam, qtd, obs) VALUES (?, ?, ?, ?, ?)')
    .bind(new Date().toISOString(), d.produto, d.tam, q, String(d.obs ?? '').trim().slice(0, 120)).run();
  return json({ ok: true });
}
