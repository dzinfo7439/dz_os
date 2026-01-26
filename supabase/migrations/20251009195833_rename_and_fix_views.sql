DO $$
BEGIN
   -- Verifica se a tabela antiga ainda existe antes de tentar renomeá-la.
   IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'public' AND tablename  = 'status_sistema') THEN
      -- Renomeia a tabela de status para o novo padrão.
      ALTER TABLE public.status_sistema RENAME TO status_os;

      -- Renomeia a coluna de chave estrangeira na tabela de ordens de serviço.
      ALTER TABLE public.ordens_servico RENAME COLUMN status_sistema_id TO status_id;
   END IF;
END;
$$;
