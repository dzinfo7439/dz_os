
import {
  Home,
  LayoutDashboard,
  FileText,
  ClipboardList,
  LogOut,
  FolderOpen,
  BarChart3,
  Settings,
  DollarSign,
  Sun,
  Moon,
  Maximize,
  Minimize,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useLocation, Link } from "react-router-dom";
import { useTheme } from "next-themes";
import { useState, useEffect } from "react";

export function AppSidebar() {
  const location = useLocation();
  const { theme, setTheme } = useTheme();
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleLogout = () => {
    // Lógica de logout aqui
    console.log("Logout a ser implementado");
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  const isActiveRoute = (path: string) => location.pathname === path;

  const buttonClassName = (path: string) =>
    `text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-all duration-300 rounded-xl border border-transparent hover:border-primary/20 hover:shadow-lg group ${
      isActiveRoute(path)
        ? 'bg-gradient-to-r from-primary/20 to-purple-500/20 border-primary/30 shadow-cyber'
        : ''
    }`;

  return (
    <Sidebar className="border-r border-sidebar-border bg-gradient-to-b from-sidebar-background to-sidebar-background/95 backdrop-blur-xl">
      <SidebarContent className="bg-transparent">
        <SidebarGroup>
          <div className="px-6 py-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg">
                <ClipboardList className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-sidebar-foreground text-lg font-bold bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
                  OS Pro
                </h2>
                <p className="text-sidebar-foreground/60 text-xs">Futuristic Edition</p>
              </div>
            </div>
          </div>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-2 px-4">
              <SidebarMenuItem>
                <SidebarMenuButton asChild className={buttonClassName('/')}>
                  <Link to="/" className="flex items-center gap-3 w-full text-left h-12">
                    <Home size={20} className="group-hover:text-primary transition-colors" />
                    <span className="font-medium">Início</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <SidebarMenuButton asChild className={buttonClassName('/dashboard')}>
                  <Link to="/dashboard" className="flex items-center gap-3 w-full text-left h-12">
                    <LayoutDashboard size={20} className="group-hover:text-primary transition-colors" />
                    <span className="font-medium">Dashboard</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <SidebarMenuButton asChild className={buttonClassName('/ordens-servico')}>
                  <Link to="/ordens-servico" className="flex items-center gap-3 w-full text-left h-12">
                    <ClipboardList size={20} className="group-hover:text-primary transition-colors" />
                    <span className="font-medium">Ordens de Serviço</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <SidebarMenuButton asChild className={buttonClassName('/gastos')}>
                  <Link to="/gastos" className="flex items-center gap-3 w-full text-left h-12">
                    <DollarSign size={20} className="group-hover:text-primary transition-colors" />
                    <span className="font-medium">Gastos</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              
              <SidebarMenuItem>
                <SidebarMenuButton asChild className={buttonClassName('/cadastros')}>
                  <Link to="/cadastros" className="flex items-center gap-3 w-full text-left h-12">
                    <FolderOpen size={20} className="group-hover:text-primary transition-colors" />
                    <span className="font-medium">Cadastros</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <SidebarMenuButton asChild className={buttonClassName('/relatorios')}>
                  <Link to="/relatorios" className="flex items-center gap-3 w-full text-left h-12">
                    <BarChart3 size={20} className="group-hover:text-primary transition-colors" />
                    <span className="font-medium">Relatórios</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              
              <SidebarMenuItem>
                <SidebarMenuButton asChild className={buttonClassName('/pendentes')}>
                  <Link to="/pendentes" className="flex items-center gap-3 w-full text-left h-12">
                    <FileText size={20} className="group-hover:text-primary transition-colors" />
                    <span className="font-medium">Pendentes</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <SidebarMenuButton asChild className={buttonClassName('/configuracoes')}>
                  <Link to="/configuracoes" className="flex items-center gap-3 w-full text-left h-12">
                    <Settings size={20} className="group-hover:text-primary transition-colors" />
                    <span className="font-medium">Configurações</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>

            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="bg-transparent border-t border-sidebar-border/50 p-4 space-y-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={toggleTheme} className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-all duration-300 rounded-xl border border-transparent hover:border-primary/20 hover:shadow-lg group h-12">
              {theme === 'dark' ? <Sun size={20} className="group-hover:text-yellow-400 transition-colors" /> : <Moon size={20} className="group-hover:text-blue-400 transition-colors" />}
              <span className="font-medium">{theme === 'dark' ? 'Modo Claro' : 'Modo Escuro'}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={toggleFullscreen} className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-all duration-300 rounded-xl border border-transparent hover:border-primary/20 hover:shadow-lg group h-12">
              {isFullscreen ? <Minimize size={20} className="group-hover:text-green-400 transition-colors" /> : <Maximize size={20} className="group-hover:text-green-400 transition-colors" />}
              <span className="font-medium">{isFullscreen ? 'Minimizar' : 'Tela Cheia'}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={handleLogout} className="text-sidebar-foreground hover:bg-destructive/20 hover:text-destructive transition-all duration-300 rounded-xl border border-transparent hover:border-destructive/20 hover:shadow-lg group h-12">
              <LogOut size={20} className="group-hover:text-destructive transition-colors" />
              <span className="font-medium">Sair</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
