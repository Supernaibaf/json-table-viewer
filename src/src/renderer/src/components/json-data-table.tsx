import { useMemo, useState } from "react";
import { Select } from "@base-ui/react/select";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ColumnFiltersState,
  type FilterFn,
  type SortingState,
} from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { compareCells, formatCell, type JsonCell, type JsonRow, type JsonTableData } from "@/lib/json-table";

const includesText: FilterFn<JsonRow> = (row, columnId, filter: string) =>
  formatCell(row.getValue<JsonCell | undefined>(columnId)).toLowerCase().includes(filter.toLowerCase());

const pageSizes = [25, 50, 100].map((size) => ({ label: String(size), value: size }));

export function JsonDataTable({ data }: { data: JsonTableData }) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const columns = useMemo<ColumnDef<JsonRow>[]>(
    () =>
      data.columns.map(({ id, label }) => ({
        id,
        header: label,
        accessorFn: (row) => row[id],
        cell: ({ getValue }) => formatCell(getValue<JsonCell | undefined>()),
        sortingFn: (left, right, columnId) =>
          compareCells(left.getValue<JsonCell | undefined>(columnId), right.getValue<JsonCell | undefined>(columnId)),
        sortDescFirst: false,
        sortUndefined: "last",
        filterFn: includesText,
        enableGlobalFilter: true,
      })),
    [data.columns],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- This app does not use React Compiler.
  const table = useReactTable({
    data: data.rows,
    columns,
    state: { sorting, columnFilters, globalFilter },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: includesText,
    // JSON columns can start with null, booleans, or missing values.
    getColumnCanGlobalFilter: () => true,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 25 } },
  });

  const filteredCount = table.getFilteredRowModel().rows.length;
  const pageCount = Math.max(1, table.getPageCount());
  const hasChanges = sorting.length > 0 || columnFilters.length > 0 || globalFilter !== "";

  return (
    <div className="flex h-full min-h-0 min-w-0 flex-col gap-4">
      <div className="flex shrink-0 flex-wrap items-center gap-3">
        <Input
          aria-label="Search all columns"
          placeholder="Search all columns..."
          className="max-w-sm focus-visible:ring-inset"
          value={globalFilter}
          onChange={(event) => setGlobalFilter(event.target.value)}
        />
        <Button
          variant="outline"
          className="focus-visible:ring-inset"
          disabled={!hasChanges}
          onClick={() => {
            setSorting([]);
            setColumnFilters([]);
            setGlobalFilter("");
            table.setPageIndex(0);
          }}
        >
          Reset table
        </Button>
      </div>

      {data.columns.length === 0 ? (
        <p className="min-h-0 flex-1 overflow-auto rounded-lg border p-8 text-center text-muted-foreground">
          This JSON document has no rows.
        </p>
      ) : (
        <div className="min-h-0 min-w-0 flex-1 overflow-hidden rounded-lg border bg-card">
          <Table aria-label="JSON data" containerClassName="h-full overflow-auto">
            <TableHeader className="sticky top-0 z-10 bg-secondary shadow-sm">
              {table.getHeaderGroups().map((group) => (
                <TableRow key={group.id}>
                  {group.headers.map((header) => {
                    const sort = header.column.getIsSorted();
                    const isFiltered = header.column.getIsFiltered();
                    return (
                      <TableHead
                        key={header.id}
                        aria-sort={sort === "asc" ? "ascending" : sort === "desc" ? "descending" : "none"}
                        className="min-w-40 py-2"
                      >
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={header.column.getToggleSortingHandler()}
                            aria-label={`Sort ${header.column.columnDef.header}`}
                          >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            <span aria-hidden="true">
                              {sort === "asc" ? "\u2191" : sort === "desc" ? "\u2193" : "\u2195"}
                            </span>
                          </Button>
                          <Popover>
                            <PopoverTrigger
                              render={
                                <Button
                                  variant={isFiltered ? "secondary" : "ghost"}
                                  size="icon-sm"
                                  className="relative"
                                  aria-label={`Filter ${header.column.columnDef.header}${isFiltered ? " (active)" : ""}`}
                                >
                                  <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                  >
                                    <path d="M4 4h16l-6 7v7l-4 2v-9z" />
                                  </svg>
                                  {isFiltered && (
                                    <span
                                      aria-hidden="true"
                                      className="absolute right-0 top-0 size-2 rounded-full bg-primary"
                                    />
                                  )}
                                </Button>
                              }
                            />
                            <PopoverContent align="start" className="max-w-[calc(100vw-2rem)]">
                              <PopoverTitle>Filter {String(header.column.columnDef.header)}</PopoverTitle>
                              <Input
                                aria-label={`Filter ${header.column.columnDef.header}`}
                                placeholder="Filter..."
                                value={String(header.column.getFilterValue() ?? "")}
                                onChange={(event) => header.column.setFilterValue(event.target.value)}
                              />
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={!isFiltered}
                                onClick={() => header.column.setFilterValue("")}
                              >
                                Clear filter
                              </Button>
                            </PopoverContent>
                          </Popover>
                        </div>
                      </TableHead>
                    );
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                    No rows match your filters.
                  </TableCell>
                </TableRow>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className="whitespace-pre">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 text-sm">
        <p role="status" className="text-muted-foreground">
          {filteredCount} of {data.rows.length} rows
        </p>
        <div className="flex items-center gap-2">
          <span>Rows per page</span>
          <Select.Root
            items={pageSizes}
            value={table.getState().pagination.pageSize}
            onValueChange={(size) => {
              if (size === null) return;
              table.setPageSize(size);
              table.setPageIndex(0);
            }}
          >
            <Select.Trigger
              aria-label="Rows per page"
              className="flex h-8 min-w-20 items-center justify-between gap-3 rounded-md border border-input bg-card px-3 text-sm shadow-xs outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            >
              <Select.Value />
              <Select.Icon>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-4 text-muted-foreground"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </Select.Icon>
            </Select.Trigger>
            <Select.Portal>
              <Select.Positioner side="top" sideOffset={4} align="start" alignItemWithTrigger={false} className="z-50">
                <Select.Popup className="min-w-[var(--anchor-width)] rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none">
                  <Select.List>
                    {pageSizes.map(({ value, label }) => (
                      <Select.Item
                        key={value}
                        value={value}
                        className="flex cursor-default items-center justify-between gap-4 rounded-md px-2 py-1.5 text-sm outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground"
                      >
                        <Select.ItemText>{label}</Select.ItemText>
                        <Select.ItemIndicator>
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="size-4 text-primary"
                            aria-hidden="true"
                          >
                            <path d="m5 12 4 4L19 6" />
                          </svg>
                        </Select.ItemIndicator>
                      </Select.Item>
                    ))}
                  </Select.List>
                </Select.Popup>
              </Select.Positioner>
            </Select.Portal>
          </Select.Root>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            className="focus-visible:ring-inset"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            Previous
          </Button>
          <span>
            Page {table.getState().pagination.pageIndex + 1} of {pageCount}
          </span>
          <Button
            variant="outline"
            size="sm"
            className="focus-visible:ring-inset"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
