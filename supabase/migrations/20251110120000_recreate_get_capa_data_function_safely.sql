-- Ensure the function is dropped before recreating to avoid conflicts
DROP FUNCTION IF EXISTS public.get_capa_data();

-- Recreate the get_capa_data function with a robust and explicit structure
-- This version calculates KPIs and recent orders in separate subqueries within a single JSON object construction
CREATE OR REPLACE FUNCTION public.get_capa_data()
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    result json;
    start_of_day timestamptz;
    end_of_day timestamptz;
BEGIN
    -- Set timezone to avoid inconsistencies
    SET TIME ZONE 'America/Sao_Paulo';
    start_of_day := date_trunc('day', NOW());
    end_of_day := date_trunc('day', NOW()) + interval '1 day - 1 second';

    -- Construct the final JSON object in a single, clear query
    SELECT
        json_build_object(
            -- KPI Block: Contains subqueries for 'abertasHoje' and 'finalizadasHoje'
            'kpis', json_build_object(
                'abertasHoje', (
                    SELECT COUNT(*)
                    FROM public.ordens_servico
                    WHERE created_at >= start_of_day AND created_at <= end_of_day
                ),
                'finalizadasHoje', (
                    SELECT COUNT(*)
                    FROM public.ordens_servico os
                    JOIN public.status_os sos ON os.status_id = sos.id
                    WHERE sos.is_concluido = TRUE -- Crucial: Uses the boolean flag
                      AND os.data_finalizacao >= start_of_day
                      AND os.data_finalizacao <= end_of_day
                )
            ),
            -- Recent Orders Block: Aggregates the 5 most recent orders into a JSON array
            'ordensRecentes', (
                SELECT COALESCE(json_agg(t), '[]'::json)
                FROM (
                    SELECT
                        o.id,
                        o.valor_total,
                        o.created_at,
                        json_build_object('nome', c.nome) AS cliente,
                        json_build_object('nome', s.nome, 'cor', s.cor) AS status,
                        te.tipo AS equipamento_tipo
                    FROM public.ordens_servico o
                    LEFT JOIN public.clientes c ON o.cliente_id = c.id
                    LEFT JOIN public.status_os s ON o.status_id = s.id
                    LEFT JOIN public.tipo_equipamento te ON o.tipo_equipamento_id = te.id
                    ORDER BY o.created_at DESC
                    LIMIT 5
                ) t
            )
        )
    INTO result;

    RETURN result;
END;
$$;
