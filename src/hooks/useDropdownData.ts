import { useQuery } from "@tanstack/react-query";
import { clienteService, Cliente } from "@/services/clienteService";
import { statusOsService, StatusSistema } from "@/services/statusOsService";
import { equipamentoService, TipoEquipamento } from "@/services/equipamentoService";
import { marcaService, Marca } from "@/services/marcaService";

export const useDropdownData = () => {
    const { data: clientes = [], isError: isErrorClientes } = useQuery<Pick<Cliente, 'id' | 'nome'>[]>({ queryKey: ['clientes-ativos'], queryFn: clienteService.getAll });
    const { data: statusList = [], isError: isErrorStatus } = useQuery<StatusSistema[]>({ queryKey: ['status-os'], queryFn: statusOsService.getAll });
    const { data: equipamentos = [], isError: isErrorEquipamentos } = useQuery<TipoEquipamento[]>({ queryKey: ['tipos-equipamentos'], queryFn: equipamentoService.getAll });
    const { data: marcas = [], isError: isErrorMarcas } = useQuery<Marca[]>({ queryKey: ['marcas'], queryFn: marcaService.getAll });

    const hasError = isErrorClientes || isErrorStatus || isErrorEquipamentos || isErrorMarcas;

    return { clientes, statusList, equipamentos, marcas, hasError };
};
