/**
 * Messages CRUD Page
 * Beautiful Hamere Market Themed
 */

import { useState } from 'react';
import { Search, Eye, Trash2, Mail, MailOpen } from 'lucide-react';
import { toast } from 'sonner';
import {
  useGetMessagesQuery,
  useMarkMessageAsReadMutation,
  useDeleteMessageMutation,
} from '@/api/apiSlice';
import DataTable from '@/components/shared/DataTable';
import Modal from '@/components/shared/Modal';
import Button from '@/components/shared/Button';

const MessagesNew = () => {
  const [search, setSearch] = useState('');
  const [viewingMessage, setViewingMessage] = useState<any>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const { data, isLoading } = useGetMessagesQuery({ search });
  const [markAsRead] = useMarkMessageAsReadMutation();
  const [deleteMessage] = useDeleteMessageMutation();

  const messages = data?.data || [];
  const unreadCount = messages.filter((m: any) => !m.is_read).length;

  const handleView = async (message: any) => {
    setViewingMessage(message);
    
    // Mark as read if unread
    if (!message.is_read) {
      try {
        await markAsRead(message.id).unwrap();
      } catch (error) {
        console.error('Failed to mark as read:', error);
      }
    }
  };

  const handleToggleRead = async (id: number, currentStatus: boolean) => {
    try {
      await markAsRead({ id, is_read: !currentStatus }).unwrap();
      toast.success(`Marked as ${!currentStatus ? 'read' : 'unread'}`);
    } catch (error: any) {
      toast.error('Operation failed');
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    
    try {
      await deleteMessage(deleteConfirm).unwrap();
      toast.success('Message deleted successfully!');
      setDeleteConfirm(null);
    } catch (error: any) {
      toast.error(error?.data?.message || 'Delete failed');
    }
  };

  const columns = [
    {
      key: 'status',
      label: 'Status',
      render: (item: any) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleToggleRead(item.id, item.is_read);
          }}
          className="p-2 rounded-lg hover:bg-cream transition-colors"
        >
          {item.is_read ? (
            <MailOpen size={18} className="text-gray-400" />
          ) : (
            <Mail size={18} className="text-gold" />
          )}
        </button>
      ),
    },
    {
      key: 'from',
      label: 'From',
      render: (item: any) => (
        <div>
          <div className={`${item.is_read ? 'font-medium' : 'font-bold'} text-brown`}>
            {item.name}
          </div>
          <div className="text-xs text-gray-500">{item.email}</div>
        </div>
      ),
    },
    {
      key: 'subject',
      label: 'Subject',
      render: (item: any) => (
        <span className={`${item.is_read ? 'font-normal' : 'font-semibold'} text-gray-700`}>
          {item.subject || '(No subject)'}
        </span>
      ),
    },
    {
      key: 'created_at',
      label: 'Date',
      render: (item: any) => (
        <span className="text-sm text-gray-600">
          {new Date(item.created_at).toLocaleDateString()}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold" style={{ color: '#5E3A1C' }}>
            Messages
          </h1>
          {unreadCount > 0 && (
            <span
              className="px-3 py-1 rounded-full text-xs font-bold text-white"
              style={{ backgroundColor: '#F44336' }}
            >
              {unreadCount} unread
            </span>
          )}
        </div>
        <p className="text-gray-600">Contact messages from your website</p>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search messages..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold transition-all"
          />
        </div>
      </div>

      {/* Data Table */}
      <DataTable
        data={messages}
        columns={columns}
        onView={handleView}
        onDelete={(item) => setDeleteConfirm(item.id)}
        loading={isLoading}
      />

      {/* View Message Modal */}
      <Modal
        isOpen={!!viewingMessage}
        onClose={() => setViewingMessage(null)}
        title="Message Details"
        size="md"
      >
        {viewingMessage && (
          <div className="space-y-4">
            {/* From */}
            <div className="bg-cream rounded-xl p-4">
              <div className="text-xs text-gray-500 uppercase tracking-wide mb-2">From</div>
              <div className="font-semibold text-brown">{viewingMessage.name}</div>
              <div className="text-sm text-gray-600">{viewingMessage.email}</div>
              {viewingMessage.phone && (
                <div className="text-sm text-gray-600">{viewingMessage.phone}</div>
              )}
            </div>

            {/* Subject */}
            {viewingMessage.subject && (
              <div>
                <div className="text-xs text-gray-500 uppercase tracking-wide mb-2">Subject</div>
                <div className="font-semibold text-brown">{viewingMessage.subject}</div>
              </div>
            )}

            {/* Message */}
            <div>
              <div className="text-xs text-gray-500 uppercase tracking-wide mb-2">Message</div>
              <div className="bg-cream rounded-xl p-4 text-gray-700 whitespace-pre-wrap">
                {viewingMessage.message}
              </div>
            </div>

            {/* Date */}
            <div className="text-xs text-gray-500">
              Received on {new Date(viewingMessage.created_at).toLocaleString()}
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t">
              <Button onClick={() => setViewingMessage(null)} variant="outline" fullWidth>
                Close
              </Button>
              <Button
                onClick={() => {
                  setViewingMessage(null);
                  setDeleteConfirm(viewingMessage.id);
                }}
                variant="danger"
                fullWidth
              >
                Delete
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Message"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Are you sure you want to delete this message? This action cannot be undone.
          </p>
          <div className="flex gap-3">
            <Button onClick={() => setDeleteConfirm(null)} variant="outline" fullWidth>
              Cancel
            </Button>
            <Button onClick={handleDelete} variant="danger" fullWidth>
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default MessagesNew;

