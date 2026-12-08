// Dados trazidos do sistema de gestão antigo (artifact) na primeira abertura.
const len = (id, cod, nome) => ({ id, data: { nome, cat: 'LEN', cod, variantes: [{ sku: cod + '-UN', tam: 'UN', preco: 79.9, custo: 19.2, min: 0 }], peso: 500, comp: 8, larg: 1, alt: 15, medidas: 'T: 70x70', preVenda: true, prazo: 'Retirada 08/01 (JP) ou 22/01 (Olinda)', arquivado: false, criado: '2026-11-13T22:00:00.000Z' } });
const cam = (id, cod, nome, arq) => ({ id, data: { nome, cat: 'CAM', cod, variantes: ['P', 'M', 'G', 'GG'].map(t => ({ sku: cod + '-' + t, tam: t, preco: arq ? 0 : 99.9, custo: 0, min: 0 })), peso: 0, comp: 0, larg: 0, alt: 0, medidas: '', preVenda: !arq, prazo: arq ? '' : 'Retirada 08/01 (JP) ou 22/01 (Olinda)', arquivado: !!arq, criado: '2026-11-13T22:00:00.000Z' } });
export const SEMENTE = {
  categorias: [{ id: 'CAM', data: { nome: 'Camisetas', criado: '2026-11-13T22:05:00.000Z' } }, { id: 'LEN', data: { nome: 'Lenços', criado: '2026-11-13T22:05:00.000Z' } }],
  produtos: [
    len('len-nap', 'LEN-NAP', 'Lenço Nação Pirata'), len('len-fut', 'LEN-FUT', 'Lenço O Futuro Não Demora'),
    len('len-omd', 'LEN-OMD', 'Lenço O Mundo Dá Voltas'), len('len-per', 'LEN-PER', 'Lenço Pirataria Pernambuco'),
    len('len-sul', 'LEN-SUL', 'Lenço Sulamericano'), len('len-bs', 'LEN-BS', 'Lenço BaianaSystem 2009'),
    cam('cam-mpe', 'CAM-MPE', 'Camiseta Máscara Pernambuco'), cam('cam-mrg', 'CAM-MRG', 'Camiseta Máscara Reggae'),
    cam('cam-dry', 'CAM-DRY', 'Camiseta Dry Fit', 1), cam('cam-nor', 'CAM-NOR', 'Camiseta Normal', 1),
    cam('cam-ovs', 'CAM-OVS', 'Camiseta Oversized', 1), cam('cam-reg', 'CAM-REG', 'Camiseta Regata', 1),
  ],
  vendedores: [{ id: 'p33nyb2e0plrjhw5kju4', data: { nome: 'Guto', contato: '(84) 99603-9200', cupom: '', comissao: 0, polo: 'mossoro', criado: '2026-11-13T22:09:23.587Z' } }],
  config: [{ id: 'geral', data: { pv: 10, pp: 0, taxa: 0 } }],
};
