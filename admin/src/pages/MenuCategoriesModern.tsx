/**
 * Modern Menu Categories Page with shadcn DataTable
 */

import * as React from "react"
import { ColumnDef } from "@tanstack/react-table"
import { Eye, Edit, Trash2, ArrowUpDown, ArrowUp, ArrowDown, RefreshCw, Plus, Upload, Download } from "lucide-react"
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
import {
  useGetMenuCategoriesQuery,
  useCreateMenuCategoryMutation,
  useUpdateMenuCategoryMutation,
  useDeleteMenuCategoryMutation,
  useImportMenuCategoriesCsvMutation,
} from "@/api/apiSlice"

interface MenuCategory {
  id: number
  name: string
  slug: string
  description: string
  is_active: boolean
  order: number
  menu_items_count: number
  updated_at: string
}

const emptyForm = {
  name: '',
  slug: '',
  description: '',
  is_active: true,
  order: 0,
}

const SAMPLE_MENU_CATEGORIES_CSV = `name,slug,description,is_active,order
Pastries,pastries,Our baked goods,1,0
Beverages,beverages,Drinks and coffee,1,1
`

function downloadSampleMenuCategoriesCsv() {
  const blob = new Blob([SAMPLE_MENU_CATEGORIES_CSV], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = "sample-menu-categories-import.csv"
  a.click()
  URL.revokeObjectURL(url)
}

export function MenuCategoriesModern() {
  const { data, isLoading, refetch } = useGetMenuCategoriesQuery({
    per_page: 100,
    sort_by: 'order',
    sort_order: 'asc',
  })
  const [createCategory, { isLoading: isCreating }] = useCreateMenuCategoryMutation()
  const [updateCategory, { isLoading: isUpdating }] = useUpdateMenuCategoryMutation()
  const [deleteCategory] = useDeleteMenuCategoryMutation()
  const [importMenuCategoriesCsv, { isLoading: isImporting }] = useImportMenuCategoriesCsvMutation()
  const csvInputRef = React.useRef<HTMLInputElement>(null)
  
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false)
  const [editingCategory, setEditingCategory] = React.useState<MenuCategory | null>(null)
  const [viewingCategory, setViewingCategory] = React.useState<MenuCategory | null>(null)
  const [isRefreshing, setIsRefreshing] = React.useState(false)
  const [isImportModalOpen, setIsImportModalOpen] = React.useState(false)
  const [reorderingId, setReorderingId] = React.useState<number | null>(null)
  
  const [formData, setFormData] = React.useState(emptyForm)

  const categories = React.useMemo(() => {
    const list = [...(data?.data || [])] as MenuCategory[]
    return list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.id - b.id)
  }, [data])

  const nextOrder = categories.length
    ? Math.max(...categories.map((category) => category.order ?? 0)) + 1
    : 0

  const handleCsvSelected: React.ChangeEventHandler<HTMLInputElement> = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    const fd = new FormData()
    fd.append("file", file)
    try {
      const res = await importMenuCategoriesCsv(fd).unwrap()
      if (res.success) {
        toast.success(res.message)
        setIsImportModalOpen(false)
        await refetch()
      } else {
        toast.error(res.message || "Import failed")
      }
    } catch (err: unknown) {
      const ax = err as { data?: { message?: string } }
      toast.error(ax?.data?.message || "Import failed")
    }
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await refetch()
      toast.success("Categories refreshed successfully")
    } catch (error) {
      toast.error("Failed to refresh categories")
    } finally {
      setTimeout(() => setIsRefreshing(false), 500)
    }
  }

  const handleSubmit = async () => {
    try {
      // Auto-generate slug from name if not provided
      const slug = formData.slug || formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
      
      const dataToSave = {
        name: formData.name,
        slug: slug,
        description: formData.description || '',
        is_active: formData.is_active ? 1 : 0, // Convert boolean to 1/0
        order: Number.isFinite(formData.order) ? formData.order : nextOrder,
      }
      
      if (editingCategory) {
        await updateCategory({ id: editingCategory.id, ...dataToSave }).unwrap()
        toast.success("Category updated successfully")
      } else {
        await createCategory(dataToSave).unwrap()
        toast.success("Category created successfully")
      }
      setIsAddModalOpen(false)
      setEditingCategory(null)
      setFormData(emptyForm)
      refetch()
    } catch (error: any) {
      console.error('Save error:', error)
      const errorMessage = error?.data?.message || error?.message || "Failed to save category"
      toast.error(errorMessage)
    }
  }

  const handleMoveCategory = async (category: MenuCategory, direction: 'up' | 'down') => {
    const index = categories.findIndex((item) => item.id === category.id)
    const swapIndex = direction === 'up' ? index - 1 : index + 1
    if (index < 0 || swapIndex < 0 || swapIndex >= categories.length) return

    const neighbor = categories[swapIndex]
    const currentOrder = category.order ?? index
    const neighborOrder = neighbor.order ?? swapIndex

    setReorderingId(category.id)
    try {
      // If both share the same order value, assign sequential positions while swapping.
      if (currentOrder === neighborOrder) {
        await Promise.all([
          updateCategory({ id: category.id, order: swapIndex }).unwrap(),
          updateCategory({ id: neighbor.id, order: index }).unwrap(),
        ])
      } else {
        await Promise.all([
          updateCategory({ id: category.id, order: neighborOrder }).unwrap(),
          updateCategory({ id: neighbor.id, order: currentOrder }).unwrap(),
        ])
      }
      toast.success(`Moved ${category.name} ${direction}`)
      await refetch()
    } catch (error: any) {
      toast.error(error?.data?.message || `Failed to move ${category.name}`)
    } finally {
      setReorderingId(null)
    }
  }

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this category?")) {
      try {
        await deleteCategory(id).unwrap()
        toast.success("Category deleted successfully")
        refetch()
      } catch (error: any) {
        const errorMessage = error?.data?.message || "Failed to delete category"
        toast.error(errorMessage)
      }
    }
  }

  const handleEdit = (category: MenuCategory) => {
    setEditingCategory(category)
    setFormData({
      name: category.name,
      slug: category.slug,
      description: category.description || '',
      is_active: category.is_active,
      order: category.order ?? 0,
    })
    setIsAddModalOpen(true)
  }

  const columns: ColumnDef<MenuCategory>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "order",
      header: "Order",
      cell: ({ row }) => {
        const category = row.original
        const index = categories.findIndex((item) => item.id === category.id)
        const isBusy = reorderingId === category.id || isUpdating
        return (
          <div className="flex items-center gap-1">
            <span className="w-6 text-sm font-medium text-foreground">{category.order ?? index}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              disabled={isBusy || index <= 0}
              onClick={() => handleMoveCategory(category, 'up')}
              aria-label={`Move ${category.name} up`}
            >
              <ArrowUp className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              disabled={isBusy || index >= categories.length - 1}
              onClick={() => handleMoveCategory(category, 'down')}
              aria-label={`Move ${category.name} down`}
            >
              <ArrowDown className="h-4 w-4" />
            </Button>
          </div>
        )
      },
    },
    {
      accessorKey: "name",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="hover:bg-transparent p-0"
          >
            Name
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => (
        <div className="font-semibold text-foreground">{row.getValue("name")}</div>
      ),
    },
    {
      accessorKey: "slug",
      header: "Slug",
      cell: ({ row }) => (
        <div className="font-mono text-sm text-foreground opacity-70">{row.getValue("slug")}</div>
      ),
    },
    {
      accessorKey: "is_active",
      header: "Status",
      cell: ({ row }) => {
        const isActive = row.getValue("is_active")
        return (
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold border ${
              isActive
                ? 'bg-green-500 text-white border-green-600'
                : 'bg-gray-600 text-white border-gray-700'
            }`}
          >
            {isActive ? 'Active' : 'Inactive'}
          </span>
        )
      },
    },
    {
      accessorKey: "menu_items_count",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="hover:bg-transparent p-0"
          >
            Items
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => {
        const count = row.getValue("menu_items_count") as number
        return (
          <Badge variant="secondary">{count} items</Badge>
        )
      },
    },
    {
      accessorKey: "updated_at",
      header: "Last Updated",
      cell: ({ row }) => {
        const date = new Date(row.getValue("updated_at"))
        return (
          <div className="text-sm text-foreground opacity-70">
            {date.toLocaleDateString()}
          </div>
        )
      },
    },
    {
      id: "actions",
      header: () => <div className="text-right pr-4">Actions</div>,
      enableHiding: false,
      cell: ({ row }) => {
        const category = row.original

        return (
          <div className="pr-4 flex justify-end">
            <ActionDropdown align="right">
              <ActionDropdownLabel>Actions</ActionDropdownLabel>
              
              <ActionDropdownItem onClick={() => setViewingCategory(category)}>
                <Eye className="mr-2 h-4 w-4" />
                View details
              </ActionDropdownItem>
              
              <ActionDropdownSeparator />
              
              <ActionDropdownItem onClick={() => handleEdit(category)} className="text-blue-400">
                <Edit className="mr-2 h-4 w-4" />
                Edit Category
              </ActionDropdownItem>
              
              <ActionDropdownSeparator />
              
              <ActionDropdownItem onClick={() => handleDelete(category.id)} className="text-red-400">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Category
              </ActionDropdownItem>
            </ActionDropdown>
          </div>
        )
      },
    },
  ]

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <div className="relative">
          <img
            src="/logo.png"
            alt="Loading"
            className="w-16 h-16 object-contain animate-spin"
            style={{ animationDuration: '2s' }}
            onError={(e) => {
              const img = e.currentTarget as HTMLImageElement;
              img.style.display = 'none';
              const fallback = img.nextElementSibling;
              if (fallback) (fallback as HTMLElement).classList.remove('hidden');
            }}
          />
          {/* Fallback spinner if logo fails to load */}
          <div className="w-16 h-16 border-4 border-gold/30 border-t-gold rounded-full animate-spin hidden"></div>
        </div>
        <p className="text-gray-400 animate-pulse">Loading categories...</p>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 w-full max-w-full overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Menu Categories</h1>
          <p className="text-sm sm:text-base text-foreground opacity-70">
            Organize your menu items into categories
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
          <input
            ref={csvInputRef}
            type="file"
            accept=".csv,text/csv,text/plain,.txt"
            className="hidden"
            onChange={handleCsvSelected}
          />
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleRefresh} 
            disabled={isRefreshing}
            className="flex-1 sm:flex-none"
          >
            <RefreshCw className={`h-4 w-4 sm:mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsImportModalOpen(true)}
            disabled={isImporting}
            className="flex-1 sm:flex-none"
          >
            <Upload className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">Import CSV</span>
            <span className="sm:hidden">CSV</span>
          </Button>
          <Button 
            onClick={() => {
              setEditingCategory(null)
              setFormData({ ...emptyForm, order: nextOrder })
              setIsAddModalOpen(true)
            }}
            variant="transparent"
            size="sm"
            className="flex-1 sm:flex-none"
          >
            <Plus className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">Add Category</span>
            <span className="sm:hidden">Add</span>
          </Button>
        </div>
      </div>

      <Dialog open={isImportModalOpen} onOpenChange={setIsImportModalOpen}>
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle>Import menu categories from CSV</DialogTitle>
            <DialogDescription className="text-left space-y-2">
              <span className="block">
                The first row must be headers. Required column: <code className="text-xs bg-muted px-1 rounded">name</code>.
                Optional: <code className="text-xs bg-muted px-1 rounded">slug</code>,{" "}
                <code className="text-xs bg-muted px-1 rounded">description</code>,{" "}
                <code className="text-xs bg-muted px-1 rounded">is_active</code> (1/0 or true/false),{" "}
                <code className="text-xs bg-muted px-1 rounded">order</code>.
              </span>
              <span className="block text-sm opacity-80">
                Rows with a <code className="text-xs bg-muted px-1 rounded">slug</code> that already exists are skipped. If{" "}
                <code className="text-xs bg-muted px-1 rounded">slug</code> is empty, it is generated from the name.
              </span>
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3 py-2">
            <Button
              type="button"
              className="w-full justify-center"
              disabled={isImporting}
              onClick={() => csvInputRef.current?.click()}
            >
              <Upload className={`h-4 w-4 mr-2 ${isImporting ? "animate-pulse" : ""}`} />
              {isImporting ? "Importing…" : "Import CSV"}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full justify-center"
              disabled={isImporting}
              onClick={() => downloadSampleMenuCategoriesCsv()}
            >
              <Download className="h-4 w-4 mr-2" />
              Download sample CSV
            </Button>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setIsImportModalOpen(false)} disabled={isImporting}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Data Table Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-foreground">All Categories</CardTitle>
          <CardDescription className="text-foreground opacity-70">
            Manage your menu categories. Use the arrows to set the public menu order.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={categories}
            searchKey="name"
            searchPlaceholder="Filter by category name..."
          />
        </CardContent>
      </Card>

      {/* Add/Edit Category Modal */}
      <Dialog open={isAddModalOpen} onOpenChange={(open) => {
        setIsAddModalOpen(open)
        if (!open) {
          setEditingCategory(null)
          setFormData(emptyForm)
        }
      }}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? 'Edit Category' : 'Create New Category'}
            </DialogTitle>
            <DialogDescription>
              {editingCategory 
                ? 'Update menu category information' 
                : 'Fill in the category details below'}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={async (e) => {
            e.preventDefault()
            await handleSubmit()
          }}>
            <div className="space-y-5 py-4">
              {/* Category Information */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Category Information</h3>
                
                <div>
                  <Label htmlFor="name">Category Name *</Label>
                  <Input 
                    id="name" 
                    placeholder="e.g., Pastries, Cakes, Bread"
                    value={formData.name}
                    onChange={(e) => {
                      const name = e.target.value
                      setFormData({
                        ...formData, 
                        name,
                        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
                      })
                    }}
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="slug">URL Slug *</Label>
                  <Input 
                    id="slug" 
                    placeholder="pastries-and-breads"
                    value={formData.slug}
                    onChange={(e) => setFormData({...formData, slug: e.target.value})}
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1.5">
                    Auto-generated from name. Used in URLs (e.g., /menu/pastries)
                  </p>
                </div>
                
                <div>
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Textarea 
                    id="description" 
                    placeholder="Tell customers about this category..."
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    maxLength={200}
                    showCounter
                    className="min-h-[60px]"
                  />
                </div>

                <div>
                  <Label htmlFor="order">Display Order</Label>
                  <Input
                    id="order"
                    type="number"
                    min={0}
                    value={formData.order}
                    onChange={(e) => setFormData({
                      ...formData,
                      order: Number.isNaN(parseInt(e.target.value, 10)) ? 0 : parseInt(e.target.value, 10),
                    })}
                  />
                  <p className="text-xs text-gray-500 mt-1.5">
                    Lower numbers appear first on the public menu.
                  </p>
                </div>

                {/* Active Status Toggle */}
                <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-800/30 border border-gray-700">
                  <Checkbox 
                    id="is_active"
                    checked={formData.is_active} 
                    onCheckedChange={(checked) => setFormData({...formData, is_active: !!checked})} 
                  />
                  <div className="flex-1">
                    <Label htmlFor="is_active" className="cursor-pointer font-semibold">
                      ✓ Active Category
                    </Label>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Inactive categories won't be displayed in the public menu
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => {
                  setFormData(editingCategory
                    ? {
                        name: editingCategory.name,
                        slug: editingCategory.slug,
                        description: editingCategory.description || '',
                        is_active: editingCategory.is_active,
                        order: editingCategory.order ?? 0,
                      }
                    : { ...emptyForm, order: nextOrder })
                }}
              >
                Reset
              </Button>
              <Button type="submit" variant="transparent" disabled={isCreating || isUpdating}>
                {(isCreating || isUpdating) ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>{editingCategory ? 'Updating...' : 'Creating...'}</span>
                  </div>
                ) : (
                  editingCategory ? 'Update Category' : 'Create Category'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Category Details Modal */}
      <Dialog open={!!viewingCategory} onOpenChange={() => setViewingCategory(null)}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>
              {viewingCategory?.name}
            </DialogTitle>
            <DialogDescription>
              Category information and details
            </DialogDescription>
          </DialogHeader>
          
          {viewingCategory && (
            <div className="space-y-4 py-4">
              {/* Category Information */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Category Information</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Category Name</Label>
                    <p className="text-white font-medium mt-1">{viewingCategory.name}</p>
                  </div>
                  <div>
                    <Label className="text-xs">URL Slug</Label>
                    <p className="text-white font-mono mt-1 text-sm">{viewingCategory.slug}</p>
                  </div>
                  <div>
                    <Label className="text-xs">Status</Label>
                    <div className="mt-1">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${viewingCategory.is_active ? 'bg-green-500 text-white' : 'bg-gray-600 text-white'}`}>
                        {viewingCategory.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs">Menu Items Count</Label>
                    <p className="text-white font-medium mt-1">{viewingCategory.menu_items_count || 0} items</p>
                  </div>
                  <div>
                    <Label className="text-xs">Display Order</Label>
                    <p className="text-white font-medium mt-1">{viewingCategory.order ?? 0}</p>
                  </div>
                </div>
                {viewingCategory.description && (
                  <div>
                    <Label className="text-xs">Description</Label>
                    <p className="text-gray-300 mt-1 p-2 text-sm bg-gray-800/30 rounded-lg border border-gray-700">
                      {viewingCategory.description}
                    </p>
                  </div>
                )}
                <div>
                  <Label className="text-xs">Last Updated</Label>
                  <p className="text-white font-medium mt-1 text-sm">{new Date(viewingCategory.updated_at).toLocaleString()}</p>
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button onClick={() => setViewingCategory(null)} variant="outline">
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default MenuCategoriesModern

