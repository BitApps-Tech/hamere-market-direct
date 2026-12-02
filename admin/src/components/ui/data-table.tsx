import * as React from "react"
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { ChevronDown, ChevronUp, ChevronsUpDown, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  searchKey?: string
  searchPlaceholder?: string
  onRowClick?: (row: TData) => void
  // Server-side props
  isLoading?: boolean
  pageCount?: number
  pageIndex?: number
  pageSize?: number
  onPageChange?: (pageIndex: number) => void
  onPageSizeChange?: (pageSize: number) => void
  searchValue?: string
  onSearchChange?: (value: string) => void
  /** Renders in the toolbar after search and before the Columns control (e.g. category filter). */
  toolbarActions?: React.ReactNode
}

export function DataTable<TData, TValue>({
  columns,
  data,
  searchKey,
  searchPlaceholder = "Search...",
  onRowClick,
  isLoading = false,
  pageCount,
  pageIndex,
  pageSize,
  onPageChange,
  onPageSizeChange,
  searchValue,
  onSearchChange,
  toolbarActions,
}: DataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = React.useState({})
  const [isColumnMenuOpen, setIsColumnMenuOpen] = React.useState(false)

  const toolbarMenuTriggerClass =
    "w-full sm:w-[12rem] inline-flex items-center justify-between gap-2 font-normal"
  
  // Server-side mode when these props are provided
  const isServerSide = pageCount !== undefined && pageIndex !== undefined

  const table = useReactTable({
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  })

  return (
    <div className="w-full space-y-4 overflow-x-hidden">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 w-full">
        {/* Search */}
        {(searchKey || onSearchChange) && (
          <div className="relative w-full sm:max-w-sm sm:flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground opacity-50" />
            <Input
              placeholder={searchPlaceholder}
              value={onSearchChange ? (searchValue ?? "") : ((table.getColumn(searchKey!)?.getFilterValue() as string) ?? "")}
              onChange={(event) => {
                if (onSearchChange) {
                  onSearchChange(event.target.value)
                } else if (searchKey) {
                  table.getColumn(searchKey)?.setFilterValue(event.target.value)
                }
              }}
              className="pl-9 w-full"
            />
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto sm:ml-auto sm:justify-end">
          {toolbarActions}
          {/* Column Visibility */}
          <div className="relative shrink-0 w-full sm:w-auto">
            <Button
              variant="outline"
              className={toolbarMenuTriggerClass}
              onClick={() => setIsColumnMenuOpen(!isColumnMenuOpen)}
            >
              <span className="truncate text-left min-w-0">Columns</span>
              <ChevronDown className="h-4 w-4 shrink-0" />
            </Button>
          
          {isColumnMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsColumnMenuOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-48 bg-[#2D3748] dark:bg-[#2D3748] border border-border rounded-md shadow-xl z-50 opacity-100">
                <div className="p-1 max-h-64 overflow-y-auto">
                  {table
                    .getAllColumns()
                    .filter((column) => column.getCanHide())
                    .map((column) => {
                      return (
                        <div
                          key={column.id}
                          className="relative flex cursor-pointer select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm hover:bg-accent hover:text-accent-foreground capitalize"
                          onClick={() => column.toggleVisibility(!column.getIsVisible())}
                        >
                          {column.getIsVisible() && (
                            <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center text-foreground">
                              ✓
                            </span>
                          )}
                          <span className="text-foreground">{column.id.replace(/_/g, ' ')}</span>
                        </div>
                      )
                    })}
                </div>
              </div>
            </>
          )}
          </div>
        </div>
      </div>

      {/* Table - Mobile Responsive */}
      <div className="rounded-md border w-full relative">
        <div className="overflow-x-auto w-full" style={{ overflowY: 'visible' }}>
          <Table className="w-full min-w-[800px]" style={{ tableLayout: 'auto' }}>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder ? null : (
                        <div
                          {...{
                            className: header.column.getCanSort()
                              ? "cursor-pointer select-none flex items-center gap-2"
                              : "",
                            onClick: header.column.getToggleSortingHandler(),
                          }}
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                          {header.column.getCanSort() && (
                            <span className="ml-auto">
                              {{
                                asc: <ChevronUp className="h-4 w-4" />,
                                desc: <ChevronDown className="h-4 w-4" />,
                              }[header.column.getIsSorted() as string] ?? (
                                <ChevronsUpDown className="h-4 w-4" />
                              )}
                            </span>
                          )}
                        </div>
                      )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-40 text-center">
                  <div className="flex flex-col items-center justify-center gap-3">
                    <div className="relative">
                      <img
                        src="/logo.png"
                        alt="Loading"
                        className="w-12 h-12 object-contain animate-spin"
                        style={{ animationDuration: '2s' }}
                        onError={(e) => {
                          const img = e.currentTarget as HTMLImageElement;
                          img.style.display = 'none';
                          const fallback = img.nextElementSibling;
                          if (fallback) (fallback as HTMLElement).classList.remove('hidden');
                        }}
                      />
                      {/* Fallback spinner if logo fails to load */}
                      <div className="w-12 h-12 border-4 border-gray-700 border-t-gold rounded-full animate-spin hidden"></div>
                    </div>
                    <div className="text-center">
                      <p className="text-white font-medium">Loading data...</p>
                      <p className="text-gray-400 text-xs mt-0.5">Please wait</p>
                    </div>
                  </div>
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className={cn(
                    onRowClick && "cursor-pointer"
                  )}
                  onClick={() => onRowClick?.(row.original)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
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
                  className="h-32 text-center"
                >
                  <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                    <div className="text-4xl opacity-20">📋</div>
                    <div className="text-foreground opacity-60">No results found</div>
                    <div className="text-sm opacity-50">Try adjusting your search or filters</div>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
          </Table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-2">
        <div className="text-sm text-foreground opacity-70 text-center sm:text-left">
          {table.getFilteredSelectedRowModel().rows.length} of{" "}
          {isServerSide ? data.length : table.getFilteredRowModel().rows.length} row(s) selected.
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-2">
          {!isServerSide && (
            <div className="text-sm text-foreground opacity-70 hidden md:inline">
              Page {table.getState().pagination.pageIndex + 1} of{" "}
              {table.getPageCount()}
            </div>
          )}
          {isServerSide && pageCount !== undefined && pageIndex !== undefined && (
            <div className="text-sm text-foreground opacity-70 hidden md:inline">
              Page {pageIndex + 1} of {pageCount}
            </div>
          )}
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (isServerSide && onPageChange && pageIndex !== undefined) {
                  onPageChange(pageIndex - 1)
                } else {
                  table.previousPage()
                }
              }}
              disabled={isServerSide ? (pageIndex ?? 0) === 0 : !table.getCanPreviousPage()}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (isServerSide && onPageChange && pageIndex !== undefined) {
                  onPageChange(pageIndex + 1)
                } else {
                  table.nextPage()
                }
              }}
              disabled={isServerSide ? ((pageIndex ?? 0) + 1 >= (pageCount ?? 1)) : !table.getCanNextPage()}
            >
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

