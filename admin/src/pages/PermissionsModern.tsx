/**
 * Modern Permissions Management Page
 */

import * as React from "react"
import { ColumnDef } from "@tanstack/react-table"
import { Trash2, RefreshCw, Plus } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { DataTable } from "@/components/ui/data-table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { ActionDropdown, ActionDropdownLabel, ActionDropdownItem } from "@/components/ui/action-dropdown"
import { useGetPermissionsQuery, useCreatePermissionMutation, useDeletePermissionMutation } from "@/api/apiSlice"

// Common permission suggestions
const PERMISSION_SUGGESTIONS = [
  { module: "users", actions: ["view", "create", "edit", "delete"] },
  { module: "roles", actions: ["view", "create", "edit", "delete"] },
  { module: "orders", actions: ["view", "create", "edit", "delete", "export"] },
  { module: "menu", actions: ["view", "create", "edit", "delete"] },
  { module: "gallery", actions: ["view", "create", "edit", "delete"] },
  { module: "messages", actions: ["view", "reply", "delete"] },
  { module: "settings", actions: ["view", "edit"] },
]

export default function PermissionsModern() {
  const [isRefreshing, setIsRefreshing] = React.useState(false)
  const [page, setPage] = React.useState(1)
  const [perPage, setPerPage] = React.useState(50)
  const [search, setSearch] = React.useState("")
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false)
  const [selectedModule, setSelectedModule] = React.useState("")
  const [selectedAction, setSelectedAction] = React.useState("")

  const { data: permissionsData, isLoading, refetch } = useGetPermissionsQuery({ page, per_page: perPage, search })
  const [createPermission] = useCreatePermissionMutation()
  const [deletePermission] = useDeletePermissionMutation()

  const permissions = permissionsData?.data || []
  const meta = permissionsData?.meta || { current_page: 1, per_page: 10, total: 0 }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await refetch()
    setTimeout(() => {
      setIsRefreshing(false)
      toast.success("Permissions refreshed successfully")
    }, 500)
  }

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this permission?")) {
      try {
        await deletePermission(id).unwrap()
        toast.success("Permission deleted successfully")
      } catch (error) {
        toast.error("Failed to delete permission")
      }
    }
  }

  const handleSavePermission = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const data = {
      name: formData.get("name") as string,
      guard_name: formData.get("guard_name") as string || "api",
    }

    try {
      await createPermission(data).unwrap()
      toast.success("Permission created successfully")
      setIsAddModalOpen(false)
    } catch (error) {
      toast.error("Failed to create permission")
    }
  }

  const columns: ColumnDef<any>[] = [
    {
      id: "select",
      header: ({ table }) => <Checkbox checked={table.getIsAllPageRowsSelected()} onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)} />,
      cell: ({ row }) => <Checkbox checked={row.getIsSelected()} onCheckedChange={(v) => row.toggleSelected(!!v)} />,
    },
    {
      accessorKey: "name",
      header: "Permission Name",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0">
            <span className="text-gold text-sm font-bold">🔑</span>
          </div>
          <div>
            <div className="font-semibold text-foreground">{row.getValue("name")}</div>
            <div className="text-xs text-foreground opacity-50">
              {(row.getValue("name") as string).split('.')[0]} module
            </div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "guard_name",
      header: () => <span className="hidden sm:inline">Guard</span>,
      cell: ({ row }) => <Badge variant="outline" className="hidden sm:inline-flex">{row.getValue("guard_name")}</Badge>,
    },
    {
      accessorKey: "created_at",
      header: () => <span className="hidden md:inline">Created</span>,
      cell: ({ row }) => <div className="text-foreground opacity-70 text-sm hidden md:table-cell">{new Date(row.getValue("created_at")).toLocaleDateString()}</div>,
    },
    {
      id: "actions",
      header: () => <div className="text-right pr-4">Actions</div>,
      cell: ({ row }) => {
        const permission = row.original

        return (
          <div className="pr-4 flex justify-end">
            <ActionDropdown align="right">
              <ActionDropdownLabel>Actions</ActionDropdownLabel>
              
              <ActionDropdownItem onClick={() => handleDelete(permission.id)} className="text-red-400">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </ActionDropdownItem>
            </ActionDropdown>
          </div>
        )
      },
    },
  ]

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 w-full max-w-full overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Permissions</h1>
          <p className="text-sm text-foreground opacity-70 mt-1">Manage system permissions</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Button onClick={handleRefresh} variant="outline" size="sm" disabled={isRefreshing} className="w-full sm:w-auto">
            <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Button onClick={() => setIsAddModalOpen(true)} variant="transparent" size="sm" className="w-full sm:w-auto">
            <Plus className="h-4 w-4 mr-2" />
            Add Permission
          </Button>
        </div>
      </div>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-foreground">All Permissions</CardTitle>
          <CardDescription className="text-foreground opacity-70">
            View and manage system permissions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={permissions}
            isLoading={isLoading}
            pageCount={Math.ceil(meta.total / meta.per_page)}
            pageIndex={page - 1}
            pageSize={perPage}
            onPageChange={(newPage) => setPage(newPage + 1)}
            onPageSizeChange={setPerPage}
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search permissions..."
          />
        </CardContent>
      </Card>

      {/* Add Permission Modal */}
      <Dialog open={isAddModalOpen} onOpenChange={(open) => { setIsAddModalOpen(open); if (!open) { setSelectedModule(""); setSelectedAction(""); } }}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Permission</DialogTitle>
            <DialogDescription>Fill in the permission details below</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSavePermission}>
            <div className="space-y-5 py-4">
              {/* Permission Information */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Permission Information</h3>
                
                <div>
                  <Label htmlFor="name">Permission Name *</Label>
                  <Input 
                    id="name" 
                    name="name" 
                    placeholder="e.g. users.view, orders.edit" 
                    value={selectedModule && selectedAction ? `${selectedModule}.${selectedAction}` : undefined}
                    onChange={(e) => { setSelectedModule(""); setSelectedAction(""); }}
                    required 
                  />
                </div>
              </div>

              {/* Quick Suggestions */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Quick Add Suggestions</h3>
                <div className="space-y-3">
                  {PERMISSION_SUGGESTIONS.map((suggestion) => (
                    <div key={suggestion.module} className="space-y-2">
                      <div className="text-xs font-semibold text-gold uppercase">{suggestion.module}</div>
                      <div className="flex flex-wrap gap-2">
                        {suggestion.actions.map((action) => (
                          <button
                            key={`${suggestion.module}.${action}`}
                            type="button"
                            onClick={() => {
                              setSelectedModule(suggestion.module);
                              setSelectedAction(action);
                              const input = document.getElementById('name') as HTMLInputElement;
                              if (input) input.value = `${suggestion.module}.${action}`;
                            }}
                            className="px-3 py-1 text-xs rounded-md bg-gray-700 hover:bg-gold text-white transition-colors"
                          >
                            {action}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Guard Name */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Advanced Settings</h3>
                <div>
                  <Label htmlFor="guard_name">Guard Name</Label>
                  <Input id="guard_name" name="guard_name" defaultValue="api" placeholder="api" />
                </div>
              </div>
            </div>
            
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => { setIsAddModalOpen(false); setSelectedModule(""); setSelectedAction(""); }}>Cancel</Button>
              <Button type="submit" variant="transparent">Create Permission</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

