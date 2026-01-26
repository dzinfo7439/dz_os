-- supabase/migrations/20251010101010_create_get_sales_report_function.sql

CREATE OR REPLACE FUNCTION get_sales_report(p_year integer)
RETURNS TABLE(
    mes text,
    total_vendas numeric,
    quantidade_os bigint,
    ticket_medio numeric
)
AS $$
BEGIN
    RETURN QUERY
    WITH monthly_sales AS (
        SELECT
            TO_CHAR(data_os, 'YYYY-MM') as month,
            COALESCE(valor_total, 0) as sale_value
        FROM
            public.ordens_servico
        WHERE
            EXTRACT(YEAR FROM data_os) = p_year
    )
    SELECT
        TO_CHAR(TO_DATE(ms.month || '-01', 'YYYY-MM-DD'), 'TMMonth') AS mes,
        SUM(ms.sale_value) AS total_vendas,
        COUNT(*) AS quantidade_os,
        CASE
            WHEN COUNT(*) > 0 THEN SUM(ms.sale_value) / COUNT(*)
            ELSE 0
        END AS ticket_medio
    FROM
        monthly_sales ms
    GROUP BY
        ms.month
    ORDER BY
        ms.month;

END;
$$ LANGUAGE plpgsql;
