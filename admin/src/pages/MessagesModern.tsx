/**
 * Modern Messages Page with shadcn DataTable
 */

import * as React from "react"
import { ColumnDef } from "@tanstack/react-table"
import { Eye, Check, ArrowUpDown, RefreshCw, Mail, MessageSquare } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { DataTable } from "@/components/ui/data-table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ActionDropdown, ActionDropdownLabel, ActionDropdownItem, ActionDropdownSeparator } from "@/components/ui/action-dropdown"
import { useGetMessagesQuery, useMarkMessageAsReadMutation, useDeleteMessageMutation, useSendSmsMutation } from "@/api/apiSlice"

interface Message {
  id: number
  name: string
  email: string
  phone?: string
  subject: string
  message: string
  is_read: boolean
  created_at: string
}

export function MessagesModern() {
  const { data, isLoading, refetch } = useGetMessagesQuery({ per_page: 100 })
  const [markAsRead] = useMarkMessageAsReadMutation()
  const [sendSms, { isLoading: isSendingSms }] = useSendSmsMutation()
  const [viewingMessage, setViewingMessage] = React.useState<Message | null>(null)
  const [isRefreshing, setIsRefreshing] = React.useState(false)
  const [isReplyModalOpen, setIsReplyModalOpen] = React.useState(false)
  const [replyingMessage, setReplyingMessage] = React.useState<Message | null>(null)
  const [smsMessage, setSmsMessage] = React.useState('')

  const messages = data?.data || []

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await refetch()
      toast.success("Messages refreshed successfully")
    } catch (error) {
      toast.error("Failed to refresh messages")
    } finally {
      setTimeout(() => setIsRefreshing(false), 500)
    }
  }

  const handleMarkAsRead = async (id: number) => {
    try {
      await markAsRead(id).unwrap()
      toast.success("Message marked as read")
      refetch()
    } catch (error) {
      toast.error("Failed to mark as read")
    }
  }

  const handleReply = (message: Message, type: 'sms' | 'email') => {
    setReplyingMessage(message)
    
    if (type === 'email') {
      // Open default email client
      const subject = encodeURIComponent(`Re: ${message.subject}`)
      const body = encodeURIComponent(`\n\n---\nOriginal message from ${message.name}:\n${message.message}`)
      window.location.href = `mailto:${message.email}?subject=${subject}&body=${body}`
    } else {
      // Open SMS modal
      setIsReplyModalOpen(true)
      setSmsMessage('')
    }
  }

  const handleSendSms = async () => {
    if (!replyingMessage || !smsMessage.trim()) {
      toast.error("Please enter a message")
      return
    }

    try {
      const result = await sendSms({
        phone: replyingMessage.phone!,
        message: smsMessage,
        recipient_name: replyingMessage.name,
        type: 'transactional',
      }).unwrap()

      if (result.success) {
        toast.success(`SMS sent to ${replyingMessage.phone}`)
        setIsReplyModalOpen(false)
        setReplyingMessage(null)
        setSmsMessage('')
      } else {
        toast.error(result.message || "Failed to send SMS")
      }
    } catch (error: any) {
      toast.error(error?.data?.message || "Failed to send SMS")
    }
  }

  const columns: ColumnDef<Message>[] = [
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
      accessorKey: "is_read",
      header: "",
      cell: ({ row }) => (
        <div className="flex items-center justify-center w-2">
          {!row.original.is_read && (
            <div className="w-2 h-2 bg-primary rounded-full" title="Unread" />
          )}
        </div>
      ),
      enableSorting: false,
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
            From
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        )
      },
      cell: ({ row }) => (
        <div className={row.original.is_read ? "font-normal text-foreground" : "font-semibold text-foreground"}>
          {row.getValue("name")}
        </div>
      ),
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) => (
        <div className="text-foreground opacity-70 lowercase">{row.getValue("email")}</div>
      ),
    },
    {
      accessorKey: "subject",
      header: "Subject",
      cell: ({ row }) => (
        <div className={row.original.is_read ? "text-foreground opacity-60" : "font-medium text-foreground"}>
          {row.getValue("subject")}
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
            Date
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
        const message = row.original

        return (
          <div className="pr-4 flex justify-end">
            <ActionDropdown align="right">
              <ActionDropdownLabel>Actions</ActionDropdownLabel>
              
              <ActionDropdownItem onClick={() => setViewingMessage(message)}>
                <Eye className="mr-2 h-4 w-4" />
                View full message
              </ActionDropdownItem>
              
              {!message.is_read && (
                <ActionDropdownItem onClick={() => handleMarkAsRead(message.id)}>
                  <Check className="mr-2 h-4 w-4" />
                  Mark as read
                </ActionDropdownItem>
              )}
              
              <ActionDropdownSeparator />
              
              {/* Reply Options */}
              <div className="px-2 py-1 text-xs font-semibold text-gray-400">REPLY</div>
              
              {message.email && (
                <ActionDropdownItem onClick={() => handleReply(message, 'email')} className="text-blue-400">
                  <Mail className="mr-2 h-4 w-4" />
                  Reply via Email
                </ActionDropdownItem>
              )}
              
              {message.phone && (
                <ActionDropdownItem onClick={() => handleReply(message, 'sms')} className="text-green-400">
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Reply via SMS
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
        <p className="text-gray-400 animate-pulse">Loading messages...</p>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 w-full max-w-full overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Messages</h1>
          <p className="text-sm sm:text-base text-foreground opacity-70">
            View and manage customer messages
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Badge variant="secondary" className="shrink-0">
            {messages.filter((m: any) => !m.is_read).length} Unread
          </Badge>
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
        </div>
      </div>

      {/* Data Table Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-foreground">Customer Messages</CardTitle>
          <CardDescription className="text-foreground opacity-70">
            Respond to customer inquiries and feedback
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={messages}
            searchKey="name"
            searchPlaceholder="Filter by name or subject..."
          />
        </CardContent>
      </Card>

      {/* View Message Details Modal */}
      <Dialog open={!!viewingMessage} onOpenChange={() => setViewingMessage(null)}>
        <DialogContent className="sm:max-w-[650px]">
          <DialogHeader>
            <DialogTitle>
              Message from {viewingMessage?.name}
            </DialogTitle>
            <DialogDescription>
              Customer message details
            </DialogDescription>
          </DialogHeader>
          
          {viewingMessage && (
            <div className="space-y-4 py-4">
              {/* Contact Information */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Contact Information</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Name</Label>
                    <p className="text-white font-medium mt-1">{viewingMessage.name}</p>
                  </div>
                  <div>
                    <Label className="text-xs">Email</Label>
                    <p className="text-white font-medium mt-1">{viewingMessage.email}</p>
                  </div>
                  {viewingMessage.phone && (
                    <div>
                      <Label className="text-xs">Phone</Label>
                      <p className="text-white font-medium mt-1">{viewingMessage.phone}</p>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Message Information */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Message Information</h3>
                
                <div>
                  <Label className="text-xs">Subject</Label>
                  <p className="text-white font-medium mt-1">{viewingMessage.subject}</p>
                </div>
                
                <div>
                  <Label className="text-xs">Message Content</Label>
                  <div className="mt-1 p-3 bg-gray-800/30 rounded-lg border border-gray-700">
                    <p className="text-gray-300 text-sm whitespace-pre-wrap">{viewingMessage.message}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs">Status</Label>
                    <div className="mt-1">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${viewingMessage.is_read ? 'bg-green-500 text-white' : 'bg-yellow-500 text-white'}`}>
                        {viewingMessage.is_read ? 'Read' : 'Unread'}
                      </span>
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs">Received Date</Label>
                    <p className="text-white font-medium mt-1 text-sm">{new Date(viewingMessage.created_at).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <div className="flex gap-2 flex-1">
              {viewingMessage?.email && (
                <Button 
                  variant="outline"
                  onClick={() => {
                    handleReply(viewingMessage, 'email')
                    setViewingMessage(null)
                  }}
                  className="flex-1 sm:flex-none"
                >
                  <Mail className="mr-2 h-4 w-4" />
                  Email
                </Button>
              )}
              {viewingMessage?.phone && (
                <Button 
                  variant="outline"
                  onClick={() => {
                    handleReply(viewingMessage, 'sms')
                    setViewingMessage(null)
                  }}
                  className="flex-1 sm:flex-none bg-green-600 hover:bg-green-700 text-white"
                >
                  <MessageSquare className="mr-2 h-4 w-4" />
                  SMS
                </Button>
              )}
            </div>
            <div className="flex gap-2 flex-1 sm:flex-none">
              {viewingMessage && !viewingMessage.is_read && (
                <Button 
                  variant="outline"
                  onClick={() => {
                    handleMarkAsRead(viewingMessage.id)
                    setViewingMessage(null)
                  }}
                  className="flex-1 sm:flex-none"
                >
                  <Check className="mr-2 h-4 w-4" />
                  Mark as Read
                </Button>
              )}
              <Button onClick={() => setViewingMessage(null)} variant="outline" className="flex-1 sm:flex-none">
                Close
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* SMS Reply Modal */}
      <Dialog open={isReplyModalOpen} onOpenChange={setIsReplyModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Send SMS Reply</DialogTitle>
            <DialogDescription>
              Send an SMS message to {replyingMessage?.name}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-4">
            {/* Recipient Info */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Recipient Information</h3>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs">Name</Label>
                  <p className="text-white font-medium mt-1">{replyingMessage?.name}</p>
                </div>
                <div>
                  <Label className="text-xs">Phone Number</Label>
                  <p className="text-white font-medium mt-1">{replyingMessage?.phone}</p>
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
            <Button onClick={() => setIsReplyModalOpen(false)} variant="outline">
              Cancel
            </Button>
            <Button 
              onClick={handleSendSms}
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

export default MessagesModern

