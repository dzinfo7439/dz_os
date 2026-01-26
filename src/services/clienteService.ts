
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/types/supabase';

// 1. Tipos derivados do arquivo gerado (supabase.ts)
// Tipos base do Supabase
type ClienteRow = Database['public']['Tables']['clientes']['Row'];
type ClienteInsertPayload = Database['public']['Tables']['clientes']['Insert'];
type ClienteUpdatePayload = Database['public']['Tables']['clientes']['Update'];

// Tipos estendidos para incluir campos adicionados manualmente
export type Cliente = ClienteRow & {
  numero?: string | null;
};
type ClienteInsert = ClienteInsertPayload & {
  numero?: string | null;
};
type ClienteUpdate = ClienteUpdatePayload & {
  numero?: string | null;
};


// 2. Interface para os dados que o frontend vai usar (padrão do app)
// Esta interface permanece, pois é uma transformação dos dados do banco.
export interface PendingClient {
  id: string;
  nome: string;
  pending_os_count: number;
  total_pending_value: number;
}

interface GetPagedClientsParams {
    searchTerm?: string;
    searchField?: 'nome' | 'cpf' | 'telefone';
    pageNumber?: number;
    pageSize?: number;
}

const getAll = async (): Promise<Pick<Cliente, 'id' | 'nome'>[]> => {
    const { data, error } = await supabase
        .from('clientes')
        .select('id, nome')
        .eq('ativo', true)
        .order('nome', { ascending: true });

    if (error) {
        console.error("Erro ao buscar clientes ativos:", error);
        throw new Error('Não foi possível buscar os clientes.');
    }

    return data || [];
};

const getPaged = async ({
    searchTerm = '',
    searchField = 'nome',
    pageNumber = 1,
    pageSize = 3,
}: GetPagedClientsParams): Promise<Cliente[]> => {
    // A função RPC 'get_paged_clients' retorna uma estrutura compatível com a nossa 'Cliente'
    const { data, error } = await supabase.rpc('get_paged_clients', {
        search_term: searchTerm,
        search_field: searchField,
        page_number: pageNumber,
        page_size: pageSize,
    });

    if (error) {
        console.error("Erro ao buscar clientes paginados:", error);
        throw new Error('Não foi possível buscar os clientes.');
    }

    return (data as any) || []; // Usamos 'as any' porque o retorno do RPC precisa ser moldado
};

const getClientsCount = async (
    searchTerm: string = '',
    searchField: 'nome' | 'cpf' | 'telefone' = 'nome'
): Promise<number> => {
    const { data, error } = await supabase.rpc('get_clients_count', {
        search_term: searchTerm,
        search_field: searchField,
    });

    if (error) {
        console.error("Erro ao contar clientes:", error);
        throw new Error('Não foi possível contar os clientes.');
    }

    return data || 0;
};

const getById = async (id: string): Promise<Cliente | null> => {
    const { data, error } = await supabase.from('clientes').select('*').eq('id', id).single();
    
    if (error) {
        console.error(`Erro ao buscar cliente ${id}:`, error);
        throw new Error(error.message);
    }
    return data;
}

const save = async (cliente: ClienteInsert | ClienteUpdate): Promise<Cliente> => {
    const { id, ...updateData } = cliente;
    let response;

    // O tipo do 'updateData' será inferido corretamente como Insert ou Update
    if (id) {
        response = await supabase.from('clientes').update(updateData).eq('id', id).select().single();
    } else {
        response = await supabase.from('clientes').insert(updateData).select().single();
    }

    if (response.error) {
        console.error("Erro ao salvar cliente:", response.error);
        throw new Error(response.error.message);
    }
    return response.data as Cliente;
}

const remove = async (id: string): Promise<void> => {
    const { error } = await supabase.from('clientes').delete().eq('id', id);
    if (error) {
        if (error.code === '23503') { // Foreign key violation
            throw new Error('Ação bloqueada: Cliente possui ordens de serviço vinculadas.');
        }
        console.error("Erro ao remover cliente:", error);
        throw new Error(error.message);
    }
}

const getPendingSummary = async (): Promise<PendingClient[]> => {
    const { data, error } = await supabase.rpc('get_pending_clients_summary');

    if (error) {
        console.error("Erro ao buscar resumo de clientes pendentes:", error);
        throw new Error('Não foi possível buscar o resumo de pendências.');
    }

    if (!data) return [];

    return data.map(item => ({
        id: item.cliente_id,
        nome: item.nome_cliente,
        pending_os_count: item.quantidade_os,
        total_pending_value: item.total_pendente,
    }));
};

const getOrdensPendentesPorCliente = async (clienteId: string): Promise<{ id: string; valor_restante: number | null }[]> => {
    if (!clienteId) return [];
    
    const { data, error } = await supabase
        .from('ordens_servico')
        .select('id, valor_restante')
        .eq('cliente_id', clienteId)
        .gt('valor_restante', 0);

    if (error) {
        console.error("Erro ao buscar ordens pendentes do cliente:", error);
        throw new Error('Não foi possível buscar as pendências do cliente.');
    }

    return data || [];
};

export const clienteService = {
    getAll,
    getPaged,
    getClientsCount,
    getById,
    save,
    remove,
    getPendingSummary,
    getOrdensPendentesPorCliente,
};
