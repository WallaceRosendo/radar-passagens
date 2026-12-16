# radar-passagens
# Monitor de Preços de Passagens Aéreas

## O que esse projeto faz?

Organiza dados de passagens aéreas em um banco de dados relacional, para consultar rotas, voos e a variação de preços ao longo do tempo.

Os dados são fictícios (vêm do arquivo `precos-ficticios.csv`) e são guardados em 3 tabelas:

| Tabela | Colunas |
|---|---|
| **Rotas** | **id_rota (Chave Primária)**, origem, destino |
| **Voos** | **id_voo (Chave Primária)**, **id_rota (Chave Estrangeira)**, companhia, numero_voo, data_voo |
| **Preços** | **id_preco (Chave Primária)**, **id_voo (Chave Estrangeira)**, valor, data_consulta |

## Quem é o usuário?

Vendedores de agências que querem comparar preços de passagens e acompanhar como eles variam.