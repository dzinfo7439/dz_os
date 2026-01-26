-- 1. Drop a função dependente PRIMEIRO
DROP FUNCTION IF EXISTS get_client_report_data();

-- 2. Drop o tipo, agora que nada depende dele
DROP TYPE IF EXISTS client_report_data;

-- 3. Recriação do Tipo de Retorno
CREATE TYPE client_report_data AS (
    cliente_id UUID,
    nome_cliente TEXT,
    total_os BIGINT,
    total_valor NUMERIC,
    ultima_os_data TIMESTAMPTZ
);

-- 4. Recriação da Função SQL
CREATE OR REPLACE FUNCTION get_client_report_data()
RETURNS SETOF client_report_data AS $$
BEGIN
    RETURN QUERY
    SELECT
        c.id AS cliente_id,
        c.nome AS nome_cliente,
        count(os.id) AS total_os,
        sum(os.valor_total) AS total_valor,
        max(os.created_at) AS ultima_os_data
    FROM
        clientes c
    JOIN
        ordens_servico os ON c.id = os.cliente_id
    GROUP BY
        c.id, c.nome
    ORDER BY
        total_valor DESC;
END;
$$ LANGUAGE plpgsql;
