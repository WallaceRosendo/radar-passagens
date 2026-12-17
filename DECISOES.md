# Decisões do projeto

## O que priorizei

1. **Modelar os dados antes de programar.** Defini 3 tabelas (rotas, voos e preços) com chave primária e estrangeira, porque todo o resto (importação, consultas e tela) depende dessa estrutura.
2. **Ter um banco confiável.** Criei o schema, importei o CSV e conferi o resultado.
3. **Consultas SQL com uma regra de "bom preço" clara.** Escolhi comparar com a média da própria rota, porque o mesmo valor pode ser caro numa rota e barato em outra.
4. **Uma tela simples que funciona.** Escolher origem e destino e ver o aviso e o histórico. Fiz a lógica antes da aparência, como solicitado.
5. **Uma ideia criativa útil para quem viaja:** um gráfico da evolução do preço (explicado no README).

## O que ficou de fora

- **Data de coleta do preço.** O CSV só tem a data do voo. Por isso o "histórico" mostra o menor preço de cada data de voo, e não a variação do preço do mesmo voo ao longo dos dias.
- **Tendência na tela.** A consulta de tendência existe em `consultas.sql`, mas a tela não a mostra.
- **Proteção contra importação duplicada.** Rodar o `script_importar_csv.py` duas vezes duplica os dados. Existia uma versão com `UNIQUE`, mas escolhi a mais simples para entender cada linha.
- **Testes automatizados.** Só conferi manualmente, com contagens e comparação de resultados.
- **Outras ideias criativas:** comparar rotas, melhor dia da semana ou antecedência para comprar, alerta simulado e previsão simples.
- **Por que escolhi cortar essas coisas?** Falta de tempo para criar um projeto mais completo e dificuldade com algumas lógicas e informações que demandaram tempo de estudo para conseguir aplicar corretamente.

## Onde a IA errou ou onde discordei dela

1. **Sugestões complexas:** A IA sugeriu muitas ideias boas e úteis, porém não poderiam ser implementadas devido ao prazo então decidi não seguir com as sugestões.

## O que aprendi no caminho

- **Precificação dinâmica:** Aprendi mais sobre a oscilação de valor das passagens e sobre os motivos por trás desse evento.
- **Separação de tabelas e normalização de dados:** Perguntei ao Tutor IA sobre a separação da tabela e normalização de dados e se isso afeta a análise na hora do cruzamento dos dados.
- **Scripts:** Aprendi mais sobre scripts. Como criar tabelas, importar CSV para alimentar o banco e exportar JSON com os dados.
- **Curiosidade:** Descobri que dependendo da maneira utilizada para a importação do CSV, ele carrega tudo em uma tabela só e depois distribui os dados entre as outras tabelas em vez de importar cada dado para sua tabela correta de uma vez. 
- **Cálculo durante a consulta:** Aprendi a como calcular a média e apresentar na consulta.