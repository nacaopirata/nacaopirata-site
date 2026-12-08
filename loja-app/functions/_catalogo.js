// Preços que valem no servidor. Mantenha igual à lista PRODUTOS do index.html.
export const CATALOGO = {
  'len-nap': { nome: 'Lenço Nação Pirata', preco: 79.9, tams: ['UN'], forn: 'Repet', sku: 'LEN-NAP' },
  'len-fut': { nome: 'Lenço O Futuro Não Demora', preco: 79.9, tams: ['UN'], forn: 'Repet', sku: 'LEN-FUT' },
  'len-omd': { nome: 'Lenço O Mundo Dá Voltas', preco: 79.9, tams: ['UN'], forn: 'Repet', sku: 'LEN-OMD' },
  'len-pe': { nome: 'Lenço Pirataria Pernambuco', preco: 79.9, tams: ['UN'], forn: 'Repet', sku: 'LEN-PER' },
  'len-sul': { nome: 'Lenço Sulamericano', preco: 79.9, tams: ['UN'], forn: 'Repet', sku: 'LEN-SUL' },
  'len-bs': { nome: 'Lenço BaianaSystem 2009', preco: 79.9, tams: ['UN'], forn: 'Repet', sku: 'LEN-BS' },
  'cam-pe': { nome: 'Camiseta Máscara Pernambuco', preco: 99.9, tams: ['P', 'M', 'G', 'GG'], forn: 'Ras', sku: 'CAM-MPE' },
  'cam-reg': { nome: 'Camiseta Máscara Reggae', preco: 99.9, tams: ['P', 'M', 'G', 'GG'], forn: 'Ras', sku: 'CAM-MRG' },
};
// Fim da pré-venda: 13/12 às 23:59 (Brasília). Mantenha igual ao FIM do index.html.
export const PREVENDA_FIM = Date.parse('2026-12-14T02:59:59Z');
export const ENTREGAS = ['jp', 'ol', 'envio'];
export const STATUS = ['aguardando', 'pago', 'entregue', 'cancelado'];
export const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
export function autorizado(request, env) {
  const a = request.headers.get('x-senha') || '';
  const b = env.ADMIN_SENHA || '';
  if (!b || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

// Resposta de senha errada com espera, para dificultar tentativas em série.
export const negado = async () => { await new Promise(r => setTimeout(r, 1000)); return json({ erro: 'Senha incorreta.' }, 401); };
