
import { LucideIcon, AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "./button";

interface ErrorStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  onRetry?: () => void;
}

export function ErrorState({
  icon: Icon = AlertTriangle,
  title = "Ocorreu um Erro",
  description = "Não foi possível carregar os dados. Verifique sua conexão e tente novamente.",
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 text-center p-8 bg-background/50 rounded-xl border-2 border-dashed border-destructive/40">
      <Icon className="h-16 w-16 text-destructive/80" strokeWidth={1.5} />
      <h3 className="text-2xl font-bold text-destructive tracking-tight">{title}</h3>
      <p className="text-base text-muted-foreground max-w-md mx-auto">{description}</p>
      {onRetry && (
        <Button
          variant="destructive"
          onClick={onRetry}
          className="mt-4 shadow-lg shadow-destructive/20 transform hover:-translate-y-1 transition-all duration-300"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Tentar Novamente
        </Button>
      )}
    </div>
  );
}
