CREATE TABLE IF NOT EXISTS pedidos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  num TEXT UNIQUE,
  criado TEXT NOT NULL,
  atualizado TEXT,
  status TEXT NOT NULL DEFAULT 'aguardando',
  nome TEXT, tel TEXT, ig TEXT, cidade TEXT, uf TEXT,
  entrega TEXT, cep TEXT, endereco TEXT, obs TEXT,
  pagamento TEXT, cupom TEXT,
  itens TEXT NOT NULL,
  subtotal REAL NOT NULL,
  frete TEXT
);
