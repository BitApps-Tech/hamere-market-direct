/**
 * Modern Gallery Page
 */

import * as React from "react"
import { ColumnDef } from "@tanstack/react-table"
import { Eye, Edit, Trash2, RefreshCw, Plus, Check } from "lucide-react"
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
import { useGetGalleryQuery, useGetMediaQuery, useCreateGalleryItemMutation, useUpdateGalleryItemMutation, useDeleteGalleryItemMutation } from "@/api/apiSlice"

interface GalleryItem {
  id: number
  title: string
  caption?: string
  image_id: number
  order?: number
  is_active: boolean
  image?: { path: string; url?: string }
  image_url?: string
  updated_at: string
}

export function GalleryModern() {
  const { data, isLoading, refetch } = useGetGalleryQuery({ per_page: 100 })
  const { data: mediaData } = useGetMediaQuery({ per_page: 1000 })
  const [createItem] = useCreateGalleryItemMutation()
  const [updateItem] = useUpdateGalleryItemMutation()
  const [deleteItem] = useDeleteGalleryItemMutation()
  
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false)
  const [editingItem, setEditingItem] = React.useState<GalleryItem | null>(null)
  const [viewingItem, setViewingItem] = React.useState<GalleryItem | null>(null)
  const [isRefreshing, setIsRefreshing] = React.useState(false)
  
  const [formData, setFormData] = React.useState({
    title: '',
    caption: '',
    image_id: '',
    order: '0',
    is_active: true,
  })

  const items = data?.data || []
  const mediaFiles = mediaData?.data || []

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await refetch()
      toast.success("Gallery refreshed successfully")
    } finally {
      setTimeout(() => setIsRefreshing(false), 500)
    }
  }
  
  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this gallery item?")) {
      try {
        await deleteItem(id).unwrap()
        toast.success("Gallery item deleted successfully")
        refetch()
      } catch (error: any) {
        const errorMessage = error?.data?.message || "Failed to delete gallery item"
        toast.error(errorMessage)
      }
    }
  }

  const handleSubmit = async () => {
    try {
      const payload: any = {
        title: formData.title,
        caption: formData.caption || null,
        image_id: parseInt(formData.image_id),
        order: parseInt(formData.order),
        is_active: formData.is_active ? 1 : 0,
      }
      
      if (editingItem) {
        await updateItem({ id: editingItem.id, ...payload }).unwrap()
        toast.success("Gallery item updated successfully")
      } else {
        await createItem(payload).unwrap()
        toast.success("Gallery item created successfully")
      }
      setIsAddModalOpen(false)
      setEditingItem(null)
      setFormData({ title: '', caption: '', image_id: '', order: '0', is_active: true })
      refetch()
    } catch (error: any) {
      const errorMessage = error?.data?.message || "Failed to save gallery item"
      toast.error(errorMessage)
    }
  }

  const handleEdit = (item: GalleryItem) => {
    setEditingItem(item)
    setFormData({
      title: item.title,
      caption: item.caption || '',
      image_id: item.image_id ? item.image_id.toString() : '',
      order: item.order ? item.order.toString() : '0',
      is_active: item.is_active,
    })
    setIsAddModalOpen(true)
  }

  const columns: ColumnDef<GalleryItem>[] = [
    {
      id: "select",
      header: ({ table }) => <Checkbox checked={table.getIsAllPageRowsSelected()} onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)} />,
      cell: ({ row }) => <Checkbox checked={row.getIsSelected()} onCheckedChange={(v) => row.toggleSelected(!!v)} />,
    },
    {
      id: "image",
      header: "Image",
      cell: ({ row }) => {
        const item = row.original
        const imageUrl = item.image_url || item.image?.url || item.image?.path
        return (
          <div className="flex items-center gap-3">
            {imageUrl ? (
              <img 
                src={imageUrl} 
                alt={item.title}
                className="w-12 h-12 rounded-md object-cover border border-border"
                onError={(e) => {
                  e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="48" height="48"%3E%3Crect width="48" height="48" fill="%23374151"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%23fff" font-size="24"%3E🖼️%3C/text%3E%3C/svg%3E'
                }}
              />
            ) : (
              <div className="w-12 h-12 rounded-md border border-border flex items-center justify-center bg-muted text-2xl">
                🖼️
              </div>
            )}
          </div>
        )
      },
      enableSorting: false,
    },
    {
      accessorKey: "title",
      header: "Title",
      cell: ({ row }) => <div className="font-semibold text-foreground">{row.getValue("title")}</div>,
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
                View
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
        <p className="text-gray-400 animate-pulse">Loading gallery...</p>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 w-full max-w-full overflow-x-hidden">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div><h1 className="text-2xl sm:text-3xl font-bold text-foreground">Gallery</h1><p className="text-foreground opacity-70">Manage your image gallery</p></div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isRefreshing} className="flex-1 sm:flex-none"><RefreshCw className={`h-4 w-4 sm:mr-2 ${isRefreshing ? 'animate-spin' : ''}`} /><span className="hidden sm:inline">Refresh</span></Button>
          <Button onClick={() => { setEditingItem(null); setFormData({ title: '', caption: '', image_id: '', order: '0', is_active: true }); setIsAddModalOpen(true) }} variant="transparent" size="sm" className="flex-1 sm:flex-none"><Plus className="h-4 w-4 sm:mr-2" /><span className="hidden sm:inline">Add Image</span><span className="sm:hidden">Add</span></Button>
        </div>
      </div>

      <Card><CardHeader><CardTitle className="text-foreground">Gallery Images</CardTitle><CardDescription className="text-foreground opacity-70">Manage gallery images</CardDescription></CardHeader><CardContent><DataTable columns={columns} data={items} searchKey="title" searchPlaceholder="Search images..." /></CardContent></Card>

      <Dialog open={isAddModalOpen} onOpenChange={(open) => {
        setIsAddModalOpen(open)
        if (!open) {
          setEditingItem(null)
          setFormData({ title: '', caption: '', image_id: '', order: '0', is_active: true })
        }
      }}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? 'Edit Gallery Image' : 'Add New Gallery Image'}
            </DialogTitle>
            <DialogDescription>
              {editingItem ? 'Update gallery image information' : 'Upload a new image to your gallery'}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={async (e) => {
            e.preventDefault()
            await handleSubmit()
          }}>
            <div className="space-y-5 py-4">
              {/* Gallery Information */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Gallery Information</h3>
                
                <div>
                  <Label htmlFor="title">Image Title *</Label>
                  <Input 
                    id="title"
                    value={formData.title} 
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    placeholder="e.g., Chocolate Cake Display"
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="caption">Caption (Optional)</Label>
                  <Textarea 
                    id="caption"
                    value={formData.caption} 
                    onChange={(e) => setFormData({...formData, caption: e.target.value})}
                    placeholder="Add a caption..."
                    maxLength={200}
                    showCounter
                    className="min-h-[50px]"
                  />
                </div>
              </div>

              {/* Image Selection */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Gallery Image</h3>
                
                <div>
                  <Label>Choose Image *</Label>
                  <div className="mt-2 grid grid-cols-4 gap-2 p-3 bg-gray-800/30 rounded-lg border border-gray-700 max-h-[240px] overflow-y-auto">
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
                    Click an image to select it for this gallery item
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
                    Lower numbers appear first in the gallery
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
                      ✓ Active Gallery Item
                    </Label>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Inactive items won't be displayed in the public gallery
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
                  setFormData({ title: '', caption: '', image_id: '', order: '0', is_active: true })
                }}
              >
                Reset
              </Button>
              <Button type="submit" variant="transparent" disabled={!formData.image_id}>
                {editingItem ? 'Update Gallery Item' : 'Create Gallery Item'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!viewingItem} onOpenChange={() => setViewingItem(null)}>
        <DialogContent className="sm:max-w-[650px]">
          <DialogHeader>
            <DialogTitle>{viewingItem?.title}</DialogTitle>
            <DialogDescription>Gallery item information and details</DialogDescription>
          </DialogHeader>
          {viewingItem && (
            <div className="space-y-4 py-4">
              {/* Image Preview */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Image Preview</h3>
                <div className="w-full">
                  <img 
                    src={viewingItem.image_url || viewingItem.image?.url || viewingItem.image?.path || '/placeholder.svg'} 
                    alt={viewingItem.title}
                    className="w-full h-80 object-contain rounded-lg border border-gray-700 bg-gray-800/30"
                    onError={(e) => { e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23374151" width="100" height="100"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-size="40"%3E🖼️%3C/text%3E%3C/svg%3E' }}
                  />
                </div>
              </div>

              {/* Gallery Information */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Gallery Information</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Image Title</Label>
                    <p className="text-white font-medium mt-1">{viewingItem.title}</p>
                  </div>
                  <div>
                    <Label className="text-xs">Display Order</Label>
                    <p className="text-white font-medium mt-1">{viewingItem.order || 0}</p>
                  </div>
                </div>
                {viewingItem.caption && (
                  <div>
                    <Label className="text-xs">Caption</Label>
                    <p className="text-gray-300 mt-1 p-2 text-sm bg-gray-800/30 rounded-lg border border-gray-700">
                      {viewingItem.caption}
                    </p>
                  </div>
                )}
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
          <DialogFooter>
            <Button onClick={() => setViewingItem(null)} variant="outline">Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default GalleryModern

