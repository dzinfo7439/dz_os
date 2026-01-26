-- Adiciona a coluna 'numero' para armazenar o número da residência do cliente.
ALTER TABLE public.clientes
ADD COLUMN IF NOT EXISTS numero TEXT;
