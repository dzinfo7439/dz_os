DROP FUNCTION IF EXISTS get_sales_report(integer);

create or replace function get_sales_report(p_year integer)
returns table (
    mes text,
    total_vendas float,
    quantidade_os bigint,
    ticket_medio float
)
language plpgsql
as $$
declare
    month_map text[] := array[
        'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
        'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
begin
    return query
    with meses as (
        select generate_series(
            make_date(p_year, 1, 1),
            make_date(p_year, 12, 1),
            '1 month'::interval
        ) as mes
    ),
    vendas_mensais as (
        select
            date_trunc('month', data_os) as mes_venda,
            sum(valor_total) as total_vendas,
            count(id) as quantidade_os
        from
            ordens_servico
        where
            extract(year from data_os) = p_year
        group by
            date_trunc('month', data_os)
    )
    select
        month_map[extract(month from meses.mes)::int] as mes,
        coalesce(v.total_vendas, 0)::float as total_vendas,
        coalesce(v.quantidade_os, 0)::bigint as quantidade_os,
        case
            when coalesce(v.quantidade_os, 0) > 0
            then (coalesce(v.total_vendas, 0) / coalesce(v.quantidade_os, 1))::float
            else 0
        end as ticket_medio
    from
        meses
    left join
        vendas_mensais v on meses.mes = v.mes_venda
    order by
        meses.mes;
end;
$$;
