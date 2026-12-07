import { autorizado, json } from '../../_catalogo.js';

// Cria a tabela na primeira vez, para não precisar rodar SQL à mão.
const criar = env => env.DB.prepare(`CREATE TABLE IF NOT EXISTS vendedores (
  codigo TEXT PRIMARY KEY, nome TEXT NOT NULL, tel TEXT, pix TEXT,
  comissao REAL NOT NULL DEFAULT 10, pago REAL NOT NULL DEFAULT 0,
  ativo INTEGER NOT NULL DEFAULT 1, criado TEXT)`).run();

const txt = (v, n) => String(v ?? '').trim().slice(0, n);
const codigoOk = c => /^[A-Z0-9-]{2,20}$/.test(c);

export async function onRequestGet({ request, env }) {
  if (!autorizado(request, env)) return json({ erro: 'Senha incorreta.' }, 401);
  await criar(env);
  const { results } = await env.DB.prepare('SELECT * FROM vendedores ORDER BY nome').all();
  return json({ vendedores: results });
}

export async function onRequestPost({ request, env }) {
  if (!autorizado(request, env)) return json({ erro: 'Senha incorreta.' }, 401);
  let d;
  try { d = await request.json(); } catch { return json({ erro: 'Pedido inválido.' }, 400); }
  await criar(env);
  const codigo = txt(d.codigo, 20).toUpperCase();
  if (!codigoOk(codigo)) return json({ erro: 'Código precisa ter de 2 a 20 letras, números ou hífen.' }, 400);

  if (d.acao === 'salvar') {
    const nome = txt(d.nome, 80);
    if (!nome) return json({ erro: 'Informe o nome do vendedor.' }, 400);
    const comissao = Number(d.comissao);
    if (!(comissao >= 0 && comissao <= 50)) return json({ erro: 'Comissão deve ficar entre 0 e 50%.' }, 400);
    await env.DB.prepare(`INSERT INTO vendedores (codigo, nome, tel, pix, comissao, criado) VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(codigo) DO UPDATE SET nome = excluded.nome, tel = excluded.tel, pix = excluded.pix, comissao = excluded.comissao`)
      .bind(codigo, nome, txt(d.tel, 20), txt(d.pix, 120), comissao, new Date().toISOString()).run();
    return json({ ok: true });
  }
  if (d.acao === 'ativo') {
    await env.DB.prepare('UPDATE vendedores SET ativo = ? WHERE codigo = ?').bind(d.ativo ? 1 : 0, codigo).run();
    return json({ ok: true });
  }
  if (d.acao === 'pago') {
    const pago = Number(d.pago);
    if (!(pago >= 0 && pago < 1e7)) return json({ erro: 'Valor inválido.' }, 400);
    await env.DB.prepare('UPDATE vendedores SET pago = ? WHERE codigo = ?').bind(Math.round(pago * 100) / 100, codigo).run();
    return json({ ok: true });
  }
  return json({ erro: 'Ação inválida.' }, 400);
}
