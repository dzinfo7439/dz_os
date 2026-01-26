-- 1. Tabela para armazenar os itens de uma Ordem de Serviço
CREATE TABLE IF NOT EXISTS public.ordem_itens (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    ordem_id uuid NOT NULL,
    produto_id uuid NULL,
    servico_id uuid NULL,
    tipo_item TEXT NOT NULL CHECK (tipo_item IN ('PRODUTO', 'SERVICO')),
    descricao TEXT NOT NULL,
    quantidade NUMERIC NOT NULL DEFAULT 1,
    valor_unitario NUMERIC NOT NULL DEFAULT 0,
    desconto NUMERIC NOT NULL DEFAULT 0,
    valor_total NUMERIC GENERATED ALWAYS AS ((quantidade * valor_unitario) - desconto) STORED,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT ordem_itens_pkey PRIMARY KEY (id),
    CONSTRAINT ordem_itens_ordem_id_fkey FOREIGN KEY (ordem_id) REFERENCES public.ordens_servico(id) ON DELETE CASCADE,
    CONSTRAINT ordem_itens_produto_id_fkey FOREIGN KEY (produto_id) REFERENCES public.produtos(id) ON DELETE SET NULL,
    CONSTRAINT ordem_itens_servico_id_fkey FOREIGN KEY (servico_id) REFERENCES public.servicos(id) ON DELETE SET NULL
);

-- 2. Trigger para atualizar o valor total na tabela de ordens_servico
CREATE OR REPLACE FUNCTION public.recalcular_totais_os()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    novo_valor_total NUMERIC;
    valor_pago_atual NUMERIC;
BEGIN
    -- Usa o ID do registro que está sendo modificado (OLD para DELETE, NEW para INSERT/UPDATE)
    WITH os_id_cte AS (
        SELECT COALESCE(NEW.ordem_id, OLD.ordem_id) as id
    )
    SELECT
        COALESCE(SUM(oi.valor_total), 0),
        os.valor_pago
    INTO
        novo_valor_total,
        valor_pago_atual
    FROM os_id_cte
    LEFT JOIN public.ordem_itens oi ON oi.ordem_id = os_id_cte.id
    JOIN public.ordens_servico os ON os.id = os_id_cte.id
    GROUP BY os.valor_pago, os_id_cte.id;

    -- Atualiza a ordem de serviço correspondente
    UPDATE public.ordens_servico
    SET
        valor_total = novo_valor_total,
        valor_restante = novo_valor_total - valor_pago_atual
    WHERE id = COALESCE(NEW.ordem_id, OLD.ordem_id);

    RETURN NULL; -- O resultado é ignorado em triggers AFTER
END;
$$;

-- Dropa o trigger se ele já existir para garantir idempotência
DROP TRIGGER IF EXISTS trg_recalcular_totais_os ON public.ordem_itens;

CREATE TRIGGER trg_recalcular_totais_os
AFTER INSERT OR UPDATE OR DELETE ON public.ordem_itens
FOR EACH ROW EXECUTE FUNCTION public.recalcular_totais_os();


-- 3. Função RPC para salvar a Ordem de Serviço e seus itens de forma transacional
CREATE OR REPLACE FUNCTION public.salvar_os_com_itens(
    p_os_id uuid, -- ID da OS para atualização, ou NULL para criação
    p_cliente_id uuid,
    p_modelo TEXT,
    p_marca_id uuid,
    p_tipo_equipamento_id uuid,
    p_defeito TEXT,
    p_observacoes TEXT,
    p_status_id uuid,
    p_data_entrega TIMESTAMPTZ,
    p_valor_pago NUMERIC,
    p_itens JSONB -- Array de itens
)
RETURNS TABLE (id uuid, os_number bigint)
LANGUAGE plpgsql
AS $$
DECLARE
    v_os_id uuid;
    v_os_number bigint;
    item JSONB;
BEGIN
    -- Inserir ou atualizar a Ordem de Serviço
    IF p_os_id IS NULL THEN
        INSERT INTO public.ordens_servico (cliente_id, modelo, marca_id, tipo_equipamento_id, defeito, observacoes, status_id, data_entrega, valor_pago)
        VALUES (p_cliente_id, p_modelo, p_marca_id, p_tipo_equipamento_id, p_defeito, p_observacoes, p_status_id, p_data_entrega, p_valor_pago)
        RETURNING ordens_servico.id, ordens_servico.os_number INTO v_os_id, v_os_number;
    ELSE
        UPDATE public.ordens_servico
        SET
            cliente_id = p_cliente_id,
            modelo = p_modelo,
            marca_id = p_marca_id,
            tipo_equipamento_id = p_tipo_equipamento_id,
            defeito = p_defeito,
            observacoes = p_observacoes,
            status_id = p_status_id,
            data_entrega = p_data_entrega,
            valor_pago = p_valor_pago,
            updated_at = now()
        WHERE ordens_servico.id = p_os_id
        RETURNING ordens_servico.id, ordens_servico.os_number INTO v_os_id, v_os_number;
    END IF;

    -- Apagar itens existentes para esta OS
    DELETE FROM public.ordem_itens WHERE ordem_id = v_os_id;

    -- Inserir os novos itens
    IF p_itens IS NOT NULL AND jsonb_array_length(p_itens) > 0 THEN
        FOR item IN SELECT * FROM jsonb_array_elements(p_itens)
        LOOP
            INSERT INTO public.ordem_itens (ordem_id, tipo_item, descricao, quantidade, valor_unitario, desconto, produto_id, servico_id)
            VALUES (
                v_os_id,
                item->>'tipo_item',
                item->>'descricao',
                (item->>'quantidade')::NUMERIC,
                (item->>'valor_unitario')::NUMERIC,
                (item->>'desconto')::NUMERIC,
                (item->>'produto_id')::uuid,
                (item->>'servico_id')::uuid
            );
        END LOOP;
    END IF;
    
    -- O trigger `trg_recalcular_totais_os` irá cuidar da atualização dos totais.

    RETURN QUERY SELECT v_os_id, v_os_number;
END;
$$;


-- 4. Políticas de Segurança (RLS) para a nova tabela
ALTER TABLE public.ordem_itens ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Usuários autenticados podem gerenciar itens de OS" ON public.ordem_itens;

CREATE POLICY "Usuários autenticados podem gerenciar itens de OS"
ON public.ordem_itens
FOR ALL
USING (auth.role() = 'authenticated')
WITH CHECK (auth.role() = 'authenticated');
