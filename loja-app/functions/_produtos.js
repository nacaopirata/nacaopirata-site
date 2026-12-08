import { CATALOGO } from './_catalogo.js';
import { LOJA_SEMENTE } from './_loja_semente.js';

// A vitrine da loja vem dos produtos do /gestao (tabela docs, coleção "produtos").
// Cada produto tem um bloco "loja": { slug, vitrine, ordem, sobre, car, obs, usar, cuid, fotos }.

const criarDocs = env => env.DB.prepare(`CREATE TABLE IF NOT EXISTS docs (
  col TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, atualizado TEXT, PRIMARY KEY (col, id))`).run();

async function lerProdutos(env) {
  await criarDocs(env);
  const { results } = await env.DB.prepare("SELECT id, data FROM docs WHERE col = 'produtos'").all();
  return results.map(r => ({ id: r.id, ...JSON.parse(r.data) }));
}

// Aplica uma única vez os textos e fotos atuais da vitrine aos produtos que ainda não têm o bloco "loja".
export async function migrarLoja(env, prods) {
  if (prods.some(p => p.loja)) return prods;
  const alvo = prods.filter(p => LOJA_SEMENTE[p.id]);
  if (!alvo.length) return prods;
  const agora = new Date().toISOString();
  const st = env.DB.prepare("UPDATE docs SET data = ?, atualizado = ? WHERE col = 'produtos' AND id = ?");
  const novos = alvo.map(p => ({ ...p, loja: LOJA_SEMENTE[p.id] }));
  await env.DB.batch(novos.map(({ id, ...d }) => st.bind(JSON.stringify(d), agora, id)));
  const m = Object.fromEntries(novos.map(p => [p.id, p]));
  return prods.map(p => m[p.id] || p);
}

const linhas = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);

// Produtos visíveis na loja, no formato que a vitrine e o pedido usam.
export async function vitrine(env) {
  let prods;
  try { prods = await migrarLoja(env, await lerProdutos(env)); } catch { prods = []; }
  const lista = prods
    .filter(p => p.loja && p.loja.vitrine && !p.arquivado && (p.variantes || []).some(v => v.preco > 0))
    .map(p => {
      const L = p.loja, vs = p.variantes.filter(v => v.preco > 0);
      return {
        id: L.slug || p.id, doc: p.id, cat: p.cat, nome: p.nome, cod: p.cod, ordem: +L.ordem || 999,
        preco: vs[0].preco, tams: vs.map(v => v.tam), precos: Object.fromEntries(vs.map(v => [v.tam, v.preco])),
        skus: Object.fromEntries(vs.map(v => [v.tam, v.sku])),
        fotos: (L.fotos || []).filter(f => typeof f === 'string' && /^\/(fotos|api\/foto)\//.test(f)),
        sobre: String(L.sobre || '').split(/\n\s*\n/).map(x => x.trim()).filter(Boolean),
        car: linhas(L.car), obs: String(L.obs || '').trim(), usar: linhas(L.usar), cuid: linhas(L.cuid),
      };
    })
    .sort((a, b) => a.ordem - b.ordem || a.nome.localeCompare(b.nome));
  if (lista.length || prods.some(p => p.loja)) return lista;
  // Banco ainda sem produtos do /gestao: usa a lista fixa antiga.
  return Object.entries(CATALOGO).map(([id, c], i) => ({
    id, doc: id, cat: id.startsWith('len') ? 'LEN' : 'CAM', nome: c.nome, cod: c.sku, ordem: i + 1, preco: c.preco, tams: c.tams,
    precos: Object.fromEntries(c.tams.map(t => [t, c.preco])), skus: Object.fromEntries(c.tams.map(t => [t, c.sku + '-' + t])),
    fotos: [], sobre: [], car: [], obs: '', usar: [], cuid: [],
  }));
}

// Mapa slug -> código do produto, para ligar pedidos do site ao estoque. Inclui os antigos.
export async function mapaSkus(env) {
  const m = Object.fromEntries(Object.entries(CATALOGO).map(([k, v]) => [k, v.sku]));
  try { for (const p of await lerProdutos(env)) if (p.loja && p.loja.slug) m[p.loja.slug] = p.cod; } catch {}
  return m;
}
