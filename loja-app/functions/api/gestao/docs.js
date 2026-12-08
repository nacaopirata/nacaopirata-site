import { autorizado, negado, json } from '../../_catalogo.js';
import { migrarLoja, mapaSkus } from '../../_produtos.js';
import { SEMENTE } from './_semente.js';
import { garantirColuna } from '../admin/frete.js';

// Banco de documentos do sistema de gestão (mesmo formato do sistema antigo).
const COLS = ['categorias', 'fechamentos', 'fotos', 'produtos', 'movs', 'vendas', 'vendedores', 'config', 'membros'];
const criar = env => env.DB.prepare(`CREATE TABLE IF NOT EXISTS docs (
  col TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, atualizado TEXT, PRIMARY KEY (col, id))`).run();

async function semear(env) {
  const n = await env.DB.prepare('SELECT COUNT(*) AS n FROM docs').first();
  if (n.n) return;
  const agora = new Date().toISOString();
  const st = env.DB.prepare('INSERT OR IGNORE INTO docs (col, id, data, atualizado) VALUES (?, ?, ?, ?)');
  await env.DB.batch(Object.entries(SEMENTE).flatMap(([col, ds]) => ds.map(d => st.bind(col, d.id, JSON.stringify(d.data), agora))));
}

export async function onRequestGet({ request, env }) {
  if (!autorizado(request, env)) return negado();
  await criar(env);
  await semear(env);
  try { const { results: ps } = await env.DB.prepare("SELECT id, data FROM docs WHERE col = 'produtos'").all(); await migrarLoja(env, ps.map(r => ({ id: r.id, ...JSON.parse(r.data) }))); } catch {}
  const { results } = await env.DB.prepare('SELECT col, id, data FROM docs').all();
  const docs = {};
  for (const r of results) (docs[r.col] = docs[r.col] || []).push({ id: r.id, ...JSON.parse(r.data) });
  await garantirColuna(env);
  const ped = await env.DB.prepare('SELECT * FROM pedidos ORDER BY id DESC LIMIT 5000').all();
  const skus = await mapaSkus(env);
  return json({ docs, pedidos: ped.results.map(p => ({ ...p, itens: JSON.parse(p.itens || '[]'), frete: p.frete ? JSON.parse(p.frete) : null })), skus });
}

export async function onRequestPost({ request, env }) {
  if (!autorizado(request, env)) return negado();
  let d;
  try { d = await request.json(); } catch { return json({ erro: 'Pedido inválido.' }, 400); }
  if (!COLS.includes(d.col)) return json({ erro: 'Coleção inválida.' }, 400);
  await criar(env);
  const id = String(d.id || '').slice(0, 80) || crypto.randomUUID().replace(/-/g, '').slice(0, 20);
  if (d.op === 'restaurar') {
    const st = env.DB.prepare('INSERT OR IGNORE INTO docs (col, id, data, atualizado) VALUES (?, ?, ?, ?)'), agora = new Date().toISOString();
    await env.DB.batch([...SEMENTE.categorias.map(x => st.bind('categorias', x.id, JSON.stringify(x.data), agora)),
      ...SEMENTE.produtos.filter(x => !x.data.arquivado).map(x => st.bind('produtos', x.id, JSON.stringify(x.data), agora))]);
    return json({ ok: true });
  }
  if (d.op === 'delete') {
    await env.DB.prepare('DELETE FROM docs WHERE col = ? AND id = ?').bind(d.col, id).run();
    return json({ ok: true, id });
  }
  if (d.op === 'set' || d.op === 'add') {
    const data = JSON.stringify(d.data ?? {});
    if (data.length > 900000) return json({ erro: 'Arquivo grande demais.' }, 400);
    await env.DB.prepare('INSERT INTO docs (col, id, data, atualizado) VALUES (?, ?, ?, ?) ON CONFLICT(col, id) DO UPDATE SET data = excluded.data, atualizado = excluded.atualizado')
      .bind(d.col, id, data, new Date().toISOString()).run();
    return json({ ok: true, id });
  }
  return json({ erro: 'Operação inválida.' }, 400);
}
