/**
 * Modern Users Management Page
 */

import * as React from "react"
import { ColumnDef } from "@tanstack/react-table"
import { Eye, Edit, Trash2, RefreshCw, Plus, Check, X } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { DataTable } from "@/components/ui/data-table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ActionDropdown, ActionDropdownLabel, ActionDropdownItem, ActionDropdownSeparator } from "@/components/ui/action-dropdown"
import { PasswordValidation, validatePassword } from "@/components/ui/password-validation"
import { useGetUsersQuery, useCreateUserMutation, useUpdateUserMutation, useDeleteUserMutation, useGetRolesQuery } from "@/api/apiSlice"

export default function UsersModern() {
  const [isRefreshing, setIsRefreshing] = React.useState(false)
  const [page, setPage] = React.useState(1)
  const [perPage, setPerPage] = React.useState(10)
  const [search, setSearch] = React.useState("")
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false)
  const [editingUser, setEditingUser] = React.useState<any>(null)
  const [viewingUser, setViewingUser] = React.useState<any>(null)
  
  // Form state for password validation
  const [formData, setFormData] = React.useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
    role_id: ""
  })
  const [isPasswordValid, setIsPasswordValid] = React.useState(false)

  const { data: usersData, isLoading, refetch } = useGetUsersQuery({ page, per_page: perPage, search })
  const { data: rolesData } = useGetRolesQuery({ per_page: 100 })
  const [createUser, { isLoading: isCreating }] = useCreateUserMutation()
  const [updateUser, { isLoading: isUpdating }] = useUpdateUserMutation()
  const [deleteUser] = useDeleteUserMutation()

  const users = usersData?.data || []
  const meta = usersData?.meta || { current_page: 1, per_page: 10, total: 0 }
  const roles = rolesData?.data || []

  // Reset form when modal opens/closes
  React.useEffect(() => {
    if (editingUser) {
      setFormData({
        name: editingUser.name || "",
        email: editingUser.email || "",
        password: "",
        password_confirmation: "",
        role_id: editingUser.roles?.[0]?.id?.toString() || ""
      })
      setIsPasswordValid(true) // Password is optional when editing
    } else if (isAddModalOpen) {
      setFormData({
        name: "",
        email: "",
        password: "",
        password_confirmation: "",
        role_id: ""
      })
      setIsPasswordValid(false)
    }
  }, [editingUser, isAddModalOpen])

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      password: "",
      password_confirmation: "",
      role_id: ""
    })
    setIsPasswordValid(false)
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await refetch()
    setTimeout(() => {
      setIsRefreshing(false)
      toast.success("Users refreshed successfully")
    }, 500)
  }

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this user?")) {
      try {
        await deleteUser(id).unwrap()
        toast.success("User deleted successfully")
      } catch (error) {
        toast.error("Failed to delete user")
      }
    }
  }

  const handleSaveUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    
    // Validate password for new users
    if (!editingUser && !validatePassword(formData.password)) {
      toast.error("Password does not meet security requirements")
      return
    }
    
    // Check password confirmation match
    if (formData.password && formData.password !== formData.password_confirmation) {
      toast.error("Passwords do not match")
      return
    }
    
    const data: any = {
      name: formData.name,
      email: formData.email,
      role_id: parseInt(formData.role_id),
    }
    
    // Only include password if provided
    if (formData.password) {
      data.password = formData.password
      data.password_confirmation = formData.password_confirmation
    }

    try {
      if (editingUser) {
        await updateUser({ id: editingUser.id, ...data }).unwrap()
        toast.success("User updated successfully")
        setEditingUser(null)
        resetForm()
      } else {
        await createUser(data).unwrap()
        toast.success("User created successfully")
        setIsAddModalOpen(false)
        resetForm()
      }
    } catch (error: any) {
      const errorMessage = error?.data?.message || (editingUser ? "Failed to update user" : "Failed to create user")
      toast.error(errorMessage)
      console.error("User save error:", error)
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
      header: "Name",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gold/20 flex items-center justify-center flex-shrink-0">
            <span className="text-gold text-sm font-bold">
              {(row.getValue("name") as string).charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <div className="font-semibold text-foreground">{row.getValue("name")}</div>
            <div className="text-xs text-foreground opacity-50 sm:hidden">{row.original.email}</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "email",
      header: () => <span className="hidden sm:inline">Email</span>,
      cell: ({ row }) => <div className="text-foreground hidden sm:table-cell">{row.getValue("email")}</div>,
    },
    {
      accessorKey: "roles",
      header: "Role",
      cell: ({ row }) => {
        const userRoles = row.getValue("roles") as any[]
        return (
          <Badge variant="outline">
            {userRoles?.[0]?.name || "No Role"}
          </Badge>
        )
      },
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
        const user = row.original

        return (
          <div className="pr-4 flex justify-end">
            <ActionDropdown align="right">
              <ActionDropdownLabel>Actions</ActionDropdownLabel>
              
              <ActionDropdownItem onClick={() => setViewingUser(user)}>
                <Eye className="mr-2 h-4 w-4" />
                View Details
              </ActionDropdownItem>
              
              <ActionDropdownItem onClick={() => setEditingUser(user)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </ActionDropdownItem>
              
              <ActionDropdownSeparator />
              
              <ActionDropdownItem onClick={() => handleDelete(user.id)} className="text-red-400">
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
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Users</h1>
          <p className="text-sm text-foreground opacity-70 mt-1">Manage system users and their roles</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Button onClick={handleRefresh} variant="outline" size="sm" disabled={isRefreshing} className="w-full sm:w-auto">
            <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Button onClick={() => setIsAddModalOpen(true)} variant="transparent" size="sm" className="w-full sm:w-auto">
            <Plus className="h-4 w-4 mr-2" />
            Add User
          </Button>
        </div>
      </div>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-foreground">All Users</CardTitle>
          <CardDescription className="text-foreground opacity-70">
            View and manage system users
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={users}
            isLoading={isLoading}
            pageCount={Math.ceil(meta.total / meta.per_page)}
            pageIndex={page - 1}
            pageSize={perPage}
            onPageChange={(newPage) => setPage(newPage + 1)}
            onPageSizeChange={setPerPage}
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search users..."
          />
        </CardContent>
      </Card>

      {/* Add/Edit User Modal */}
      <Dialog open={isAddModalOpen || !!editingUser} onOpenChange={(open) => { 
        if (!open) { 
          setIsAddModalOpen(false)
          setEditingUser(null)
          resetForm()
        } 
      }}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle>
              {editingUser ? "Edit User" : "Create New User"}
            </DialogTitle>
            <DialogDescription>
              {editingUser ? "Update user information" : "Fill in the user details below"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveUser}>
            <div className="space-y-5 py-4">
              {/* Account Information */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Account Information</h3>
                
                <div>
                  <Label htmlFor="name">Full Name *</Label>
                  <Input 
                    id="name" 
                    name="name" 
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="John Doe" 
                    required 
                  />
                </div>
                
                <div>
                  <Label htmlFor="email">Email Address *</Label>
                  <Input 
                    id="email" 
                    name="email" 
                    type="email" 
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="john@example.com" 
                    required 
                  />
                </div>
                
                <div>
                  <Label htmlFor="password">Password {editingUser && "(Optional)"}</Label>
                  <Input 
                    id="password" 
                    name="password" 
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder={editingUser ? "Leave blank to keep current password" : "Create a secure password"} 
                    required={!editingUser}
                  />
                  
                  {/* Password Validation - Real-time Feedback */}
                  {!editingUser && (
                    <PasswordValidation 
                      password={formData.password}
                      onValidationChange={setIsPasswordValid}
                    />
                  )}
                  
                  {/* Show validation for editing user only if they're changing password */}
                  {editingUser && formData.password && (
                    <PasswordValidation 
                      password={formData.password}
                      onValidationChange={setIsPasswordValid}
                    />
                  )}
                </div>
                
                <div>
                  <Label htmlFor="password_confirmation">Confirm Password {editingUser && "(Optional)"}</Label>
                  <Input 
                    id="password_confirmation" 
                    name="password_confirmation" 
                    type="password"
                    value={formData.password_confirmation}
                    onChange={(e) => setFormData({ ...formData, password_confirmation: e.target.value })}
                    placeholder={editingUser ? "Leave blank if not changing password" : "Re-enter password"} 
                    required={!editingUser}
                  />
                  {formData.password && formData.password_confirmation && formData.password !== formData.password_confirmation && (
                    <p className="text-xs text-red-400 mt-1.5 flex items-center gap-1">
                      <X className="h-3 w-3" />
                      Passwords do not match
                    </p>
                  )}
                  {formData.password && formData.password_confirmation && formData.password === formData.password_confirmation && (
                    <p className="text-xs text-green-400 mt-1.5 flex items-center gap-1">
                      <Check className="h-3 w-3" />
                      Passwords match
                    </p>
                  )}
                </div>
              </div>

              {/* Role Assignment */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Role & Permissions</h3>
                
                <div>
                  <Label htmlFor="role_id">User Role *</Label>
                  <Select 
                    id="role_id" 
                    name="role_id" 
                    value={formData.role_id}
                    onChange={(e) => setFormData({ ...formData, role_id: e.target.value })}
                    required
                  >
                    <option value="">Select a role</option>
                    {roles.map((role: any) => (
                      <option key={role.id} value={role.id}>🛡️ {role.name}</option>
                    ))}
                  </Select>
                  <p className="text-xs text-gray-500 mt-1.5">
                    The role determines what this user can access
                  </p>
                </div>
              </div>
            </div>
            
            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => { 
                  setIsAddModalOpen(false)
                  setEditingUser(null)
                  resetForm()
                }}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                variant="transparent"
                disabled={Boolean(
                  isCreating || 
                  isUpdating || 
                  (!editingUser && !isPasswordValid) ||
                  (formData.password && formData.password !== formData.password_confirmation)
                )}
              >
                {(isCreating || isUpdating) ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>{editingUser ? 'Updating...' : 'Creating...'}</span>
                  </div>
                ) : (
                  editingUser ? "Update User" : "Create User"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* View User Modal */}
      <Dialog open={!!viewingUser} onOpenChange={() => setViewingUser(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{viewingUser?.name || 'User'}</DialogTitle>
            <DialogDescription>User information and details</DialogDescription>
          </DialogHeader>
          {viewingUser && (
            <div className="space-y-4">
              <div>
                <Label>Name</Label>
                <p className="text-foreground font-semibold">{viewingUser.name}</p>
              </div>
              <div>
                <Label>Email</Label>
                <p className="text-foreground">{viewingUser.email}</p>
              </div>
              <div>
                <Label>Role</Label>
                <Badge variant="outline">{viewingUser.roles?.[0]?.name || "No Role"}</Badge>
              </div>
              <div>
                <Label>Created At</Label>
                <p className="text-foreground opacity-70">{new Date(viewingUser.created_at).toLocaleString()}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

