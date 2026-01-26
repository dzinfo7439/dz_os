import { supabase } from "@/integrations/supabase/client";
import { OrdemServicoComJoins } from "./ordemServicoService";

// --- Tipos para a página CAPA --- //

export interface KpisDoDia {
  abertasHoje: number;
  finalizadasHoje: number;
}

export interface OrdemRecente {
  id: number;
  valor_total: number;
  created_at: string;
  cliente: { nome: string } | null;
  status: { nome: string, cor: string } | null;
  equipamento_tipo: string | null;
}

export interface CapaData {
  kpis: KpisDoDia;
  ordensRecentes: OrdemRecente[];
}

// --- Tipos para a página DASHBOARD --- //

export interface Estatisticas {
  faturamentoMensal: number;
  totalGastosMes: number;
  ordensConcluidas: number;
  ordensAbertas: number;
  ordensEmAndamento: number;
  valorPendente: number;
}

export interface GraficoData {
  name: string; // "01/24"
  nomeCompleto: string; // "Janeiro"
  Receita: number;
  Despesas: number;
  Lucro: number;
}

export interface DashboardData {
  estatisticas: Estatisticas;
  dadosGrafico: GraficoData[];
}


// --- Tipos para a página RELATÓRIOS --- //

export interface ReportFilters {
  data_inicio: string | null;
  data_fim: string | null;
  status_id: number | null;
  cliente_id: string | null;
  tecnico_id: string | null;
}

export interface FilterOptions {
  clientes: { id: string; nome: string }[];
  status: { id: number; nome: string }[];
  tecnicos: { id: string; nome: string }[];
}

export interface FinancialReportData {
    name: string;
    total: number;
    count: number;
}

export interface ClientReportData {
    cliente_id: string;
    nome_cliente: string;
    total_valor: number;
    quantidade_os: number;
}

// --- Funções de Serviço --- //

const handleError = (error: any, context: string) => {
  console.error(`Erro em ${context}:`, error);
  const dbError = error as any;
  throw new Error(dbError?.message || `Não foi possível carregar os dados para ${context}.`);
};

const getCapaData = async (): Promise<CapaData> => {
  const { data, error } = await supabase.rpc('get_capa_data');
  if (error) handleError(error, 'getCapaData');
  return data as CapaData;
};

const getDashboardData = async (): Promise<DashboardData> => {
  const ref_date = new Date().toISOString().split('T')[0];
  const { data, error } = await supabase.rpc('get_dashboard_data', { ref_date_text: ref_date });
  if (error) handleError(error, 'getDashboardData');
  return data as DashboardData;
};

const getFilterOptions = async (): Promise<FilterOptions> => {
  const { data, error } = await supabase.rpc('get_report_filters');
  if (error) handleError(error, 'getFilterOptions');
  return data as FilterOptions;
};

const getGeneralReport = async (filters: ReportFilters): Promise<OrdemServicoComJoins[]> => {
  const { data, error } = await supabase.rpc('get_general_report', { 
    p_data_inicio: filters.data_inicio,
    p_data_fim: filters.data_fim,
    p_status_id: filters.status_id,
    p_cliente_id: filters.cliente_id,
    p_tecnico_id: filters.tecnico_id
  });
  if (error) handleError(error, 'getGeneralReport');
  return data as OrdemServicoComJoins[];
};

const getFinancialReport = async (): Promise<FinancialReportData[]> => {
    const { data, error } = await supabase.rpc('get_financial_report');
    if (error) handleError(error, 'getFinancialReport');
    return data;
};

const getClientReport = async (): Promise<ClientReportData[]> => {
    const { data, error } = await supabase.rpc('get_client_report');
    if (error) handleError(error, 'getClientReport');
    return data;
};

export const relatorioService = {
  getCapaData,
  getDashboardData,
  getFilterOptions,
  getGeneralReport,
  getFinancialReport,
  getClientReport,
};
