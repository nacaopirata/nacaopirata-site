// Aviso de pedido novo pelo Telegram. Precisa só do segredo TG_TOKEN (token do bot).
// O chat é descoberto sozinho na primeira vez (a pessoa manda /start para o bot) e fica salvo no banco.
const API = t => `https://api.telegram.org/bot${t}/`;

async function chatId(env) {
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS docs (col TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, atualizado TEXT, PRIMARY KEY (col, id))`).run();
  const r = await env.DB.prepare("SELECT data FROM docs WHERE col = 'config' AND id = 'telegram'").first();
  if (r) return JSON.parse(r.data).chat;
  const u = await fetch(API(env.TG_TOKEN) + 'getUpdates').then(x => x.json()).catch(() => null);
  const ult = u && u.ok ? u.result.map(x => (x.message || x.my_chat_member || {}).chat).filter(Boolean).pop() : null;
  if (!ult) return null;
  await env.DB.prepare("INSERT OR REPLACE INTO docs (col, id, data, atualizado) VALUES ('config', 'telegram', ?, ?)").bind(JSON.stringify({ chat: ult.id }), new Date().toISOString()).run();
  return ult.id;
}

export async function avisar(env, texto) {
  if (!env.TG_TOKEN) return { ok: false, erro: 'O segredo TG_TOKEN ainda não foi cadastrado no Cloudflare.' };
  const chat = await chatId(env);
  if (!chat) return { ok: false, erro: 'Abra o bot no Telegram, mande /start e tente de novo.' };
  const r = await fetch(API(env.TG_TOKEN) + 'sendMessage', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: chat, text: texto, disable_web_page_preview: true }) }).then(x => x.json()).catch(() => null);
  return r && r.ok ? { ok: true } : { ok: false, erro: 'O Telegram recusou a mensagem. Confira o token.' };
}

const ENT = { jp: 'Retirada João Pessoa (08/01)', ol: 'Retirada Olinda (22/01)', envio: 'Envio (frete na DM)' };
const brl = v => 'R$ ' + v.toFixed(2).replace('.', ',');
export const textoPedido = (num, p, itens, subtotal) => [
  `🏴‍☠️ Novo pedido ${num}`,
  `${p.nome} · ${p.ig} · ${p.tel}`,
  `${p.cidade}/${p.uf}`,
  ...itens.map(i => `${i.q}× ${i.nome}${i.t !== 'UN' ? ' ' + i.t : ''}`),
  `Total ${brl(subtotal)} · ${p.pagamento === 'cartao' ? 'Cartão' : 'Pix'}`,
  ENT[p.entrega] || p.entrega,
  p.cupom ? `Cupom ${p.cupom}` : '',
  'loja.nacaopirata.com/gestao/#pedidos',
].filter(Boolean).join('\n');
