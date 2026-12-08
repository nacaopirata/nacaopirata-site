import { autorizado, negado, json } from '../../_catalogo.js';

// Registro de frete de um pedido de envio: opções cotadas, escolhida, pagamento, postagem e rastreio.
const txt = (v, n = 80) => String(v ?? '').trim().slice(0, n);
const valor = v => { const n = Number(String(v ?? '').replace(',', '.')); return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : 0; };
const data = v => /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : '';

export async function garantirColuna(env) {
  try { await env.DB.prepare('ALTER TABLE pedidos ADD COLUMN frete TEXT').run(); } catch {}
}

export async function onRequestPost({ request, env }) {
  if (!autorizado(request, env)) return negado();
  let d;
  try { d = await request.json(); } catch { return json({ erro: 'Pedido inválido.' }, 400); }
  const f = d.frete || {};
  const opcoes = (Array.isArray(f.opcoes) ? f.opcoes : []).slice(0, 4)
    .map(o => ({ servico: txt(o.servico), valor: valor(o.valor), prazo: txt(o.prazo, 20) }))
    .filter(o => o.servico || o.valor);
  const esc = Number.isInteger(f.escolhida) && f.escolhida >= 0 && f.escolhida < opcoes.length ? f.escolhida : null;
  const frete = {
    opcoes, escolhida: esc, pago: !!f.pago, pagoEm: data(f.pagoEm), postadoEm: data(f.postadoEm),
    rastreio: txt(f.rastreio, 40).replace(/\s+/g, '').toUpperCase(), entregue: !!f.entregue, obs: txt(f.obs, 300)
  };
  await garantirColuna(env);
  const r = await env.DB.prepare('UPDATE pedidos SET frete = ?, atualizado = ? WHERE num = ?')
    .bind(JSON.stringify(frete), new Date().toISOString(), String(d.num || '')).run();
  if (!r.meta.changes) return json({ erro: 'Pedido não encontrado.' }, 404);
  return json({ ok: true, frete });
}
