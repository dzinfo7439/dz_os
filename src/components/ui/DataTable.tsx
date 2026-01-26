import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel, // Importar
  type ColumnDef,
} from "@tanstack/react-table";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TableSkeleton } from "@/components/skeletons/TableSkeleton";
import { cn } from "@/lib/utils";

// Definir a interface para as props de paginação
interface DataTablePaginationProps {
  pageIndex: number;
  pageSize: number;
  totalRows: number;
}

interface DataTableProps<TData> {
  columns: ColumnDef<TData>[];
  data: TData[];
  isLoading?: boolean;
  emptyState?: React.ReactNode;
  pagination?: DataTablePaginationProps; // Usar a nova interface
  onPageChange?: (pagination: { pageIndex: number; pageSize: number }) => void;
  minRows?: number;
  className?: string;
}

const ROW_HEIGHT_PX = 57;

export function DataTable<TData>({
  columns,
  data,
  isLoading = false,
  emptyState,
  pagination,
  onPageChange,
  minRows = 5,
  className,
}: DataTableProps<TData>) {

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(), // Habilitar paginação
    manualPagination: pagination !== undefined, // Paginação manual se `pagination` for fornecido
    initialState: {
      pagination: {
        pageIndex: pagination?.pageIndex ?? 0,
        pageSize: pagination?.pageSize ?? 10,
      },
    },
    onPaginationChange: (updater) => {
      if (typeof updater === "function" && onPageChange) {
        const newPagination = updater(table.getState().pagination);
        onPageChange(newPagination);
      }
    },
    rowCount: pagination?.totalRows,
  });

  const renderPagination = () => {
    if (!table.getCanNextPage() && !table.getCanPreviousPage()) return null;

    return (
      <div className="bg-background px-2 py-1 border-t border-border rounded-b-lg flex items-center justify-between mt-auto">
        <span className="text-sm text-muted-foreground pl-2">
          Página{" "}
          {table.getState().pagination.pageIndex + 1} de {table.getPageCount()}
        </span>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            className="h-8 w-8 p-0"
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            className="h-8 w-8 p-0"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            className="h-8 w-8 p-0"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            className="h-8 w-8 p-0"
            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
            disabled={!table.getCanNextPage()}
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  };

  const minBodyHeight = minRows * ROW_HEIGHT_PX;

  return (
    <div className={cn("card-glass rounded-lg flex flex-col overflow-hidden", className)}>
      <div className="overflow-y-auto">
        <Table>
          <TableHeader className="bg-background sticky top-0 z-10">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                key={headerGroup.id}
                className="border-border hover:bg-zinc-900/40"
              >
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className={cn(header.column.columnDef.headerClassName as string)}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody style={{ minHeight: `${minBodyHeight}px` }} className="align-top">
            {isLoading ? (
              <TableSkeleton columns={columns.length} rows={minRows} />
            ) : table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className="border-border hover:bg-zinc-900/40"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      style={{ height: `${ROW_HEIGHT_PX}px` }}
                      className={cn(
                        cell.column.columnDef.cellClassName as string
                      )}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  style={{ height: `${minBodyHeight}px` }}
                  className="text-center"
                >
                  {emptyState ?? "Nenhum resultado."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      
      {renderPagination()}
    </div>
  );
}
