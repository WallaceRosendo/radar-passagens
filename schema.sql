-- Tipos escolhidos:
--   ids -> números inteiros (INTEGER)
--   siglas -> texto (TEXT)
--   nomes -> textos (TEXT)
--   voos -> textos (TEXT)
--   preços -> números decimais (REAL)
--   datas ->  textos - formato AAAA-MM-DD (TEXT)

CREATE TABLE rotas (
    id_rota  INTEGER PRIMARY KEY, -- PK
    origem   TEXT NOT NULL,
    destino  TEXT NOT NULL
);

CREATE TABLE voos (
    id_voo      INTEGER PRIMARY KEY, -- PK
    id_rota     INTEGER NOT NULL, -- FK
    companhia   TEXT NOT NULL,
    numero_voo  TEXT NOT NULL,
    data_voo    TEXT NOT NULL,
    FOREIGN KEY (id_rota) REFERENCES rotas (id_rota)
);

CREATE TABLE precos (
    id_preco       INTEGER PRIMARY KEY, -- PK
    id_voo         INTEGER NOT NULL, -- FK
    valor          REAL NOT NULL,
    FOREIGN KEY (id_voo) REFERENCES voos (id_voo)
);