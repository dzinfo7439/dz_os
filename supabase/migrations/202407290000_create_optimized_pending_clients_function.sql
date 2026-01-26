-- Cria a função que retorna um resumo dos clientes com pendências financeiras.
-- Esta função otimiza a performance ao realizar o agrupamento e a soma no banco de dados.

CREATE OR REPLACE FUNCTION get_pending_clients_summary()
RETURNS TABLE (
    cliente_id UUID,
    nome_cliente TEXT,
    quantidade_os BIGINT, -- Usar BIGINT para contagem
    total_pendente NUMERIC -- Usar NUMERIC para valores monetários
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT
        c.id AS cliente_id,
        c.nome AS nome_cliente,
        COUNT(os.id) AS quantidade_os,
        SUM(os.valor_restante) AS total_pendente
    FROM
        ordens_servico os
    INNER JOIN
        clientes c ON os.cliente_id = c.id
    WHERE
        os.valor_restante > 0
    GROUP BY
        c.id, c.nome
    ORDER BY
        c.nome ASC;
END;
$$;
