import { supabase } from '../integrations/supabase/client';

export const GASTO_CATEGORIAS = {
  ESSENCIAL: 'Essencial',
  SUPERFLUO: 'Supérfluo',
  INVESTIMENTO: 'Investimento',
};

export interface Gasto {
  id: string;
  descricao: string;
  categoria: string | null;
  valor: number;
  data: string | null;
  created_at?: string;
}

// Seguindo o padrão de outros serviços, como o de OS
const getPaged = async (page: number, pageSize: number) => {
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize - 1;

  const { data, error, count } = await supabase
    .from('gastos')
    .select('*', { count: 'exact' })
    .order('data', { ascending: false })
    .range(startIndex, endIndex);

  if (error) throw new Error(error.message);

  return { data, count };
};

const getGastos = async (): Promise<Gasto[]> => {
  const { data, error } = await supabase
    .from('gastos')
    .select('*')
    .order('data', { ascending: false });
  if (error) throw new Error(error.message);
  return data || [];
};

const createGasto = async (gasto: Omit<Gasto, 'id' | 'created_at'>) => {
  const { data, error } = await supabase
    .from('gastos')
    .insert([gasto])
    .select();
  if (error) throw new Error(error.message);
  return data?.[0];
};

const updateGasto = async (gasto: Gasto) => {
  const { id, ...updateData } = gasto;
  const { data, error } = await supabase
    .from('gastos')
    .update(updateData)
    .eq('id', id)
    .select();
  if (error) throw new Error(error.message);
  return data?.[0];
};

const deleteGasto = async (id: string) => {
  const { error } = await supabase.from('gastos').delete().eq('id', id);
  if (error) throw new Error(error.message);
};

// Função para calcular os totais do mês atual, similar ao getSummary da OS
const getSummary = async () => {
    const today = new Date();
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1).toISOString();
    const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59).toISOString();

    const { data, error } = await supabase
        .from('gastos')
        .select('categoria, valor')
        .gte('data', firstDayOfMonth)
        .lte('data', lastDayOfMonth);

    if (error) throw new Error(error.message);

    const totals = {
        essencial: 0,
        superfluo: 0,
        investimento: 0,
        totalGeral: 0,
    };

    if (data) {
        data.forEach(gasto => {
            totals.totalGeral += gasto.valor;
            switch (gasto.categoria) {
                case GASTO_CATEGORIAS.ESSENCIAL:
                    totals.essencial += gasto.valor;
                    break;
                case GASTO_CATEGORIAS.SUPERFLUO:
                    totals.superfluo += gasto.valor;
                    break;
                case GASTO_CATEGORIAS.INVESTIMENTO:
                    totals.investimento += gasto.valor;
                    break;
            }
        });
    }

    return totals;
};

export const gastoService = {
  getGastos,
  createGasto,
  updateGasto,
  deleteGasto,
  getPaged, // Exportando a nova função
  getSummary, // Exportando a nova função
};
