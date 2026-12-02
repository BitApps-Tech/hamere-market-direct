/**
 * Modern Menu Items Page with shadcn DataTable
 */

import * as React from "react"
import { ColumnDef } from "@tanstack/react-table"
import { Eye, Edit, Trash2, ArrowUpDown, RefreshCw, Plus, Check, X, ChevronDown, Upload, Download } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { DataTable } from "@/components/ui/data-table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ActionDropdown, ActionDropdownLabel, ActionDropdownItem, ActionDropdownSeparator } from "@/components/ui/action-dropdown"
import {
  useGetMenuItemsQuery,
  useGetMenuCategoriesQuery,
  useGetMediaQuery,
  useCreateMenuItemMutation,
  useUpdateMenuItemMutation,
  useDeleteMenuItemMutation,
  useImportMenuItemsCsvMutation,
} from "@/api/apiSlice"
import { getStorageUrl } from "@/utils/storageUrl"

interface MenuItem {
  id: number
  name: string
  name_zh?: string
  slug: string
  description: string
  price: number
  unit?: string
  stock_status?: "stock" | "preorder"
  category_id: number
  category?: { name: string }
  is_special: boolean
  is_active: boolean
  image_id?: number
  order?: number
  updated_at: string
}

const emptyForm = {
  name: "",
  name_zh: "",
  slug: "",
  description: "",
  price: "",
  unit: "",
  stock_status: "stock" as "stock" | "preorder",
  category_id: "",
  image_id: "",
  order: "0",
  is_special: false,
  is_active: true,
}

/** High page size: admin previously used 100, so the table + search only saw the first 100 rows by `order`. */
const MENU_ITEMS_LIST_PAGE = 2000

const SAMPLE_MENU_ITEMS_CSV = `category_slug,name,price,description,is_special,is_active,order
pastries,Croissant,3.50,Buttery layered pastry,0,1,0
pastries,Pain au chocolat,4.00,,0,1,1
`

function downloadSampleMenuItemsCsv() {
  const blob = new Blob([SAMPLE_MENU_ITEMS_CSV], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = "sample-menu-items-import.csv"
  a.click()
  URL.revokeObjectURL(url)
}

export function MenuItemsModern() {
  const [searchInput, setSearchInput] = React.useState("")
  const [debouncedSearch, setDebouncedSearch] = React.useState("")
  const [categoryFilter, setCategoryFilter] = React.useState<number | "">("")
  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = React.useState(false)

  React.useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(searchInput.trim()), 300)
    return () => window.clearTimeout(t)
  }, [searchInput])

  const { data, isLoading, refetch } = useGetMenuItemsQuery({
    per_page: debouncedSearch ? 500 : MENU_ITEMS_LIST_PAGE,
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
    ...(categoryFilter !== "" ? { category_id: categoryFilter } : {}),
  })
  const { data: categoriesData } = useGetMenuCategoriesQuery({ per_page: 500 })
  const { data: mediaData } = useGetMediaQuery({ per_page: 1000 })
  const [createItem, { isLoading: isCreating }] = useCreateMenuItemMutation()
  const [updateItem, { isLoading: isUpdating }] = useUpdateMenuItemMutation()
  const [deleteItem] = useDeleteMenuItemMutation()
  const [importMenuItemsCsv, { isLoading: isImporting }] = useImportMenuItemsCsvMutation()
  const csvInputRef = React.useRef<HTMLInputElement>(null)
  
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false)
  const [editingItem, setEditingItem] = React.useState<MenuItem | null>(null)
  const [viewingItem, setViewingItem] = React.useState<MenuItem | null>(null)
  const [isRefreshing, setIsRefreshing] = React.useState(false)
  const [isImportModalOpen, setIsImportModalOpen] = React.useState(false)
  
  const [formData, setFormData] = React.useState({ ...emptyForm })

  const items = data?.data || []
  const categories = (categoriesData?.data || []) as { id: number; name: string }[]
  const mediaFiles = mediaData?.data || []

  const categoryToolbarDropdownTriggerClass =
    "w-full sm:w-[12rem] inline-flex items-center justify-between gap-2 font-normal"

  const categoryButtonText =
    categoryFilter === ""
      ? "All categories"
      : categories.find((c) => c.id === categoryFilter)?.name ?? "Category"

  const categoryToolbar = (
    <div className="relative shrink-0 w-full sm:w-auto">
      <Button
        type="button"
        variant="outline"
        className={categoryToolbarDropdownTriggerClass}
        onClick={() => setIsCategoryMenuOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={isCategoryMenuOpen}
      >
        <span className="truncate text-left min-w-0">{categoryButtonText}</span>
        <ChevronDown className="h-4 w-4 shrink-0" />
      </Button>
      {isCategoryMenuOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsCategoryMenuOpen(false)}
            aria-hidden
          />
          <div className="absolute right-0 mt-2 w-48 bg-[#2D3748] dark:bg-[#2D3748] border border-border rounded-md shadow-xl z-50 opacity-100">
            <div className="p-1 max-h-64 overflow-y-auto">
              <div
                role="option"
                aria-selected={categoryFilter === ""}
                className="relative flex cursor-pointer select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm text-foreground hover:bg-accent hover:text-accent-foreground"
                onClick={() => {
                  setCategoryFilter("")
                  setIsCategoryMenuOpen(false)
                }}
              >
                {categoryFilter === "" && (
                  <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center text-foreground">
                    ✓
                  </span>
                )}
                <span>All categories</span>
              </div>
              {categories.map((cat) => {
                const isSelected = categoryFilter === cat.id
                return (
                  <div
                    key={cat.id}
                    role="option"
                    aria-selected={isSelected}
                    className="relative flex cursor-pointer select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm text-foreground hover:bg-accent hover:text-accent-foreground"
                    onClick={() => {
                      setCategoryFilter(cat.id)
                      setIsCategoryMenuOpen(false)
                    }}
                  >
                    {isSelected && (
                      <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center text-foreground">
                        ✓
                      </span>
                    )}
                    <span className="break-words">{cat.name}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await refetch()
      toast.success("Menu items refreshed successfully")
    } catch (error) {
      toast.error("Failed to refresh items")
    } finally {
      setTimeout(() => setIsRefreshing(false), 500)
    }
  }

  const handleCsvSelected: React.ChangeEventHandler<HTMLInputElement> = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    const fd = new FormData()
    fd.append("file", file)
    try {
      const res = await importMenuItemsCsv(fd).unwrap()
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

  const handleSubmit = async () => {
    try {
      // Auto-generate slug from name if not provided
      const slug = formData.slug || formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
      
      const payload: any = {
        name: formData.name,
        name_zh: formData.name_zh || null,
        slug,
        description: formData.description || null,
        price: parseFloat(formData.price),
        unit: formData.unit || null,
        stock_status: formData.stock_status || "stock",
        category_id: parseInt(formData.category_id),
        image_id: formData.image_id ? parseInt(formData.image_id) : null,
        order: parseInt(formData.order),
        is_special: formData.is_special ? 1 : 0,
        is_active: formData.is_active ? 1 : 0,
      }
      
      if (editingItem) {
        await updateItem({ id: editingItem.id, ...payload }).unwrap()
        toast.success("Product updated successfully")
      } else {
        await createItem(payload).unwrap()
        toast.success("Product created successfully")
      }
      setIsAddModalOpen(false)
      setEditingItem(null)
      setFormData({ ...emptyForm })
      refetch()
    } catch (error: any) {
      const errorMessage = error?.data?.message || "Failed to save product"
      toast.error(errorMessage)
      console.error('Save error:', error)
    }
  }

  const handleEdit = (item: MenuItem) => {
    setEditingItem(item)
    setFormData({
      name: item.name,
      name_zh: item.name_zh || "",
      slug: item.slug || "",
      description: item.description || "",
      price: item.price.toString(),
      unit: item.unit || "",
      stock_status: item.stock_status || "stock",
      category_id: item.category_id.toString(),
      image_id: item.image_id ? item.image_id.toString() : "",
      order: item.order ? item.order.toString() : "0",
      is_special: item.is_special,
      is_active: item.is_active,
    })
    setIsAddModalOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this item?")) {
      try {
        await deleteItem(id).unwrap()
        toast.success("Menu item deleted successfully")
        refetch()
      } catch (error: any) {
        const errorMessage = error?.data?.message || "Failed to delete item"
        toast.error(errorMessage)
      }
    }
  }

  const columns: ColumnDef<MenuItem>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      id: "image",
      header: "Image",
      cell: ({ row }) => {
        const item = row.original;
        const imageFile = mediaFiles.find((m: any) => m.id === item.image_id);
        return (
          <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-700 flex items-center justify-center">
            {imageFile ? (
              <img
                src={getStorageUrl(imageFile.path)}
                alt={item.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-xl">🍰</span>
            )}
          </div>
        );
      },
      enableSorting: false,
    },
    {
      accessorKey: "name",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="hover:bg-transparent p-0"
        >
          Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="font-semibold text-foreground">{row.getValue("name")}</div>
      ),
    },
    {
      accessorKey: "category",
      header: "Category",
      cell: ({ row }) => {
        const category = row.original.category
        return (
          <Badge variant="outline" className="text-foreground">
            {category?.name || 'N/A'}
          </Badge>
        )
      },
    },
    {
      accessorKey: "price",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="hover:bg-transparent p-0"
        >
          Price
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const price = parseFloat(row.getValue("price"))
        return (
          <div className="font-semibold text-foreground">
            ${price.toFixed(2)}
          </div>
        )
      },
    },
    {
      accessorKey: "is_special",
      header: "Special",
      cell: ({ row }) => {
        const isSpecial = row.getValue("is_special")
        return isSpecial ? (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-yellow-500 text-white">
            ⭐ Special
          </span>
        ) : null
      },
    },
    {
      accessorKey: "is_active",
      header: "Status",
      cell: ({ row }) => {
        const isActive = row.getValue("is_active")
        return (
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${isActive ? 'bg-green-500 text-white' : 'bg-gray-600 text-white'}`}>
            {isActive ? "Active" : "Hidden"}
          </span>
        )
      },
    },
    {
      id: "actions",
      header: () => <div className="text-right pr-4">Actions</div>,
      enableHiding: false,
      cell: ({ row }) => {
        const item = row.original

        return (
          <div className="pr-4 flex justify-end">
            <ActionDropdown align="right">
              <ActionDropdownLabel>Actions</ActionDropdownLabel>
              
              <ActionDropdownItem onClick={() => setViewingItem(item)}>
                <Eye className="mr-2 h-4 w-4" />
                View details
              </ActionDropdownItem>
              
              <ActionDropdownItem onClick={() => handleEdit(item)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </ActionDropdownItem>
              
              <ActionDropdownSeparator />
              
              <ActionDropdownItem onClick={() => handleDelete(item.id)} className="text-red-400">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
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
        <p className="text-gray-400 animate-pulse">Loading menu items...</p>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 w-full max-w-full overflow-x-hidden">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Menu Items</h1>
          <p className="text-sm sm:text-base text-foreground opacity-70">
            Manage your menu items and pricing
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
          <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isRefreshing} className="flex-1 sm:flex-none">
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
          <Button onClick={() => {
            setEditingItem(null)
            setFormData({ name: '', slug: '', description: '', price: '', category_id: '', image_id: '', order: '0', is_special: false, is_active: true })
            setIsAddModalOpen(true)
          }} variant="transparent" size="sm" className="flex-1 sm:flex-none">
            <Plus className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">Add Item</span>
            <span className="sm:hidden">Add</span>
          </Button>
        </div>
      </div>

      <Dialog open={isImportModalOpen} onOpenChange={setIsImportModalOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>Import menu items from CSV</DialogTitle>
            <DialogDescription className="text-left space-y-2">
              <span className="block">
                Header row required. Required: <code className="text-xs bg-muted px-1 rounded">name</code>,{" "}
                <code className="text-xs bg-muted px-1 rounded">price</code>. Link to a category using one of:{" "}
                <code className="text-xs bg-muted px-1 rounded">category_id</code>,{" "}
                <code className="text-xs bg-muted px-1 rounded">category_slug</code>, or{" "}
                <code className="text-xs bg-muted px-1 rounded">category_name</code> /{" "}
                <code className="text-xs bg-muted px-1 rounded">category</code>.
              </span>
              <span className="block text-sm opacity-80">
                Optional: <code className="text-xs bg-muted px-1 rounded">slug</code>,{" "}
                <code className="text-xs bg-muted px-1 rounded">description</code>,{" "}
                <code className="text-xs bg-muted px-1 rounded">is_special</code>,{" "}
                <code className="text-xs bg-muted px-1 rounded">is_active</code>,{" "}
                <code className="text-xs bg-muted px-1 rounded">order</code>. Images are not imported. Duplicate slugs are skipped.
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
              onClick={() => downloadSampleMenuItemsCsv()}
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

      <Card>
        <CardHeader>
          <CardTitle className="text-foreground">All Menu Items</CardTitle>
          <CardDescription className="text-foreground opacity-70">
            View and manage your menu offerings
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={items}
            searchPlaceholder="Search by name, slug, or description…"
            searchValue={searchInput}
            onSearchChange={setSearchInput}
            toolbarActions={categoryToolbar}
          />
        </CardContent>
      </Card>

      {/* Add/Edit Modal */}
      <Dialog open={isAddModalOpen} onOpenChange={(open) => {
        setIsAddModalOpen(open)
        if (!open) {
          setEditingItem(null)
          setFormData({ ...emptyForm })
        }
      }}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? 'Edit Product' : 'Create New Product'}
            </DialogTitle>
            <DialogDescription>
              {editingItem ? 'Update product information' : 'Fill in the product details below'}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={async (e) => {
            e.preventDefault()
            await handleSubmit()
          }}>
            <div className="space-y-5 py-4">
              {/* Current Image Preview (Edit Mode) */}
              {editingItem && formData.image_id && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Current Image</h3>
                  <div className="w-full h-32 rounded-lg overflow-hidden bg-gray-800">
                    {mediaFiles.find((m: any) => m.id === parseInt(formData.image_id)) ? (
                      <img
                        src={getStorageUrl(mediaFiles.find((m: any) => m.id === parseInt(formData.image_id))?.path || '')}
                        alt={editingItem.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl">🍰</div>
                    )}
                  </div>
                </div>
              )}

              {/* Item Information */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Item Information</h3>
                
                <div>
                  <Label htmlFor="name">Product Name (EN) *</Label>
                  <Input 
                    id="name"
                    value={formData.name} 
                    onChange={(e) => {
                      const name = e.target.value
                      setFormData({
                        ...formData, 
                        name,
                        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
                      })
                    }} 
                    placeholder="e.g., Shanghai Bok Choy"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="name_zh">Product Name (ZH)</Label>
                  <Input
                    id="name_zh"
                    value={formData.name_zh}
                    onChange={(e) => setFormData({ ...formData, name_zh: e.target.value })}
                    placeholder="e.g., 上海青"
                  />
                </div>
                
                <div>
                  <Label htmlFor="slug">URL Slug *</Label>
                  <Input 
                    id="slug"
                    value={formData.slug} 
                    onChange={(e) => setFormData({...formData, slug: e.target.value})} 
                    placeholder="chocolate-croissant"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1.5">
                    Auto-generated from name. Used in URLs
                  </p>
                </div>
                
                <div>
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Textarea 
                    id="description"
                    value={formData.description} 
                    onChange={(e) => setFormData({...formData, description: e.target.value})} 
                    placeholder="Describe this item..."
                    maxLength={300}
                    showCounter
                    className="min-h-[50px]"
                  />
                </div>
              </div>

              {/* Pricing & Category */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Pricing & Category</h3>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="price">Price (ETB) *</Label>
                    <Input 
                      id="price"
                      type="number" 
                      step="0.01"
                      min="0"
                      value={formData.price} 
                      onChange={(e) => setFormData({...formData, price: e.target.value})} 
                      placeholder="180"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="unit">Unit</Label>
                    <Input
                      id="unit"
                      value={formData.unit}
                      onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                      placeholder="e.g., 500g"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="category_id">Category *</Label>
                    <Select 
                      id="category_id"
                      value={formData.category_id}
                      onChange={(e) => setFormData({...formData, category_id: e.target.value})}
                      required
                    >
                      <option value="">Select category</option>
                      {categories.map((cat: any) => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="stock_status">Stock Status</Label>
                    <Select
                      id="stock_status"
                      value={formData.stock_status}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          stock_status: e.target.value as "stock" | "preorder",
                        })
                      }
                    >
                      <option value="stock">In stock</option>
                      <option value="preorder">Preorder</option>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Item Image */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Item Image</h3>
                
                <div>
                  <Label>Choose Image (Optional)</Label>
                  <div className="mt-2 grid grid-cols-4 gap-2 p-3 bg-gray-800/30 rounded-lg border border-gray-700 max-h-[240px] overflow-y-auto">
                    {/* No Image Option */}
                    <div
                      onClick={() => setFormData({...formData, image_id: ''})}
                      className={`relative aspect-square rounded-lg border-2 cursor-pointer transition-all flex items-center justify-center ${
                        !formData.image_id 
                          ? 'border-gold bg-gold/20' 
                          : 'border-gray-600 hover:border-gray-500'
                      }`}
                    >
                      <div className="text-center">
                        <X className="h-6 w-6 mx-auto text-gray-400" />
                        <p className="text-[10px] text-gray-400 mt-1">No Image</p>
                      </div>
                      {!formData.image_id && (
                        <div className="absolute top-1 right-1 w-5 h-5 bg-gold rounded-full flex items-center justify-center">
                          <Check className="h-3 w-3 text-white" />
                        </div>
                      )}
                    </div>
                    
                    {/* Image Options */}
                    {mediaFiles.filter((file: any) => file.mime?.startsWith('image/')).map((file: any) => {
                      const imageUrl = file.url || file.path || ''
                      const isSelected = formData.image_id === file.id.toString()
                      
                      return (
                        <div
                          key={file.id}
                          onClick={() => setFormData({...formData, image_id: file.id.toString()})}
                          className={`relative aspect-square rounded-lg border-2 cursor-pointer transition-all overflow-hidden ${
                            isSelected 
                              ? 'border-gold ring-2 ring-gold/50' 
                              : 'border-gray-600 hover:border-gray-500'
                          }`}
                        >
                          <img 
                            src={imageUrl} 
                            alt={file.title || 'Media'}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23374151" width="100" height="100"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-size="40"%3E🖼️%3C/text%3E%3C/svg%3E'
                            }}
                          />
                          {isSelected && (
                            <div className="absolute top-1 right-1 w-5 h-5 bg-gold rounded-full flex items-center justify-center">
                              <Check className="h-3 w-3 text-white" />
                            </div>
                          )}
                          <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-[9px] px-1 py-0.5 truncate">
                            {file.title || 'Untitled'}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                  <p className="text-xs text-gray-500 mt-1.5">
                    Click an image to select it for this menu item
                  </p>
                </div>
              </div>

              {/* Display Settings */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Display Settings</h3>
                
                <div>
                  <Label htmlFor="order">Display Order</Label>
                  <Input 
                    id="order"
                    type="number" 
                    min="0"
                    value={formData.order} 
                    onChange={(e) => setFormData({...formData, order: e.target.value})} 
                    placeholder="0"
                  />
                  <p className="text-xs text-gray-500 mt-1.5">
                    Lower numbers appear first in the menu
                  </p>
                </div>
              </div>

              {/* Options */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Options</h3>
                
                {/* Special Item */}
                <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-800/30 border border-gray-700">
                  <Checkbox 
                    id="is_special"
                    checked={formData.is_special} 
                    onCheckedChange={(checked) => setFormData({...formData, is_special: !!checked})} 
                  />
                  <div className="flex-1">
                    <Label htmlFor="is_special" className="cursor-pointer font-semibold">
                      ✓ Mark as Special Item
                    </Label>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Special items will be highlighted in your menu
                    </p>
                  </div>
                </div>

                {/* Active Status */}
                <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-800/30 border border-gray-700">
                  <Checkbox 
                    id="is_active"
                    checked={formData.is_active} 
                    onCheckedChange={(checked) => setFormData({...formData, is_active: !!checked})} 
                  />
                  <div className="flex-1">
                    <Label htmlFor="is_active" className="cursor-pointer font-semibold">
                      ✓ Active Item
                    </Label>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Inactive items won't be displayed in the public menu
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
                  setFormData({ name: '', slug: '', description: '', price: '', category_id: '', image_id: '', order: '0', is_special: false, is_active: true })
                }}
              >
                Reset
              </Button>
              <Button type="submit" variant="transparent" disabled={isCreating || isUpdating}>
                {(isCreating || isUpdating) ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>{editingItem ? 'Updating...' : 'Creating...'}</span>
                  </div>
                ) : (
                  editingItem ? 'Update Item' : 'Create Item'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Details Modal */}
      <Dialog open={!!viewingItem} onOpenChange={() => setViewingItem(null)}>
        <DialogContent className="sm:max-w-[650px]">
          <DialogHeader>
            <DialogTitle>
              {viewingItem?.name}
            </DialogTitle>
            <DialogDescription>
              Menu item information and details
            </DialogDescription>
          </DialogHeader>
          
          {viewingItem && (
            <div className="space-y-4 py-4">
              {/* Item Image */}
              {viewingItem.image_id && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Item Image</h3>
                  <div className="w-full h-48 rounded-lg overflow-hidden bg-gray-800">
                    {mediaFiles.find((m: any) => m.id === viewingItem.image_id) ? (
                      <img
                        src={getStorageUrl(mediaFiles.find((m: any) => m.id === viewingItem.image_id)?.path || '')}
                        alt={viewingItem.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-6xl">🍰</div>
                    )}
                  </div>
                </div>
              )}

              {/* Item Information */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Item Information</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Item Name</Label>
                    <p className="text-white font-medium mt-1">{viewingItem.name}</p>
                  </div>
                  <div>
                    <Label className="text-xs">URL Slug</Label>
                    <p className="text-white font-mono mt-1 text-sm">{viewingItem.slug}</p>
                  </div>
                </div>
                {viewingItem.description && (
                  <div>
                    <Label className="text-xs">Description</Label>
                    <p className="text-gray-300 mt-1 p-2 text-sm bg-gray-800/30 rounded-lg border border-gray-700">
                      {viewingItem.description}
                    </p>
                  </div>
                )}
              </div>

              {/* Pricing & Category */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Pricing & Category</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Price</Label>
                    <p className="text-white font-semibold text-lg mt-1">
                      ${viewingItem.price.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <Label className="text-xs">Category</Label>
                    <div className="mt-1">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-500 text-white">
                        {viewingItem.category?.name || 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Display Settings */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Display Settings</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Display Order</Label>
                    <p className="text-white font-medium mt-1">{viewingItem.order || 0}</p>
                  </div>
                  <div>
                    <Label className="text-xs">Image Status</Label>
                    <p className="text-white font-medium mt-1">{viewingItem.image_id ? '✓ Has Image' : '✗ No Image'}</p>
                  </div>
                </div>
              </div>

              {/* Status & Options */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Status & Options</h3>
                <div className="flex gap-2">
                  {viewingItem.is_special && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-yellow-500 text-white">
                      ⭐ Special
                    </span>
                  )}
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${viewingItem.is_active ? 'bg-green-500 text-white' : 'bg-gray-600 text-white'}`}>
                    {viewingItem.is_active ? "Active" : "Hidden"}
                  </span>
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button onClick={() => setViewingItem(null)} variant="outline">Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default MenuItemsModern

