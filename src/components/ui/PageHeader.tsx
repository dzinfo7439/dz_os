
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import React, { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  description: string;
  icon: React.ElementType | ReactNode;
  children?: ReactNode;
  showBackButton?: boolean;
  onBackButtonClick?: () => void;
  className?: string;
}

export function PageHeader({ title, description, icon: Icon, children, showBackButton = false, onBackButtonClick, className }: PageHeaderProps) {
  
  const renderIcon = () => {
    if (React.isValidElement(Icon)) {
      return Icon;
    }
    if (typeof Icon === 'function' || (typeof Icon === 'object' && Icon !== null && 'render' in Icon)) {
      const IconComponent = Icon as React.ElementType;
      return <IconComponent className="w-6 h-6 text-primary" />;
    }
    return null;
  };

  return (
    <Card className={cn("card-glass rounded-t-lg rounded-b-none shadow-lg flex-shrink-0", className)}>
      <CardContent className="p-4 flex justify-between items-center">
        <div className="flex items-center gap-4">
          {showBackButton && (
            <Button variant="ghost" size="icon" onClick={onBackButtonClick} className="mr-2 h-10 w-10">
              <ArrowLeft className="h-6 w-6" />
            </Button>
          )}
          
          <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
            {renderIcon()}
          </div>

          <div>
            <h1 className="text-2xl font-bold text-foreground">{title}</h1>
            <p className="text-muted-foreground">{description}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {children}
        </div>
      </CardContent>
    </Card>
  );
}
