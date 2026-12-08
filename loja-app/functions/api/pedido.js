import { ENTREGAS, PREVENDA_FIM, json } from '../_catalogo.js';
import { vitrine } from '../_produtos.js';
import { avisar, textoPedido } from '../_telegram.js';

const txt = (v, max = 200) => String(v ?? '').trim().slice(0, max);

export async function onRequestPost({ request, env, waitUntil }) {
  let d;
  try { d = await request.json(); } catch { return json({ erro: 'Pedido inválido.' }, 400); }
  if (Date.now() > PREVENDA_FIM) return json({ erro: 'A pré-venda foi encerrada.' }, 403);
  if (d.site) return json({ erro: 'Pedido inválido.' }, 400); // campo-isca contra robôs

  const p = {
    nome: txt(d.nome), tel: txt(d.tel, 40), ig: txt(d.ig, 60), cidade: txt(d.cidade, 80), uf: txt(d.uf, 2).toUpperCase(),
    entrega: txt(d.ent, 10), cep: txt(d.cep, 9), endereco: txt(d.end, 300), obs: txt(d.obs, 300),
    pagamento: d.pag === 'cartao' ? 'cartao' : 'pix', cupom: txt(d.cupom, 40).toUpperCase(),
  };
  if (!p.nome || !p.tel || !p.ig || !p.cidade || !p.uf) return json({ erro: 'Preencha nome, WhatsApp, Instagram, cidade e UF.' }, 400);
  if (p.tel.replace(/\D/g, '').length < 10) return json({ erro: 'Informe o WhatsApp com DDD.' }, 400);
  if (!ENTREGAS.includes(p.entrega)) return json({ erro: 'Escolha como quer receber.' }, 400);
  if (p.entrega === 'envio' && (p.cep.replace(/\D/g, '').length !== 8 || !p.endereco)) return json({ erro: 'Para envio, informe CEP e endereço.' }, 400);

  const itens = [];
  const cat = Object.fromEntries((await vitrine(env)).map(c => [c.id, c]));
  for (const i of Array.isArray(d.itens) ? d.itens.slice(0, 30) : []) {
    const c = cat[i.id];
    const q = Math.min(50, Math.max(1, parseInt(i.q, 10) || 0));
    if (!c || !c.tams.includes(i.t)) return json({ erro: 'Um produto da sacola não está mais disponível. Atualize a página.' }, 400);
    itens.push({ id: i.id, nome: c.nome, t: i.t, q, preco: c.precos[i.t], sku: c.skus[i.t] });
  }
  if (!itens.length) return json({ erro: 'Sua sacola está vazia.' }, 400);
  const subtotal = Math.round(itens.reduce((s, i) => s + i.preco * i.q, 0) * 100) / 100;

  const criado = new Date().toISOString();
  const r = await env.DB.prepare(
    `INSERT INTO pedidos (criado, status, nome, tel, ig, cidade, uf, entrega, cep, endereco, obs, pagamento, cupom, itens, subtotal)
     VALUES (?, 'aguardando', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`
  ).bind(criado, p.nome, p.tel, p.ig, p.cidade, p.uf, p.entrega, p.cep, p.endereco, p.obs, p.pagamento, p.cupom, JSON.stringify(itens), subtotal).first();
  const num = 'NP-' + String(r.id).padStart(4, '0');
  await env.DB.prepare('UPDATE pedidos SET num = ? WHERE id = ?').bind(num, r.id).run();
  if (env.TG_TOKEN) waitUntil(avisar(env, textoPedido(num, p, itens, subtotal)).catch(() => {}));
  return json({ num, subtotal, itens });
}
