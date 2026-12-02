/**
 * Modern SMS Logs Page with shadcn DataTable
 */

import * as React from "react"
import { ColumnDef } from "@tanstack/react-table"
import { Eye, Trash2, ArrowUpDown, RefreshCw, Send } from "lucide-react"
import { toast } from "sonner"
import { getViteApiUrl } from "@/config/apiBaseUrl"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DataTable } from "@/components/ui/data-table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ActionDropdown, ActionDropdownLabel, ActionDropdownItem, ActionDropdownSeparator } from "@/components/ui/action-dropdown"

interface SmsLog {
  id: number
  recipient_phone: string
  recipient_name?: string
  message: string
  type: string
  status: string
  response?: string
  sms_provider?: string
  message_id?: string
  sent_at?: string
  delivered_at?: string
  error_message?: string
  created_at: string
}

const getStatusColor = (status: string): string => {
  switch (status) {
    case "pending": return "bg-yellow-500 text-white border-yellow-600"
    case "sent": return "bg-blue-500 text-white border-blue-600"
    case "delivered": return "bg-green-500 text-white border-green-600"
    case "failed": return "bg-red-600 text-white border-red-700"
    default: return "bg-gray-600 text-white border-gray-700"
  }
}

const getTypeColor = (type: string): string => {
  switch (type) {
    case "promotional": return "bg-purple-500 text-white"
    case "transactional": return "bg-blue-500 text-white"
    case "notification": return "bg-green-500 text-white"
    case "alert": return "bg-red-500 text-white"
    default: return "bg-gray-500 text-white"
  }
}

export function SmsLogsModern() {
  const [smsLogs, setSmsLogs] = React.useState<SmsLog[]>([])
  const [isLoading, setIsLoading] = React.useState(false)
  const [viewingSms, setViewingSms] = React.useState<SmsLog | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false)
  const [isRefreshing, setIsRefreshing] = React.useState(false)
  
  const [formData, setFormData] = React.useState({
    recipient_phone: '',
    recipient_name: '',
    message: '',
    type: 'notification',
    status: 'pending'
  })

  const fetchSmsLogs = async () => {
    setIsLoading(true)
    try {
      const token = localStorage.getItem('access_token')
      const apiUrl = getViteApiUrl();
      const response = await fetch(`${apiUrl}/sms-logs?per_page=100`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await response.json()
      setSmsLogs(data.data || [])
    } catch (error) {
      toast.error("Failed to load SMS logs")
    } finally {
      setIsLoading(false)
    }
  }

  React.useEffect(() => { fetchSmsLogs() }, [])

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await fetchSmsLogs()
    setIsRefreshing(false)
    toast.success("Data refreshed successfully")
  }

  const handleSubmit = async () => {
    try {
      const token = localStorage.getItem('access_token')
      const apiUrl = getViteApiUrl();
      const response = await fetch(`${apiUrl}/sms-logs`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      if (response.ok) {
        toast.success("SMS scheduled successfully")
        setIsAddModalOpen(false)
        resetForm()
        fetchSmsLogs()
      } else {
        const errorData = await response.json()
        toast.error(errorData.message || "Operation failed")
      }
    } catch (error) {
      toast.error("An error occurred")
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this SMS log?")) return
    try {
      const token = localStorage.getItem('access_token')
      const apiUrl = getViteApiUrl();
      const response = await fetch(`${apiUrl}/sms-logs/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) { toast.success("SMS log deleted"); fetchSmsLogs() }
      else toast.error("Failed to delete")
    } catch (error) {
      toast.error("An error occurred")
    }
  }

  const resetForm = () => {
    setFormData({ recipient_phone: '', recipient_name: '', message: '', type: 'notification', status: 'pending' })
  }

  const columns: ColumnDef<SmsLog>[] = [
    {
      id: "select",
      header: ({ table }) => <Checkbox checked={table.getIsAllPageRowsSelected()} onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)} />,
      cell: ({ row }) => <Checkbox checked={row.getIsSelected()} onCheckedChange={(value) => row.toggleSelected(!!value)} />,
    },
    {
      accessorKey: "recipient_phone",
      header: ({ column }) => <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>Phone <ArrowUpDown className="ml-2 h-4 w-4" /></Button>,
    },
    { accessorKey: "recipient_name", header: "Name" },
    { accessorKey: "message", header: "Message", cell: ({ row }) => <span className="max-w-xs truncate block">{row.original.message}</span> },
    {
      accessorKey: "type",
      header: "Type",
      cell: ({ row }) => <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getTypeColor(row.original.type)}`}>{row.original.type}</span>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(row.original.status)}`}>{row.original.status}</span>,
    },
    {
      accessorKey: "sent_at",
      header: "Sent At",
      cell: ({ row }) => row.original.sent_at ? new Date(row.original.sent_at).toLocaleString() : '-',
    },
    {
      id: "actions",
      header: () => <div className="text-right pr-4">Actions</div>,
      cell: ({ row }) => {
        const sms = row.original
        return (
          <div className="pr-4 flex justify-end">
            <ActionDropdown align="right">
              <ActionDropdownLabel>Actions</ActionDropdownLabel>
              
              <ActionDropdownItem onClick={() => setViewingSms(sms)}>
                <Eye className="mr-2 h-4 w-4" />
                View Details
              </ActionDropdownItem>
              
              <ActionDropdownSeparator />
              
              <ActionDropdownItem onClick={() => handleDelete(sms.id)} className="text-red-400">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Log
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
        <p className="text-gray-400 animate-pulse">Loading SMS logs...</p>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 w-full max-w-full overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">SMS Logs</h1>
          <p className="text-sm sm:text-base text-foreground opacity-70">
            View and manage SMS communications history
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
            onClick={() => { resetForm(); setIsAddModalOpen(true) }} 
            variant="transparent" 
            size="sm"
            className="flex-1 sm:flex-none"
          >
            <Send className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">Send SMS</span>
          </Button>
        </div>
      </div>

      {/* Data Table Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-foreground">SMS Message History</CardTitle>
          <CardDescription className="text-foreground opacity-70">
            Track all SMS messages sent through the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable 
            columns={columns} 
            data={smsLogs} 
            searchKey="recipient_phone"
            searchPlaceholder="Filter by phone number..." 
          />
        </CardContent>
      </Card>

      <Dialog open={isAddModalOpen} onOpenChange={(open) => { if (!open) { setIsAddModalOpen(false); resetForm() } }}>
        <DialogContent className="bg-[#1F2937] p-8 rounded-2xl shadow-2xl max-w-2xl w-full mx-4 border border-gray-600/50">
          <DialogHeader className="space-y-3 pb-4 border-b border-gray-700">
            <DialogTitle className="text-2xl font-bold text-white">Send SMS</DialogTitle>
            <DialogDescription className="text-gray-400">Schedule a new SMS message</DialogDescription>
          </DialogHeader>
          <div className="space-y-5 py-4">
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Recipient Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Phone Number *</Label><Input value={formData.recipient_phone} onChange={(e) => setFormData({ ...formData, recipient_phone: e.target.value })} placeholder="+1 234 567 8900" /></div>
                <div className="space-y-2"><Label>Name (Optional)</Label><Input value={formData.recipient_name} onChange={(e) => setFormData({ ...formData, recipient_name: e.target.value })} placeholder="Recipient name" /></div>
              </div>
            </div>
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Message Details</h3>
              <div className="space-y-4">
                <div className="space-y-2"><Label>Message *</Label><Textarea value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} placeholder="Your message here..." className="min-h-[100px]" maxLength={160} /><p className="text-xs text-gray-500">{formData.message.length}/160 characters</p></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Type</Label><select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} className="flex h-11 w-full rounded-lg border border-gray-600 bg-gray-800/50 px-4 py-2 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:border-gold"><option value="promotional">Promotional</option><option value="transactional">Transactional</option><option value="notification">Notification</option><option value="alert">Alert</option></select></div>
                  <div className="space-y-2"><Label>Status</Label><select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className="flex h-11 w-full rounded-lg border border-gray-600 bg-gray-800/50 px-4 py-2 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:border-gold"><option value="pending">Pending</option><option value="sent">Send Immediately</option></select></div>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter className="pt-4 border-t border-gray-700">
            <Button variant="outline" onClick={() => { setIsAddModalOpen(false); resetForm() }}>Cancel</Button>
            <Button onClick={handleSubmit} variant="transparent"><Send className="h-4 w-4 mr-2" /> Schedule SMS</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!viewingSms} onOpenChange={() => setViewingSms(null)}>
        <DialogContent className="bg-[#1F2937] p-8 rounded-2xl shadow-2xl max-w-2xl w-full mx-4 border border-gray-600/50">
          <DialogHeader className="space-y-3 pb-4 border-b border-gray-700">
            <DialogTitle className="text-2xl font-bold text-white">SMS Details</DialogTitle>
            <DialogDescription className="text-gray-400">Complete SMS log information</DialogDescription>
          </DialogHeader>
          {viewingSms && (
            <div className="space-y-5 py-4">
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Recipient Information</h3>
                <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                  <div><p className="text-xs text-gray-500 mb-1">Phone</p><p className="text-white font-mono">{viewingSms.recipient_phone}</p></div>
                  {viewingSms.recipient_name && <div><p className="text-xs text-gray-500 mb-1">Name</p><p className="text-white">{viewingSms.recipient_name}</p></div>}
                </div>
              </div>
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Message Content</h3>
                <div className="bg-gray-800/50 p-4 rounded-lg"><p className="text-white whitespace-pre-wrap">{viewingSms.message}</p></div>
              </div>
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Status & Timing</h3>
                <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                  <div><p className="text-xs text-gray-500 mb-1">Type</p><span className={`px-2 py-1 rounded-full text-xs font-semibold ${getTypeColor(viewingSms.type)}`}>{viewingSms.type}</span></div>
                  <div><p className="text-xs text-gray-500 mb-1">Status</p><span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(viewingSms.status)}`}>{viewingSms.status}</span></div>
                  {viewingSms.sent_at && <div><p className="text-xs text-gray-500 mb-1">Sent At</p><p className="text-white">{new Date(viewingSms.sent_at).toLocaleString()}</p></div>}
                  {viewingSms.delivered_at && <div><p className="text-xs text-gray-500 mb-1">Delivered At</p><p className="text-white">{new Date(viewingSms.delivered_at).toLocaleString()}</p></div>}
                </div>
              </div>
              {(viewingSms.sms_provider || viewingSms.message_id) && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Technical Details</h3>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                    {viewingSms.sms_provider && <div><p className="text-xs text-gray-500 mb-1">Provider</p><p className="text-gray-300">{viewingSms.sms_provider}</p></div>}
                    {viewingSms.message_id && <div><p className="text-xs text-gray-500 mb-1">Message ID</p><p className="text-gray-300 font-mono text-xs">{viewingSms.message_id}</p></div>}
                  </div>
                </div>
              )}
              {viewingSms.error_message && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Error Details</h3>
                  <div className="bg-red-900/20 border border-red-600/30 p-4 rounded-lg"><p className="text-red-400">{viewingSms.error_message}</p></div>
                </div>
              )}
            </div>
          )}
          <DialogFooter className="pt-4 border-t border-gray-700"><Button onClick={() => setViewingSms(null)}>Close</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default SmsLogsModern

