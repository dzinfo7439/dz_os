-- Etapa 1: Remover TODAS as versões possíveis da função para evitar conflitos.
-- Remove a versão com argumento que foi criada por engano.
DROP FUNCTION IF EXISTS get_capa_data(uuid);
-- Remove a versão sem argumento que possui o tipo de retorno incorreto.
DROP FUNCTION IF EXISTS get_capa_data();

-- Etapa 2: Criar a função correta do zero, com o nome de tabela correto.
create function get_capa_data()
returns table (
    clientes_ativos bigint,
    equipamentos_cadastrados bigint,
    os_abertas bigint,
    total_faturado numeric
)
language sql
as $$
select
    (select count(*) from public.clientes where ativo = true) as clientes_ativos,
    (select count(*) from public.tipos_equipamentos) as equipamentos_cadastrados,
    (
        select count(*)
        from public.ordens_servico os
        join public.status_os ss on os.status_id = ss.id -- CORRIGIDO: de status_sistema para status_os
        where ss.is_aberto = true
    ) as os_abertas,
    (
        select coalesce(sum(os.valor_total), 0)
        from public.ordens_servico os
        join public.status_os ss on os.status_id = ss.id -- CORRIGIDO: de status_sistema para status_os
        where ss.is_concluido = true
    ) as total_faturado;
$$;
