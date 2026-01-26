-- Criar a função para o relatório de produtos mais vendidos
create or replace function get_relatorio_produtos_vendidos()
returns table (nome text, quantidade_vendida bigint, valor_total numeric)
language sql as $$
  select
    oi.descricao as nome,
    sum(oi.quantidade)::bigint as quantidade_vendida,
    sum(oi.valor_total) as valor_total
  from ordem_itens oi
  where oi.tipo_item = 'PRODUTO'
  group by oi.descricao
  order by quantidade_vendida desc;
$$;

-- Criar a função para o relatório de serviços mais realizados
create or replace function get_relatorio_servicos_realizados()
returns table (nome text, quantidade_realizada bigint, valor_total numeric)
language sql as $$
  select
    oi.descricao as nome,
    sum(oi.quantidade)::bigint as quantidade_realizada,
    sum(oi.valor_total) as valor_total
  from ordem_itens oi
  where oi.tipo_item = 'SERVICO'
  group by oi.descricao
  order by quantidade_realizada desc;
$$;