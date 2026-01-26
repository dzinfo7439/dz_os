-- Adiciona colunas booleanas para controle de estado na tabela status_os.
-- Isso permite que a lógica da aplicação dependa de estados (ex: is_concluido) em vez de nomes de status, aumentando a flexibilidade.

ALTER TABLE public.status_os
ADD COLUMN IF NOT EXISTS is_aberto BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS is_andamento BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS is_concluido BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS is_cancelado BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS is_pendente BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS is_entregue BOOLEAN DEFAULT FALSE;

-- Atualiza os status existentes com base em seus nomes para definir os valores booleanos iniciais.
-- ATENÇÃO: Verifique se os nomes dos status ('Aberto', 'Em andamento', etc.) correspondem exatamente aos que estão no seu banco de dados.

UPDATE public.status_os SET is_aberto = TRUE WHERE nome ILIKE 'Aberto';
UPDATE public.status_os SET is_andamento = TRUE WHERE nome ILIKE 'Em andamento';
UPDATE public.status_os SET is_andamento = TRUE WHERE nome ILIKE 'Aguardando Aprovação';
UPDATE public.status_os SET is_andamento = TRUE WHERE nome ILIKE 'Aguardando Peças';
UPDATE public.status_os SET is_concluido = TRUE WHERE nome ILIKE 'Concluído';
UPDATE public.status_os SET is_cancelado = TRUE WHERE nome ILIKE 'Cancelado';
UPDATE public.status_os SET is_pendente = TRUE WHERE nome ILIKE 'Pendente';
UPDATE public.status_os SET is_entregue = TRUE WHERE nome ILIKE 'Entregue';
