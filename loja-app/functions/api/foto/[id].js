// Fotos da vitrine enviadas pelo /gestao.
export async function onRequestGet({ params, env }) {
  const id = String(params.id || '').replace(/[^a-z0-9]/gi, '').slice(0, 40);
  let r = null;
  try { r = await env.DB.prepare('SELECT tipo, dados FROM fotos_loja WHERE id = ?').bind(id).first(); } catch {}
  if (!r) return new Response('Foto não encontrada.', { status: 404 });
  return new Response(new Uint8Array(r.dados), { headers: { 'content-type': r.tipo || 'image/webp', 'cache-control': 'public, max-age=31536000, immutable' } });
}
