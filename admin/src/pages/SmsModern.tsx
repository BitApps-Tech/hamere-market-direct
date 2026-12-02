/**
 * Modern SMS Sending Page with Multiple Modes
 */

import * as React from "react"
import { MessageSquare, Users, User, UserPlus, Send, RefreshCw, CheckSquare, Square } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { useGetCustomersQuery, useSendSmsMutation, useSendBulkSmsMutation } from "@/api/apiSlice"

type SendMode = 'bulk' | 'individual' | 'new'

interface Customer {
  id: number
  name: string | null
  phone: string
  created_at: string
  updated_at: string
}

export function SmsModern() {
  const { data: customersData, isLoading: isLoadingCustomers, refetch } = useGetCustomersQuery({ per_page: 1000 })
  const [sendSms, { isLoading: isSendingSingle }] = useSendSmsMutation()
  const [sendBulkSms, { isLoading: isSendingBulk }] = useSendBulkSmsMutation()
  
  const [sendMode, setSendMode] = React.useState<SendMode>('bulk')
  const [message, setMessage] = React.useState('')
  const [newCustomerPhone, setNewCustomerPhone] = React.useState('')
  const [selectedCustomerId, setSelectedCustomerId] = React.useState<number | null>(null)
  const [selectedCustomerIds, setSelectedCustomerIds] = React.useState<number[]>([])
  const [searchQuery, setSearchQuery] = React.useState('')
  const [isRefreshing, setIsRefreshing] = React.useState(false)

  const customers = customersData?.data || []
  const isSending = isSendingSingle || isSendingBulk

  // Filter customers based on search
  const filteredCustomers = customers.filter((customer: Customer) =>
    customer.phone.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (customer.name?.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await refetch()
      toast.success("Customers refreshed successfully")
    } catch (error) {
      toast.error("Failed to refresh customers")
    } finally {
      setTimeout(() => setIsRefreshing(false), 500)
    }
  }

  const handleToggleCustomer = (customerId: number) => {
    setSelectedCustomerIds(prev => 
      prev.includes(customerId)
        ? prev.filter(id => id !== customerId)
        : [...prev, customerId]
    )
  }

  const handleSelectAll = () => {
    if (selectedCustomerIds.length === filteredCustomers.length) {
      setSelectedCustomerIds([])
    } else {
      setSelectedCustomerIds(filteredCustomers.map((c: Customer) => c.id))
    }
  }

  const handleSendSms = async () => {
    // Validation
    if (!message.trim()) {
      toast.error("Please enter a message")
      return
    }

    if (message.length > 160) {
      toast.error("Message must be 160 characters or less")
      return
    }

    try {
      if (sendMode === 'bulk') {
        // Bulk send
        if (selectedCustomerIds.length === 0) {
          toast.error("Please select at least one customer")
          return
        }

        const selectedCustomers = customers.filter((c: Customer) => 
          selectedCustomerIds.includes(c.id)
        )

        const recipients = selectedCustomers.map((c: Customer) => ({
          phone: c.phone,
          name: c.name || undefined
        }))

        const result = await sendBulkSms({
          recipients,
          message,
          type: 'promotional'
        }).unwrap()

        if (result.success) {
          toast.success(
            `SMS sent to ${result.data.success.length} recipient(s)! ${
              result.data.failed.length > 0 
                ? `${result.data.failed.length} failed.` 
                : ''
            }`
          )
          setMessage('')
          setSelectedCustomerIds([])
        }
      } else if (sendMode === 'individual') {
        // Individual send
        if (!selectedCustomerId) {
          toast.error("Please select a customer")
          return
        }

        const customer = customers.find((c: Customer) => c.id === selectedCustomerId)
        if (!customer) {
          toast.error("Customer not found")
          return
        }

        const result = await sendSms({
          phone: customer.phone,
          message,
          recipient_name: customer.name || undefined,
          type: 'transactional'
        }).unwrap()

        if (result.success) {
          toast.success(`SMS sent to ${customer.phone}`)
          setMessage('')
          setSelectedCustomerId(null)
        } else {
          toast.error(result.message || "Failed to send SMS")
        }
      } else {
        // New customer
        if (!newCustomerPhone.trim()) {
          toast.error("Please enter a phone number")
          return
        }

        const result = await sendSms({
          phone: newCustomerPhone,
          message,
          type: 'transactional'
        }).unwrap()

        if (result.success) {
          toast.success(`SMS sent to ${newCustomerPhone}`)
          setMessage('')
          setNewCustomerPhone('')
        } else {
          toast.error(result.message || "Failed to send SMS")
        }
      }
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to send SMS")
    }
  }

  if (isLoadingCustomers) {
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
    <div className="flex flex-col gap-4 sm:gap-6 p-4 sm:p-6 w-full max-w-full overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <MessageSquare className="h-8 w-8 text-gold" />
            Send SMS
          </h1>
          <p className="text-gray-400 mt-1">
            Send SMS messages to your customers
          </p>
        </div>

        <Button
          onClick={handleRefresh}
          disabled={isRefreshing}
          variant="outline"
          className="gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          Refresh Customers
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Mode Selection & Message */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>1. Select Send Mode</CardTitle>
              <CardDescription>
                Choose how you want to send SMS
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <RadioGroup value={sendMode} onValueChange={(value) => setSendMode(value as SendMode)}>
                <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-gray-700/50 transition-colors">
                  <RadioGroupItem value="bulk" id="bulk" />
                  <Label htmlFor="bulk" className="flex items-center gap-2 cursor-pointer flex-1">
                    <Users className="h-4 w-4 text-gold" />
                    <div>
                      <div className="font-semibold">Bulk Send</div>
                      <div className="text-xs text-gray-400">Send to multiple customers</div>
                    </div>
                  </Label>
                </div>

                <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-gray-700/50 transition-colors">
                  <RadioGroupItem value="individual" id="individual" />
                  <Label htmlFor="individual" className="flex items-center gap-2 cursor-pointer flex-1">
                    <User className="h-4 w-4 text-gold" />
                    <div>
                      <div className="font-semibold">Individual</div>
                      <div className="text-xs text-gray-400">Send to one customer</div>
                    </div>
                  </Label>
                </div>

                <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-gray-700/50 transition-colors">
                  <RadioGroupItem value="new" id="new" />
                  <Label htmlFor="new" className="flex items-center gap-2 cursor-pointer flex-1">
                    <UserPlus className="h-4 w-4 text-gold" />
                    <div>
                      <div className="font-semibold">New Customer</div>
                      <div className="text-xs text-gray-400">Send to new phone number</div>
                    </div>
                  </Label>
                </div>
              </RadioGroup>

              {/* New Customer Phone Input */}
              {sendMode === 'new' && (
                <div className="space-y-2 pt-4 border-t border-gray-700">
                  <Label htmlFor="new-phone">Phone Number *</Label>
                  <Input
                    id="new-phone"
                    value={newCustomerPhone}
                    onChange={(e) => setNewCustomerPhone(e.target.value)}
                    placeholder="+251912345678 or 0912345678"
                    required
                  />
                  <p className="text-xs text-gray-400">
                    Accepts: +251912345678, 0912345678, or 912345678
                  </p>
                </div>
              )}

              {/* Message Input */}
              <div className="space-y-2 pt-4 border-t border-gray-700">
                <Label htmlFor="message">2. Write Message *</Label>
                <Textarea
                  id="message"
                  value={message}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setMessage(e.target.value)}
                  placeholder="Type your message here..."
                  maxLength={160}
                  showCounter
                  className="min-h-[120px]"
                  required
                />
                <p className="text-xs text-gray-400">Maximum 160 characters</p>
              </div>

              {/* Send Button */}
              <Button
                onClick={handleSendSms}
                disabled={isSending || !message.trim()}
                className="w-full bg-green-600 hover:bg-green-700"
                size="lg"
              >
                <Send className="mr-2 h-4 w-4" />
                {isSending ? 'Sending...' : `Send SMS ${
                  sendMode === 'bulk' ? `(${selectedCustomerIds.length})` :
                  sendMode === 'individual' ? '(1)' : ''
                }`}
              </Button>

              {/* Info */}
              {sendMode === 'bulk' && (
                <div className="rounded-lg bg-blue-500/10 border border-blue-500/20 p-3">
                  <p className="text-xs text-blue-200">
                    💡 <strong>{selectedCustomerIds.length}</strong> customer(s) selected
                  </p>
                </div>
              )}

              {sendMode === 'individual' && selectedCustomerId && (
                <div className="rounded-lg bg-blue-500/10 border border-blue-500/20 p-3">
                  <p className="text-xs text-blue-200">
                    💡 Customer selected: <strong>{customers.find((c: Customer) => c.id === selectedCustomerId)?.phone}</strong>
                  </p>
                </div>
              )}

              {sendMode === 'new' && (
                <div className="rounded-lg bg-yellow-500/10 border border-yellow-500/20 p-3">
                  <p className="text-xs text-yellow-200">
                    ⚠️ Message will be sent to a new number (not in customer database)
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Customer Selection */}
        {(sendMode === 'bulk' || sendMode === 'individual') && (
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <CardTitle>
                      {sendMode === 'bulk' ? '2. Select Customers' : '2. Select Customer'}
                    </CardTitle>
                    <CardDescription>
                      {sendMode === 'bulk' 
                        ? `Choose multiple customers to send SMS (${selectedCustomerIds.length} selected)`
                        : 'Choose one customer to send SMS'
                      }
                    </CardDescription>
                  </div>

                  {sendMode === 'bulk' && filteredCustomers.length > 0 && (
                    <Button
                      onClick={handleSelectAll}
                      variant="outline"
                      size="sm"
                      className="gap-2"
                    >
                      {selectedCustomerIds.length === filteredCustomers.length ? (
                        <>
                          <Square className="h-4 w-4" />
                          Deselect All
                        </>
                      ) : (
                        <>
                          <CheckSquare className="h-4 w-4" />
                          Select All
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Search */}
                <div className="space-y-2">
                  <Label htmlFor="search">Search Customers</Label>
                  <Input
                    id="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by name or phone number..."
                  />
                </div>

                {/* Customer List */}
                <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
                  {filteredCustomers.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                      <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>No customers found</p>
                    </div>
                  ) : (
                    filteredCustomers.map((customer: Customer) => (
                      <div
                        key={customer.id}
                        className={`flex items-center gap-3 p-4 rounded-lg border transition-all cursor-pointer ${
                          sendMode === 'bulk'
                            ? selectedCustomerIds.includes(customer.id)
                              ? 'bg-gold/10 border-gold'
                              : 'bg-gray-800/50 border-gray-700 hover:bg-gray-700/50'
                            : selectedCustomerId === customer.id
                              ? 'bg-gold/10 border-gold'
                              : 'bg-gray-800/50 border-gray-700 hover:bg-gray-700/50'
                        }`}
                        onClick={() => {
                          if (sendMode === 'bulk') {
                            handleToggleCustomer(customer.id)
                          } else {
                            setSelectedCustomerId(customer.id)
                          }
                        }}
                      >
                        {sendMode === 'bulk' && (
                          <Checkbox
                            checked={selectedCustomerIds.includes(customer.id)}
                            onCheckedChange={() => handleToggleCustomer(customer.id)}
                          />
                        )}

                        <div className="flex-1">
                          <div className="font-semibold text-white">
                            {customer.name || <span className="text-gray-500 italic">No name</span>}
                          </div>
                          <div className="text-sm text-gray-400 font-mono">
                            {customer.phone}
                          </div>
                        </div>

                        {sendMode === 'individual' && selectedCustomerId === customer.id && (
                          <div className="text-gold text-sm font-semibold">
                            Selected ✓
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>

                {/* Summary */}
                <div className="pt-4 border-t border-gray-700">
                  <div className="text-sm text-gray-400">
                    Total Customers: <strong className="text-white">{filteredCustomers.length}</strong>
                    {sendMode === 'bulk' && (
                      <>
                        {' | '}
                        Selected: <strong className="text-gold">{selectedCustomerIds.length}</strong>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}

export default SmsModern

