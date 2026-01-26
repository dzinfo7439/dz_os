
import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/types/supabase";

// 1. Tipos derivados do arquivo gerado (supabase.ts)
export type Marca = Database['public']['Tables']['marcas']['Row'];
type MarcaInsert = Database['public']['Tables']['marcas']['Insert'];

const getAll = async (): Promise<Marca[]> => {
  const { data, error } = await supabase
    .from('marcas')
    .select('*') // Selecionar todas as colunas para corresponder ao tipo 'Row'
    .order('marca', { ascending: true });

  if (error) {
      console.error("Erro ao buscar marcas:", error);
      throw new Error("Não foi possível buscar as marcas.");
  }
  return data || [];
};

const save = async (marcaData: Partial<Marca>): Promise<Marca> => {
  const { id, ...updateData } = marcaData;
  
  // Garante que o nome (marca) exista apenas na criação
  if (!id && !updateData.marca) {
      throw new Error("O nome da marca é obrigatório.");
  }

  let response;
  if (id) {
    response = await supabase.from('marcas').update(updateData).eq('id', id).select().single();
  } else {
    response = await supabase.from('marcas').insert(updateData as MarcaInsert).select().single();
  }

  if (response.error) {
      console.error("Erro ao salvar marca:", response.error);
      throw new Error(response.error.message);
  }
  return response.data;
};

const remove = async (id: string): Promise<void> => {
  const { error } = await supabase.from('marcas').delete().eq('id', id);
  if (error) {
    if (error.code === '23503') { // Foreign Key violation
      throw new Error("Ação Bloqueada: Esta marca está sendo utilizada em produtos ou OS.");
    }
    console.error("Erro ao remover marca:", error);
    throw new Error(error.message);
  }
};

export const marcaService = {
    getAll,
    save,
    remove,
}
