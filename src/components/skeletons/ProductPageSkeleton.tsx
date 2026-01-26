
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/PageHeader";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Package, Plus, Search } from "lucide-react";

const SkeletonLoader = () => (
    <div className="w-full h-full bg-muted/50 rounded-md animate-pulse"></div>
  );

export function ProductPageSkeleton() {
  return (
    <div className="flex flex-col gap-6 animate-pulse">
        {/* Cabeçalho e Filtros */}
        <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm pb-6 space-y-6">
            <PageHeader
                title="Produtos"
                subtitle="Gerencie o catálogo de produtos"
                icon={Package}
            >
                <div className="h-10 w-36 rounded-md bg-muted/50"></div>
            </PageHeader>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground/50" />
                    <div className="h-10 w-full rounded-md pl-10 bg-muted/50"></div>
                </div>
                <Card className="card-glass"><CardContent className="p-4 space-y-2"><div className="h-7 w-1/3 rounded bg-muted/50"></div><div className="h-4 w-2/3 rounded bg-muted/50"></div></CardContent></Card>
                <Card className="card-glass"><CardContent className="p-4 space-y-2"><div className="h-7 w-1/3 rounded bg-muted/50"></div><div className="h-4 w-2/3 rounded bg-muted/50"></div></CardContent></Card>
            </div>
        </div>

        {/* Tabela */}
        <Card className="card-glass flex-grow flex flex-col">
            <CardContent className="p-0 flex-grow">
                <div className="overflow-y-auto h-full">
                    <Table className="table-fixed w-full">
                        <TableHeader className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm">
                        <TableRow className="border-border/50 bg-muted/30">
                            <TableHead><div className="h-5 w-3/4 rounded bg-muted/50"></div></TableHead>
                            <TableHead className="w-48"><div className="h-5 w-3/4 rounded bg-muted/50"></div></TableHead>
                            <TableHead className="w-40 text-right"><div className="h-5 w-1/2 ml-auto rounded bg-muted/50"></div></TableHead>
                            <TableHead className="w-40 text-center"><div className="h-5 w-1/2 mx-auto rounded bg-muted/50"></div></TableHead>
                            <TableHead className="w-32 text-center"><div className="h-5 w-1/2 mx-auto rounded bg-muted/50"></div></TableHead>
                        </TableRow>
                        </TableHeader>
                        <TableBody>
                        {Array.from({ length: 8 }).map((_, i) => (
                            <TableRow key={i} className="hover:bg-accent/50">
                            <TableCell><div className="h-5 w-full rounded bg-muted/50"></div></TableCell>
                            <TableCell><div className="h-5 w-full rounded bg-muted/50"></div></TableCell>
                            <TableCell><div className="h-5 w-full rounded bg-muted/50"></div></TableCell>
                            <TableCell><div className="h-5 w-full rounded bg-muted/50"></div></TableCell>
                            <TableCell><div className="flex gap-2 justify-center"><div className="h-8 w-8 rounded bg-muted/50"></div><div className="h-8 w-8 rounded bg-muted/50"></div></div></TableCell>
                            </TableRow>
                        ))}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    </div>
  );
}
