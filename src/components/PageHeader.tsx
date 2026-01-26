import { Card, CardContent } from "@/components/ui/card";
import { ReactNode } from 'react'

interface PageHeaderProps {
  icon: React.ElementType
  title: string
  description: string
  children?: ReactNode
}

export function PageHeader({
  icon: Icon,
  title,
  description,
  children,
}: PageHeaderProps) {
  return (
    <Card className="card-glass shadow-lg rounded-b-none">
      <CardContent className="p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
            <Icon className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{title}</h1>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
        </div>
        <div>{children}</div>
      </CardContent>
    </Card>
  )
}
