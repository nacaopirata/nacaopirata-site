import { autorizado, negado, json } from '../../_catalogo.js';
import { avisar } from '../../_telegram.js';

export async function onRequestPost({ request, env }) {
  if (!autorizado(request, env)) return negado();
  const r = await avisar(env, '✅ Aviso de pedidos da loja Nação Pirata ligado. Cada pedido novo vai chegar aqui.');
  return json(r, r.ok ? 200 : 400);
}
