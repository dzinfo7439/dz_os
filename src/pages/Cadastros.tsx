import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import {
  Users,
  Settings,
  Package,
  Tag,
  Wrench,
  FileText,
  FolderOpen
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/PageHeader";

const registrationItems = [
  { href: "/clientes", icon: Users, title: "Clientes", description: "Gerencie seus clientes" },
  { href: "/servicos", icon: Settings, title: "Serviços", description: "Cadastre tipos de serviços" },
  { href: "/produtos", icon: Package, title: "Produtos", description: "Controle seu estoque de peças" },
  { href: "/marcas", icon: Tag, title: "Marcas", description: "Gerencie as marcas de equipamentos" },
  { href: "/tipos-equipamentos", icon: Wrench, title: "Tipos de Equipamentos", description: "Cadastre os tipos de aparelho" },
  { href: "/status-os", icon: FileText, title: "Status OS", description: "Defina os status das ordens" },
];

export default function Cadastros() {
  return (
    <div className="flex flex-col h-full gap-4">
      <PageHeader 
        title="Cadastros" 
        description="Gerencie os dados mestres do sistema"
        icon={FolderOpen}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {registrationItems.map((item) => {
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
