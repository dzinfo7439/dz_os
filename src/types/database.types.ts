export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      clientes: {
        Row: {
          ativo: boolean | null
          cep: string | null
          cidade: string | null
          cpf: string | null
          created_at: string | null
          email: string | null
          endereco: string | null
          id: string
          nome: string
          observacoes: string | null
          telefone: string
          uf: string | null
          updated_at: string | null
        }
        Insert: {
          ativo?: boolean | null
          cep?: string | null
          cidade?: string | null
          cpf?: string | null
          created_at?: string | null
          email?: string | null
          endereco?: string | null
          id?: string
          nome: string
          observacoes?: string | null
          telefone: string
          uf?: string | null
          updated_at?: string | null
        }
        Update: {
          ativo?: boolean | null
          cep?: string | null
          cidade?: string | null
          cpf?: string | null
          created_at?: string | null
          email?: string | null
          endereco?: string | null
          id?: string
          nome?: string
          observacoes?: string | null
          telefone?: string
          uf?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      gastos: {
        Row: {
          categoria: string | null
          created_at: string | null
          data: string | null
          descricao: string
          id: string
          valor: number
        }
        Insert: {
          categoria?: string | null
          created_at?: string | null
          data?: string | null
          descricao: string
          id?: string
          valor: number
        }
        Update: {
          categoria?: string | null
          created_at?: string | null
          data?: string | null
          descricao?: string
          id?: string
          valor?: number
        }
        Relationships: []
      }
      marcas: {
        Row: {
          created_at: string | null
          id: string
          marca: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          marca: string
        }
        Update: {
          created_at?: string | null
          id?: string
          marca?: string
        }
        Relationships: []
      }
      ordem_itens: {
        Row: {
          created_at: string | null
          desconto: number | null
          descricao: string
          id: string
          ordem_id: string
          produto_id: string | null
          quantidade: number | null
          servico_id: string | null
          tipo_item: string
          valor_total: number | null
          valor_unitario: number | null
        }
        Insert: {
          created_at?: string | null
          desconto?: number | null
          descricao: string
          id?: string
          ordem_id: string
          produto_id?: string | null
          quantidade?: number | null
          servico_id?: string | null
          tipo_item: string
          valor_total?: number | null
          valor_unitario?: number | null
        }
        Update: {
          created_at?: string | null
          desconto?: number | null
          descricao?: string
          id?: string
          ordem_id?: string
          produto_id?: string | null
          quantidade?: number | null
          servico_id?: string | null
          tipo_item?: string
          valor_total?: number | null
          valor_unitario?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ordem_itens_ordem_id_fkey"
            columns: ["ordem_id"]
            isOneToOne: false
            referencedRelation: "ordens_servico"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordem_itens_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordem_itens_servico_id_fkey"
            columns: ["servico_id"]
            isOneToOne: false
            referencedRelation: "servicos"
            referencedColumns: ["id"]
          },
        ]
      }
      ordens_servico: {
        Row: {
          cliente_id: string | null
          created_at: string | null
          data_entrega: string | null
          data_os: string | null
          data_pagamento: string | null
          defeito: string | null
          forma_pagamento: string | null
          id: string
          marca_id: string | null
          modelo: string | null
          observacoes: string | null
          os_number: number
          status_id: string | null
          tipo_equipamento_id: string | null
          updated_at: string | null
          valor_pago: number | null
          valor_restante: number | null
          valor_total: number | null
        }
        Insert: {
          cliente_id?: string | null
          created_at?: string | null
          data_entrega?: string | null
          data_os?: string | null
          data_pagamento?: string | null
          defeito?: string | null
          forma_pagamento?: string | null
          id?: string
          marca_id?: string | null
          modelo?: string | null
          observacoes?: string | null
          os_number?: number
          status_id?: string | null
          tipo_equipamento_id?: string | null
          updated_at?: string | null
          valor_pago?: number | null
          valor_restante?: number | null
          valor_total?: number | null
        }
        Update: {
          cliente_id?: string | null
          created_at?: string | null
          data_entrega?: string | null
          data_os?: string | null
          data_pagamento?: string | null
          defeito?: string | null
          forma_pagamento?: string | null
          id?: string
          marca_id?: string | null
          modelo?: string | null
          observacoes?: string | null
          os_number?: number
          status_id?: string | null
          tipo_equipamento_id?: string | null
          updated_at?: string | null
          valor_pago?: number | null
          valor_restante?: number | null
          valor_total?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "ordens_servico_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordens_servico_marca_id_fkey"
            columns: ["marca_id"]
            isOneToOne: false
            referencedRelation: "marcas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordens_servico_status_id_fkey"
            columns: ["status_id"]
            isOneToOne: false
            referencedRelation: "status_sistema"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ordens_servico_tipo_equipamento_id_fkey"
            columns: ["tipo_equipamento_id"]
            isOneToOne: false
            referencedRelation: "tipos_equipamentos"
            referencedColumns: ["id"]
          },
        ]
      }
      produtos: {
        Row: {
          created_at: string | null
          id: string
          marca_id: string | null
          novo: boolean | null
          produto: string
          usado: boolean | null
          valor: number
        }
        Insert: {
          created_at?: string | null
          id?: string
          marca_id?: string | null
          novo?: boolean | null
          produto: string
          usado?: boolean | null
          valor?: number
        }
        Update: {
          created_at?: string | null
          id?: string
          marca_id?: string | null
          novo?: boolean | null
          produto?: string
          usado?: boolean | null
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "produtos_marca_id_fkey"
            columns: ["marca_id"]
            isOneToOne: false
            referencedRelation: "marcas"
            referencedColumns: ["id"]
          },
        ]
      }
      servicos: {
        Row: {
          ativo: boolean | null
          categoria: string | null
          created_at: string | null
          descricao: string | null
          id: string
          servico: string
          valor: number
        }
        Insert: {
          ativo?: boolean | null
          categoria?: string | null
          created_at?: string | null
          descricao?: string | null
          id?: string
          servico: string
          valor?: number
        }
        Update: {
          ativo?: boolean | null
          categoria?: string | null
          created_at?: string | null
          descricao?: string | null
          id?: string
          servico?: string
          valor?: number
        }
        Relationships: []
      }
      status_sistema: {
        Row: {
          cor: string | null
          created_at: string | null
          eh_finalizado: boolean | null
          eh_inicial: boolean | null
          id: string
          is_aberto: boolean | null
          is_andamento: boolean | null
          is_cancelado: boolean | null
          is_concluido: boolean | null
          status: string
        }
        Insert: {
          cor?: string | null
          created_at?: string | null
          eh_finalizado?: boolean | null
          eh_inicial?: boolean | null
          id?: string
          is_aberto?: boolean | null
          is_andamento?: boolean | null
          is_cancelado?: boolean | null
          is_concluido?: boolean | null
          status: string
        }
        Update: {
          cor?: string | null
          created_at?: string | null
          eh_finalizado?: boolean | null
          eh_inicial?: boolean | null
          id?: string
          is_aberto?: boolean | null
          is_andamento?: boolean | null
          is_cancelado?: boolean | null
          is_concluido?: boolean | null
          status?: string
        }
        Relationships: []
      }
      tipos_equipamentos: {
        Row: {
          created_at: string | null
          id: string
          tipo: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          tipo: string
        }
        Update: {
          created_at?: string | null
          id?: string
          tipo?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      fn_filter_os: {
        Args: {
          p_end_date?: string
          p_search_term?: string
          p_start_date?: string
          p_status_id?: string
        }
        Returns: {
          cliente: Json
          created_at: string
          data_entrega: string
          data_os: string
          defeito: string
          forma_pagamento: string
          id: string
          marca: Json
          modelo: string
          observacoes: string
          os_number: number
          status: Json
          tipo_equipamento: Json
          updated_at: string
          valor_pago: number
          valor_restante: number
          valor_total: number
        }[]
      }
      get_capa_data: {
        Args: Record<PropertyKey, never>
        Returns: {
          clientes_ativos: number
          equipamentos_cadastrados: number
          os_abertas: number
          total_faturado: number
        }[]
      }
      get_dashboard_data: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_relatorio_clientes: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          nome: string
          quantidade_os: number
          status: string
          ticket_medio: number
          total_compras: number
          ultima_compra: string
        }[]
      }
      get_relatorio_financeiro: {
        Args: Record<PropertyKey, never>
        Returns: {
          total_faturado: number
          total_pago: number
          total_restante: number
        }[]
      }
      get_relatorio_pagamentos: {
        Args: Record<PropertyKey, never>
        Returns: {
          forma_pagamento: string
          quantidade: number
          total: number
        }[]
      }
      get_relatorio_produtos_vendidos: {
        Args: Record<PropertyKey, never>
        Returns: {
          nome: string
          quantidade_vendida: number
          valor_total: number
        }[]
      }
      get_relatorio_servicos_realizados: {
        Args: Record<PropertyKey, never>
        Returns: {
          nome: string
          quantidade_realizada: number
          valor_total: number
        }[]
      }
      salvar_os_com_itens: {
        Args:
          | {
              in_cliente_id?: string
              in_data_entrega?: string
              in_defeito?: string
              in_marca_id?: string
              in_modelo?: string
              in_observacoes?: string
              in_status_id?: string
              in_tipo_equipamento_id?: string
              in_valor_pago?: number
              itens?: Json
              os_id?: string
            }
          | {
              p_cliente_id: string
              p_data_entrega: string
              p_defeito: string
              p_itens: Json
              p_marca_id: string
              p_modelo: string
              p_observacoes: string
              p_os_id: string
              p_status_id: string
              p_tipo_equipamento_id: string
              p_valor_pago: number
            }
        Returns: {
          id: string
          os_number: number
        }[]
      }
      search_clients: {
        Args: { search_term: string }
        Returns: {
          id: string
          nome: string
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
