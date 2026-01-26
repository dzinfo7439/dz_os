-- Habilita RLS para cada tabela e cria uma política de SELECT para usuários autenticados.

-- Tabela: clientes
ALTER TABLE public.clientes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow authenticated users to read clients" ON public.clientes;
CREATE POLICY "Allow authenticated users to read clients"
    ON public.clientes
    FOR SELECT
    TO authenticated
    USING (true);

-- Tabela: status_sistema
ALTER TABLE public.status_sistema ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow authenticated users to read system statuses" ON public.status_sistema;
CREATE POLICY "Allow authenticated users to read system statuses"
    ON public.status_sistema
    FOR SELECT
    TO authenticated
    USING (true);

-- Tabela: tipos_equipamentos
ALTER TABLE public.tipos_equipamentos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow authenticated users to read equipment types" ON public.tipos_equipamentos;
CREATE POLICY "Allow authenticated users to read equipment types"
    ON public.tipos_equipamentos
    FOR SELECT
    TO authenticated
    USING (true);

-- Tabela: marcas
ALTER TABLE public.marcas ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow authenticated users to read brands" ON public.marcas;
CREATE POLICY "Allow authenticated users to read brands"
    ON public.marcas
    FOR SELECT
    TO authenticated
    USING (true);
