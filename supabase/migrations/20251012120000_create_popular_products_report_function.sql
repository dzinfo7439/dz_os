DROP FUNCTION IF EXISTS get_relatorio_produtos_populares();

create or replace function get_relatorio_produtos_populares()
returns table (
    produto_nome text,
    quantidade_total numeric,
    receita_total numeric
)
language sql
as $$
select
    p.produto as produto_nome,
    sum(oi.quantidade) as quantidade_total,
    sum(oi.valor_total) as receita_total
from
    ordem_itens oi
join
    produtos p on oi.produto_id = p.id
where
    oi.tipo_item = 'PRODUTO' and oi.produto_id is not null
group by
    p.id, p.produto
order by
    receita_total desc;
$$;
