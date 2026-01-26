-- Primeiro, remove a versão incorreta da função que aceita UUID
DROP FUNCTION IF EXISTS get_capa_data(uuid);
-- Garante que a versão correta (sem argumentos) também seja removida antes de criar
DROP FUNCTION IF EXISTS get_capa_data();

create or replace function get_capa_data()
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
        join public.status_sistema ss on os.status_id = ss.id
        where ss.is_aberto = true
    ) as os_abertas,
    (select sum(os.valor_total) from public.ordens_servico os join public.status_sistema ss on os.status_id = ss.id where ss.is_concluido = true) as total_faturado
$$;
