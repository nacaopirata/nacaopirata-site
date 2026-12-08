import { autorizado, negado, json } from '../../_catalogo.js';

// Recebe uma foto já reduzida pelo navegador (data URL webp/jpeg) e guarda no banco.
export async function onRequestPost({ request, env }) {
  if (!autorizado(request, env)) return negado();
  let d;
  try { d = await request.json(); } catch { return json({ erro: 'Envio inválido.' }, 400); }
  const m = /^data:(image\/(?:webp|jpeg|png));base64,([A-Za-z0-9+/=]+)$/.exec(String(d.img || ''));
  if (!m) return json({ erro: 'Formato de imagem inválido.' }, 400);
  const bin = Uint8Array.from(atob(m[2]), c => c.charCodeAt(0));
  if (bin.length > 1500000) return json({ erro: 'Foto grande demais. Use uma imagem menor.' }, 400);
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS fotos_loja (id TEXT PRIMARY KEY, tipo TEXT, dados BLOB, criado TEXT)').run();
  const id = crypto.randomUUID().replace(/-/g, '').slice(0, 20);
  await env.DB.prepare('INSERT INTO fotos_loja (id, tipo, dados, criado) VALUES (?, ?, ?, ?)').bind(id, m[1], bin, new Date().toISOString()).run();
  return json({ url: '/api/foto/' + id });
}
