-- Final Fix for get_dashboard_data
-- This script corrects all previously identified issues.

-- Etapa 1: Remover TODAS as versões sobrecarregadas da função para garantir um estado limpo.
DROP FUNCTION IF EXISTS public.get_dashboard_data(date);
DROP FUNCTION IF EXISTS public.get_dashboard_data(text);

-- Etapa 2: Recriar a função com o nome de coluna e o tipo de parâmetro CORRETOS.
CREATE OR REPLACE FUNCTION public.get_dashboard_data(ref_date_text text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    result jsonb;
    faturamento_mensal jsonb;
    ref_date date := ref_date_text::date;
    start_date date;
    end_date date;

    -- Métricas
    v_total_receita_mes numeric;
    v_total_gastos_mes numeric;
    v_ordens_concluidas_mes int;
    v_ordens_abertas int;
    v_ordens_em_andamento int;
    v_valor_pendente numeric;

BEGIN
    -- Período do mês de referência
    start_date := date_trunc('month', ref_date);
    end_date := (date_trunc('month', ref_date) + interval '1 month - 1 day');

    -- Receita do mês (baseado em OS concluídas no mês)
    -- CORREÇÃO: Usando 'data_entrega'
    SELECT COALESCE(SUM(os.valor_pago), 0)
    INTO v_total_receita_mes
    FROM ordens_servico os
    JOIN status_os ss ON os.status_id = ss.id
    WHERE ss.is_concluido = TRUE AND os.data_entrega BETWEEN start_date AND end_date;

    -- Gastos do mês
    SELECT COALESCE(SUM(valor), 0)
    INTO v_total_gastos_mes
    FROM gastos
    WHERE data BETWEEN start_date AND end_date;
    
    -- Ordens concluídas no mês
    -- CORREÇÃO: Usando 'data_entrega'
    SELECT COUNT(os.id)
    INTO v_ordens_concluidas_mes
    FROM ordens_servico os
    JOIN status_os ss ON os.status_id = ss.id
    WHERE ss.is_concluido = TRUE AND os.data_entrega BETWEEN start_date AND end_date;

    -- Ordens abertas (total)
    SELECT COUNT(os.id)
    INTO v_ordens_abertas
    FROM ordens_servico os
    JOIN status_os ss ON os.status_id = ss.id
    WHERE ss.is_aberto = TRUE;

    -- Ordens em andamento (total)
    SELECT COUNT(os.id)
    INTO v_ordens_em_andamento
    FROM ordens_servico os
    JOIN status_os ss ON os.status_id = ss.id
    WHERE ss.is_andamento = TRUE;

    -- Valor pendente (total, de OS não canceladas)
    SELECT COALESCE(SUM(os.valor_restante), 0)
    INTO v_valor_pendente
    FROM ordens_servico os
    JOIN status_os ss ON os.status_id = ss.id
    WHERE ss.is_cancelado = FALSE;

    -- Gráfico: Faturamento, gastos e lucro dos últimos 12 meses
    WITH months AS (
        SELECT date_trunc('month', generate_series(ref_date - interval '11 months', ref_date, '1 month'))::date as month
    ),
    receitas AS (
        SELECT
            date_trunc('month', data_entrega)::date as month,
            SUM(valor_pago) as receita
        FROM ordens_servico
        -- CORREÇÃO: Usando 'data_entrega'
        WHERE data_entrega IS NOT NULL AND data_entrega >= (start_date - interval '11 months') AND data_entrega <= end_date
        GROUP BY 1
    ),
    despesas AS (
        SELECT
            date_trunc('month', data)::date as month,
            SUM(valor) as gasto
        FROM gastos
        WHERE data >= (start_date - interval '11 months') AND data <= end_date
        GROUP BY 1
    )
    SELECT
        jsonb_agg(
            jsonb_build_object(
                'name', to_char(m.month, 'MM/YY'),
                'nomeCompleto', to_char(m.month, 'TMMonth'),
                'Receita', COALESCE(r.receita, 0),
                'Despesas', COALESCE(d.gasto, 0),
                'Lucro', COALESCE(r.receita, 0) - COALESCE(d.gasto, 0)
            )
            ORDER BY m.month
        )
    INTO
        faturamento_mensal
    FROM months m
    LEFT JOIN receitas r ON m.month = r.month
    LEFT JOIN despesas d ON m.month = d.month;

    -- Monta o objeto JSON de resultado final
    result := jsonb_build_object(
        'estatisticas', jsonb_build_object(
            'faturamentoMensal', v_total_receita_mes,
            'totalGastosMes', v_total_gastos_mes,
            'ordensConcluidas', v_ordens_concluidas_mes,
            'ordensAbertas', v_ordens_abertas,
            'ordensEmAndamento', v_ordens_em_andamento,
            'valorPendente', v_valor_pendente
        ),
        'dadosGrafico', COALESCE(faturamento_mensal, '[]'::jsonb)
    );

    RETURN result;
END;
$$;

-- Etapa 3: Conceder permissões para a API na assinatura correta
GRANT EXECUTE ON FUNCTION public.get_dashboard_data(text) TO anon, authenticated;
