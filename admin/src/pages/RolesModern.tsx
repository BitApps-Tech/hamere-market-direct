/**
 * Modern Roles Management Page
 */

import * as React from "react"
import { ColumnDef } from "@tanstack/react-table"
import { Eye, Edit, Trash2, RefreshCw, Plus, Shield, Key } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { DataTable } from "@/components/ui/data-table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ActionDropdown, ActionDropdownLabel, ActionDropdownItem, ActionDropdownSeparator } from "@/components/ui/action-dropdown"
import { useGetRolesQuery, useCreateRoleMutation, useUpdateRoleMutation, useDeleteRoleMutation, useSyncRolePermissionsMutation, useGetPermissionsQuery } from "@/api/apiSlice"

export default function RolesModern() {
  const [isRefreshing, setIsRefreshing] = React.useState(false)
  const [page, setPage] = React.useState(1)
  const [perPage, setPerPage] = React.useState(10)
  const [search, setSearch] = React.useState("")
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false)
  const [editingRole, setEditingRole] = React.useState<any>(null)
  const [viewingRole, setViewingRole] = React.useState<any>(null)
  const [managingPermissionsRole, setManagingPermissionsRole] = React.useState<any>(null)
  const [selectedPermissions, setSelectedPermissions] = React.useState<number[]>([])

  const { data: rolesData, isLoading, refetch } = useGetRolesQuery({ page, per_page: perPage, search })
  const { data: permissionsData } = useGetPermissionsQuery({ per_page: 100 })
  const [createRole] = useCreateRoleMutation()
  const [updateRole] = useUpdateRoleMutation()
  const [deleteRole] = useDeleteRoleMutation()
  const [syncRolePermissions, { isLoading: isSyncing }] = useSyncRolePermissionsMutation()

  const roles = rolesData?.data || []
  const meta = rolesData?.meta || { current_page: 1, per_page: 10, total: 0 }
  const allPermissions = permissionsData?.data || []

  // Handle opening permissions modal
  const handleManagePermissions = (role: any) => {
    console.log('Opening permissions for role:', role)
    console.log('Role permissions:', role.permissions)
    
    setManagingPermissionsRole(role)
    // Set current permissions
    const currentPermissionIds = role.permissions?.map((p: any) => p.id) || []
    console.log('Current permission IDs:', currentPermissionIds)
    
    setSelectedPermissions(currentPermissionIds)
  }

  // Handle permission checkbox toggle
  const handlePermissionToggle = (permissionId: number) => {
    setSelectedPermissions(prev => 
      prev.includes(permissionId)
        ? prev.filter(id => id !== permissionId)
        : [...prev, permissionId]
    )
  }

  // Handle saving permissions
  const handleSavePermissions = async () => {
    if (!managingPermissionsRole) return

    try {
      await syncRolePermissions({
        roleId: managingPermissionsRole.id,
        permissions: selectedPermissions
      }).unwrap()
      
      toast.success("Permissions updated successfully")
      setManagingPermissionsRole(null)
      setSelectedPermissions([])
      refetch()
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to update permissions")
    }
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await refetch()
    setTimeout(() => {
      setIsRefreshing(false)
      toast.success("Roles refreshed successfully")
    }, 500)
  }

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this role?")) {
      try {
        await deleteRole(id).unwrap()
        toast.success("Role deleted successfully")
      } catch (error) {
        toast.error("Failed to delete role")
      }
    }
  }

  const handleSaveRole = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const data = {
      name: formData.get("name") as string,
      guard_name: formData.get("guard_name") as string || "api",
    }

    try {
      if (editingRole) {
        await updateRole({ id: editingRole.id, ...data }).unwrap()
        toast.success("Role updated successfully")
        setEditingRole(null)
      } else {
        await createRole(data).unwrap()
        toast.success("Role created successfully")
        setIsAddModalOpen(false)
      }
    } catch (error) {
      toast.error(editingRole ? "Failed to update role" : "Failed to create role")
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
      header: "Role Name",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0">
            <span className="text-gold text-sm">🛡️</span>
          </div>
          <div>
            <div className="font-semibold text-foreground">{row.getValue("name")}</div>
            <div className="text-xs text-foreground opacity-50 sm:hidden">
              {row.getValue("users_count") || 0} users
            </div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "guard_name",
      header: () => <span className="hidden md:inline">Guard</span>,
      cell: ({ row }) => <Badge variant="outline" className="hidden md:inline-flex">{row.getValue("guard_name")}</Badge>,
    },
    {
      accessorKey: "users_count",
      header: () => <span className="hidden sm:inline">Users</span>,
      cell: ({ row }) => <div className="text-foreground hidden sm:table-cell">{row.getValue("users_count") || 0}</div>,
    },
    {
      accessorKey: "created_at",
      header: () => <span className="hidden lg:inline">Created</span>,
      cell: ({ row }) => <div className="text-foreground opacity-70 text-sm hidden lg:table-cell">{new Date(row.getValue("created_at")).toLocaleDateString()}</div>,
    },
    {
      id: "actions",
      header: () => <div className="text-right pr-4">Actions</div>,
      cell: ({ row }) => {
        const role = row.original

        return (
          <div className="pr-4 flex justify-end">
            <ActionDropdown align="right">
              <ActionDropdownLabel>Actions</ActionDropdownLabel>
              
              <ActionDropdownItem onClick={() => setViewingRole(role)}>
                <Eye className="mr-2 h-4 w-4" />
                View Details
              </ActionDropdownItem>
              
              <ActionDropdownItem onClick={() => handleManagePermissions(role)}>
                <Shield className="mr-2 h-4 w-4" />
                Manage Permissions
              </ActionDropdownItem>
              
              <ActionDropdownItem onClick={() => setEditingRole(role)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </ActionDropdownItem>
              
              <ActionDropdownSeparator />
              
              <ActionDropdownItem onClick={() => handleDelete(role.id)} className="text-red-400">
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
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Roles</h1>
          <p className="text-sm text-foreground opacity-70 mt-1">Manage user roles and permissions</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Button onClick={handleRefresh} variant="outline" size="sm" disabled={isRefreshing} className="w-full sm:w-auto">
            <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Button onClick={() => setIsAddModalOpen(true)} variant="transparent" size="sm" className="w-full sm:w-auto">
            <Plus className="h-4 w-4 mr-2" />
            Add Role
          </Button>
        </div>
      </div>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-foreground">All Roles</CardTitle>
          <CardDescription className="text-foreground opacity-70">
            View and manage user roles
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={roles}
            isLoading={isLoading}
            pageCount={Math.ceil(meta.total / meta.per_page)}
            pageIndex={page - 1}
            pageSize={perPage}
            onPageChange={(newPage) => setPage(newPage + 1)}
            onPageSizeChange={setPerPage}
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search roles..."
          />
        </CardContent>
      </Card>

      {/* Add/Edit Role Modal */}
      <Dialog open={isAddModalOpen || !!editingRole} onOpenChange={(open) => { if (!open) { setIsAddModalOpen(false); setEditingRole(null) } }}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle>
              {editingRole ? "Edit Role" : "Create New Role"}
            </DialogTitle>
            <DialogDescription>
              {editingRole ? "Update role information" : "Fill in the role details below"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveRole}>
            <div className="space-y-5 py-4">
              {/* Role Information */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Role Information</h3>
                
                <div>
                  <Label htmlFor="name">Role Name *</Label>
                  <Input 
                    id="name" 
                    name="name" 
                    defaultValue={editingRole?.name} 
                    placeholder="e.g., Manager, Staff, Editor" 
                    required 
                  />
                </div>
                
                <div>
                  <Label htmlFor="guard_name">Guard Name</Label>
                  <Input 
                    id="guard_name" 
                    name="guard_name" 
                    defaultValue={editingRole?.guard_name || "api"} 
                    placeholder="api" 
                  />
                </div>
              </div>
            </div>
            
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => { setIsAddModalOpen(false); setEditingRole(null) }}>
                Cancel
              </Button>
              <Button type="submit" variant="transparent">
                {editingRole ? "Update Role" : "Create Role"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Role Modal */}
      <Dialog open={!!viewingRole} onOpenChange={() => setViewingRole(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Role Details</DialogTitle>
            <DialogDescription>View role information</DialogDescription>
          </DialogHeader>
          {viewingRole && (
            <div className="space-y-4">
              <div>
                <Label>Role Name</Label>
                <p className="text-foreground font-semibold">{viewingRole.name}</p>
              </div>
              <div>
                <Label>Guard Name</Label>
                <Badge variant="outline">{viewingRole.guard_name}</Badge>
              </div>
              <div>
                <Label>Total Users</Label>
                <p className="text-foreground">{viewingRole.users_count || 0}</p>
              </div>
              <div>
                <Label>Created At</Label>
                <p className="text-foreground opacity-70">{new Date(viewingRole.created_at).toLocaleString()}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Manage Permissions Modal */}
      <Dialog open={!!managingPermissionsRole} onOpenChange={(open) => {
        if (!open) {
          setManagingPermissionsRole(null)
          setSelectedPermissions([])
        }
      }}>
        <DialogContent className="sm:max-w-[700px] max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-gold" />
              Manage Permissions for "{managingPermissionsRole?.name}"
            </DialogTitle>
            <DialogDescription>
              Select the permissions this role should have. Users with this role will be able to perform the selected actions.
            </DialogDescription>
          </DialogHeader>
          
          {managingPermissionsRole && (
            <div className="space-y-4 py-4">
              {/* Summary */}
              <div className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg border border-gray-700">
                <div className="flex items-center gap-2">
                  <Key className="h-4 w-4 text-gold" />
                  <span className="text-sm font-medium">Selected Permissions:</span>
                </div>
                <Badge variant="outline" className="text-gold border-gold">
                  {selectedPermissions.length} of {allPermissions.length}
                </Badge>
              </div>

              {/* Quick Actions */}
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedPermissions(allPermissions.map((p: any) => p.id))}
                  className="flex-1"
                >
                  Select All
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedPermissions([])}
                  className="flex-1"
                >
                  Clear All
                </Button>
              </div>

              {/* Permissions Grid */}
              <div className="border border-gray-700 rounded-lg overflow-hidden">
                <div className="max-h-[400px] overflow-y-auto">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-0">
                    {allPermissions.map((permission: any, index: number) => {
                      const isSelected = selectedPermissions.includes(permission.id)
                      const module = permission.name.split('.')[0]
                      const action = permission.name.split('.')[1] || permission.name
                      
                      return (
                        <div
                          key={permission.id}
                          className={`
                            p-3 border-b sm:border-r border-gray-700 hover:bg-gray-700/30 transition-colors cursor-pointer
                            ${index % 2 === 1 ? 'sm:border-r-0' : ''}
                            ${isSelected ? 'bg-gold/10 border-l-2 border-l-gold' : ''}
                          `}
                          onClick={() => handlePermissionToggle(permission.id)}
                        >
                          <div className="flex items-start gap-3">
                            <Checkbox
                              checked={isSelected}
                              onCheckedChange={() => handlePermissionToggle(permission.id)}
                              className="mt-0.5"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="text-xs">
                                  {module}
                                </Badge>
                                {isSelected && (
                                  <Badge className="text-xs bg-gold/20 text-gold border-gold">
                                    Active
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm font-medium text-foreground mt-1 capitalize">
                                {action.replace(/[_-]/g, ' ')}
                              </p>
                              <p className="text-xs text-gray-400 mt-0.5">
                                {permission.name}
                              </p>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => {
                setManagingPermissionsRole(null)
                setSelectedPermissions([])
              }}
            >
              Cancel
            </Button>
            <Button 
              type="button" 
              variant="transparent"
              onClick={handleSavePermissions}
              disabled={isSyncing}
            >
              {isSyncing ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Saving...</span>
                </div>
              ) : (
                <>
                  <Shield className="mr-2 h-4 w-4" />
                  Save Permissions
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

