create or replace function get_relatorio_ir(ano integer) returns table (
    receita_total_bruta numeric,
    custo_total_produtos numeric,
    receita_liquida numeric
)
language plpgsql
as $$
begin
    return query
    select
        coalesce(sum(os.valor_pago), 0) as receita_total_bruta,
        coalesce(sum(p.preco_custo * oi.quantidade), 0) as custo_total_produtos,
        coalesce(sum(os.valor_pago), 0) - coalesce(sum(p.preco_custo * oi.quantidade), 0) as receita_liquida
    from
        ordens_servico os
    join
        ordem_itens oi on os.id = oi.ordem_servico_id
    join
        produtos p on oi.produto_id = p.id
    where
        extract(year from os.data_pagamento) = ano;
end;
$$;