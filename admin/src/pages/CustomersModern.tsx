/**
 * Modern Customers Page with shadcn DataTable
 */

import * as React from "react"
import { ColumnDef } from "@tanstack/react-table"
import { Eye, Trash2, ArrowUpDown, RefreshCw, Plus, Edit, MessageSquare, Upload, Download } from "lucide-react"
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
import { useGetCustomersQuery, useCreateCustomerMutation, useUpdateCustomerMutation, useDeleteCustomerMutation, useImportCustomersCsvMutation, useSendSmsMutation } from "@/api/apiSlice"

interface Customer {
  id: number
  name?: string
  phone: string
  created_at: string
  updated_at: string
  deleted_at?: string
}

const SAMPLE_CUSTOMERS_CSV = `phone
0912345678
+251912345678
912345678
`

function downloadSampleCustomersCsv() {
  const blob = new Blob([SAMPLE_CUSTOMERS_CSV], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = "sample-customers-import.csv"
  a.click()
  URL.revokeObjectURL(url)
}

export function CustomersModern() {
  const { data: customersData, isLoading, refetch } = useGetCustomersQuery({ per_page: 100 })
  const [createCustomer] = useCreateCustomerMutation()
  const [updateCustomer] = useUpdateCustomerMutation()
  const [deleteCustomer] = useDeleteCustomerMutation()
  const [importCustomersCsv, { isLoading: isImporting }] = useImportCustomersCsvMutation()
  const [sendSms, { isLoading: isSendingSms }] = useSendSmsMutation()
  const csvInputRef = React.useRef<HTMLInputElement>(null)
  
  const [viewingCustomer, setViewingCustomer] = React.useState<Customer | null>(null)
  const [editingCustomer, setEditingCustomer] = React.useState<Customer | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false)
  const [isRefreshing, setIsRefreshing] = React.useState(false)
  const [isSmsModalOpen, setIsSmsModalOpen] = React.useState(false)
  const [isImportModalOpen, setIsImportModalOpen] = React.useState(false)
  const [smsCustomer, setSmsCustomer] = React.useState<Customer | null>(null)
  const [smsMessage, setSmsMessage] = React.useState('')
  
  const customers = customersData?.data || []
  
  const [formData, setFormData] = React.useState({
    name: '',
    phone: '',
  })

  const handleCsvSelected: React.ChangeEventHandler<HTMLInputElement> = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    const formData = new FormData()
    formData.append("file", file)
    try {
      const res = await importCustomersCsv(formData).unwrap()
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
      toast.success("Data refreshed successfully")
    } catch (error) {
      toast.error("Failed to refresh data")
    } finally {
      setIsRefreshing(false)
    }
  }

  const handleSubmit = async () => {
    try {
      if (editingCustomer) {
        await updateCustomer({ id: editingCustomer.id, ...formData }).unwrap()
        toast.success("Customer updated successfully")
      } else {
        await createCustomer(formData).unwrap()
        toast.success("Customer created successfully")
      }
      
      setIsAddModalOpen(false)
      setEditingCustomer(null)
      resetForm()
      refetch()
    } catch (error: any) {
      toast.error(error?.data?.message || "Operation failed")
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this customer?")) return
    try {
      await deleteCustomer(id).unwrap()
      toast.success("Customer deleted successfully")
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to delete customer")
    }
  }

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer)
    setFormData({
      name: customer.name || '',
      phone: customer.phone,
    })
    setIsAddModalOpen(true)
  }

  const resetForm = () => {
    setFormData({
      name: '',
      phone: '',
    })
  }

  const handleSendSms = (customer: Customer) => {
    setSmsCustomer(customer)
    setIsSmsModalOpen(true)
    setSmsMessage('')
  }

  const handleSubmitSms = async () => {
    if (!smsCustomer || !smsMessage.trim()) {
      toast.error("Please enter a message")
      return
    }

    try {
      const result = await sendSms({
        phone: smsCustomer.phone,
        message: smsMessage,
        recipient_name: smsCustomer.name || undefined,
        type: 'transactional',
      }).unwrap()

      if (result.success) {
        toast.success(`SMS sent to ${smsCustomer.phone}`)
        setIsSmsModalOpen(false)
        setSmsCustomer(null)
        setSmsMessage('')
      } else {
        toast.error(result.message || "Failed to send SMS")
      }
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to send SMS")
    }
  }

  const columns: ColumnDef<Customer>[] = [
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
      accessorKey: "id",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="hover:bg-transparent p-0"
          >
            ID
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => (
        <div className="font-mono font-semibold text-primary dark:text-primary">
          #{row.getValue("id")}
        </div>
      ),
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
        <div className="font-medium text-foreground">
          {row.getValue("name") || <span className="text-gray-500 italic">No name</span>}
        </div>
      ),
    },
    {
      accessorKey: "phone",
      header: "Phone Number",
      cell: ({ row }) => (
        <div className="text-foreground opacity-70 font-mono">
          {row.getValue("phone")}
        </div>
      ),
    },
    {
      accessorKey: "created_at",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="hover:bg-transparent p-0"
          >
            Created Date
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => {
        const date = new Date(row.getValue("created_at"))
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
        const customer = row.original
        return (
          <div className="pr-4 flex justify-end">
            <ActionDropdown align="right">
              <ActionDropdownLabel>Actions</ActionDropdownLabel>
              
              <ActionDropdownItem onClick={() => setViewingCustomer(customer)}>
                <Eye className="mr-2 h-4 w-4" />
                View Details
              </ActionDropdownItem>
              
              <ActionDropdownItem onClick={() => handleEdit(customer)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit Customer
              </ActionDropdownItem>
              
              <ActionDropdownSeparator />
              
              <ActionDropdownItem onClick={() => handleSendSms(customer)} className="text-green-400">
                <MessageSquare className="mr-2 h-4 w-4" />
                Send SMS
              </ActionDropdownItem>
              
              <ActionDropdownSeparator />
              
              <ActionDropdownItem onClick={() => handleDelete(customer.id)} className="text-red-400">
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
        <p className="text-gray-400 animate-pulse">Loading customers...</p>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 w-full max-w-full overflow-x-hidden">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Customers</h1>
          <p className="text-sm sm:text-base text-foreground opacity-70">Manage customer database and loyalty</p>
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
          <Button onClick={() => { resetForm(); setEditingCustomer(null); setIsAddModalOpen(true) }} variant="transparent" size="sm" className="flex-1 sm:flex-none">
            <Plus className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">Add Customer</span>
          </Button>
        </div>
      </div>

      {/* Import CSV modal */}
      <Dialog open={isImportModalOpen} onOpenChange={setIsImportModalOpen}>
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle>Import customers from CSV</DialogTitle>
            <DialogDescription className="text-left space-y-2">
              <span className="block">
                Upload a CSV with phone numbers in the <strong>first column</strong>. You may include a header row
                labeled <code className="text-xs bg-muted px-1 rounded">phone</code> (or mobile / tel) — it will be skipped.
              </span>
              <span className="block text-sm opacity-80">
                Numbers are normalized the same way as manual entry (+251…). Existing phones are skipped; soft-deleted rows are restored.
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
              onClick={() => downloadSampleCustomersCsv()}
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
          <CardTitle className="text-foreground">All Customers</CardTitle>
          <CardDescription className="text-foreground opacity-70">
            View and manage your customer database
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable 
            columns={columns} 
            data={customers} 
            searchKey="name"
            searchPlaceholder="Filter by customer name..." 
          />
        </CardContent>
      </Card>

      {/* Add/Edit Customer Modal */}
      <Dialog open={isAddModalOpen} onOpenChange={(open) => { 
        if (!open) { 
          setIsAddModalOpen(false); 
          setEditingCustomer(null); 
          resetForm() 
        } 
      }}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editingCustomer ? 'Edit Customer' : 'Create New Customer'}</DialogTitle>
            <DialogDescription>
              {editingCustomer ? 'Update customer information' : 'Add a new customer to the database'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-4">
            {/* Customer Information */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Customer Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter customer name (optional)..."
                />
                <p className="text-xs text-gray-500">Name is optional</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+251912345678 or 0912345678"
                  required
                />
                <p className="text-xs text-gray-500">
                  Accepts: +251912345678, 0912345678, or 912345678 (auto-formatted to 2519XXXXXXXX)
                </p>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => { 
                setIsAddModalOpen(false); 
                setEditingCustomer(null); 
                resetForm() 
              }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit} 
              variant="transparent"
              disabled={!formData.phone.trim()}
            >
              {editingCustomer ? 'Update' : 'Create'} Customer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View Customer Details Modal */}
      <Dialog open={!!viewingCustomer} onOpenChange={() => setViewingCustomer(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Customer Details</DialogTitle>
            <DialogDescription>
              View customer information
            </DialogDescription>
          </DialogHeader>
          
          {viewingCustomer && (
            <div className="space-y-4 py-4">
              {/* Customer Information */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Customer Information</h3>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Customer ID</Label>
                    <p className="text-white font-medium mt-1 font-mono">#{viewingCustomer.id}</p>
                  </div>
                  <div>
                    <Label className="text-xs">Phone Number</Label>
                    <p className="text-white font-medium mt-1 font-mono">{viewingCustomer.phone}</p>
                  </div>
                  <div className="col-span-2">
                    <Label className="text-xs">Name</Label>
                    <p className="text-white font-medium mt-1">
                      {viewingCustomer.name || <span className="text-gray-500 italic">No name provided</span>}
                    </p>
                  </div>
                </div>
              </div>

              {/* Timestamps */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Timestamps</h3>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Created At</Label>
                    <p className="text-white font-medium mt-1 text-sm">
                      {new Date(viewingCustomer.created_at).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <Label className="text-xs">Updated At</Label>
                    <p className="text-white font-medium mt-1 text-sm">
                      {new Date(viewingCustomer.updated_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button onClick={() => setViewingCustomer(null)} variant="outline">
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* SMS Modal */}
      <Dialog open={isSmsModalOpen} onOpenChange={setIsSmsModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Send SMS Message</DialogTitle>
            <DialogDescription>
              Send an SMS message to {smsCustomer?.name || smsCustomer?.phone}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-4">
            {/* Recipient Info */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Recipient Information</h3>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Name</Label>
                  <p className="text-white font-medium mt-1">
                    {smsCustomer?.name || <span className="text-gray-500 italic">No name</span>}
                  </p>
                </div>
                <div>
                  <Label className="text-xs">Phone Number</Label>
                  <p className="text-white font-medium mt-1 font-mono">{smsCustomer?.phone}</p>
                  <p className="text-xs text-gray-400 mt-1">Format: 2519XXXXXXXX</p>
                </div>
              </div>
            </div>

            {/* Message Content */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Your Message</h3>
              
              <div>
                <Label htmlFor="sms-message">SMS Message *</Label>
                <Textarea
                  id="sms-message"
                  value={smsMessage}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setSmsMessage(e.target.value)}
                  placeholder="Type your message here..."
                  maxLength={160}
                  showCounter
                  className="min-h-[100px]"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">Maximum 160 characters</p>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button onClick={() => setIsSmsModalOpen(false)} variant="outline">
              Cancel
            </Button>
            <Button 
              onClick={handleSubmitSms}
              disabled={!smsMessage.trim() || isSendingSms}
              className="bg-green-600 hover:bg-green-700"
            >
              <MessageSquare className="mr-2 h-4 w-4" />
              {isSendingSms ? 'Sending...' : 'Send SMS'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default CustomersModern

