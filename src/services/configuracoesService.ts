
import { supabase } from '@/integrations/supabase/client';
import { Database } from "@/types/supabase";

// 1. Tipo derivado do Supabase, substituindo a interface manual.
export type Configuracoes = Database['public']['Tables']['configuracoes']['Row'];
type ConfiguracoesUpdate = Database['public']['Tables']['configuracoes']['Update'];

const CONFIG_ID = 1; // Sempre usaremos a linha com ID 1, conforme definido no SQL.

/**
 * Busca as configurações atuais da empresa.
 * Há apenas uma linha na tabela, com id 1.
 */
async function get(): Promise<Configuracoes | null> {
  const { data, error } = await supabase
    .from('configuracoes')
    .select('*')
    .eq('id', CONFIG_ID)
    .single(); 

  if (error) {
    // Se o erro for 'No rows found', significa que a tabela está vazia. Isso não é um erro crítico.
    if (error.code === 'PGRST116') {
        console.warn('Nenhuma configuração encontrada, a tabela pode estar vazia.');
        return null;
    }
    console.error('Erro ao buscar configurações:', error.message);
    throw new Error('Não foi possível carregar as configurações da empresa.');
  }

  return data;
}

/**
 * Atualiza as configurações da empresa.
 * @param updates - Um objeto com os campos a serem atualizados.
 */
async function save(updates: ConfiguracoesUpdate): Promise<Configuracoes | null> {
  const { data, error } = await supabase
    .from('configuracoes')
    .update(updates)
    .eq('id', CONFIG_ID)
    .select()
    .single();

  if (error) {
    console.error('Erro ao atualizar configurações:', error.message);
    throw new Error('Não foi possível salvar as configurações da empresa.');
  }

  return data;
}

export const configuracoesService = {
  get,
  save, // Renomeado de 'update' para 'save' para manter a consistência
};
