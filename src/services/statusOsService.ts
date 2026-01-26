
import { supabase } from '@/integrations/supabase/client';
import { Tables, TablesInsert, TablesUpdate } from '@/types/supabase';

export type StatusOs = Tables<'status_os'>;
export type StatusOsInsert = TablesInsert<'status_os'>;
export type StatusOsUpdate = TablesUpdate<'status_os'>;

export const statusOsService = {
  async getAll(): Promise<StatusOs[]> {
    const { data, error } = await supabase
      .from('status_os')
      .select('*')
      .order('status', { ascending: true });

    if (error) {
      console.error('Erro ao buscar status de OS:', error);
      throw new Error('Não foi possível buscar os status de OS.');
    }

    return data || [];
  },

  async getById(id: string): Promise<StatusOs | null> {
    const { data, error } = await supabase
      .from('status_os')
      .select('*')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 = No rows found
      console.error(`Erro ao buscar status de OS com ID ${id}:`, error);
      throw new Error('Não foi possível buscar o status de OS.');
    }

    return data;
  },

  async create(statusData: StatusOsInsert): Promise<StatusOs> {
    const { data, error } = await supabase
      .from('status_os')
      .insert(statusData)
      .select()
      .single();

    if (error) {
      console.error('Erro ao criar status de OS:', error);
      throw new Error('Não foi possível criar o novo status de OS.');
    }

    return data;
  },

  async update(id: string, statusData: StatusOsUpdate): Promise<StatusOs> {
    const { data, error } = await supabase
      .from('status_os')
      .update(statusData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error(`Erro ao atualizar status de OS com ID ${id}:`, error);
      throw new Error('Não foi possível atualizar o status de OS.');
    }

    return data;
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase
      .from('status_os')
      .delete()
      .eq('id', id);

    if (error) {
      console.error(`Erro ao remover status de OS com ID ${id}:`, error);
      throw new Error('Não foi possível remover o status de OS.');
    }
  },
};
