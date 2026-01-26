
// ============================================================================
// Interfaces de Domínio
// Representam os tipos de dados principais da aplicação.
// ============================================================================

// --- Interfaces de Entidades Base ---

export interface Cliente {
  id: string;
  nome: string;
  telefone?: string | null;
  email?: string | null;
}

export interface StatusSistema {
  id: string;
  status: string;
  cor: string;
  is_aberto?: boolean;
  is_finalizado?: boolean;
  is_cancelado?: boolean;
}

export interface TipoEquipamento {
  id: string;
  tipo: string;
}

export interface Marca {
  id: string;
  marca: string;
}

export interface OrdemItem {
  id?: string; // ID é opcional, pois pode não existir ao criar
  descricao: string;
  tipo_item: 'PRODUTO' | 'SERVICO';
  quantidade: number;
  valor_unitario: number;
  valor_total: number;
  ordem_id?: string;
  produto_id?: string | null;
}

// --- Interface Principal da Ordem de Serviço ---

export interface OrdemServico {
  id: string;
  created_at: string;
  data_os: string;
  data_entrega: string | null;
  cliente_id: string | null;
  status_id: string | null;
  tipo_equipamento_id: string | null;
  marca_id: string | null;
  modelo: string | null;
  defeito: string | null;
  observacoes: string | null;
  valor_total: number | null;
  valor_pago: number | null;
  valor_restante: number | null;
  forma_pagamento: string | null;
  data_pagamento: string | null;
  updated_at: string | null;
  os_number?: number; // Gerado pelo banco

  // Campo para manipulação no frontend, não vai direto para o banco
  itens_os?: OrdemItem[]; 
}

// --- Interface Estendida com Relações (Joins) ---

export interface OrdemServicoComJoins extends OrdemServico {
  cliente: Cliente | null;
  status: StatusSistema | null; // Renomeado para 'status' para corresponder à query
  tipo_equipamento: TipoEquipamento | null;
  marca: Marca | null;
  itens_os: OrdemItem[];
}
