
-- Habilita a extensão se ainda não estiver habilitada
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Remove a função antiga se existir, para evitar conflitos
DROP FUNCTION IF EXISTS get_dashboard_data(date);

-- Cria a nova função que aceita a data de referência
CREATE OR REPLACE FUNCTION get_dashboard_data(ref_date date)
RETURNS jsonb
LANGUAGE plpgsql
AS $$
DECLARE
    result jsonb;
    faturamento_mensal jsonb;
    start_date date;
    end_date date;

    -- Métricas principais
    v_total_receita_mes numeric;
    v_total_gastos_mes numeric;
    v_ordens_concluidas_mes int;
    v_ordens_abertas int;
    v_ordens_em_andamento int;
    v_valor_pendente numeric;

BEGIN
    -- Define o início e o fim do mês de referência
    start_date := date_trunc('month', ref_date);
    end_date := (date_trunc('month', ref_date) + interval '1 month - 1 day');

    -- Calcula as métricas principais para os cards
    -- Receita do mês (baseado em OS concluídas no mês)
    SELECT COALESCE(SUM(os.valor_pago), 0)
    INTO v_total_receita_mes
    FROM ordens_servico os
    JOIN status_os ss ON os.status_id = ss.id
    WHERE ss.is_concluido = TRUE AND os.data_finalizacao BETWEEN start_date AND end_date;

    -- Gastos do mês
    SELECT COALESCE(SUM(valor), 0)
    INTO v_total_gastos_mes
    FROM gastos
    WHERE data BETWEEN start_date AND end_date;
    
    -- Ordens concluídas no mês
    SELECT COUNT(os.id)
    INTO v_ordens_concluidas_mes
    FROM ordens_servico os
    JOIN status_os ss ON os.status_id = ss.id
    WHERE ss.is_concluido = TRUE AND os.data_finalizacao BETWEEN start_date AND end_date;

    -- Ordens abertas (total, não apenas do mês)
    SELECT COUNT(os.id)
    INTO v_ordens_abertas
    FROM ordens_servico os
    JOIN status_os ss ON os.status_id = ss.id
    WHERE ss.is_aberto = TRUE;

    -- Ordens em andamento (total, não apenas do mês)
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


    -- Calcula o faturamento, gastos e lucro dos últimos 12 meses para o gráfico
    WITH months AS (
        SELECT date_trunc('month', generate_series(ref_date - interval '11 months', ref_date, '1 month'))::date as month
    ),
    receitas AS (
        SELECT
            date_trunc('month', data_finalizacao)::date as month,
            SUM(valor_pago) as receita
        FROM ordens_servico
        WHERE data_finalizacao IS NOT NULL AND data_finalizacao >= (start_date - interval '11 months') AND data_finalizacao <= end_date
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
                'nomeCompleto', to_char(m.month, 'TMMonth'), -- Adiciona nome completo do mês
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
        'dadosGrafico', faturamento_mensal
    );

    RETURN result;
END;
$$;
