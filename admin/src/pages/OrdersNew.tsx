/**
 * Orders CRUD Page
 * Beautiful Hamere Market Themed
 */

import { useState } from 'react';
import { Search, Eye, Download, Package, Clock, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import {
  useGetOrdersQuery,
  useGetOrderQuery,
  useUpdateOrderStatusMutation,
} from '@/api/apiSlice';
import DataTable from '@/components/shared/DataTable';
import Modal from '@/components/shared/Modal';
import Button from '@/components/shared/Button';

const OrdersNew = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [viewingId, setViewingId] = useState<number | null>(null);
  const [statusChangeId, setStatusChangeId] = useState<number | null>(null);
  const [newStatus, setNewStatus] = useState<string>('');

  const { data, isLoading } = useGetOrdersQuery({
    search,
    status: statusFilter !== 'all' ? statusFilter : undefined,
  });
  const { data: orderDetail } = useGetOrderQuery(viewingId!, { skip: !viewingId });
  const [updateStatus] = useUpdateOrderStatusMutation();

  const orders = data?.data || [];
  const order = orderDetail?.data;

  const statuses = [
    { value: 'all', label: 'All Orders', color: 'gray' },
    { value: 'pending', label: 'Pending', color: 'yellow' },
    { value: 'confirmed', label: 'Confirmed', color: 'blue' },
    { value: 'preparing', label: 'Preparing', color: 'purple' },
    { value: 'ready', label: 'Ready', color: 'green' },
    { value: 'completed', label: 'Completed', color: 'gray' },
    { value: 'cancelled', label: 'Cancelled', color: 'red' },
  ];

  const getStatusColor = (status: string) => {
    const statusObj = statuses.find((s) => s.value === status);
    return statusObj?.color || 'gray';
  };

  const handleUpdateStatus = async () => {
    if (!statusChangeId || !newStatus) return;
    
    try {
      await updateStatus({ id: statusChangeId, status: newStatus }).unwrap();
      toast.success('Order status updated!');
      setStatusChangeId(null);
      setNewStatus('');
    } catch (error: any) {
      toast.error(error?.data?.message || 'Status update failed');
    }
  };

  const columns = [
    {
      key: 'code',
      label: 'Order Code',
      render: (item: any) => (
        <span className="font-mono font-bold" style={{ color: '#C89F6A' }}>
          {item.code}
        </span>
      ),
    },
    {
      key: 'customer',
      label: 'Customer',
      render: (item: any) => (
        <div>
          <div className="font-semibold text-brown">{item.customer_name}</div>
          <div className="text-xs text-gray-500">{item.phone}</div>
        </div>
      ),
    },
    {
      key: 'order_type',
      label: 'Type',
      render: (item: any) => (
        <span className="px-2 py-1 rounded-lg text-xs font-medium bg-blue-50 text-blue-700">
          {item.order_type}
        </span>
      ),
    },
    {
      key: 'total',
      label: 'Total',
      render: (item: any) => (
        <span className="font-bold text-green-600">
          ${item.total.toFixed(2)}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (item: any) => {
        const color = getStatusColor(item.status);
        const colorClasses: any = {
          yellow: 'bg-yellow-100 text-yellow-700',
          blue: 'bg-blue-100 text-blue-700',
          purple: 'bg-purple-100 text-purple-700',
          green: 'bg-green-100 text-green-700',
          red: 'bg-red-100 text-red-700',
          gray: 'bg-gray-100 text-gray-600',
        };
        return (
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${colorClasses[color]}`}>
            {item.status}
          </span>
        );
      },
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
        <h1 className="text-3xl font-bold mb-2" style={{ color: '#5E3A1C' }}>
          Orders
        </h1>
        <p className="text-gray-600">Manage customer orders and track status</p>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {statuses.map((status) => (
          <button
            key={status.value}
            onClick={() => setStatusFilter(status.value)}
            className="px-4 py-2 rounded-xl font-medium whitespace-nowrap transition-all"
            style={{
              backgroundColor: statusFilter === status.value ? '#C89F6A' : '#FFFFFF',
              color: statusFilter === status.value ? '#FFFFFF' : '#5E3A1C',
              border: statusFilter === status.value ? 'none' : '1px solid rgba(200, 159, 106, 0.3)',
            }}
          >
            {status.label}
          </button>
        ))}
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search orders..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold transition-all"
          />
        </div>

        {/* Export Button */}
        <Button onClick={() => toast.info('Export feature coming soon')} icon={Download} variant="outline">
          Export CSV
        </Button>
      </div>

      {/* Data Table */}
      <DataTable
        data={orders}
        columns={columns}
        onView={(item) => setViewingId(item.id)}
        loading={isLoading}
      />

      {/* View Order Modal */}
      <Modal
        isOpen={!!viewingId}
        onClose={() => setViewingId(null)}
        title={`Order ${order?.code || ''}`}
        size="lg"
      >
        {order && (
          <div className="space-y-6">
            {/* Order Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-cream rounded-xl p-4">
                <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Customer</div>
                <div className="font-semibold text-brown">{order.customer_name}</div>
                <div className="text-sm text-gray-600">{order.phone}</div>
                {order.email && <div className="text-sm text-gray-600">{order.email}</div>}
              </div>

              <div className="bg-cream rounded-xl p-4">
                <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Order Details</div>
                <div className="text-sm space-y-1">
                  <div><span className="font-medium">Type:</span> {order.order_type}</div>
                  <div><span className="font-medium">Status:</span> {order.status}</div>
                  <div><span className="font-medium">Date:</span> {new Date(order.created_at).toLocaleString()}</div>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div>
              <h4 className="font-semibold text-brown mb-3">Order Items</h4>
              <div className="bg-cream rounded-xl p-4 space-y-2">
                {order.items?.map((item: any) => (
                  <div key={item.id} className="flex justify-between items-center py-2">
                    <div>
                      <div className="font-medium">{item.name}</div>
                      <div className="text-sm text-gray-600">
                        ${item.unit_price.toFixed(2)} × {item.qty}
                      </div>
                    </div>
                    <div className="font-bold text-gold">
                      ${item.total.toFixed(2)}
                    </div>
                  </div>
                ))}
                <div className="border-t border-gold/20 pt-3 mt-3 flex justify-between items-center">
                  <span className="font-bold text-brown">Total</span>
                  <span className="text-2xl font-bold text-gold">
                    ${order.total.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>

            {/* Status Update */}
            {order.status !== 'completed' && order.status !== 'cancelled' && (
              <div>
                <h4 className="font-semibold text-brown mb-3">Update Status</h4>
                <div className="flex flex-wrap gap-2">
                  {statuses
                    .filter((s) => s.value !== 'all' && s.value !== order.status)
                    .map((status) => (
                      <Button
                        key={status.value}
                        onClick={() => {
                          setStatusChangeId(order.id);
                          setNewStatus(status.value);
                        }}
                        variant="outline"
                        size="sm"
                      >
                        Mark as {status.label}
                      </Button>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Status Change Confirmation */}
      <Modal
        isOpen={!!statusChangeId}
        onClose={() => {
          setStatusChangeId(null);
          setNewStatus('');
        }}
        title="Update Order Status"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Are you sure you want to update this order status to <strong>{newStatus}</strong>?
          </p>
          <div className="flex gap-3">
            <Button
              onClick={() => {
                setStatusChangeId(null);
                setNewStatus('');
              }}
              variant="outline"
              fullWidth
            >
              Cancel
            </Button>
            <Button onClick={handleUpdateStatus} variant="primary" fullWidth>
              Update Status
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default OrdersNew;

