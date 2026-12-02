/**
 * Modern Media Library Page
 */

import * as React from "react"
import { ColumnDef } from "@tanstack/react-table"
import { Trash2, RefreshCw, Upload, Eye, Edit } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DataTable } from "@/components/ui/data-table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ActionDropdown, ActionDropdownLabel, ActionDropdownItem, ActionDropdownSeparator } from "@/components/ui/action-dropdown"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { useGetMediaQuery, useDeleteMediaMutation, useUploadMediaMutation, useUpdateMediaMutation } from "@/api/apiSlice"

interface Media {
  id: number
  path: string
  url?: string
  mime: string
  size: number
  title: string
  description?: string
  alt_text?: string
  created_at: string
}

export function MediaLibraryModern() {
  const { data, isLoading, refetch } = useGetMediaQuery({ per_page: 100 })
  const [deleteMedia] = useDeleteMediaMutation()
  const [uploadMedia, { isLoading: isUploading }] = useUploadMediaMutation()
  const [updateMedia] = useUpdateMediaMutation()
  const [isRefreshing, setIsRefreshing] = React.useState(false)
  const [isUploadModalOpen, setIsUploadModalOpen] = React.useState(false)
  const [viewingMedia, setViewingMedia] = React.useState<Media | null>(null)
  const [editingMedia, setEditingMedia] = React.useState<Media | null>(null)
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = React.useState<string>('')
  
  const [formData, setFormData] = React.useState({
    title: '',
    description: '',
    alt_text: '',
  })

  const media = data?.data || []

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await refetch()
      toast.success("Media library refreshed successfully")
    } finally {
      setTimeout(() => setIsRefreshing(false), 500)
    }
  }

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this file?")) {
      try {
        await deleteMedia(id).unwrap()
        toast.success("File deleted successfully")
        refetch()
      } catch (error: any) {
        const errorMessage = error?.data?.message || "Failed to delete file"
        toast.error(errorMessage)
      }
    }
  }
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      if (file.type.startsWith('image/')) {
        setPreviewUrl(URL.createObjectURL(file))
      }
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error("Please select a file")
      return
    }
    
    try {
      const uploadFormData = new FormData()
      uploadFormData.append('file', selectedFile)
      uploadFormData.append('title', formData.title || selectedFile.name)
      uploadFormData.append('description', formData.description || '')
      uploadFormData.append('alt_text', formData.alt_text || '')
      
      await uploadMedia(uploadFormData).unwrap()
      toast.success("File uploaded successfully")
      setIsUploadModalOpen(false)
      setSelectedFile(null)
      setPreviewUrl('')
      setFormData({ title: '', description: '', alt_text: '' })
      refetch()
    } catch (error: any) {
      const errorMessage = error?.data?.message || "Failed to upload file"
      toast.error(errorMessage)
    }
  }

  const handleEdit = (media: Media) => {
    setEditingMedia(media)
    setFormData({
      title: media.title || '',
      description: media.description || '',
      alt_text: media.alt_text || ''
    })
  }

  const handleUpdate = async () => {
    if (!editingMedia) return

    try {
      await updateMedia({
        id: editingMedia.id,
        ...formData
      }).unwrap()
      toast.success("Media updated successfully")
      setEditingMedia(null)
      refetch()
    } catch (error: any) {
      const errorMessage = error?.data?.message || "Failed to update media"
      toast.error(errorMessage)
    }
  }

  const columns: ColumnDef<Media>[] = [
    { 
      id: "select", 
      header: ({ table }) => <Checkbox checked={table.getIsAllPageRowsSelected()} onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)} />, 
      cell: ({ row }) => <Checkbox checked={row.getIsSelected()} onCheckedChange={(v) => row.toggleSelected(!!v)} /> 
    },
    {
      id: "preview",
      header: "Preview",
      cell: ({ row }) => {
        const item = row.original
        const isImage = item.mime.startsWith('image/')
        const imageUrl = item.url || item.path
        
        return isImage ? (
          imageUrl ? (
            <img 
              src={imageUrl} 
              alt={item.title || 'Media'}
              className="w-12 h-12 rounded-md object-cover border border-border cursor-pointer"
              onClick={() => setViewingMedia(item)}
              onError={(e) => { 
                e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="48" height="48"%3E%3Crect width="48" height="48" fill="%23374151"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%23fff" font-size="24"%3E🖼️%3C/text%3E%3C/svg%3E'
              }}
            />
          ) : (
            <div className="w-12 h-12 rounded-md border border-border flex items-center justify-center bg-muted text-2xl cursor-pointer" onClick={() => setViewingMedia(item)}>
              🖼️
            </div>
          )
        ) : (
          <div className="w-12 h-12 rounded-md border border-border flex items-center justify-center bg-muted">
            <span className="text-2xl">📄</span>
          </div>
        )
      },
      enableSorting: false,
    },
    { accessorKey: "title", header: "Title", cell: ({ row }) => <div className="font-semibold text-foreground">{row.getValue("title") || 'Untitled'}</div> },
    { accessorKey: "mime", header: "Type", cell: ({ row }) => <div className="text-foreground opacity-70 text-sm">{row.getValue("mime")}</div> },
    { accessorKey: "size", header: "Size", cell: ({ row }) => <div className="text-foreground opacity-70 text-sm">{((row.getValue("size") as number) / 1024).toFixed(2)} KB</div> },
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
              
              <ActionDropdownItem onClick={() => setViewingMedia(item)}>
                <Eye className="mr-2 h-4 w-4" />
                View Details
              </ActionDropdownItem>
              
              <ActionDropdownItem onClick={() => handleEdit(item)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit Details
              </ActionDropdownItem>
              
              <ActionDropdownSeparator />
              
              <ActionDropdownItem onClick={() => handleDelete(item.id)} className="text-red-400">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete File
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
        <p className="text-gray-400 animate-pulse">Loading media library...</p>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 w-full max-w-full overflow-x-hidden">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div><h1 className="text-2xl sm:text-3xl font-bold text-foreground">Media Library</h1><p className="text-foreground opacity-70">Manage uploaded files</p></div>
        <div className="flex gap-2 w-full sm:w-auto">
          <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isRefreshing} className="flex-1 sm:flex-none"><RefreshCw className={`h-4 w-4 sm:mr-2 ${isRefreshing ? 'animate-spin' : ''}`} /><span className="hidden sm:inline">Refresh</span></Button>
          <Button onClick={() => {
            setIsUploadModalOpen(true)
            setFormData({ title: '', description: '', alt_text: '' })
            setSelectedFile(null)
            setPreviewUrl('')
          }} variant="transparent" size="sm" className="flex-1 sm:flex-none"><Upload className="h-4 w-4 sm:mr-2" /><span className="hidden sm:inline">Upload File</span><span className="sm:hidden">Upload</span></Button>
        </div>
      </div>

      <Card><CardHeader><CardTitle className="text-foreground">All Media</CardTitle><CardDescription className="text-foreground opacity-70">Uploaded images and files</CardDescription></CardHeader><CardContent><DataTable columns={columns} data={media} searchKey="title" searchPlaceholder="Search files..." /></CardContent></Card>

      {/* Upload Modal */}
      <Dialog open={isUploadModalOpen} onOpenChange={setIsUploadModalOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Upload Media</DialogTitle>
            <DialogDescription>
              Upload images and files to your media library
            </DialogDescription>
          </DialogHeader>
          <div>
            <div className="space-y-5 py-4">
              {/* File Upload */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">File Upload</h3>
                
                <div>
                  <Label htmlFor="file-upload">Select File *</Label>
                  <div className="mt-2">
                    {previewUrl ? (
                      <div className="relative group">
                        <img 
                          src={previewUrl} 
                          alt="Preview" 
                          className="w-full h-64 object-cover rounded-lg border-2 border-gray-600"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedFile(null)
                            setPreviewUrl('')
                          }}
                          className="absolute top-2 right-2 p-2 bg-red-600 hover:bg-red-700 rounded-lg text-white opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="relative">
                        <input
                          type="file"
                          accept="image/*,video/*,application/pdf"
                          onChange={handleFileChange}
                          className="hidden"
                          id="file-upload"
                          disabled={isUploading}
                          required
                        />
                        <label
                          htmlFor="file-upload"
                          className="flex flex-col items-center justify-center gap-3 w-full h-48 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:border-gold hover:bg-gray-800/30 transition-all group"
                        >
                          <div className="w-16 h-16 rounded-full bg-gray-800 flex items-center justify-center group-hover:bg-gold/20 transition-colors">
                            <Upload className="h-8 w-8 text-gray-400 group-hover:text-gold transition-colors" />
                          </div>
                          <div className="text-center">
                            <p className="text-white font-semibold">Click to upload file</p>
                            <p className="text-xs text-gray-500 mt-1">Images, videos, or documents</p>
                          </div>
                        </label>
                      </div>
                    )}
                    {selectedFile && (
                      <div className="flex items-center gap-2 p-3 mt-2 bg-gray-800/30 rounded-lg border border-gray-700">
                        <Badge variant="outline">{selectedFile.type}</Badge>
                        <span className="text-white text-sm flex-1 truncate">{selectedFile.name}</span>
                        <span className="text-gray-400 text-xs">
                          {(selectedFile.size / 1024).toFixed(2)} KB
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* File Information */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">File Information</h3>
                
                <div>
                  <Label htmlFor="title">File Title</Label>
                  <Input 
                    id="title"
                    value={formData.title} 
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    placeholder={selectedFile ? selectedFile.name : "Enter file title"}
                    disabled={isUploading}
                  />
                  <p className="text-xs text-gray-500 mt-1.5">
                    Leave empty to use filename
                  </p>
                </div>
                
                <div>
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Textarea 
                    id="description"
                    value={formData.description} 
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="Brief description of the file"
                    maxLength={500}
                    showCounter
                    className="min-h-[50px]"
                    disabled={isUploading}
                  />
                </div>
                
                <div>
                  <Label htmlFor="alt_text">Alt Text (Optional)</Label>
                  <Input 
                    id="alt_text"
                    value={formData.alt_text} 
                    onChange={(e) => setFormData({...formData, alt_text: e.target.value})}
                    placeholder="Alternative text for accessibility"
                    disabled={isUploading}
                  />
                  <p className="text-xs text-gray-500 mt-1.5">
                    Used for screen readers and SEO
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
                setIsUploadModalOpen(false)
                setSelectedFile(null)
                setPreviewUrl('')
                setFormData({ title: '', description: '', alt_text: '' })
              }}
              disabled={isUploading}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleUpload} 
              disabled={!selectedFile || isUploading} 
              variant="transparent"
            >
              {isUploading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Uploading...</span>
                </div>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload File
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Media Modal */}
      <Dialog open={!!viewingMedia} onOpenChange={() => setViewingMedia(null)}>
        <DialogContent className="sm:max-w-[650px]">
          <DialogHeader>
            <DialogTitle>{viewingMedia?.title || 'Media File'}</DialogTitle>
            <DialogDescription>Media file details and preview</DialogDescription>
          </DialogHeader>
          {viewingMedia && (
            <div className="space-y-4 py-4">
              {/* File Preview */}
              {viewingMedia.mime.startsWith('image/') && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">File Preview</h3>
                  <div className="w-full">
                    <img 
                      src={viewingMedia.url || viewingMedia.path || '/placeholder.svg'} 
                      alt={viewingMedia.alt_text || viewingMedia.title || 'Media'}
                      className="w-full h-80 object-contain rounded-lg border border-gray-700 bg-gray-800/30"
                      onError={(e) => { e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23374151" width="100" height="100"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-size="40"%3E🖼️%3C/text%3E%3C/svg%3E' }}
                    />
                  </div>
                </div>
              )}
              
              {/* File Information */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">File Information</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">File Title</Label>
                    <p className="text-white font-medium mt-1">{viewingMedia.title || 'Untitled'}</p>
                  </div>
                  <div>
                    <Label className="text-xs">File Type</Label>
                    <div className="mt-1">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-500 text-white">
                        {viewingMedia.mime}
                      </span>
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs">File Size</Label>
                    <p className="text-white font-medium mt-1">{(viewingMedia.size / 1024).toFixed(2)} KB</p>
                  </div>
                  <div>
                    <Label className="text-xs">Upload Date</Label>
                    <p className="text-white font-medium mt-1 text-sm">{new Date(viewingMedia.created_at).toLocaleString()}</p>
                  </div>
                </div>
                {viewingMedia.description && (
                  <div>
                    <Label className="text-xs">Description</Label>
                    <p className="text-gray-300 mt-1 p-2 text-sm bg-gray-800/30 rounded-lg border border-gray-700">
                      {viewingMedia.description}
                    </p>
                  </div>
                )}
                {viewingMedia.alt_text && (
                  <div>
                    <Label className="text-xs">Alt Text</Label>
                    <p className="text-gray-300 mt-1 p-2 text-sm bg-gray-800/30 rounded-lg border border-gray-700">
                      {viewingMedia.alt_text}
                    </p>
                  </div>
                )}
                <div>
                  <Label className="text-xs">File Path</Label>
                  <p className="text-gray-300 mt-1 p-2 text-xs bg-gray-800/30 rounded-lg border border-gray-700 font-mono break-all">{viewingMedia.path}</p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            {viewingMedia && (
              <Button onClick={() => {
                handleEdit(viewingMedia)
                setViewingMedia(null)
              }} variant="outline">
                <Edit className="mr-2 h-4 w-4" />
                Edit Details
              </Button>
            )}
            <Button onClick={() => setViewingMedia(null)} variant="outline">Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Media Modal */}
      <Dialog open={!!editingMedia} onOpenChange={() => setEditingMedia(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Media Details</DialogTitle>
            <DialogDescription>
              Update the title, description, and alt text for this media file
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-4">
            {/* File Preview if image */}
            {editingMedia?.mime.startsWith('image/') && (
              <div className="w-full">
                <img 
                  src={editingMedia.url || editingMedia.path || '/placeholder.svg'} 
                  alt={editingMedia.alt_text || editingMedia.title || 'Media'}
                  className="w-full h-40 object-contain rounded-lg border border-gray-700 bg-gray-800/30"
                  onError={(e) => { e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"%3E%3Crect fill="%23374151" width="100" height="100"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-size="40"%3E🖼️%3C/text%3E%3C/svg%3E' }}
                />
              </div>
            )}

            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-title">Title *</Label>
                <Input
                  id="edit-title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Enter media title..."
                  required
                />
              </div>

              <div>
                <Label htmlFor="edit-alt-text">Alt Text</Label>
                <Input
                  id="edit-alt-text"
                  value={formData.alt_text}
                  onChange={(e) => setFormData({ ...formData, alt_text: e.target.value })}
                  placeholder="Enter alternative text for accessibility..."
                />
                <p className="text-xs text-gray-500 mt-1">Used for screen readers and SEO</p>
              </div>

              <div>
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Enter media description..."
                  className="min-h-[80px]"
                />
              </div>

              {/* File Info */}
              <div className="pt-2 border-t border-gray-700">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-gray-400">Type:</span>
                    <span className="ml-2 text-white">{editingMedia?.mime}</span>
                  </div>
                  <div>
                    <span className="text-gray-400">Size:</span>
                    <span className="ml-2 text-white">{((editingMedia?.size || 0) / 1024).toFixed(2)} KB</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button onClick={() => setEditingMedia(null)} variant="outline">
              Cancel
            </Button>
            <Button 
              onClick={handleUpdate}
              disabled={!formData.title.trim()}
              variant="transparent"
            >
              <Edit className="mr-2 h-4 w-4" />
              Update Media
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default MediaLibraryModern

