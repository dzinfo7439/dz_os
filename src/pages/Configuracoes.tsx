
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Papa from "papaparse";

// Services & Types
import { configuracoesService, ConfiguracoesData } from "@/services/configuracoesService";
import { relatorioService } from "@/services/relatorioService";

// Components
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Settings, Save, FileDown, DatabaseBackup, Loader2 } from "lucide-react";

// Subcomponente para a seção de Dados da Empresa
const CompanyInfoSection = ({ data, onSave, isSaving }) => (
  <Card className="card-glass">
    <CardHeader>
      <CardTitle className="text-lg">Dados da Empresa</CardTitle>
      <CardDescription>Informações para documentos, relatórios e identificação.</CardDescription>
    </CardHeader>
    <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2 lg:col-span-2">
                <Label htmlFor="company_name">Nome da Empresa</Label>
                <Input id="company_name" value={data.company_name || ''} onChange={(e) => onSave('company_name', e.target.value)} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="company_document">CNPJ / CPF</Label>
                <Input id="company_document" value={data.company_document || ''} onChange={(e) => onSave('company_document', e.target.value)} />
            </div>
            <div className="space-y-2">
                <Label htmlFor="company_phone">Telefone</Label>
                <Input id="company_phone" value={data.company_phone || ''} onChange={(e) => onSave('company_phone', e.target.value)} />
            </div>
            <div className="space-y-2 lg:col-span-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={data.email || ''} onChange={(e) => onSave('email', e.target.value)} />
            </div>
            <div className="space-y-2 lg:col-span-2">
                <Label htmlFor="company_address">Endereço Completo</Label>
                <Input id="company_address" value={data.company_address || ''} onChange={(e) => onSave('company_address', e.target.value)} />
            </div>
        </div>
    </CardContent>
    <CardFooter className="border-t border-primary/10 pt-6 justify-end">
      <Button variant="cyber" onClick={() => onSave()} disabled={isSaving}>
        {isSaving ? <Loader2 className="mr-2 animate-spin" /> : <Save className="mr-2" />}
        {isSaving ? 'Salvando...' : 'Salvar Dados da Empresa'}
      </Button>
    </CardFooter>
  </Card>
);

// Subcomponente para as Configurações de Notificação
const NotificationSettingsSection = ({ duration, onDurationChange, onSave, isSaving }) => (
    <Card className="card-glass">
      <CardHeader>
        <CardTitle className="text-lg">Preferências de Notificação</CardTitle>
        <CardDescription>Ajuste o tempo de exibição padrão dos avisos do sistema.</CardDescription>
      </CardHeader>
      <CardContent>
        <Label htmlFor="toastDuration">Duração (em milissegundos)</Label>
        <Input
          id="toastDuration"
          type="number"
          value={duration}
          onChange={(e) => onDurationChange(Number(e.target.value))}
          className="mt-2"
        />
      </CardContent>
      <CardFooter className="border-t border-primary/10 pt-6 justify-end">
        <Button variant="cyber" onClick={onSave} disabled={isSaving}>
            <Save className="mr-2 h-4 w-4" />
            Salvar Preferência
        </Button>
      </CardFooter>
    </Card>
  );
  
  // Subcomponente para o Gerenciamento de Dados
  const DataManagementSection = ({ onExport, isExporting }) => (
    <Card className="card-glass">
      <CardHeader>
        <CardTitle className="text-lg">Gerenciamento de Dados</CardTitle>
        <CardDescription>Exporte relatórios completos ou realize backups de segurança.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
        <Button variant="outline" className="w-full sm:w-auto btn-gradient-outline" onClick={onExport} disabled={isExporting}>
          {isExporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileDown className="mr-2 h-4 w-4" />}
          Exportar Relatório Geral
        </Button>
        <Button variant="outline" className="w-full sm:w-auto" disabled>
          <DatabaseBackup className="mr-2 h-4 w-4" />
          Backup (Em breve)
        </Button>
      </CardContent>
    </Card>
  );


export default function ConfiguracoesPage() {
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState<Partial<ConfiguracoesData>>({});
  const [toastDuration, setToastDuration] = useState(5000);
  const [isExporting, setIsExporting] = useState(false);

  const { isLoading: isLoadingConfig } = useQuery({
    queryKey: ['configuracoes'],
    queryFn: configuracoesService.get,
    onSuccess: (data) => data && setFormData(data),
    staleTime: Infinity,
  });

  const { mutate: updateConfig, isPending: isSavingConfig } = useMutation({
    mutationFn: (data: Partial<ConfiguracoesData>) => configuracoesService.update(data),
    onSuccess: (updatedData) => {
      queryClient.setQueryData(['configuracoes'], updatedData);
      toast.success("Informações da empresa salvas com sucesso!");
    },
    onError: (error) => toast.error("Erro ao salvar informações", { description: error.message }),
  });

  useEffect(() => {
    const savedDuration = localStorage.getItem('toastDuration');
    if (savedDuration) setToastDuration(Number(savedDuration));
  }, []);

  const handleFieldChange = (field: keyof ConfiguracoesData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveCompanyInfo = () => updateConfig(formData);

  const handleSaveToastPreference = () => {
    localStorage.setItem('toastDuration', String(toastDuration));
    window.dispatchEvent(new Event('storage'));
    toast.success(`Preferência de notificação salva!`, {
        description: `Os avisos agora serão exibidos por ${toastDuration / 1000} segundos.`,
    });
  };

  const handleExport = async () => {
    setIsExporting(true);
    const exportToast = toast.loading("Gerando relatório completo... Por favor, aguarde.");
  
    try {
      const data = await relatorioService.getGeneralReport({} as any, true); // Usando a função já existente
      if (!data || data.length === 0) {
        toast.info("Nenhum dado encontrado para exportar.", { id: exportToast });
        return;
      }
  
      const formattedData = data.map(os => ({
        'OS ID': os.id,
        'Data de Criação': new Date(os.created_at).toLocaleString('pt-BR'),
        'Status': os.status?.status || 'N/A',
        'Cliente Nome': os.cliente?.nome || 'N/A',
        'Valor Total (R$)': os.valor_total?.toFixed(2).replace('.', ','),
        'Valor Restante (R$)': os.valor_restante?.toFixed(2).replace('.', ','),
      }));
  
      const csv = Papa.unparse(formattedData);
      const blob = new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.setAttribute('download', 'relatorio_geral_os.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  
      toast.success("Relatório gerado com sucesso!", { id: exportToast, description: "O download iniciará em breve." });
    } catch (error) {
      console.error("Falha ao exportar dados:", error);
      const errorMessage = error instanceof Error ? error.message : 'Ocorreu um erro desconhecido.';
      toast.error("Falha ao gerar o relatório", { id: exportToast, description: errorMessage });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Configurações"
        description="Ajuste as preferências e informações gerais do sistema."
        icon={Settings}
      />

      {isLoadingConfig ? (
        <div className="flex justify-center items-center h-64"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>
      ) : (
        <div className="space-y-4">
            <CompanyInfoSection 
                data={formData}
                onSave={(field, value) => field ? handleFieldChange(field, value) : handleSaveCompanyInfo()}
                isSaving={isSavingConfig}
            />

            <hr className="border-dashed border-primary/20" />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <NotificationSettingsSection 
                    duration={toastDuration}
                    onDurationChange={setToastDuration}
                    onSave={handleSaveToastPreference}
                    isSaving={false} // Não há estado de "salvando" para localStorage
                />
                <DataManagementSection 
                    onExport={handleExport}
                    isExporting={isExporting}
                />
            </div>
        </div>
      )}
    </div>
  );
}
