-- Habilita a Row-Level Security (RLS) para a tabela status_os, caso ainda não esteja ativada.
ALTER TABLE public.status_os ENABLE ROW LEVEL SECURITY;

-- Remove a política antiga se ela existir, para evitar conflitos.
DROP POLICY IF EXISTS "Allow authenticated users to read status_os" ON public.status_os;

-- Cria uma nova política que permite a todos os usuários autenticados (logados)
-- ler (SELECT) todos os registros da tabela status_os.
CREATE POLICY "Allow authenticated users to read status_os"
ON public.status_os
FOR SELECT
TO authenticated
USING (true);
