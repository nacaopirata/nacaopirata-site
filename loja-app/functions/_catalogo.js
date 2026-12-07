// Preços que valem no servidor. Mantenha igual à lista PRODUTOS do index.html.
export const CATALOGO = {
  'len-nap': { nome: 'Lenço Nação Pirata', preco: 79.9, tams: ['UN'] },
  'len-fut': { nome: 'Lenço Futuro', preco: 79.9, tams: ['UN'] },
  'len-omd': { nome: 'Lenço OMDV', preco: 79.9, tams: ['UN'] },
  'len-per': { nome: 'Lenço Pernambuco', preco: 79.9, tams: ['UN'] },
  'len-sul': { nome: 'Lenço Sulamericano', preco: 79.9, tams: ['UN'] },
  'cam-nor': { nome: 'Camiseta Normal', preco: 99.9, tams: ['P', 'M', 'G', 'GG'] },
  'cam-ovs': { nome: 'Camiseta Oversized', preco: 99.9, tams: ['P', 'M', 'G', 'GG'] },
  'cam-reg': { nome: 'Camiseta Regata', preco: 99.9, tams: ['P', 'M', 'G', 'GG'] },
  'cam-dry': { nome: 'Camiseta Dry Fit', preco: 99.9, tams: ['P', 'M', 'G', 'GG'] },
};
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
