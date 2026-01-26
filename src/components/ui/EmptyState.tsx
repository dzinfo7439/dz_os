
import { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  children?: React.ReactNode; // Para adicionar botões de ação, se necessário
}

export function EmptyState({ icon: Icon, title, description, children }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-4 text-center p-8 bg-background/50 rounded-xl border-2 border-dashed border-border/50">
      {Icon && <Icon className="h-16 w-16 text-muted-foreground/40" strokeWidth={1.5} />}
      <h3 className="text-2xl font-bold text-foreground/80 tracking-tight">{title}</h3>
      <p className="text-base text-muted-foreground max-w-md mx-auto">{description}</p>
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
