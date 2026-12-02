/**
 * Modern Catering Requests Page with shadcn DataTable
 */

import * as React from "react"
import { ColumnDef } from "@tanstack/react-table"
import { Eye, Trash2, ArrowUpDown, RefreshCw, Plus, Edit } from "lucide-react"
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
import { useGetCateringRequestsQuery, useCreateCateringRequestMutation, useUpdateCateringRequestMutation, useDeleteCateringRequestMutation } from "@/api/apiSlice"

interface CateringRequest {
  id: number
  request_code: string
  customer_name: string
  customer_email: string
  customer_phone: string
  event_type?: string
  event_date: string
  event_location: string
  guest_count: number
  menu_preferences?: string
  special_requirements?: string
  estimated_budget?: number
  quoted_price?: number
  status: string
  notes?: string
  created_at: string
}

const getStatusColor = (status: string): string => {
  switch (status) {
    case "pending":
      return "bg-yellow-500 text-white border-yellow-600"
    case "quoted":
      return "bg-blue-500 text-white border-blue-600"
    case "confirmed":
      return "bg-green-500 text-white border-green-600"
    case "completed":
      return "bg-gray-600 text-white border-gray-700"
    case "cancelled":
      return "bg-red-600 text-white border-red-700"
    default:
      return "bg-gray-600 text-white border-gray-700"
  }
}

export function CateringModern() {
  const { data: requestsData, isLoading, refetch } = useGetCateringRequestsQuery({ per_page: 100 })
  const [createRequest] = useCreateCateringRequestMutation()
  const [updateRequest] = useUpdateCateringRequestMutation()
  const [deleteRequest] = useDeleteCateringRequestMutation()
  
  const [viewingRequest, setViewingRequest] = React.useState<CateringRequest | null>(null)
  const [editingRequest, setEditingRequest] = React.useState<CateringRequest | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false)
  const [isRefreshing, setIsRefreshing] = React.useState(false)
  
  const requests = requestsData?.data || []
  
  const [formData, setFormData] = React.useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    event_type: '',
    event_date: '',
    event_location: '',
    guest_count: '',
    menu_preferences: '',
    special_requirements: '',
    estimated_budget: '',
    quoted_price: '',
    status: 'pending',
    notes: ''
  })

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await refetch()
      toast.success("Data refreshed successfully")
    } catch (error) {
      toast.error("Failed to refresh data")
    } finally {
      setIsRefreshing(false)
    }
  }

  const handleSubmit = async () => {
    try {
      const payload = {
        ...formData,
        guest_count: parseInt(formData.guest_count),
        estimated_budget: formData.estimated_budget ? parseFloat(formData.estimated_budget) : null,
        quoted_price: formData.quoted_price ? parseFloat(formData.quoted_price) : null,
      }

      if (editingRequest) {
        await updateRequest({ id: editingRequest.id, ...payload }).unwrap()
        toast.success("Request updated successfully")
      } else {
        await createRequest(payload).unwrap()
        toast.success("Request created successfully")
      }
      
      setIsAddModalOpen(false)
      setEditingRequest(null)
      resetForm()
    } catch (error: any) {
      toast.error(error?.data?.message || "Operation failed")
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this request?")) return
    
    try {
      await deleteRequest(id).unwrap()
      toast.success("Request deleted successfully")
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to delete request")
    }
  }

  const handleEdit = (request: CateringRequest) => {
    setEditingRequest(request)
    setFormData({
      customer_name: request.customer_name,
      customer_email: request.customer_email,
      customer_phone: request.customer_phone,
      event_type: request.event_type || '',
      event_date: request.event_date?.split('T')[0] + 'T' + (request.event_date?.split('T')[1]?.substring(0, 5) || '00:00'),
      event_location: request.event_location,
      guest_count: request.guest_count.toString(),
      menu_preferences: request.menu_preferences || '',
      special_requirements: request.special_requirements || '',
      estimated_budget: request.estimated_budget?.toString() || '',
      quoted_price: request.quoted_price?.toString() || '',
      status: request.status,
      notes: request.notes || ''
    })
    setIsAddModalOpen(true)
  }

  const resetForm = () => {
    setFormData({
      customer_name: '',
      customer_email: '',
      customer_phone: '',
      event_type: '',
      event_date: '',
      event_location: '',
      guest_count: '',
      menu_preferences: '',
      special_requirements: '',
      estimated_budget: '',
      quoted_price: '',
      status: 'pending',
      notes: ''
    })
  }

  const columns: ColumnDef<CateringRequest>[] = [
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
    },
    {
      accessorKey: "request_code",
      header: ({ column }) => (
        <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")} className="hover:bg-transparent p-0">
          Code <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => (
        <div className="font-mono font-semibold text-primary dark:text-primary">
          {row.getValue("request_code")}
        </div>
      ),
    },
    {
      accessorKey: "customer_name",
      header: "Customer",
    },
    {
      accessorKey: "event_type",
      header: "Event Type",
    },
    {
      accessorKey: "event_date",
      header: "Event Date",
      cell: ({ row }) => new Date(row.original.event_date).toLocaleDateString(),
    },
    {
      accessorKey: "guest_count",
      header: "Guests",
    },
    {
      accessorKey: "quoted_price",
      header: "Quoted Price",
      cell: ({ row }) => row.original.quoted_price ? `$${parseFloat(row.original.quoted_price.toString()).toFixed(2)}` : '-',
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => (
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(row.original.status)}`}>
          {row.original.status}
        </span>
      ),
    },
    {
      id: "actions",
      header: () => <div className="text-right pr-4">Actions</div>,
      cell: ({ row }) => {
        const request = row.original
        return (
          <div className="pr-4 flex justify-end">
            <ActionDropdown align="right">
              <ActionDropdownLabel>Actions</ActionDropdownLabel>
              
              <ActionDropdownItem onClick={() => setViewingRequest(request)}>
                <Eye className="mr-2 h-4 w-4" />
                View Details
              </ActionDropdownItem>
              
              <ActionDropdownItem onClick={() => handleEdit(request)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit Request
              </ActionDropdownItem>
              
              <ActionDropdownSeparator />
              
              <ActionDropdownItem onClick={() => handleDelete(request.id)} className="text-red-400">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Request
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
        <p className="text-gray-400 animate-pulse">Loading catering requests...</p>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 w-full max-w-full overflow-x-hidden">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Catering Requests</h1>
          <p className="text-sm sm:text-base text-foreground opacity-70">Manage catering orders and quotes</p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isRefreshing} className="flex-1 sm:flex-none">
            <RefreshCw className={`h-4 w-4 sm:mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
          <Button onClick={() => { resetForm(); setEditingRequest(null); setIsAddModalOpen(true) }} variant="transparent" size="sm" className="flex-1 sm:flex-none">
            <Plus className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">Add Request</span>
          </Button>
        </div>
      </div>

      {/* Data Table Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-foreground">All Catering Requests</CardTitle>
          <CardDescription className="text-foreground opacity-70">
            View and manage catering requests from customers
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable 
            columns={columns} 
            data={requests} 
            searchKey="customer_name"
            searchPlaceholder="Filter by customer name..." 
          />
        </CardContent>
      </Card>

      {/* Add/Edit Modal */}
      <Dialog open={isAddModalOpen} onOpenChange={(open) => { if (!open) { setIsAddModalOpen(false); setEditingRequest(null); resetForm() } }}>
        <DialogContent className="bg-[#1F2937] p-8 rounded-2xl shadow-2xl max-w-2xl w-full mx-4 border border-gray-600/50">
          <DialogHeader className="space-y-3 pb-4 border-b border-gray-700">
            <DialogTitle className="text-2xl font-bold text-white">
              {editingRequest ? 'Edit Catering Request' : 'Create New Request'}
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              {editingRequest ? 'Update request details below' : 'Add a new catering request'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-4">
            {/* Customer Information */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Customer Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="customer_name">Customer Name *</Label>
                  <Input id="customer_name" value={formData.customer_name} onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })} placeholder="Full name" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customer_email">Email *</Label>
                  <Input id="customer_email" type="email" value={formData.customer_email} onChange={(e) => setFormData({ ...formData, customer_email: e.target.value })} placeholder="email@example.com" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customer_phone">Phone *</Label>
                  <Input id="customer_phone" value={formData.customer_phone} onChange={(e) => setFormData({ ...formData, customer_phone: e.target.value })} placeholder="+1 234 567 8900" />
                </div>
              </div>
            </div>

            {/* Event Details */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Event Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="event_type">Event Type</Label>
                  <Input id="event_type" value={formData.event_type} onChange={(e) => setFormData({ ...formData, event_type: e.target.value })} placeholder="e.g. Wedding, Corporate" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="event_date">Event Date *</Label>
                  <Input id="event_date" type="datetime-local" value={formData.event_date} onChange={(e) => setFormData({ ...formData, event_date: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="event_location">Event Location *</Label>
                  <Input id="event_location" value={formData.event_location} onChange={(e) => setFormData({ ...formData, event_location: e.target.value })} placeholder="Address or venue" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="guest_count">Guest Count *</Label>
                  <Input id="guest_count" type="number" value={formData.guest_count} onChange={(e) => setFormData({ ...formData, guest_count: e.target.value })} placeholder="50" />
                </div>
              </div>
            </div>

            {/* Requirements */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Requirements</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="menu_preferences">Menu Preferences</Label>
                  <Textarea id="menu_preferences" value={formData.menu_preferences} onChange={(e) => setFormData({ ...formData, menu_preferences: e.target.value })} placeholder="Preferred menu items..." className="min-h-[60px]" maxLength={500} />
                  <p className="text-xs text-gray-500">{formData.menu_preferences.length}/500 characters</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="special_requirements">Special Requirements</Label>
                  <Textarea id="special_requirements" value={formData.special_requirements} onChange={(e) => setFormData({ ...formData, special_requirements: e.target.value })} placeholder="Dietary restrictions, setup needs..." className="min-h-[60px]" maxLength={500} />
                  <p className="text-xs text-gray-500">{formData.special_requirements.length}/500 characters</p>
                </div>
              </div>
            </div>

            {/* Pricing & Status */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Pricing & Status</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="estimated_budget">Est. Budget ($)</Label>
                  <Input id="estimated_budget" type="number" step="0.01" value={formData.estimated_budget} onChange={(e) => setFormData({ ...formData, estimated_budget: e.target.value })} placeholder="0.00" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="quoted_price">Quoted Price ($)</Label>
                  <Input id="quoted_price" type="number" step="0.01" value={formData.quoted_price} onChange={(e) => setFormData({ ...formData, quoted_price: e.target.value })} placeholder="0.00" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <select id="status" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className="flex h-11 w-full rounded-lg border border-gray-600 bg-gray-800/50 px-4 py-2 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:border-gold">
                    <option value="pending">Pending</option>
                    <option value="quoted">Quoted</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Internal Notes</h3>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea id="notes" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} placeholder="Internal notes..." className="min-h-[60px]" maxLength={1000} />
                <p className="text-xs text-gray-500">{formData.notes.length}/1000 characters</p>
              </div>
            </div>
          </div>

          <DialogFooter className="pt-4 border-t border-gray-700">
            <Button variant="outline" onClick={() => { setIsAddModalOpen(false); setEditingRequest(null); resetForm() }}>Cancel</Button>
            <Button onClick={handleSubmit} variant="transparent">{editingRequest ? 'Update' : 'Create'} Request</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Details Modal */}
      <Dialog open={!!viewingRequest} onOpenChange={() => setViewingRequest(null)}>
        <DialogContent className="bg-[#1F2937] p-8 rounded-2xl shadow-2xl max-w-2xl w-full mx-4 border border-gray-600/50">
          <DialogHeader className="space-y-3 pb-4 border-b border-gray-700">
            <DialogTitle className="text-2xl font-bold text-white">Catering Request Details</DialogTitle>
            <DialogDescription className="text-gray-400">Complete information about this request</DialogDescription>
          </DialogHeader>

          {viewingRequest && (
            <div className="space-y-5 py-4">
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Request Information</h3>
                <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                  <div><p className="text-xs text-gray-500 mb-1">Request Code</p><p className="text-white font-mono">{viewingRequest.request_code}</p></div>
                  <div><p className="text-xs text-gray-500 mb-1">Status</p><span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(viewingRequest.status)}`}>{viewingRequest.status}</span></div>
                </div>
              </div>
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Customer Information</h3>
                <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                  <div><p className="text-xs text-gray-500 mb-1">Name</p><p className="text-white">{viewingRequest.customer_name}</p></div>
                  <div><p className="text-xs text-gray-500 mb-1">Email</p><p className="text-gray-300">{viewingRequest.customer_email}</p></div>
                  <div className="col-span-2"><p className="text-xs text-gray-500 mb-1">Phone</p><p className="text-white">{viewingRequest.customer_phone}</p></div>
                </div>
              </div>
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Event Details</h3>
                <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                  {viewingRequest.event_type && <div><p className="text-xs text-gray-500 mb-1">Event Type</p><p className="text-white">{viewingRequest.event_type}</p></div>}
                  <div><p className="text-xs text-gray-500 mb-1">Event Date</p><p className="text-white">{new Date(viewingRequest.event_date).toLocaleString()}</p></div>
                  <div className="col-span-2"><p className="text-xs text-gray-500 mb-1">Location</p><p className="text-white">{viewingRequest.event_location}</p></div>
                  <div><p className="text-xs text-gray-500 mb-1">Guest Count</p><p className="text-white font-semibold">{viewingRequest.guest_count} guests</p></div>
                </div>
              </div>
              {(viewingRequest.menu_preferences || viewingRequest.special_requirements) && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Requirements</h3>
                  {viewingRequest.menu_preferences && <div><p className="text-xs text-gray-500 mb-1">Menu Preferences</p><p className="text-gray-300">{viewingRequest.menu_preferences}</p></div>}
                  {viewingRequest.special_requirements && <div><p className="text-xs text-gray-500 mb-1">Special Requirements</p><p className="text-gray-300">{viewingRequest.special_requirements}</p></div>}
                </div>
              )}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Pricing</h3>
                <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                  {viewingRequest.estimated_budget && <div><p className="text-xs text-gray-500 mb-1">Est. Budget</p><p className="text-white">${parseFloat(viewingRequest.estimated_budget.toString()).toFixed(2)}</p></div>}
                  {viewingRequest.quoted_price && <div><p className="text-xs text-gray-500 mb-1">Quoted Price</p><p className="text-white font-semibold">${parseFloat(viewingRequest.quoted_price.toString()).toFixed(2)}</p></div>}
                </div>
              </div>
              {viewingRequest.notes && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Internal Notes</h3>
                  <p className="text-gray-300">{viewingRequest.notes}</p>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="pt-4 border-t border-gray-700">
            <Button onClick={() => setViewingRequest(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default CateringModern

