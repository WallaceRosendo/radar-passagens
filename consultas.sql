-- ============================================================
-- CONSULTAS: menor preço, média, tendência e "bom preço"
-- ============================================================

-- CONSULTA 1: para cada rota, menor preço, média e maior preço

SELECT
    r.origem,
    r.destino,
    COUNT(*)               AS qtd_preco,
    MIN(p.valor)           AS menor_preco,
    ROUND(AVG(p.valor), 2) AS medio_preco,
    MAX(p.valor)           AS maior_preco
FROM precos p
JOIN voos  v ON v.id_voo  = p.id_voo
JOIN rotas r ON r.id_rota = v.id_rota
GROUP BY r.id_rota
ORDER BY r.origem, r.destino;


-- CONSULTA 2: compara a média dos últimos 30 dias dos dados com a média dos 30 dias anteriores

WITH ref AS (
    SELECT MAX(data_voo) AS data_final FROM voos
),
medias AS (
    SELECT
        r.origem,
        r.destino,
        AVG(CASE WHEN v.data_voo > date(ref.data_final, '-30 days')
                 THEN p.valor END) AS media_recente,
        AVG(CASE WHEN v.data_voo <= date(ref.data_final, '-30 days')
                  AND v.data_voo >  date(ref.data_final, '-60 days')
                 THEN p.valor END) AS media_anterior
    FROM precos p
    JOIN voos  v ON v.id_voo  = p.id_voo
    JOIN rotas r ON r.id_rota = v.id_rota
    CROSS JOIN ref
    GROUP BY r.id_rota
)
SELECT
    origem,
    destino,
    ROUND(media_anterior, 2) AS media_30_dias_anteriores,
    ROUND(media_recente, 2)  AS media_ultimos_30_dias,
    ROUND((media_recente - media_anterior) * 100.0 / media_anterior, 1) AS variacao_pct,
    CASE
        WHEN media_recente > media_anterior * 1.03 THEN 'Subindo'
        WHEN media_recente < media_anterior * 0.97 THEN 'Caindo'
        ELSE 'Estável'
    END AS tendencia
FROM medias
ORDER BY origem, destino;


-- CONSULTA 3: bom preço
-- Ótimo: 20% ou mais abaixo da média
-- Bom: entre 10% e 20% abaixo da média
-- Médio: entre 10% abaixo e 10% acima da média
-- Alto: mais de 10% acima da média
WITH media_rota AS (
    SELECT v.id_rota, AVG(p.valor) AS media
    FROM precos p
    JOIN voos v ON v.id_voo = p.id_voo
    GROUP BY v.id_rota
),
classificados AS (
    SELECT
        v.id_rota,
        CASE
            WHEN p.valor <= m.media * 0.80 THEN 'Preço Ótimo'
            WHEN p.valor <= m.media * 0.90 THEN 'Preço Bom'
            WHEN p.valor <= m.media * 1.10 THEN 'Preço Médio'
            ELSE 'Preço Alto'
        END AS classificacao
    FROM precos p
    JOIN voos v        ON v.id_voo  = p.id_voo
    JOIN media_rota m  ON m.id_rota = v.id_rota
)
SELECT
    r.origem,
    r.destino,
    c.classificacao,
    COUNT(*) AS qtd_voos
FROM classificados c
JOIN rotas r ON r.id_rota = c.id_rota
GROUP BY r.id_rota, c.classificacao
ORDER BY r.origem, r.destino, c.classificacao;


-- CONSULTA 4: mostra as 10 melhores ofertas (>= 10% abaixo da média)

WITH media_rota AS (
    SELECT v.id_rota, AVG(p.valor) AS media
    FROM precos p
    JOIN voos v ON v.id_voo = p.id_voo
    GROUP BY v.id_rota
)
SELECT
    r.origem,
    r.destino,
    v.companhia,
    v.numero_voo,
    v.data_voo,
    p.valor                                         AS preco,
    ROUND(m.media, 2)                               AS media_da_rota,
    ROUND((p.valor - m.media) * 100.0 / m.media, 1) AS diferenca_pct
FROM precos p
JOIN voos v       ON v.id_voo  = p.id_voo
JOIN rotas r      ON r.id_rota = v.id_rota
JOIN media_rota m ON m.id_rota = v.id_rota
WHERE p.valor <= m.media * 0.90
ORDER BY diferenca_pct
LIMIT 10;