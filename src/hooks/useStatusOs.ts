
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { statusOsService, StatusSistema } from "@/services/statusOsService";

const STATUS_OS_QUERY_KEY = "status-os";

export const useStatusOs = () => {
  return useQuery<StatusSistema[]>({
    queryKey: [STATUS_OS_QUERY_KEY],
    queryFn: statusOsService.getAll,
  });
};

export const useSaveStatusOs = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<StatusSistema>) => statusOsService.save(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [STATUS_OS_QUERY_KEY] });
      toast.success(`Status "${data.status}" salvo com sucesso!`);
    },
    onError: (error) => {
      toast.error("Erro ao salvar status", {
        description: error.message,
      });
    },
  });
};

export const useRemoveStatusOs = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => statusOsService.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [STATUS_OS_QUERY_KEY] });
      toast.success("Status removido com sucesso!");
    },
    onError: (error) => {
      toast.error("Erro ao remover status", {
        description: error.message,
      });
    },
  });
};
