/*
  Script de Seed para popular o banco de dados com dados de teste.
  - Limpa os dados existentes para garantir um estado limpo.
  - Insere dados essenciais (Status, Marcas, Tipos de Equipamento).
  - Insere dados de exemplo (Clientes, Produtos, Serviços).
  - Cria Ordens de Serviço e seus respectivos itens.

  [IMPORTANTE]: Os valores de `valor_total` e `valor_restante` na tabela `ordens_servico`
  NÃO são inseridos manualmente. Eles são calculados automaticamente por um trigger
  no banco de dados sempre que um item é adicionado, atualizado ou removido da tabela `ordem_itens`.
*/

-- Etapa 1: Limpar dados existentes para evitar duplicatas e inconsistências.
-- A ordem é importante para respeitar as chaves estrangeiras.
DELETE FROM public.ordem_itens;
DELETE FROM public.ordens_servico;
DELETE FROM public.clientes;
DELETE FROM public.produtos;
DELETE FROM public.servicos;
DELETE FROM public.marcas;
DELETE FROM public.tipos_equipamentos;
DELETE FROM public.status_os;

-- Etapa 2: Inserir dados na tabela de status (status_os).
-- Esta tabela controla as fases de uma Ordem de Serviço.
INSERT INTO public.status_os (status, cor, is_aberto, is_andamento, is_concluido, is_cancelado) VALUES
('Aguardando Análise', 'blue', true, false, false, false),
('Orçamento Enviado', 'cyan', true, false, false, false),
('Aguardando Aprovação', 'yellow', true, false, false, false),
('Aprovado pelo Cliente', 'green', false, true, false, false),
('Em Reparo', 'orange', false, true, false, false),
('Aguardando Peça', 'purple', false, true, false, false),
('Reparo Concluído', 'teal', false, false, true, false),
('Pronto para Retirada', 'lime', false, false, true, false),
('Entregue ao Cliente', 'slate', false, false, true, false),
('Cancelado', 'red', false, false, false, true);

-- Etapa 3: Inserir dados básicos de Marcas e Tipos de Equipamentos.
INSERT INTO public.marcas (nome) VALUES
('Samsung'), ('Apple'), ('LG'), ('Motorola'), ('Xiaomi'),
('Dell'), ('HP'), ('Lenovo'), ('Sony'), ('Nintendo');

INSERT INTO public.tipos_equipamentos (nome) VALUES
('Smartphone'), ('Notebook'), ('Tablet'), ('Smartwatch'),
('TV'), ('Console de Videogame'), ('Câmera Digital'), ('Impressora'),
('Monitor'), ('Desktop');

-- Etapa 4: Inserir Clientes de exemplo.
INSERT INTO public.clientes (nome, telefone, email, endereco, ativo) VALUES
('Ana Silva', '11987654321', 'ana.silva@email.com', 'Rua das Flores, 123', true),
('Bruno Costa', '21912345678', 'bruno.costa@email.com', 'Avenida Principal, 456', true),
('Carla Dias', '31998761234', 'carla.dias@email.com', 'Praça da Matriz, 789', true),
('Daniel Martins', '41987658765', 'daniel.martins@email.com', 'Rua das Palmeiras, 101', true),
('Eduarda Ferreira', '51912349876', 'eduarda.ferreira@email.com', 'Avenida do Sol, 202', false); -- Cliente inativo

-- Etapa 5: Inserir Serviços e Produtos de exemplo.
INSERT INTO public.servicos (nome, descricao, valor, ativo) VALUES
('Troca de Tela', 'Substituição de tela quebrada ou com defeito.', 350.00, true),
('Troca de Bateria', 'Substituição de bateria com baixa autonomia.', 200.00, true),
('Reparo em Placa-Mãe', 'Diagnóstico e reparo de componentes na placa principal.', 500.00, true),
('Limpeza e Desoxidação', 'Remoção de poeira, umidade e sinais de oxidação.', 120.00, true),
('Formatação com Backup', 'Instalação limpa do sistema operacional com backup de dados.', 180.00, true),
('Recuperação de Dados', 'Tentativa de resgate de arquivos em dispositivos danificados.', 300.00, false); -- Serviço inativo

INSERT INTO public.produtos (nome, descricao, preco_venda, estoque, unidade_medida, ativo) VALUES
('Tela iPhone 14 Pro', 'Tela de reposição OLED para iPhone 14 Pro.', 850.00, 15, 'un', true),
('Bateria Galaxy S23', 'Bateria de lítio 5000mAh para Samsung Galaxy S23.', 350.00, 20, 'un', true),
('SSD NVMe 1TB', 'SSD de alta velocidade para notebooks e desktops.', 450.00, 10, 'un', true),
('Memória RAM 16GB DDR5', 'Pente de memória SODIMM 4800MHz para notebooks.', 380.00, 30, 'un', true),
('Carregador USB-C 100W', 'Carregador rápido com tecnologia GaN.', 250.00, 25, 'un', true),
('Película de Hidrogel', 'Película flexível para telas de smartphones.', 50.00, 100, 'un', false); -- Produto inativo

-- Etapa 6: Criar Ordens de Serviço e Itens associados.
DO $$
DECLARE
    -- IDs das entidades para facilitar a associação
    cliente_ana_id uuid;
    cliente_bruno_id uuid;
    cliente_carla_id uuid;

    servico_tela_id uuid;
    servico_bateria_id uuid;
    servico_formatacao_id uuid;

    produto_tela_id uuid;
    produto_ssd_id uuid;
    produto_ram_id uuid;

    status_reparo_id uuid;
    status_aguardando_id uuid;
    status_concluido_id uuid;

    marca_apple_id uuid;
    marca_samsung_id uuid;
    marca_dell_id uuid;

    tipo_phone_id uuid;
    tipo_notebook_id uuid;

    os_1_id uuid;
    os_2_id uuid;
    os_3_id uuid;
BEGIN
    -- Obter UUIDs para as associações
    SELECT id INTO cliente_ana_id FROM public.clientes WHERE nome = 'Ana Silva';
    SELECT id INTO cliente_bruno_id FROM public.clientes WHERE nome = 'Bruno Costa';
    SELECT id INTO cliente_carla_id FROM public.clientes WHERE nome = 'Carla Dias';

    SELECT id INTO servico_tela_id FROM public.servicos WHERE nome = 'Troca de Tela';
    SELECT id INTO servico_bateria_id FROM public.servicos WHERE nome = 'Troca de Bateria';
    SELECT id INTO servico_formatacao_id FROM public.servicos WHERE nome = 'Formatação com Backup';

    SELECT id INTO produto_tela_id FROM public.produtos WHERE nome = 'Tela iPhone 14 Pro';
    SELECT id INTO produto_ssd_id FROM public.produtos WHERE nome = 'SSD NVMe 1TB';
    SELECT id INTO produto_ram_id FROM public.produtos WHERE nome = 'Memória RAM 16GB DDR5';

    SELECT id INTO status_reparo_id FROM public.status_os WHERE status = 'Em Reparo';
    SELECT id INTO status_aguardando_id FROM public.status_os WHERE status = 'Aguardando Análise';
    SELECT id INTO status_concluido_id FROM public.status_os WHERE status = 'Pronto para Retirada';
    
    SELECT id INTO marca_apple_id FROM public.marcas WHERE nome = 'Apple';
    SELECT id INTO marca_samsung_id FROM public.marcas WHERE nome = 'Samsung';
    SELECT id INTO marca_dell_id FROM public.marcas WHERE nome = 'Dell';

    SELECT id INTO tipo_phone_id FROM public.tipos_equipamentos WHERE nome = 'Smartphone';
    SELECT id INTO tipo_notebook_id FROM public.tipos_equipamentos WHERE nome = 'Notebook';

    -- OS 1: Reparo em andamento, pagamento parcial.
    INSERT INTO public.ordens_servico (cliente_id, tipo_equipamento_id, marca_id, modelo, defeito, status_id, valor_pago, data_os, data_entrega)
    VALUES (cliente_ana_id, tipo_phone_id, marca_apple_id, 'iPhone 14 Pro', 'Tela trincada após queda.', status_reparo_id, 400.00, now() - interval '5 days', now() + interval '2 days') RETURNING id INTO os_1_id;

    INSERT INTO public.ordem_itens (ordem_id, produto_id, servico_id, tipo_item, descricao, quantidade, valor_unitario)
    VALUES 
        (os_1_id, produto_tela_id, null, 'PRODUTO', 'Tela iPhone 14 Pro', 1, 850.00),
        (os_1_id, null, servico_tela_id, 'SERVICO', 'Troca de Tela', 1, 350.00);

    -- OS 2: Aguardando análise, sem pagamento.
    INSERT INTO public.ordens_servico (cliente_id, tipo_equipamento_id, marca_id, modelo, defeito, status_id, valor_pago, data_os)
    VALUES (cliente_bruno_id, tipo_notebook_id, marca_dell_id, 'XPS 15', 'Não liga, sem sinal de energia.', status_aguardando_id, 0, now() - interval '2 days') RETURNING id INTO os_2_id;

    -- OS 3: Reparo concluído, aguardando retirada. Pagamento integral antecipado.
    INSERT INTO public.ordens_servico (cliente_id, tipo_equipamento_id, marca_id, modelo, defeito, observacoes, status_id, valor_pago, data_os, data_entrega)
    VALUES (cliente_carla_id, tipo_phone_id, marca_samsung_id, 'Galaxy S23', 'Bateria dura menos de 3 horas.', 'Cliente relatou que o aparelho esquenta muito.', status_concluido_id, 550.00, now() - interval '10 days', now() - interval '1 day') RETURNING id INTO os_3_id;

    INSERT INTO public.ordem_itens (ordem_id, produto_id, servico_id, tipo_item, descricao, quantidade, valor_unitario)
    VALUES 
        (os_3_id, (SELECT id FROM produtos WHERE nome = 'Bateria Galaxy S23'), null, 'PRODUTO', 'Bateria Galaxy S23', 1, 350.00),
        (os_3_id, null, servico_bateria_id, 'SERVICO', 'Troca de Bateria', 1, 200.00);

END $$;