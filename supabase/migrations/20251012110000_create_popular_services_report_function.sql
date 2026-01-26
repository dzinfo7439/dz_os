DROP FUNCTION IF EXISTS get_relatorio_servicos_populares();

create or replace function get_relatorio_servicos_populares()
returns table (
    servico_nome text,
    quantidade_total numeric,
    receita_total numeric
)
language sql
as $$
select
    s.descricao as servico_nome,
    sum(oi.quantidade) as quantidade_total,
    sum(oi.valor_total) as receita_total
from
    ordem_itens oi
join
    servicos s on oi.servico_id = s.id
where
    oi.tipo_item = 'SERVICO' and oi.servico_id is not null
group by
    s.id, s.descricao
order by
    receita_total desc;
$$;
