/**
 * Modern Orders Page with shadcn DataTable
 * Full featured: sorting, filtering, row selection, pagination
 */

import * as React from "react"
import { ColumnDef } from "@tanstack/react-table"
import { Eye, Trash2, ArrowUpDown, RefreshCw, Plus, MessageSquare } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DataTable } from "@/components/ui/data-table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ActionDropdown, ActionDropdownLabel, ActionDropdownItem, ActionDropdownSeparator } from "@/components/ui/action-dropdown"
import { useGetOrdersQuery, useGetMenuItemsQuery, useCreateOrderMutation, useUpdateOrderMutation, useUpdateOrderStatusMutation, useSendSmsMutation } from "@/api/apiSlice"

interface Order {
  id: number
  code: string
  customer_name: string
  email: string
  phone: string
  total: number
  status: string
  order_type: string
  scheduled_at?: string
  note?: string
  delivery_address?: string
  created_at: string
  items?: Array<{
    id: number
    name: string
    qty: number
    unit_price: number
    total: number
  }>
}

const getStatusColor = (status: string): string => {
  switch (status) {
    case "pending":
      return "bg-yellow-500 text-white border-yellow-600" // Yellow for pending
    case "confirmed":
      return "bg-blue-500 text-white border-blue-600" // Blue for confirmed
    case "preparing":
      return "bg-orange-500 text-white border-orange-600" // Orange for preparing
    case "ready":
      return "bg-purple-500 text-white border-purple-600" // Purple for ready
    case "completed":
      return "bg-green-500 text-white border-green-600" // Green for completed
    case "cancelled":
      return "bg-red-600 text-white border-red-700" // Red for cancelled
    default:
      return "bg-gray-600 text-white border-gray-700"
  }
}

export function OrdersModern() {
  const { data, isLoading, refetch } = useGetOrdersQuery({ per_page: 100 })
  const [createOrder, { isLoading: isCreating }] = useCreateOrderMutation()
  const [updateStatus] = useUpdateOrderStatusMutation()
  const [sendSms, { isLoading: isSendingSms }] = useSendSmsMutation()
  const [viewingOrder, setViewingOrder] = React.useState<Order | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = React.useState(false)
  const [isRefreshing, setIsRefreshing] = React.useState(false)
  
  // SMS Confirmation state
  const [isSmsConfirmOpen, setIsSmsConfirmOpen] = React.useState(false)
  const [pendingStatusChange, setPendingStatusChange] = React.useState<{
    orderId: number
    newStatus: string
    order: Order
  } | null>(null)
  const [pendingNewOrder, setPendingNewOrder] = React.useState<Order | null>(null)
  const [smsConfirmType, setSmsConfirmType] = React.useState<'status' | 'new'>('status')
  
  // Form state
  const [formData, setFormData] = React.useState({
    customer_name: '',
    phone: '',
    email: '',
    order_type: 'pickup' as 'pickup' | 'delivery' | 'dinein',
    scheduled_at: '',
    note: ''
  })
  
  // Menu items selection state
  const [selectedItems, setSelectedItems] = React.useState<Array<{
    menu_item_id: number
    name: string
    qty: number
    unit_price: number
  }>>([])
  
  // Get menu items for selection
  const { data: menuData } = useGetMenuItemsQuery({ per_page: 100 })

  const orders = data?.data || []
  const menuItems = menuData?.data || []

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await refetch()
      toast.success("Data refreshed successfully")
    } catch (error) {
      toast.error("Failed to refresh data")
    } finally {
      setTimeout(() => setIsRefreshing(false), 500)
    }
  }

  // Get SMS message based on status
  const getStatusMessage = (order: Order, status: string): string => {
    const messages: Record<string, string> = {
      pending: `Hi ${order.customer_name}, thank you for your order ${order.code}! We've received it and will process it shortly.`,
      confirmed: `Hi ${order.customer_name}, your order ${order.code} has been confirmed! We're preparing it for you.`,
      preparing: `Hi ${order.customer_name}, good news! Your order ${order.code} is now being prepared. It will be ready soon!`,
      ready: `Hi ${order.customer_name}, your order ${order.code} is ready for ${order.order_type}! Thank you for choosing us!`,
      completed: `Hi ${order.customer_name}, your order ${order.code} is complete! Thank you for your business. Hope to see you again soon!`,
      cancelled: `Hi ${order.customer_name}, unfortunately your order ${order.code} has been cancelled. Please contact us if you have questions.`,
    }
    return messages[status] || `Your order ${order.code} status has been updated to ${status}.`
  }

  // Handle status change - show SMS confirmation dialog
  const handleStatusChange = async (id: number, newStatus: string) => {
    const order = orders.find((o: Order) => o.id === id)
    if (!order) {
      toast.error("Order not found")
      return
    }

    // Show SMS confirmation dialog
    setSmsConfirmType('status')
    setPendingStatusChange({ orderId: id, newStatus, order })
    setIsSmsConfirmOpen(true)
  }

  // Handle new order SMS confirmation
  const handleNewOrderSmsConfirm = (order: Order) => {
    setSmsConfirmType('new')
    setPendingNewOrder(order)
    setIsSmsConfirmOpen(true)
  }

  // Confirm status change or new order with optional SMS
  const confirmSmsAction = async (sendSmsNotification: boolean) => {
    try {
      if (smsConfirmType === 'status' && pendingStatusChange) {
        // Handle status change
        const { orderId, newStatus, order } = pendingStatusChange

        // Update status first
        await updateStatus({ id: orderId, status: newStatus }).unwrap()
        toast.success(`Order status updated to ${newStatus}`)

        // Send SMS if confirmed and phone exists
        if (sendSmsNotification && order.phone) {
          try {
            const message = getStatusMessage(order, newStatus)
            await sendSms({
              phone: order.phone,
              message,
              recipient_name: order.customer_name,
              type: 'transactional'
            }).unwrap()
            toast.success(`SMS notification sent to ${order.phone}`)
          } catch (smsError: any) {
            toast.error(smsError?.data?.message || "Failed to send SMS notification")
          }
        }

        // Cleanup
        setPendingStatusChange(null)
      } else if (smsConfirmType === 'new' && pendingNewOrder) {
        // Handle new order SMS
        if (sendSmsNotification && pendingNewOrder.phone) {
          try {
            const message = getStatusMessage(pendingNewOrder, 'pending')
            await sendSms({
              phone: pendingNewOrder.phone,
              message,
              recipient_name: pendingNewOrder.customer_name,
              type: 'transactional'
            }).unwrap()
            toast.success(`Order confirmation SMS sent to ${pendingNewOrder.phone}`)
          } catch (smsError: any) {
            toast.error(smsError?.data?.message || "Failed to send SMS notification")
          }
        }

        // Cleanup
        setPendingNewOrder(null)
      }

      // Close dialog and refresh
      setIsSmsConfirmOpen(false)
      refetch()
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to process action")
    }
  }

  const columns: ColumnDef<Order>[] = [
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
      accessorKey: "code",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="hover:bg-transparent p-0"
          >
            Order Code
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => (
        <div className="font-mono font-semibold text-primary dark:text-primary">
          {row.getValue("code")}
        </div>
      ),
    },
    {
      accessorKey: "customer_name",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="hover:bg-transparent p-0"
          >
            Customer
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => <div className="font-medium text-foreground">{row.getValue("customer_name")}</div>,
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) => (
        <div className="text-foreground opacity-80">{row.getValue("email") || "N/A"}</div>
      ),
    },
    {
      accessorKey: "total",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="hover:bg-transparent p-0"
          >
            Amount
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue("total"))
        const formatted = new Intl.NumberFormat("en-US", {
          style: "currency",
          currency: "USD",
        }).format(amount)
        return <div className="font-semibold text-foreground">{formatted}</div>
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("status") as string
        return (
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusColor(status)}`}>
            {status}
          </span>
        )
      },
    },
    {
      accessorKey: "created_at",
      header: "Date",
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
        const order = row.original

        return (
          <div className="pr-4 flex justify-end">
            <ActionDropdown align="right">
            <ActionDropdownLabel>Actions</ActionDropdownLabel>
            
            {/* View Details - Always available */}
            <ActionDropdownItem onClick={() => setViewingOrder(order)}>
              <Eye className="mr-2 h-4 w-4" />
              View details
            </ActionDropdownItem>
            
            {/* Status Change Options - Based on current status */}
            {order.status !== "completed" && order.status !== "cancelled" && (
              <ActionDropdownSeparator />
            )}
            
            {/* Pending → Confirmed or Cancelled */}
            {order.status === "pending" && (
              <>
                <ActionDropdownItem 
                  onClick={() => handleStatusChange(order.id, "confirmed")}
                  className="text-blue-400"
                >
                  ✓ Mark as Confirmed
                </ActionDropdownItem>
                <ActionDropdownItem 
                  onClick={() => handleStatusChange(order.id, "cancelled")}
                  className="text-red-400"
                >
                  ✗ Cancel Order
                </ActionDropdownItem>
              </>
            )}
            
            {/* Confirmed → Preparing or Cancelled */}
            {order.status === "confirmed" && (
              <>
                <ActionDropdownItem 
                  onClick={() => handleStatusChange(order.id, "preparing")}
                  className="text-orange-400"
                >
                  🔥 Mark as Preparing
                </ActionDropdownItem>
                <ActionDropdownItem 
                  onClick={() => handleStatusChange(order.id, "cancelled")}
                  className="text-red-400"
                >
                  ✗ Cancel Order
                </ActionDropdownItem>
              </>
            )}
            
            {/* Preparing → Ready or Cancelled */}
            {order.status === "preparing" && (
              <>
                <ActionDropdownItem 
                  onClick={() => handleStatusChange(order.id, "ready")}
                  className="text-purple-400"
                >
                  ✓ Mark as Ready
                </ActionDropdownItem>
                <ActionDropdownItem 
                  onClick={() => handleStatusChange(order.id, "cancelled")}
                  className="text-red-400"
                >
                  ✗ Cancel Order
                </ActionDropdownItem>
              </>
            )}
            
            {/* Ready → Completed */}
            {order.status === "ready" && (
              <ActionDropdownItem 
                onClick={() => handleStatusChange(order.id, "completed")}
                className="text-green-400"
              >
                ✓ Mark as Completed
              </ActionDropdownItem>
            )}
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
        <p className="text-gray-400 animate-pulse">Loading orders...</p>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 w-full max-w-full overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Orders</h1>
          <p className="text-sm sm:text-base text-foreground opacity-70">
            Manage your orders and track their status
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
            onClick={() => setIsAddModalOpen(true)}
            variant="transparent"
            size="sm"
            className="flex-1 sm:flex-none"
          >
            <Plus className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">Add Order</span>
            <span className="sm:hidden">Add</span>
          </Button>
        </div>
      </div>

      {/* Data Table Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-foreground">All Orders</CardTitle>
          <CardDescription className="text-foreground opacity-70">
            View and manage all customer orders
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={orders}
            searchKey="customer_name"
            searchPlaceholder="Filter by customer name..."
          />
        </CardContent>
      </Card>

      {/* Add Order Modal */}
      <Dialog open={isAddModalOpen} onOpenChange={(open) => {
        setIsAddModalOpen(open)
        if (!open) {
          setFormData({
            customer_name: '',
            phone: '',
            email: '',
            order_type: 'pickup',
            scheduled_at: '',
            note: ''
          })
          setSelectedItems([])
        }
      }}>
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle>Create New Order</DialogTitle>
            <DialogDescription>
              Fill in the customer and order details below
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={async (e) => {
            e.preventDefault()
            
            // Calculate total from selected items
            const total = selectedItems.reduce((sum, item) => sum + (item.qty * item.unit_price), 0)
            
            try {
              const result = await createOrder({
                customer_name: formData.customer_name,
                phone: formData.phone,
                email: formData.email || null,
                order_type: formData.order_type,
                scheduled_at: formData.scheduled_at || null,
                note: formData.note || null,
                total: total,
                status: 'pending',
                items: selectedItems
              }).unwrap()
              
              toast.success("Order created successfully!")
              
              // Close add modal and reset form
              setIsAddModalOpen(false)
              setFormData({
                customer_name: '',
                phone: '',
                email: '',
                order_type: 'pickup',
                scheduled_at: '',
                note: ''
              })
              setSelectedItems([])
              
              // Refetch to get the latest data
              await refetch()
              
              // Show SMS confirmation dialog with the newly created order
              if (result && result.data) {
                handleNewOrderSmsConfirm(result.data)
              }
            } catch (error) {
              toast.error("Failed to create order")
            }
          }}>
            <div className="space-y-5 py-4 max-h-[60vh] overflow-y-auto pr-2">
              {/* Customer Information */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Customer Information</h3>
                
                <div>
                  <Label htmlFor="customer_name">Customer Name *</Label>
                  <Input 
                    id="customer_name" 
                    placeholder="John Doe"
                    value={formData.customer_name}
                    onChange={(e) => setFormData({...formData, customer_name: e.target.value})}
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input 
                    id="phone" 
                    type="tel"
                    placeholder="+1 (555) 123-4567"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email (Optional)</Label>
                  <Input 
                    id="email" 
                    type="email"
                    placeholder="john@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>
              </div>

              {/* Order Details */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Order Details</h3>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="order_type">Order Type *</Label>
                    <Select 
                      id="order_type"
                      value={formData.order_type}
                      onChange={(e) => setFormData({...formData, order_type: e.target.value as any})}
                      required
                    >
                      <option value="pickup">🛍️ Pickup</option>
                      <option value="delivery">🚗 Delivery</option>
                      <option value="dinein">🍽️ Dine-In</option>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="scheduled_at">Scheduled For</Label>
                    <Input 
                      id="scheduled_at" 
                      type="datetime-local"
                      value={formData.scheduled_at}
                      onChange={(e) => setFormData({...formData, scheduled_at: e.target.value})}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="note">Special Instructions</Label>
                  <Textarea 
                    id="note" 
                    placeholder="Any special requests..."
                    value={formData.note}
                    onChange={(e) => setFormData({...formData, note: e.target.value})}
                    maxLength={200}
                    showCounter
                    className="min-h-[60px]"
                  />
                </div>
              </div>

              {/* Menu Items Selection */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Menu Items *</h3>
                  <button
                    type="button"
                    onClick={() => {
                      if (menuItems.length > 0) {
                        setSelectedItems([...selectedItems, {
                          menu_item_id: menuItems[0].id,
                          name: menuItems[0].name,
                          qty: 1,
                          unit_price: menuItems[0].price
                        }])
                      } else {
                        toast.error("No menu items available. Please add menu items first.")
                      }
                    }}
                    className="text-xs px-4 py-2 bg-gold hover:bg-gold/90 text-white rounded-lg transition-colors font-semibold"
                  >
                    + Add Item
                  </button>
                </div>

                {selectedItems.length === 0 ? (
                  <div className="text-center py-6 border-2 border-dashed border-gray-600 rounded-lg bg-gray-800/20">
                    <p className="text-gray-400 text-sm">No items selected. Click "+ Add Item" to add menu items</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selectedItems.map((item, index) => (
                      <div key={index} className="flex items-center gap-2 p-3 bg-gray-800/30 rounded-lg border border-gray-700">
                        {/* Item Dropdown */}
                        <div className="flex-1 min-w-0">
                          <Select
                            value={item.menu_item_id}
                            onChange={(e) => {
                              const menuItem = menuItems.find((m: any) => m.id === parseInt(e.target.value))
                              if (menuItem) {
                                const updated = [...selectedItems]
                                updated[index] = {
                                  menu_item_id: menuItem.id,
                                  name: menuItem.name,
                                  qty: updated[index].qty,
                                  unit_price: menuItem.price
                                }
                                setSelectedItems(updated)
                              }
                            }}
                            className="h-9 text-xs"
                          >
                            {menuItems.map((menuItem: any) => (
                              <option key={menuItem.id} value={menuItem.id}>
                                {menuItem.name} - ${menuItem.price}
                              </option>
                            ))}
                          </Select>
                        </div>
                        
                        {/* Quantity */}
                        <div className="w-20">
                          <Input
                            type="number"
                            min="1"
                            value={item.qty}
                            onChange={(e) => {
                              const updated = [...selectedItems]
                              updated[index].qty = parseInt(e.target.value) || 1
                              setSelectedItems(updated)
                            }}
                            className="h-9 text-center text-xs"
                            placeholder="Qty"
                          />
                        </div>
                        
                        {/* Subtotal */}
                        <div className="w-24 text-right">
                          <div className="h-9 px-2 bg-gold/20 rounded-lg border border-gold/50 flex items-center justify-end">
                            <span className="text-sm font-bold text-gold">
                              ${(item.qty * item.unit_price).toFixed(2)}
                            </span>
                          </div>
                        </div>
                        
                        {/* Remove Button */}
                        <button
                          type="button"
                          onClick={() => setSelectedItems(selectedItems.filter((_, i) => i !== index))}
                          className="h-9 w-9 flex items-center justify-center bg-red-600 hover:bg-red-700 rounded-lg text-white transition-colors flex-shrink-0"
                          title="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Total Display */}
                {selectedItems.length > 0 && (
                  <div className="flex items-center justify-between p-3 bg-gold/10 border-2 border-gold rounded-lg">
                    <span className="text-base font-semibold text-white">Total Amount:</span>
                    <span className="text-xl font-bold text-gold">
                      ${selectedItems.reduce((sum, item) => sum + (item.qty * item.unit_price), 0).toFixed(2)}
                    </span>
                  </div>
                )}
              </div>
            </div>
            
            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => {
                  setFormData({
                    customer_name: '',
                    phone: '',
                    email: '',
                    order_type: 'pickup',
                    scheduled_at: '',
                    note: ''
                  })
                  setSelectedItems([])
                }}
              >
                Reset
              </Button>
              <Button type="submit" variant="transparent" disabled={selectedItems.length === 0 || isCreating}>
                {isCreating ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Creating...</span>
                  </div>
                ) : (
                  'Create Order'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Order Details Modal */}
      <Dialog open={!!viewingOrder} onOpenChange={() => setViewingOrder(null)}>
        <DialogContent className="sm:max-w-[650px]">
          <DialogHeader>
            <DialogTitle>
              Order #{viewingOrder?.code}
            </DialogTitle>
            <DialogDescription>
              Complete order information and items
            </DialogDescription>
          </DialogHeader>
          
          {viewingOrder && (
            <div className="space-y-4 py-4">
              {/* Customer Information */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Customer Information</h3>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label className="text-xs">Customer Name</Label>
                    <p className="text-white font-medium mt-1">{viewingOrder.customer_name}</p>
                  </div>
                  <div>
                    <Label className="text-xs">Phone Number</Label>
                    <p className="text-white font-medium mt-1">{viewingOrder.phone}</p>
                  </div>
                  <div>
                    <Label className="text-xs">Email Address</Label>
                    <p className="text-white font-medium mt-1">{viewingOrder.email || 'Not provided'}</p>
                  </div>
                </div>
              </div>

              {/* Order Information */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Order Information</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Order Type</Label>
                    <p className="text-white font-medium mt-1 capitalize">{viewingOrder.order_type}</p>
                  </div>
                  <div>
                    <Label className="text-xs">Status</Label>
                    <div className="mt-1">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold capitalize ${getStatusColor(viewingOrder.status)}`}>
                        {viewingOrder.status}
                      </span>
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs">Order Date</Label>
                    <p className="text-white font-medium mt-1 text-sm">
                      {new Date(viewingOrder.created_at).toLocaleString()}
                    </p>
                  </div>
                  {viewingOrder.scheduled_at && (
                    <div>
                      <Label className="text-xs">Scheduled For</Label>
                      <p className="text-white font-medium mt-1 text-sm">
                        {new Date(viewingOrder.scheduled_at).toLocaleString()}
                      </p>
                    </div>
                  )}
                </div>
                {viewingOrder.delivery_address && (
                  <div>
                    <Label className="text-xs">Delivery Address</Label>
                    <p className="text-gray-300 mt-1 p-2 text-sm bg-gray-800/30 rounded-lg border border-gray-700">
                      {viewingOrder.delivery_address}
                    </p>
                  </div>
                )}
                {viewingOrder.note && (
                  <div>
                    <Label className="text-xs">Special Instructions</Label>
                    <p className="text-gray-300 mt-1 p-2 text-sm bg-gray-800/30 rounded-lg border border-gray-700">
                      {viewingOrder.note}
                    </p>
                  </div>
                )}
              </div>

              {/* Order Items */}
              {viewingOrder.items && viewingOrder.items.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Order Items</h3>
                  <div className="space-y-2">
                    {viewingOrder.items.map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-gray-800/30 rounded-lg border border-gray-700">
                        <div className="flex-1">
                          <p className="text-white font-medium text-sm">{item.name}</p>
                          <p className="text-xs text-gray-400">Qty: {item.qty} × ${item.unit_price.toFixed(2)}</p>
                        </div>
                        <p className="text-gold font-bold">${item.total.toFixed(2)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Total */}
              <div className="flex items-center justify-between p-3 bg-gold/10 border-2 border-gold rounded-lg">
                <span className="text-base font-semibold text-white">Total Amount:</span>
                <span className="text-xl font-bold text-gold">
                  ${viewingOrder.total.toFixed(2)}
                </span>
              </div>
            </div>
          )}
          
          <DialogFooter>
            <Button onClick={() => setViewingOrder(null)} variant="outline">
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* SMS Confirmation Dialog */}
      <Dialog open={isSmsConfirmOpen} onOpenChange={setIsSmsConfirmOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-gold" />
              {smsConfirmType === 'status' ? 'Send Status Update?' : 'Send Order Confirmation?'}
            </DialogTitle>
            <DialogDescription>
              {smsConfirmType === 'status' && pendingStatusChange && (
                <>
                  Order <strong>{pendingStatusChange.order.code}</strong> will be updated to <strong className="capitalize">{pendingStatusChange.newStatus}</strong>.
                </>
              )}
              {smsConfirmType === 'new' && pendingNewOrder && (
                <>
                  Order <strong>{pendingNewOrder.code}</strong> has been created successfully!
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          {((smsConfirmType === 'status' && pendingStatusChange) || (smsConfirmType === 'new' && pendingNewOrder)) && (
            <div className="space-y-4 py-4">
              {/* Customer Info */}
              <div className="rounded-lg bg-gray-800/50 border border-gray-700 p-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Customer</Label>
                    <p className="text-white font-medium mt-1">
                      {smsConfirmType === 'status' 
                        ? pendingStatusChange?.order.customer_name 
                        : pendingNewOrder?.customer_name}
                    </p>
                  </div>
                  <div>
                    <Label className="text-xs">Phone</Label>
                    <p className="text-white font-medium mt-1 font-mono">
                      {(smsConfirmType === 'status' ? pendingStatusChange?.order.phone : pendingNewOrder?.phone) || (
                        <span className="text-red-400">No phone number</span>
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* SMS Preview */}
              {(smsConfirmType === 'status' ? pendingStatusChange?.order.phone : pendingNewOrder?.phone) ? (
                <div className="space-y-2">
                  <Label className="text-sm font-semibold">SMS Message Preview:</Label>
                  <div className="rounded-lg bg-blue-500/10 border border-blue-500/20 p-4">
                    <p className="text-sm text-blue-200">
                      {smsConfirmType === 'status' && pendingStatusChange
                        ? getStatusMessage(pendingStatusChange.order, pendingStatusChange.newStatus)
                        : pendingNewOrder && getStatusMessage(pendingNewOrder, 'pending')}
                    </p>
                    <p className="text-xs text-gray-400 mt-2">
                      {(smsConfirmType === 'status' && pendingStatusChange
                        ? getStatusMessage(pendingStatusChange.order, pendingStatusChange.newStatus).length
                        : pendingNewOrder && getStatusMessage(pendingNewOrder, 'pending').length)}/160 characters
                    </p>
                  </div>
                </div>
              ) : (
                <div className="rounded-lg bg-yellow-500/10 border border-yellow-500/20 p-4">
                  <p className="text-sm text-yellow-200">
                    ⚠️ Customer has no phone number. {smsConfirmType === 'status' ? 'Status will be updated' : 'Order has been created'} but no SMS can be sent.
                  </p>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="gap-2">
            {(smsConfirmType === 'status' ? pendingStatusChange?.order.phone : pendingNewOrder?.phone) ? (
              <>
                <Button 
                  onClick={() => confirmSmsAction(false)}
                  variant="outline"
                  disabled={isSendingSms}
                >
                  {smsConfirmType === 'status' ? 'Update Only (No SMS)' : 'Skip SMS'}
                </Button>
                <Button 
                  onClick={() => confirmSmsAction(true)}
                  className="bg-green-600 hover:bg-green-700"
                  disabled={isSendingSms}
                >
                  <MessageSquare className="mr-2 h-4 w-4" />
                  {isSendingSms ? 'Sending...' : 'Send SMS'}
                </Button>
              </>
            ) : (
              <Button 
                onClick={() => confirmSmsAction(false)}
                variant="default"
                disabled={isSendingSms}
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

export default OrdersModern

