/**
 * Modern Events Page with shadcn DataTable
 * Full featured: sorting, filtering, row selection, pagination
 */

import * as React from "react"
import { ColumnDef } from "@tanstack/react-table"
import { Eye, Trash2, ArrowUpDown, RefreshCw, Plus, Edit, MessageSquare, Users } from "lucide-react"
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
import { useGetEventsQuery, useGetMediaQuery, useCreateEventMutation, useUpdateEventMutation, useDeleteEventMutation, useGetCustomersQuery, useSendBulkSmsMutation } from "@/api/apiSlice"
import { getStorageUrl } from "@/utils/storageUrl"

interface Event {
  id: number
  title: string
  presenter?: string
  image_id?: number
  description?: string
  activity?: string
  location?: string
  event_date: string
  status: string
  is_active: boolean
  created_at: string
  updated_at: string
  deleted_at?: string
}

const getStatusColor = (status: string): string => {
  switch (status) {
    case "upcoming":
      return "bg-blue-500 text-white border-blue-600"
    case "ongoing":
      return "bg-green-500 text-white border-green-600"
    case "completed":
      return "bg-gray-600 text-white border-gray-700"
    case "cancelled":
      return "bg-red-600 text-white border-red-700"
    default:
      return "bg-gray-600 text-white border-gray-700"
  }
}

export function EventsModern() {
  const { data: eventsData, isLoading, refetch } = useGetEventsQuery({ per_page: 100 })
  const { data: mediaData } = useGetMediaQuery({ per_page: 100 })
  const { data: customersData } = useGetCustomersQuery({ per_page: 1000 })
  const [createEvent] = useCreateEventMutation()
  const [updateEvent] = useUpdateEventMutation()
  const [deleteEvent] = useDeleteEventMutation()
  const [sendBulkSms, { isLoading: isSendingSms }] = useSendBulkSmsMutation()
  
  const [viewingEvent, setViewingEvent] = React.useState<Event | null>(null)
  const [editingEvent, setEditingEvent] = React.useState<Event | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false)
  const [isRefreshing, setIsRefreshing] = React.useState(false)
  
  // SMS Confirmation state
  const [isSmsConfirmOpen, setIsSmsConfirmOpen] = React.useState(false)
  const [pendingEvent, setPendingEvent] = React.useState<Event | null>(null)
  
  const events = eventsData?.data || []
  const mediaFiles = mediaData?.data || []
  const customers = customersData?.data || []
  
  // Form state
  const [formData, setFormData] = React.useState({
    title: '',
    presenter: '',
    image_id: null as number | null,
    description: '',
    activity: '',
    location: '',
    event_date: '',
    status: 'upcoming',
    is_active: true
  })

  // Format event date for display
  const formatEventDate = (dateString: string): string => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })
  }

  // Generate SMS message for event notification
  const getEventMessage = (event: Event): string => {
    const formattedDate = formatEventDate(event.event_date)
    let message = `Hi! Join us for "${event.title}"`
    
    if (event.presenter) {
      message += ` with ${event.presenter}`
    }
    
    message += ` on ${formattedDate}`
    
    if (event.location) {
      message += ` at ${event.location}`
    }
    
    message += `. Don't miss out! - Hamere Market`
    
    return message
  }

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
        is_active: formData.is_active ? 1 : 0,
      }

      if (editingEvent) {
        // Just update the event
        await updateEvent({ id: editingEvent.id, ...payload }).unwrap()
        toast.success("Event updated successfully")
        setIsAddModalOpen(false)
        setEditingEvent(null)
        resetForm()
        refetch()
      } else {
        // Create event and show SMS confirmation
        const result = await createEvent(payload).unwrap()
        toast.success("Event created successfully")
        
        // Close add modal and reset form
        setIsAddModalOpen(false)
        resetForm()
        
        // Refetch events to get the newly created event
        await refetch()
        
        // Try multiple ways to extract the event data from the response
        let newEvent = null
        
        // Response format 1: { data: { ...event } }
        if (result?.data && result.data.id) {
          newEvent = result.data
        }
        // Response format 2: { ...event } directly
        else if (result?.id) {
          newEvent = result
        }
        // Response format 3: { success: true, data: { ...event } }
        else if (result?.success && result?.data?.id) {
          newEvent = result.data
        }
        
        console.log('Create Event Result:', result)
        console.log('Extracted New Event:', newEvent)
        
        // Show SMS confirmation dialog with the new event
        if (newEvent && newEvent.id) {
          setPendingEvent(newEvent)
          setIsSmsConfirmOpen(true)
        } else {
          console.error('Event data not found in response. Full response:', result)
          // Don't show error to user, just skip SMS dialog
          console.warn('SMS confirmation dialog skipped - could not extract event data')
        }
      }
    } catch (error: any) {
      toast.error(error?.data?.message || "Operation failed")
    }
  }

  // Confirm SMS notification to all customers
  const confirmSmsNotification = async (sendNotification: boolean) => {
    if (!pendingEvent) return

    try {
      if (sendNotification && customers.length > 0) {
        // Filter customers with phone numbers
        const customersWithPhone = customers.filter((c: any) => c.phone)
        
        if (customersWithPhone.length === 0) {
          toast.error("No customers with phone numbers found")
          setIsSmsConfirmOpen(false)
          setPendingEvent(null)
          return
        }

        // Prepare recipients
        const recipients = customersWithPhone.map((c: any) => ({
          phone: c.phone,
          name: c.name || undefined
        }))

        // Send bulk SMS
        const message = getEventMessage(pendingEvent)
        const result = await sendBulkSms({
          recipients,
          message,
          type: 'promotional'
        }).unwrap()

        if (result.success) {
          toast.success(
            `Event notification sent to ${result.data.success.length} customer(s)! ${
              result.data.failed.length > 0 
                ? `${result.data.failed.length} failed.` 
                : ''
            }`
          )
        }
      }

      // Close dialog
      setIsSmsConfirmOpen(false)
      setPendingEvent(null)
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to send notifications")
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this event?")) return
    
    try {
      await deleteEvent(id).unwrap()
      toast.success("Event deleted successfully")
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to delete event")
    }
  }

  const handleEdit = (event: Event) => {
    setEditingEvent(event)
    setFormData({
      title: event.title,
      presenter: event.presenter || '',
      image_id: event.image_id || null,
      description: event.description || '',
      activity: event.activity || '',
      location: event.location || '',
      event_date: event.event_date?.split('T')[0] + 'T' + (event.event_date?.split('T')[1]?.substring(0, 5) || '00:00'),
      status: event.status,
      is_active: event.is_active
    })
    setIsAddModalOpen(true)
  }

  const resetForm = () => {
    setFormData({
      title: '',
      presenter: '',
      image_id: null,
      description: '',
      activity: '',
      location: '',
      event_date: '',
      status: 'upcoming',
      is_active: true
    })
  }

  const columns: ColumnDef<Event>[] = [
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
      id: "image",
      header: "Image",
      cell: ({ row }) => {
        const event = row.original;
        const imageFile = mediaFiles.find((m: any) => m.id === event.image_id);
        return (
          <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-700 flex items-center justify-center">
            {imageFile ? (
              <img
                src={getStorageUrl(imageFile.path)}
                alt={event.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-xl">📅</span>
            )}
          </div>
        );
      },
      enableSorting: false,
    },
    {
      accessorKey: "title",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Title
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
    },
    {
      accessorKey: "presenter",
      header: "Presenter",
    },
    {
      accessorKey: "activity",
      header: "Activity",
    },
    {
      accessorKey: "event_date",
      header: "Event Date",
      cell: ({ row }) => new Date(row.original.event_date).toLocaleDateString() + ' ' + new Date(row.original.event_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
    {
      accessorKey: "location",
      header: "Location",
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
      accessorKey: "is_active",
      header: "Visibility",
      cell: ({ row }) => (
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
          row.original.is_active ? 'bg-green-500 text-white' : 'bg-gray-600 text-white'
        }`}>
          {row.original.is_active ? 'Active' : 'Hidden'}
        </span>
      ),
    },
    {
      id: "actions",
      header: () => <div className="text-right pr-4">Actions</div>,
      cell: ({ row }) => {
        const event = row.original

        return (
          <div className="pr-4 flex justify-end">
            <ActionDropdown align="right">
              <ActionDropdownLabel>Actions</ActionDropdownLabel>
              
              <ActionDropdownItem onClick={() => setViewingEvent(event)}>
                <Eye className="mr-2 h-4 w-4" />
                View details
              </ActionDropdownItem>
              
              <ActionDropdownItem onClick={() => handleEdit(event)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </ActionDropdownItem>
              
              <ActionDropdownSeparator />
              
              <ActionDropdownItem onClick={() => handleDelete(event.id)} className="text-red-400">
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
        <p className="text-gray-400 animate-pulse">Loading events...</p>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 w-full max-w-full overflow-x-hidden">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Events</h1>
          <p className="text-sm sm:text-base text-foreground opacity-70">
            Manage your events and registrations
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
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
            onClick={() => {
              resetForm()
              setEditingEvent(null)
              setIsAddModalOpen(true)
            }}
            variant="transparent"
            size="sm"
            className="flex-1 sm:flex-none"
          >
            <Plus className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">Add Event</span>
          </Button>
        </div>
      </div>

      {/* Data Table Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-foreground">All Events</CardTitle>
          <CardDescription className="text-foreground opacity-70">
            View and manage all your events and activities
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable 
            columns={columns} 
            data={events} 
            searchKey="title"
            searchPlaceholder="Filter by event title..." 
          />
        </CardContent>
      </Card>

      {/* Add/Edit Modal */}
      <Dialog open={isAddModalOpen} onOpenChange={(open) => {
        if (!open) {
          setIsAddModalOpen(false)
          setEditingEvent(null)
          resetForm()
        }
      }}>
        <DialogContent className="bg-[#1F2937] p-8 rounded-2xl shadow-2xl max-w-2xl w-full mx-4 border border-gray-600/50">
          <DialogHeader className="space-y-3 pb-4 border-b border-gray-700">
            <DialogTitle className="text-2xl font-bold text-white">
              {editingEvent ? 'Edit Event' : 'Create New Event'}
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              {editingEvent ? 'Update event details below' : 'Add a new event to your calendar'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-4">
            {/* Current Image Preview (Edit Mode) */}
            {editingEvent && formData.image_id && (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Current Image</h3>
                <div className="w-full h-32 rounded-lg overflow-hidden bg-gray-800">
                  {mediaFiles.find((m: any) => m.id === formData.image_id) ? (
                    <img
                      src={getStorageUrl(mediaFiles.find((m: any) => m.id === formData.image_id)?.path || '')}
                      alt={editingEvent.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl">📅</div>
                  )}
                </div>
              </div>
            )}

            {/* Event Information */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Event Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="title">Event Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Enter event title"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="presenter">Presenter</Label>
                  <Input
                    id="presenter"
                    value={formData.presenter}
                    onChange={(e) => setFormData({ ...formData, presenter: e.target.value })}
                    placeholder="Event presenter name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="activity">Activity</Label>
                  <Input
                    id="activity"
                    value={formData.activity}
                    onChange={(e) => setFormData({ ...formData, activity: e.target.value })}
                    placeholder="Type of activity"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Event description"
                  className="min-h-[80px]"
                  maxLength={500}
                />
                <p className="text-xs text-gray-500">{formData.description.length}/500 characters</p>
              </div>
            </div>

            {/* Event Details */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Event Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="Event location"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="event_date">Event Date & Time *</Label>
                  <Input
                    id="event_date"
                    type="datetime-local"
                    value={formData.event_date}
                    onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Event Image */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Event Image</h3>
              <div className="grid grid-cols-4 gap-3 max-h-[200px] overflow-y-auto p-2 bg-gray-800/30 rounded-lg">
                <div
                  className={`relative aspect-square rounded-lg overflow-hidden cursor-pointer border-2 ${
                    formData.image_id === null ? 'border-[#D4AF37]' : 'border-gray-600'
                  } hover:border-[#D4AF37] transition-colors bg-gray-700 flex items-center justify-center`}
                  onClick={() => setFormData({ ...formData, image_id: null })}
                >
                  <span className="text-3xl">🚫</span>
                  {formData.image_id === null && (
                    <div className="absolute top-1 right-1 bg-[#D4AF37] rounded-full p-1">
                      <svg className="w-3 h-3 text-white" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" viewBox="0 0 24 24" stroke="currentColor">
                        <path d="M5 13l4 4L19 7"></path>
                      </svg>
                    </div>
                  )}
                </div>
                {mediaFiles.map((media: any) => (
                  <div
                    key={media.id}
                    className={`relative aspect-square rounded-lg overflow-hidden cursor-pointer border-2 ${
                      formData.image_id === media.id ? 'border-[#D4AF37]' : 'border-gray-600'
                    } hover:border-[#D4AF37] transition-colors`}
                    onClick={() => setFormData({ ...formData, image_id: media.id })}
                  >
                    <img
                      src={getStorageUrl(media.path)}
                      alt={media.title || 'Media'}
                      className="w-full h-full object-cover"
                    />
                    {formData.image_id === media.id && (
                      <div className="absolute top-1 right-1 bg-[#D4AF37] rounded-full p-1">
                        <svg className="w-3 h-3 text-white" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" viewBox="0 0 24 24" stroke="currentColor">
                          <path d="M5 13l4 4L19 7"></path>
                        </svg>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Event Status */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Event Status</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <select
                    id="status"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="flex h-11 w-full rounded-lg border border-gray-600 bg-gray-800/50 px-4 py-2 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:border-gold"
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="is_active">Visibility</Label>
                  <div className="flex items-center gap-3 h-11">
                    <Checkbox
                      id="is_active"
                      checked={formData.is_active}
                      onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked as boolean })}
                    />
                    <label htmlFor="is_active" className="text-sm text-gray-300 cursor-pointer">
                      Active (visible to public)
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="pt-4 border-t border-gray-700">
            <Button
              variant="outline"
              onClick={() => {
                setIsAddModalOpen(false)
                setEditingEvent(null)
                resetForm()
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              variant="transparent"
            >
              {editingEvent ? 'Update' : 'Create'} Event
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Details Modal */}
      <Dialog open={!!viewingEvent} onOpenChange={() => setViewingEvent(null)}>
        <DialogContent className="bg-[#1F2937] p-8 rounded-2xl shadow-2xl max-w-2xl w-full mx-4 border border-gray-600/50">
          <DialogHeader className="space-y-3 pb-4 border-b border-gray-700">
            <DialogTitle className="text-2xl font-bold text-white">Event Details</DialogTitle>
            <DialogDescription className="text-gray-400">
              Complete information about this event
            </DialogDescription>
          </DialogHeader>

          {viewingEvent && (
            <div className="space-y-5 py-4">
              {/* Event Image */}
              {viewingEvent.image_id && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Event Image</h3>
                  <div className="w-full h-48 rounded-lg overflow-hidden bg-gray-800">
                    {mediaFiles.find((m: any) => m.id === viewingEvent.image_id) ? (
                      <img
                        src={getStorageUrl(mediaFiles.find((m: any) => m.id === viewingEvent.image_id)?.path || '')}
                        alt={viewingEvent.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-6xl">📅</div>
                    )}
                  </div>
                </div>
              )}

              {/* Event Information */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Event Information</h3>
                <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                  <div className="col-span-2">
                    <p className="text-xs text-gray-500 mb-1">Event Title</p>
                    <p className="text-white font-medium">{viewingEvent.title}</p>
                  </div>
                  {viewingEvent.presenter && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Presenter</p>
                      <p className="text-white">{viewingEvent.presenter}</p>
                    </div>
                  )}
                  {viewingEvent.activity && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Activity</p>
                      <p className="text-white">{viewingEvent.activity}</p>
                    </div>
                  )}
                  {viewingEvent.location && (
                    <div className="col-span-2">
                      <p className="text-xs text-gray-500 mb-1">Location</p>
                      <p className="text-white">{viewingEvent.location}</p>
                    </div>
                  )}
                  {viewingEvent.description && (
                    <div className="col-span-2">
                      <p className="text-xs text-gray-500 mb-1">Description</p>
                      <p className="text-gray-300">{viewingEvent.description}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Event Schedule */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Event Schedule</h3>
                <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Event Date & Time</p>
                    <p className="text-white">{new Date(viewingEvent.event_date).toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* Status */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Status</h3>
                <div className="flex gap-3 flex-wrap">
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(viewingEvent.status)}`}>
                    {viewingEvent.status}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    viewingEvent.is_active ? 'bg-green-500 text-white' : 'bg-gray-600 text-white'
                  }`}>
                    {viewingEvent.is_active ? 'Active' : 'Hidden'}
                  </span>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="pt-4 border-t border-gray-700">
            <Button onClick={() => setViewingEvent(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* SMS Confirmation Dialog */}
      <Dialog open={isSmsConfirmOpen} onOpenChange={setIsSmsConfirmOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-gold" />
              Notify Customers About Event?
            </DialogTitle>
            <DialogDescription>
              {pendingEvent && (
                <>
                  Event <strong>"{pendingEvent.title}"</strong> has been created successfully!
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          {pendingEvent && (
            <div className="space-y-4 py-4">
              {/* Event Info */}
              <div className="rounded-lg bg-gray-800/50 border border-gray-700 p-4">
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs">Event</Label>
                    <p className="text-white font-medium mt-1">{pendingEvent.title}</p>
                  </div>
                  {pendingEvent.presenter && (
                    <div>
                      <Label className="text-xs">Presenter</Label>
                      <p className="text-white font-medium mt-1">{pendingEvent.presenter}</p>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs">Date</Label>
                      <p className="text-white font-medium mt-1">
                        {new Date(pendingEvent.event_date).toLocaleDateString()}
                      </p>
                    </div>
                    {pendingEvent.location && (
                      <div>
                        <Label className="text-xs">Location</Label>
                        <p className="text-white font-medium mt-1">{pendingEvent.location}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Customer Count */}
              <div className="rounded-lg bg-blue-500/10 border border-blue-500/20 p-4">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-400" />
                  <div>
                    <p className="text-sm font-semibold text-blue-200">
                      {customers.filter((c: any) => c.phone).length} customer(s) with phone numbers
                    </p>
                    <p className="text-xs text-blue-300 mt-1">
                      Total customers: {customers.length}
                    </p>
                  </div>
                </div>
              </div>

              {/* SMS Preview */}
              {customers.filter((c: any) => c.phone).length > 0 ? (
                <div className="space-y-2">
                  <Label className="text-sm font-semibold">SMS Message Preview:</Label>
                  <div className="rounded-lg bg-green-500/10 border border-green-500/20 p-4">
                    <p className="text-sm text-green-200">
                      {getEventMessage(pendingEvent)}
                    </p>
                    <p className="text-xs text-gray-400 mt-2">
                      {getEventMessage(pendingEvent).length}/160 characters
                    </p>
                  </div>
                  {getEventMessage(pendingEvent).length > 160 && (
                    <p className="text-xs text-yellow-400">
                      ⚠️ Message exceeds 160 characters and will be sent as multiple SMS
                    </p>
                  )}
                </div>
              ) : (
                <div className="rounded-lg bg-yellow-500/10 border border-yellow-500/20 p-4">
                  <p className="text-sm text-yellow-200">
                    ⚠️ No customers with phone numbers found. Event has been created but SMS cannot be sent.
                  </p>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="gap-2">
            {customers.filter((c: any) => c.phone).length > 0 ? (
              <>
                <Button 
                  onClick={() => confirmSmsNotification(false)}
                  variant="outline"
                  disabled={isSendingSms}
                >
                  Skip SMS
                </Button>
                <Button 
                  onClick={() => confirmSmsNotification(true)}
                  className="bg-green-600 hover:bg-green-700"
                  disabled={isSendingSms}
                >
                  <MessageSquare className="mr-2 h-4 w-4" />
                  {isSendingSms ? 'Sending...' : `Send to ${customers.filter((c: any) => c.phone).length} Customer(s)`}
                </Button>
              </>
            ) : (
              <Button 
                onClick={() => confirmSmsNotification(false)}
                variant="default"
              >
                Close
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default EventsModern

