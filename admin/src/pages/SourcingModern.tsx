/**
 * Custom sourcing requests from the storefront.
 */

import * as React from "react"
import { ColumnDef } from "@tanstack/react-table"
import { Eye, ArrowUpDown, RefreshCw, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DataTable } from "@/components/ui/data-table"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ActionDropdown,
  ActionDropdownLabel,
  ActionDropdownItem,
  ActionDropdownSeparator,
} from "@/components/ui/action-dropdown"
import {
  useGetSourcingRequestsQuery,
  useUpdateSourcingRequestMutation,
  useDeleteSourcingRequestMutation,
} from "@/api/apiSlice"

interface SourcingRow {
  id: number
  customer_name: string
  phone: string
  item_name: string
  quantity?: string | null
  unit?: string | null
  notes?: string | null
  status: "pending" | "quoted" | "ordered" | "cancelled"
  image?: { url?: string; path?: string } | null
  order?: { id: number; code: string } | null
  created_at: string
}

const statusColor: Record<string, string> = {
  pending: "bg-amber-500/20 text-amber-300",
  quoted: "bg-blue-500/20 text-blue-300",
  ordered: "bg-emerald-500/20 text-emerald-300",
  cancelled: "bg-red-500/20 text-red-300",
}

export default function SourcingModern() {
  const [statusFilter, setStatusFilter] = React.useState("")
  const [viewing, setViewing] = React.useState<SourcingRow | null>(null)
  const [isRefreshing, setIsRefreshing] = React.useState(false)

  const { data, isLoading, refetch } = useGetSourcingRequestsQuery({
    per_page: 100,
    ...(statusFilter ? { status: statusFilter } : {}),
  })
  const [updateRequest] = useUpdateSourcingRequestMutation()
  const [deleteRequest] = useDeleteSourcingRequestMutation()

  const rows: SourcingRow[] = data?.data || []

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await refetch()
      toast.success("Sourcing requests refreshed")
    } catch {
      toast.error("Failed to refresh")
    } finally {
      setTimeout(() => setIsRefreshing(false), 400)
    }
  }

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await updateRequest({ id, status }).unwrap()
      toast.success("Status updated")
      refetch()
      if (viewing?.id === id) {
        setViewing({ ...viewing, status: status as SourcingRow["status"] })
      }
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to update status")
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this sourcing request?")) return
    try {
      await deleteRequest(id).unwrap()
      toast.success("Sourcing request deleted")
      setViewing(null)
      refetch()
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to delete")
    }
  }

  const columns: ColumnDef<SourcingRow>[] = [
    {
      accessorKey: "item_name",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Item <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div>
          <div className="font-medium text-foreground">{row.original.item_name}</div>
          <div className="text-xs text-muted-foreground">
            {[row.original.quantity, row.original.unit].filter(Boolean).join(" ") || "—"}
          </div>
        </div>
      ),
    },
    {
      accessorKey: "customer_name",
      header: "Customer",
      cell: ({ row }) => (
        <div>
          <div className="font-medium">{row.original.customer_name}</div>
          <div className="text-xs text-muted-foreground">{row.original.phone}</div>
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <Badge className={statusColor[row.original.status] || ""}>
          {row.original.status}
        </Badge>
      ),
    },
    {
      accessorKey: "order",
      header: "Order",
      cell: ({ row }) => row.original.order?.code || "—",
    },
    {
      accessorKey: "created_at",
      header: "Submitted",
      cell: ({ row }) => new Date(row.original.created_at).toLocaleString(),
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <ActionDropdown>
          <ActionDropdownLabel>Actions</ActionDropdownLabel>
          <ActionDropdownSeparator />
          <ActionDropdownItem onClick={() => setViewing(row.original)}>
            <Eye className="mr-2 h-4 w-4" /> View
          </ActionDropdownItem>
          <ActionDropdownItem onClick={() => handleStatusChange(row.original.id, "quoted")}>
            Mark quoted
          </ActionDropdownItem>
          <ActionDropdownItem onClick={() => handleStatusChange(row.original.id, "ordered")}>
            Mark ordered
          </ActionDropdownItem>
          <ActionDropdownItem onClick={() => handleDelete(row.original.id)}>
            <Trash2 className="mr-2 h-4 w-4" /> Delete
          </ActionDropdownItem>
        </ActionDropdown>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Sourcing Requests</h1>
          <p className="text-sm text-muted-foreground">
            Custom product requests submitted from the website
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-40"
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="quoted">Quoted</option>
            <option value="ordered">Ordered</option>
            <option value="cancelled">Cancelled</option>
          </Select>
          <Button variant="outline" onClick={handleRefresh} disabled={isRefreshing || isLoading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All requests</CardTitle>
          <CardDescription>Review, quote, and track custom sourcing</CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable columns={columns} data={rows} searchKey="item_name" searchPlaceholder="Search items…" />
        </CardContent>
      </Card>

      <Dialog open={!!viewing} onOpenChange={(open) => !open && setViewing(null)}>
        <DialogContent className="sm:max-w-[560px]">
          <DialogHeader>
            <DialogTitle>Sourcing request</DialogTitle>
            <DialogDescription>Details submitted by the customer</DialogDescription>
          </DialogHeader>
          {viewing && (
            <div className="space-y-4 py-2">
              {viewing.image?.url && (
                <img
                  src={viewing.image.url}
                  alt={viewing.item_name}
                  className="h-40 w-full rounded-lg object-cover"
                />
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Item</Label>
                  <p className="mt-1 font-medium text-white">{viewing.item_name}</p>
                </div>
                <div>
                  <Label className="text-xs">Qty / Unit</Label>
                  <p className="mt-1 font-medium text-white">
                    {[viewing.quantity, viewing.unit].filter(Boolean).join(" ") || "—"}
                  </p>
                </div>
                <div>
                  <Label className="text-xs">Customer</Label>
                  <p className="mt-1 font-medium text-white">{viewing.customer_name}</p>
                </div>
                <div>
                  <Label className="text-xs">Phone</Label>
                  <p className="mt-1 font-medium text-white">{viewing.phone}</p>
                </div>
              </div>
              {viewing.notes && (
                <div>
                  <Label className="text-xs">Notes</Label>
                  <p className="mt-1 rounded-lg border border-gray-700 bg-gray-800/30 p-2 text-sm text-gray-300">
                    {viewing.notes}
                  </p>
                </div>
              )}
              <div>
                <Label htmlFor="sourcing-status">Status</Label>
                <Select
                  id="sourcing-status"
                  value={viewing.status}
                  onChange={(e) => handleStatusChange(viewing.id, e.target.value)}
                  className="mt-1"
                >
                  <option value="pending">Pending</option>
                  <option value="quoted">Quoted</option>
                  <option value="ordered">Ordered</option>
                  <option value="cancelled">Cancelled</option>
                </Select>
              </div>
              {viewing.order?.code && (
                <p className="text-sm text-muted-foreground">Linked order: {viewing.order.code}</p>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewing(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
