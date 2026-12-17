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

## Tela (index.html)
 
O usuário escolhe a origem e o destino (o destino só mostra as opções que existem para a origem escolhida) e vê o histórico de preços e um aviso de "bom preço", "preço na média" ou "caro".

- **Histórico:** para cada data de voo da rota, mostra o menor preço do dia e a companhia desse voo.
- **Preço atual:** o menor preço da data de voo mais recente da rota.
- **Aviso:** compara o preço atual com a média da rota, usando a mesma regra de bom preço acima:
 
| Preço atual | Aviso |
|---|---|
| 10% ou mais abaixo da média (Ótimo ou Bom) | BOM PREÇO (verde) |
| entre 10% abaixo e 10% acima da média | PREÇO NA MÉDIA (cinza) |
| mais de 10% acima da média | CARO (vermelho) |


### Arquivos da tela
 
- `index.html`: estrutura da página
- `style.css`: aparência
- `script.js`: lógica e interação (carrega o `dados.json`, calcula a média e mostra o aviso e o histórico)
- `dados.json`: JSON de dados gerados a partir do banco de dados

### Como rodar

1. Inicie um servidor local:
   ```
   python -m http.server
   ```
2. Abra `http://localhost:8000` no navegador

IMPORTANTE: `dados.json` precisa estar junto aos demais arquivos