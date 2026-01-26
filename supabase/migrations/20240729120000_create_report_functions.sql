-- Criar a função para o relatório de formas de pagamento
create or replace function get_relatorio_pagamentos() returns table (
  forma_pagamento text,
  quantidade bigint,
  total numeric
) language sql as $$
  select
    coalesce(forma_pagamento, 'Não informado') as forma_pagamento,
    count(*) as quantidade,
    sum(valor_pago) as total
  from ordens_servico
  where
    valor_pago is not null and valor_pago > 0
  group by
    coalesce(forma_pagamento, 'Não informado');
$$;

-- Criar a função para o relatório financeiro
create or replace function get_relatorio_financeiro() returns table (
  total_faturado numeric,
  total_pago numeric,
  total_restante numeric
) language sql as $$
  select
    sum(valor_total) as total_faturado,
    sum(valor_pago) as total_pago,
    sum(valor_restante) as total_restante
  from ordens_servico;
$$;