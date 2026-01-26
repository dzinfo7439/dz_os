
import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, ShoppingCart, X } from "lucide-react";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { produtoService, Produto } from "@/services/produtoService";
import { servicoService, Servico } from "@/services/servicoService";
import { OrdemItem } from "@/services/ordemServicoService";
import { CurrencyInput } from "../ui/currency-input";

interface BuscaItensDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onAddItems: (items: OrdemItem[]) => void;
}

type CarrinhoItem = Omit<OrdemItem, "id" | "ordem_id" | "created_at">;

export function BuscaItensDialog({ isOpen, onOpenChange, onAddItems }: BuscaItensDialogProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("servicos");
  const [carrinho, setCarrinho] = useState<CarrinhoItem[]>([]);

  const { data: produtos = [], isLoading: isLoadingProdutos } = useQuery<Produto[]>({ queryKey: ["produtos"], queryFn: () => produtoService.getAll() });
  const { data: servicos = [], isLoading: isLoadingServicos } = useQuery<Servico[]>({ queryKey: ["servicos"], queryFn: () => servicoService.getAll() });

  useEffect(() => {
    if (!isOpen) {
        setCarrinho([]);
        setSearchTerm("");
    }
  }, [isOpen]);

  const filteredServicos = useMemo(() =>
    servicos.filter((s) => s.servico.toLowerCase().includes(searchTerm.toLowerCase())),
    [servicos, searchTerm]
  );

  const filteredProdutos = useMemo(() =>
    produtos.filter((p) => p.produto.toLowerCase().includes(searchTerm.toLowerCase())),
    [produtos, searchTerm]
  );

  const handleSelectItem = (item: Produto | Servico, tipo: "PRODUTO" | "SERVICO") => {
    const valorUnitario = Math.round(item.valor * 100);
    
    const newItem: CarrinhoItem = {
      tipo_item: tipo,
      descricao: tipo === "PRODUTO" ? (item as Produto).produto : (item as Servico).servico,
      quantidade: 1,
      valor_unitario: valorUnitario,
      desconto: 0,
      valor_total: valorUnitario / 100,
      produto_id: tipo === "PRODUTO" ? item.id : null,
      servico_id: tipo === "SERVICO" ? item.id : null,
    };
    setCarrinho((prev) => [...prev, newItem]);
  };
  
  const handleUpdateCarrinhoItem = (index: number, field: keyof CarrinhoItem, value: any) => {
    setCarrinho(prev => {
        const newCarrinho = [...prev];
        const item = { ...newCarrinho[index] };
        (item[field] as any) = value;

        const quantidade = Number(item.quantidade) || 0;
        const valorUnitario = item.valor_unitario ? item.valor_unitario / 100 : 0;
        const desconto = item.desconto ? item.desconto / 100 : 0;
        item.valor_total = (quantidade * valorUnitario) - desconto;

        newCarrinho[index] = item;
        return newCarrinho;
    });
  }

  const handleRemoveFromCarrinho = (index: number) => {
    setCarrinho((prev) => prev.filter((_, i) => i !== index));
  };

  const handleConfirmar = () => {
    const itemsParaAdicionar: OrdemItem[] = carrinho.map(item => ({
        ...item,
        id: `new-${Date.now()}-${Math.random()}`,
        ordem_id: '',
        created_at: new Date().toISOString(),
    }));
    onAddItems(itemsParaAdicionar);
    onOpenChange(false);
  };
  
  const subtotalCarrinho = useMemo(() => 
    carrinho.reduce((acc, item) => acc + (item.valor_total || 0), 0),
  [carrinho]);

  const renderItemList = (items: (Produto[] | Servico[]), type: 'PRODUTO' | 'SERVICO') => {
    return (items as any[]).map(item => (
        <div 
            key={item.id} 
            className="flex items-center justify-between p-3 hover:bg-muted/50 rounded-md cursor-pointer transition-colors"
            onClick={() => handleSelectItem(item, type)}
        >
            <span className="flex-1 font-semibold pr-4">{type === 'PRODUTO' ? item.produto : item.servico}</span>
            <p className="font-medium text-green-400 text-right w-28">{(item.valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
        </div>
    ));
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col p-0">
        <DialogHeader className="p-4 border-b">
          <DialogTitle className="text-xl">Adicionar Produtos e Serviços</DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-12 gap-6 p-4 flex-grow overflow-hidden">
            {/* Coluna de Busca e Lista */}
            <div className="col-span-7 flex flex-col gap-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input
                        placeholder="Buscar por nome..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                    />
                </div>
                <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="servicos" className="data-[state=active]:border data-[state=active]:border-red-500 data-[state=active]:text-foreground hover:border hover:border-red-500/50 transition-all">Serviços</TabsTrigger>
                        <TabsTrigger value="produtos" className="data-[state=active]:border data-[state=active]:border-red-500 data-[state=active]:text-foreground hover:border hover:border-red-500/50 transition-all">Produtos</TabsTrigger>
                    </TabsList>
                    <ScrollArea className="h-[450px] mt-2 pr-4">
                        <TabsContent value="servicos">
                            {isLoadingServicos ? <p>Carregando...</p> : renderItemList(filteredServicos, 'SERVICO')}
                        </TabsContent>
                        <TabsContent value="produtos">
                             {isLoadingProdutos ? <p>Carregando...</p> : renderItemList(filteredProdutos, 'PRODUTO')}
                        </TabsContent>
                    </ScrollArea>
                </Tabs>
            </div>

            {/* Coluna do Carrinho */}
            <div className="col-span-5 flex flex-col">
                <div className="flex items-center gap-2 mb-3 border-b pb-3">
                    <ShoppingCart className="h-6 w-6 text-primary" />
                    <h3 className="text-lg font-semibold">Itens Selecionados</h3>
                </div>
                <ScrollArea className="flex-grow h-[450px] pr-4">
                    {carrinho.length === 0 ? (
                        <div className="text-center text-muted-foreground pt-20">O carrinho está vazio.</div>
                    ) : (
                        carrinho.map((item, index) => (
                            <div key={index} className="flex flex-col gap-2 p-3 rounded-lg bg-muted/30 mb-2">
                                <div className="flex justify-between items-start">
                                    <p className="font-semibold max-w-[90%]">{item.descricao}</p>
                                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleRemoveFromCarrinho(index)}>
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                                <div className="grid grid-cols-3 gap-2 items-center">
                                    <div>
                                        <label className="text-xs text-muted-foreground">Qtd</label>
                                        <Input type="number" value={item.quantidade} onChange={e => handleUpdateCarrinhoItem(index, 'quantidade', Number(e.target.value))} className="h-8"/>
                                    </div>
                                    <div>
                                        <label className="text-xs text-muted-foreground">Desconto</label>
                                        <CurrencyInput value={item.desconto} onValueChange={value => handleUpdateCarrinhoItem(index, 'desconto', value)} className="h-8"/>
                                    </div>
                                    <div className="text-right">
                                        <label className="text-xs text-muted-foreground">Total</label>
                                        <p className="font-bold text-green-400">{(item.valor_total || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </ScrollArea>
                 <div className="mt-4 pt-4 border-t flex justify-between items-center text-lg font-bold">
                    <span>Subtotal:</span>
                    <span className="text-orange-400">{subtotalCarrinho.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                </div>
            </div>
        </div>

        <DialogFooter className="p-4 border-t bg-muted/50 justify-between">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="border-primary/50 hover:border-red-500">Cancelar</Button>
          <Button onClick={handleConfirmar} disabled={carrinho.length === 0} variant="outline" className="border-primary/50 hover:border-red-500">
            Adicionar {carrinho.length > 0 ? `(${carrinho.length})` : ''} Itens à OS
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
