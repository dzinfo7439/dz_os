import { ReactNode } from "react";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <SidebarProvider>
      <div className="h-screen flex w-full bg-gradient-to-br from-background via-background to-muted/30">
        <AppSidebar />
        
        <main className="flex-1 flex flex-col overflow-y-auto p-4">
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
