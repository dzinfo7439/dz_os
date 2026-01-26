
import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/types/supabase";

export type OrdemServico = Database['public']['Tables']['ordens_servico']['Row'];
export type OrdemServicoInsert = Database['public']['Tables']['ordens_servico']['Insert'];
export type ItemOS = Database['public']['Tables']['ordem_itens']['Row'];
export type ItemOSInsert = Database['public']['Tables']['ordem_itens']['Insert'];

type Cliente = Database['public']['Tables']['clientes']['Row'];
type StatusOs = Database['public']['Tables']['status_os']['Row'];
type TipoEquipamento = Database['public']['Tables']['tipos_equipamentos']['Row'];
type Marca = Database['public']['Tables']['marcas']['Row'];

export interface OrdemServicoComJoins extends OrdemServico {
    cliente: Cliente | null;
    status: StatusOs | null;
    tipo_equipamento: TipoEquipamento | null;
    marca: Marca | null;
    itens_os: ItemOS[];
}

export interface OrdemServicoSummary {
  totalAbertas: number;
  totalAguardandoRetirada: number;
  totalConcluidas: number;
  totalAReceber: number;
}

const TABLE_NAME = 'ordens_servico';
const ITEMS_TABLE_NAME = 'ordem_itens';
const STATUS_TABLE_NAME = 'status_os';

const FULL_OS_SELECT = `
    *,
    cliente:clientes(*),
    status:status_os(*),
    tipo_equipamento:tipos_equipamentos(*),
    marca:marcas(*),
    itens_os:ordem_itens(*)
`;

const getStatusIdByFlag = async (flags: { [key: string]: boolean }): Promise<string> => {
    let query = supabase.from(STATUS_TABLE_NAME).select('id');
    for (const flag in flags) {
        query = query.eq(flag, flags[flag]);
    }
    const { data, error } = await query.limit(1).single();

    if (error || !data) {
        const flagKeys = Object.keys(flags).join(', ');
        throw new Error(`Status com as flags (${flagKeys}) não foi encontrado no sistema.`);
    }
    return data.id;
};

const getById = async (id: string): Promise<OrdemServicoComJoins | null> => {
    const { data, error } = await supabase
        .from(TABLE_NAME)
        .select(FULL_OS_SELECT)
        .eq('id', id)
        .single();

    if (error) {
        console.error(`Erro ao buscar Ordem de Serviço ${id}:`, error);
        throw new Error(error.message);
    }

    return data ? { ...data, itens_os: data.itens_os || [] } : null;
};

const getPaged = async (page = 1, pageSize = 10, searchTerm = '', searchField: 'defeito' | 'modelo' | 'nome_cliente' = 'nome_cliente', statusId?: string) => {
    let query = supabase
        .from(TABLE_NAME)
        .select(FULL_OS_SELECT, { count: 'exact' });

    if (statusId && statusId !== 'todos') {
        query = query.eq('status_id', statusId);
    }

    if (searchTerm) {
        if (searchField === 'nome_cliente') {
            const { data: clienteIds, error: clienteError } = await supabase
                .from('clientes')
                .select('id')
                .ilike('nome', `%${searchTerm}%`);
            
            if (clienteError) {
                console.error("Erro ao buscar clientes para filtro:", clienteError);
                throw clienteError;
            }
            
            const ids = clienteIds.map(c => c.id);
            if (ids.length > 0) {
                query = query.in('cliente_id', ids);
            } else {
                return { data: [], count: 0 };
            }
        } else {
            query = query.ilike(searchField, `%${searchTerm}%`);
        }
    }
    
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    
    const { data, error, count } = await query
        .range(from, to)
        .order('data_os', { ascending: false });

    if (error) {
        console.error("Erro ao buscar Ordens de Serviço paginadas:", error);
        throw error;
    }

    return { data: data as unknown as OrdemServicoComJoins[], count: count || 0 };
};

const getSummary = async (searchTerm = '', statusId?: string): Promise<OrdemServicoSummary> => {
    let query = supabase
        .from(TABLE_NAME)
        .select('*, status:status_os(*)');

    if (statusId && statusId !== 'todos') {
        query = query.eq('status_id', statusId);
    }

    if (searchTerm) {
        const { data: clienteIds, error: clienteError } = await supabase
            .from('clientes')
            .select('id')
            .ilike('nome', `%${searchTerm}%`);
        
        if (clienteError) {
            console.error("Erro ao buscar clientes para filtro de resumo:", clienteError);
            throw clienteError;
        }
        
        const ids = clienteIds.map(c => c.id);
        if (ids.length === 0) {
            return { totalAbertas: 0, totalAguardandoRetirada: 0, totalConcluidas: 0, totalAReceber: 0 };
        }
        query = query.in('cliente_id', ids);
    }

    const { data, error } = await query;

    if (error) {
        console.error("Erro ao buscar resumo das Ordens de Serviço:", error);
        throw error;
    }

    if (!data) {
        return { totalAbertas: 0, totalAguardandoRetirada: 0, totalConcluidas: 0, totalAReceber: 0 };
    }

    return data.reduce((acc, os) => {
        if (os.status?.is_aberto) acc.totalAbertas += 1;
        if (os.status?.is_concluido && !os.status?.eh_finalizado) acc.totalAguardandoRetirada += 1;
        if (os.status?.eh_finalizado) acc.totalConcluidas += 1;
        acc.totalAReceber += os.valor_restante ?? 0;
        return acc;
    }, { totalAbertas: 0, totalAguardandoRetirada: 0, totalConcluidas: 0, totalAReceber: 0 });
};

const save = async (ordem: Partial<OrdemServico> & { itens_os?: Partial<ItemOS>[] }): Promise<OrdemServico> => {
    const { itens_os, ...ordemData } = ordem;

    const { data: savedOrdem, error: ordemError } = await supabase.from(TABLE_NAME).upsert(ordemData).select().single();

    if (ordemError) {
        console.error("Erro ao salvar a ordem de serviço:", ordemError);
        throw ordemError;
    }
    if (!savedOrdem) throw new Error("Não foi possível obter o resultado após salvar a OS.");

    if (itens_os) {
        const ordemId = savedOrdem.id;

        if (ordem.id) {
            const idsParaManter = itens_os
                .map(item => item.id)
                .filter(id => id && !(typeof id === 'string' && id.startsWith('new-')));

            let deleteQuery = supabase.from(ITEMS_TABLE_NAME).delete().eq('ordem_id', ordemId);

            if (idsParaManter.length > 0) {
                deleteQuery = deleteQuery.not('id', 'in', `(${idsParaManter.join(',')})`);
            }
            
            const { error: deleteError } = await deleteQuery;
            if (deleteError) {
                console.error("Erro ao remover itens antigos da OS:", deleteError);
                throw new Error(`Erro ao remover itens antigos: ${deleteError.message}`);
            }
        }

        const itensParaSalvar = itens_os.map(item => {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { id, valor_total, ...rest } = item;
            const isNew = typeof id === 'string' && id.startsWith('new-');
            
            const itemData: any = {
                ...rest,
                ordem_id: ordemId,
            };

            if (!isNew && id) {
                itemData.id = id;
            }
            
            return itemData;
        });

        if (itensParaSalvar.length > 0) {
            const { error: itemsError } = await supabase.from(ITEMS_TABLE_NAME).upsert(itensParaSalvar);
            if (itemsError) {
                console.error("Erro ao salvar os itens da OS:", itemsError);
                throw new Error(`Erro ao salvar os itens: ${itemsError.message}`);
            }
        }
    }

    return savedOrdem;
};

const remove = async (id: string): Promise<void> => {
    const { error } = await supabase.from(TABLE_NAME).delete().eq('id', id);
    if (error) {
        console.error("Erro ao remover Ordem de Serviço:", error);
        throw new Error(error.message);
    }
};

const confirmarEntrega = async (ordem: OrdemServicoComJoins): Promise<OrdemServicoComJoins> => {
    const temDebito = (ordem.valor_restante ?? 0) > 0;
    
    let novoStatusId: string;

    if (temDebito) {
        novoStatusId = await getStatusIdByFlag({ is_pendente: true });
    } else {
        novoStatusId = await getStatusIdByFlag({ is_entregue: true, is_pendente: false });
    }

    const { data: updatedOrdem, error } = await supabase
        .from(TABLE_NAME)
        .update({ status_id: novoStatusId, data_entrega: new Date().toISOString() })
        .eq('id', ordem.id)
        .select(FULL_OS_SELECT)
        .single();

    if (error) {
        console.error("Erro ao confirmar a entrega da OS:", error);
        throw new Error("Erro ao confirmar a entrega. Tente novamente.");
    }

    return updatedOrdem;
};


export const ordemServicoService = {
    getById,
    getPaged,
    getSummary,
    save,
    remove,
    confirmarEntrega,
};
