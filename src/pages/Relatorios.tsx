import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import {
  BarChart3,
  Users,
  ShoppingCart,
  FolderOpen,
  DollarSign,
  BarChartHorizontal,
  TrendingUp
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/PageHeader";

const reportItems = [
  { href: "/relatorio-geral", icon: BarChart3, title: "OS Geral", description: "Análise detalhada de Ordens de Serviço" },
  { href: "/relatorio-clientes", icon: Users, title: "Clientes", description: "Histórico e atividade dos clientes" },
  { href: "/relatorio-vendas", icon: ShoppingCart, title: "Vendas", description: "Análise anual de vendas e IR" },
  { href: "/relatorio-financeiro", icon: DollarSign, title: "Financeiro", description: "Receitas, despesas e lucros" },
  { href: "/relatorio-servicos-populares", icon: BarChartHorizontal, title: "Serviços Populares", description: "Quais serviços são mais requisitados" },
  { href: "/relatorio-produtos-populares", icon: TrendingUp, title: "Produtos Populares", description: "Quais produtos têm maior saída" },
];

export default function Relatorios() {
  return (
    <div className="flex flex-col h-full gap-4">
      <PageHeader 
        title="Relatórios" 
        description="Analise os dados e gere insights para o seu negócio"
        icon={FolderOpen}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {reportItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link to={item.href} key={item.href}>
              <Card className={cn(
                "card-glass h-full cursor-pointer border border-primary/30",
                "transition-colors duration-300 ease-in-out",
                "hover:border-destructive"
              )}>
                <CardContent className="p-6 flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center mb-4 border border-primary/30">
                    <Icon className="w-8 h-8 text-primary" />
                  </div>
                  <h2 className="text-lg font-bold text-foreground">{item.title}</h2>
                  <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
