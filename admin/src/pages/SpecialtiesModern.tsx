/**
 * Modern Specialties Page with shadcn DataTable
 */

import * as React from "react"
import { ColumnDef } from "@tanstack/react-table"
import { Eye, Edit, Trash2, ArrowUpDown, RefreshCw, Plus, Check, X, Upload, Download } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DataTable } from "@/components/ui/data-table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ActionDropdown, ActionDropdownLabel, ActionDropdownItem, ActionDropdownSeparator } from "@/components/ui/action-dropdown"
import {
  useGetSpecialtiesQuery,
  useGetMediaQuery,
  useCreateSpecialtyMutation,
  useUpdateSpecialtyMutation,
  useDeleteSpecialtyMutation,
  useImportSpecialtiesCsvMutation,
} from "@/api/apiSlice"
import { getStorageUrl } from "@/utils/storageUrl"

interface Specialty {
  id: number
  title: string
  slug: string
  excerpt: string
  description: string
  image_id?: number
  order?: number
  is_active: boolean
  updated_at: string
}

const SAMPLE_SPECIALTIES_CSV = `title,slug,excerpt,description,is_active,order
Wedding Cakes,wedding-cakes,Custom tiered cakes,,1,0
Corporate Catering,corporate-catering,Office and events,,1,1
`

function downloadSampleSpecialtiesCsv() {
  const blob = new Blob([SAMPLE_SPECIALTIES_CSV], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = "sample-specialties-import.csv"
  a.click()
  URL.revokeObjectURL(url)
}

export function SpecialtiesModern() {
  const { data, isLoading, refetch } = useGetSpecialtiesQuery({ per_page: 100 })
  const { data: mediaData } = useGetMediaQuery({ per_page: 1000 })
  const [createSpecialty, { isLoading: isCreating }] = useCreateSpecialtyMutation()
  const [updateSpecialty, { isLoading: isUpdating }] = useUpdateSpecialtyMutation()
  const [deleteSpecialty] = useDeleteSpecialtyMutation()
  const [importSpecialtiesCsv, { isLoading: isImporting }] = useImportSpecialtiesCsvMutation()
  const csvInputRef = React.useRef<HTMLInputElement>(null)
  
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false)
  const [editingItem, setEditingItem] = React.useState<Specialty | null>(null)
  const [viewingItem, setViewingItem] = React.useState<Specialty | null>(null)
  const [isRefreshing, setIsRefreshing] = React.useState(false)
  const [isImportModalOpen, setIsImportModalOpen] = React.useState(false)
  
  const [formData, setFormData] = React.useState({
    title: '',
    slug: '',
    excerpt: '',
    description: '',
    image_id: '',
    order: '0',
    is_active: true,
  })

  const specialties = data?.data || []
  const mediaFiles = mediaData?.data || []

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await refetch()
      toast.success("Specialties refreshed")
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
      const res = await importSpecialtiesCsv(fd).unwrap()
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
      // Auto-generate slug from title if not provided
      const slug = formData.slug || formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
      
      const payload: any = {
        title: formData.title,
        slug,
        excerpt: formData.excerpt,
        description: formData.description || null,
        image_id: formData.image_id ? parseInt(formData.image_id) : null,
        order: parseInt(formData.order),
        is_active: formData.is_active ? 1 : 0,
      }
      
      if (editingItem) {
        await updateSpecialty({ id: editingItem.id, ...payload }).unwrap()
        toast.success("Specialty updated successfully")
      } else {
        await createSpecialty(payload).unwrap()
        toast.success("Specialty created successfully")
      }
      setIsAddModalOpen(false)
      setEditingItem(null)
      setFormData({ title: '', slug: '', excerpt: '', description: '', image_id: '', order: '0', is_active: true })
      refetch()
    } catch (error: any) {
      const errorMessage = error?.data?.message || "Failed to save specialty"
      toast.error(errorMessage)
    }
  }

  const handleEdit = (item: Specialty) => {
    setEditingItem(item)
    setFormData({ 
      title: item.title,
      slug: item.slug || '',
      excerpt: item.excerpt,
      description: item.description || '',
      image_id: item.image_id ? item.image_id.toString() : '',
      order: item.order ? item.order.toString() : '0',
      is_active: item.is_active,
    })
    setIsAddModalOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this specialty?")) {
      try {
        await deleteSpecialty(id).unwrap()
        toast.success("Specialty deleted successfully")
        refetch()
      } catch (error: any) {
        const errorMessage = error?.data?.message || "Failed to delete specialty"
        toast.error(errorMessage)
      }
    }
  }

  const columns: ColumnDef<Specialty>[] = [
    {
      id: "select",
      header: ({ table }) => <Checkbox checked={table.getIsAllPageRowsSelected()} onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)} />,
      cell: ({ row }) => <Checkbox checked={row.getIsSelected()} onCheckedChange={(v) => row.toggleSelected(!!v)} />,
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
                alt={item.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-xl">⭐</span>
            )}
          </div>
        );
      },
      enableSorting: false,
    },
    {
      accessorKey: "title",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")} className="hover:bg-transparent p-0">
          Title <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => <div className="font-semibold text-foreground">{row.getValue("title")}</div>,
    },
    {
      accessorKey: "excerpt",
      header: "Excerpt",
      cell: ({ row }) => <div className="text-foreground opacity-70 max-w-md truncate">{row.getValue("excerpt")}</div>,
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
        <p className="text-gray-400 animate-pulse">Loading specialties...</p>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 w-full max-w-full overflow-x-hidden">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Specialties</h1>
          <p className="text-sm sm:text-base text-foreground opacity-70">Showcase your signature items</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto flex-wrap">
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
          <Button onClick={() => { setEditingItem(null); setFormData({ title: '', slug: '', excerpt: '', description: '', image_id: '', order: '0', is_active: true }); setIsAddModalOpen(true) }} variant="transparent" size="sm" className="flex-1 sm:flex-none">
            <Plus className="h-4 w-4 sm:mr-2" /><span className="hidden sm:inline">Add Specialty</span><span className="sm:hidden">Add</span>
          </Button>
        </div>
      </div>

      <Dialog open={isImportModalOpen} onOpenChange={setIsImportModalOpen}>
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle>Import specialties from CSV</DialogTitle>
            <DialogDescription className="text-left space-y-2">
              <span className="block">
                The first row must be headers. Required: <code className="text-xs bg-muted px-1 rounded">title</code> (or{" "}
                <code className="text-xs bg-muted px-1 rounded">name</code>). Optional:{" "}
                <code className="text-xs bg-muted px-1 rounded">slug</code>,{" "}
                <code className="text-xs bg-muted px-1 rounded">excerpt</code>,{" "}
                <code className="text-xs bg-muted px-1 rounded">description</code>,{" "}
                <code className="text-xs bg-muted px-1 rounded">is_active</code>,{" "}
                <code className="text-xs bg-muted px-1 rounded">order</code>.
              </span>
              <span className="block text-sm opacity-80">
                Images are not imported. Rows with an existing <code className="text-xs bg-muted px-1 rounded">slug</code> are skipped.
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
              onClick={() => downloadSampleSpecialtiesCsv()}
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
          <CardTitle className="text-foreground">All Specialties</CardTitle>
          <CardDescription className="text-foreground opacity-70">Manage your signature items</CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable columns={columns} data={specialties} searchKey="title" searchPlaceholder="Filter specialties..." />
        </CardContent>
      </Card>

      <Dialog open={isAddModalOpen} onOpenChange={(open) => {
        setIsAddModalOpen(open)
        if (!open) {
          setEditingItem(null)
          setFormData({ title: '', slug: '', excerpt: '', description: '', image_id: '', order: '0', is_active: true })
        }
      }}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? 'Edit Specialty' : 'Create New Specialty'}
            </DialogTitle>
            <DialogDescription>
              {editingItem ? 'Update specialty information' : 'Fill in the specialty details below'}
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
                        alt={editingItem.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl">⭐</div>
                    )}
                  </div>
                </div>
              )}

              {/* Specialty Information */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Specialty Information</h3>
                
                <div>
                  <Label htmlFor="title">Specialty Title *</Label>
                  <Input 
                    id="title"
                    value={formData.title} 
                    onChange={(e) => {
                      const title = e.target.value
                      setFormData({
                        ...formData, 
                        title,
                        slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
                      })
                    }}
                    placeholder="e.g., Chef's Special Croissant"
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="slug">URL Slug *</Label>
                  <Input 
                    id="slug"
                    value={formData.slug} 
                    onChange={(e) => setFormData({...formData, slug: e.target.value})}
                    placeholder="chefs-special-croissant"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1.5">
                    Auto-generated from title. Used in URLs
                  </p>
                </div>
                
                <div>
                  <Label htmlFor="excerpt">Short Description *</Label>
                  <Textarea 
                    id="excerpt"
                    value={formData.excerpt} 
                    onChange={(e) => setFormData({...formData, excerpt: e.target.value})}
                    placeholder="A brief summary..."
                    maxLength={150}
                    showCounter
                    className="min-h-[50px]"
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="description">Full Description (Optional)</Label>
                  <Textarea 
                    id="description"
                    value={formData.description} 
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="Detailed information..."
                    maxLength={1000}
                    showCounter
                    className="min-h-[60px]"
                  />
                </div>
              </div>

              {/* Specialty Image */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Specialty Image</h3>
                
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
                    Click an image to select it for this specialty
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
                    Lower numbers appear first
                  </p>
                </div>
              </div>

              {/* Active Status */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Status</h3>
                
                <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-800/30 border border-gray-700">
                  <Checkbox 
                    id="is_active"
                    checked={formData.is_active} 
                    onCheckedChange={(checked) => setFormData({...formData, is_active: !!checked})} 
                  />
                  <div className="flex-1">
                    <Label htmlFor="is_active" className="cursor-pointer font-semibold">
                      ✓ Active Specialty
                    </Label>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Inactive specialties won't be displayed on the website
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
                  setFormData({ title: '', slug: '', excerpt: '', description: '', image_id: '', order: '0', is_active: true })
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
                  editingItem ? 'Update Specialty' : 'Create Specialty'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!viewingItem} onOpenChange={() => setViewingItem(null)}>
        <DialogContent className="sm:max-w-[650px]">
          <DialogHeader>
            <DialogTitle>{viewingItem?.title}</DialogTitle>
            <DialogDescription>Specialty information and details</DialogDescription>
          </DialogHeader>
          {viewingItem && (
            <div className="space-y-4 py-4">
              {/* Specialty Image */}
              {viewingItem.image_id && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Specialty Image</h3>
                  <div className="w-full h-48 rounded-lg overflow-hidden bg-gray-800">
                    {mediaFiles.find((m: any) => m.id === viewingItem.image_id) ? (
                      <img
                        src={getStorageUrl(mediaFiles.find((m: any) => m.id === viewingItem.image_id)?.path || '')}
                        alt={viewingItem.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-6xl">⭐</div>
                    )}
                  </div>
                </div>
              )}

              {/* Specialty Information */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Specialty Information</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Specialty Title</Label>
                    <p className="text-white font-medium mt-1">{viewingItem.title}</p>
                  </div>
                  <div>
                    <Label className="text-xs">URL Slug</Label>
                    <p className="text-white font-mono mt-1 text-sm">{viewingItem.slug}</p>
                  </div>
                </div>
                <div>
                  <Label className="text-xs">Short Description</Label>
                  <p className="text-gray-300 mt-1 p-2 text-sm bg-gray-800/30 rounded-lg border border-gray-700">
                    {viewingItem.excerpt}
                  </p>
                </div>
                {viewingItem.description && (
                  <div>
                    <Label className="text-xs">Full Description</Label>
                    <p className="text-gray-300 mt-1 p-2 text-sm bg-gray-800/30 rounded-lg border border-gray-700">
                      {viewingItem.description}
                    </p>
                  </div>
                )}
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

              {/* Status */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Status</h3>
                <div>
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${viewingItem.is_active ? 'bg-green-500 text-white' : 'bg-gray-600 text-white'}`}>
                    {viewingItem.is_active ? "Active" : "Hidden"}
                  </span>
                </div>
              </div>
            </div>
          )}
          <DialogFooter><Button onClick={() => setViewingItem(null)} variant="outline">Close</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default SpecialtiesModern

