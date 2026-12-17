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

## Regra de bom preço
 
São considerados "bom preço" os voos com preço **Bom** e **Ótimo**.

| Preço | Descrição |
|---|---|
| Ótimo | 20% ou mais abaixo da média da rota |
| Bom | entre 10% e 20% abaixo da média |
| Médio | entre 10% abaixo e 10% acima da média |
| Alto | mais de 10% acima da média |

 
### Descrição da regra
 
- **A comparação é com a média da rota -** Um preço só é bom ou ruim em relação ao que é normal naquele trecho.
- **10% foi escolhido como um limite equilibrado -** Pequenas oscilações do dia a dia não contam como desconto, mas o corte também não é tão exigente a ponto de quase nunca haver "bom preço".
- **20% virou a categoria "Ótimo" -** Destaca as ofertas realmente boas dentro dos bons preços.