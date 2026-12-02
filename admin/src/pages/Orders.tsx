import { useState } from 'react';
import {
  Box,
  Paper,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Button,
  Drawer,
  Typography,
  Stack,
  Divider,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
} from '@mui/material';
import {
  Visibility as ViewIcon,
  GetApp as ExportIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { toast } from 'sonner';
import {
  useGetOrdersQuery,
  useGetOrderQuery,
  useUpdateOrderStatusMutation,
} from '@/api/apiSlice';
import { ORDER_STATUSES, ORDER_STATUS_COLORS, ORDER_TYPES } from '@/utils/constants';
import PageHeader from '@/components/shared/PageHeader';
import SearchBar from '@/components/shared/SearchBar';
import EmptyState from '@/components/shared/EmptyState';
import { TableLoadingSkeleton } from '@/components/shared/LoadingSkeleton';
import ConfirmDialog from '@/components/shared/ConfirmDialog';

const Orders = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [detailDrawerOpen, setDetailDrawerOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<string>('');

  const { data, isLoading } = useGetOrdersQuery({
    search,
    status: statusFilter !== 'all' ? statusFilter : undefined,
  });
  const { data: orderDetail } = useGetOrderQuery(selectedOrderId!, {
    skip: !selectedOrderId,
  });
  const [updateOrderStatus] = useUpdateOrderStatusMutation();

  const handleViewOrder = (orderId: number) => {
    setSelectedOrderId(orderId);
    setDetailDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDetailDrawerOpen(false);
    setSelectedOrderId(null);
  };

  const handleOpenStatusDialog = (status: string) => {
    setNewStatus(status);
    setStatusDialogOpen(true);
  };

  const handleUpdateStatus = async () => {
    if (!selectedOrderId || !newStatus) return;
    try {
      await updateOrderStatus({
        id: selectedOrderId,
        status: newStatus,
      }).unwrap();
      toast.success('Order status updated successfully');
      setStatusDialogOpen(false);
    } catch (error: any) {
      toast.error(error?.data?.message || 'Status update failed');
    }
  };

  const handleExportCSV = () => {
    // In a real app, this would trigger a backend export endpoint
    toast.info('CSV export feature - to be connected to backend');
  };

  const getStatusColor = (status: string): any => {
    return ORDER_STATUS_COLORS[status as keyof typeof ORDER_STATUS_COLORS] || 'default';
  };

  const getOrderTypeLabel = (type: string) => {
    return ORDER_TYPES.find((t) => t.value === type)?.label || type;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const orders = data?.data || [];
  const order = orderDetail?.data;

  const statusCounts = {
    all: data?.meta?.total || 0,
    pending: 0,
    confirmed: 0,
    preparing: 0,
    ready: 0,
    completed: 0,
    cancelled: 0,
  };

  // Calculate status counts from data (in real app, backend should provide this)
  orders.forEach((order: any) => {
    if (statusCounts[order.status as keyof typeof statusCounts] !== undefined) {
      statusCounts[order.status as keyof typeof statusCounts]++;
    }
  });

  return (
    <Box>
      <PageHeader
        title="Orders"
        subtitle="Manage customer orders"
        action={{
          label: 'Export CSV',
          onClick: handleExportCSV,
          icon: <ExportIcon />,
        }}
      />

      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={statusFilter}
          onChange={(_, value) => setStatusFilter(value)}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label={`All (${statusCounts.all})`} value="all" />
          {ORDER_STATUSES.map((status) => (
            <Tab
              key={status.value}
              label={`${status.label} (${statusCounts[status.value as keyof typeof statusCounts] || 0})`}
              value={status.value}
            />
          ))}
        </Tabs>
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Box sx={{ mb: 3 }}>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search orders by code, customer, phone..."
          />
        </Box>

        {isLoading ? (
          <TableLoadingSkeleton />
        ) : orders.length === 0 ? (
          <EmptyState
            title={search ? 'No orders found' : 'No orders yet'}
            description={
              search
                ? 'Try adjusting your search or filters'
                : 'Orders will appear here once customers place them'
            }
            icon={search ? 'search' : 'inbox'}
          />
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Order Code</TableCell>
                  <TableCell>Customer</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Total</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {orders.map((order: any) => (
                  <TableRow key={order.id} hover>
                    <TableCell>
                      <Typography variant="body2" fontWeight="600">
                        {order.code}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{order.customer_name}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {order.phone}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={getOrderTypeLabel(order.order_type)}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="600">
                        ${order.total.toFixed(2)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={order.status}
                        size="small"
                        color={getStatusColor(order.status)}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {formatDate(order.created_at)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        onClick={() => handleViewOrder(order.id)}
                      >
                        <ViewIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* Order Detail Drawer */}
      <Drawer
        anchor="right"
        open={detailDrawerOpen}
        onClose={handleCloseDrawer}
        PaperProps={{ sx: { width: { xs: '100%', sm: 500 } } }}
      >
        {order && (
          <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
              <Typography variant="h6">Order Details</Typography>
              <IconButton onClick={handleCloseDrawer} size="small">
                <CloseIcon />
              </IconButton>
            </Box>

            <Stack spacing={2}>
              {/* Order Info */}
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Typography variant="overline" color="text.secondary">
                  Order Code
                </Typography>
                <Typography variant="h6" gutterBottom>
                  {order.code}
                </Typography>
                <Chip
                  label={order.status}
                  size="small"
                  color={getStatusColor(order.status)}
                  sx={{ mb: 1 }}
                />
                <Typography variant="body2" color="text.secondary">
                  {formatDate(order.created_at)}
                </Typography>
              </Paper>

              {/* Customer Info */}
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Typography variant="overline" color="text.secondary">
                  Customer
                </Typography>
                <Typography variant="body1" fontWeight="600">
                  {order.customer_name}
                </Typography>
                <Typography variant="body2">{order.phone}</Typography>
                {order.email && (
                  <Typography variant="body2" color="text.secondary">
                    {order.email}
                  </Typography>
                )}
                <Divider sx={{ my: 1 }} />
                <Typography variant="body2">
                  <strong>Type:</strong> {getOrderTypeLabel(order.order_type)}
                </Typography>
                {order.scheduled_at && (
                  <Typography variant="body2">
                    <strong>Scheduled:</strong> {formatDate(order.scheduled_at)}
                  </Typography>
                )}
              </Paper>

              {/* Order Items */}
              <Paper variant="outlined" sx={{ p: 2 }}>
                <Typography variant="overline" color="text.secondary" gutterBottom>
                  Items
                </Typography>
                <Stack spacing={1.5}>
                  {order.items?.map((item: any) => (
                    <Box
                      key={item.id}
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'start',
                      }}
                    >
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="body2" fontWeight="600">
                          {item.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          ${item.unit_price.toFixed(2)} × {item.qty}
                        </Typography>
                      </Box>
                      <Typography variant="body2" fontWeight="600">
                        ${item.total.toFixed(2)}
                      </Typography>
                    </Box>
                  ))}
                  <Divider />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body1" fontWeight="700">
                      Total
                    </Typography>
                    <Typography variant="body1" fontWeight="700">
                      ${order.total.toFixed(2)}
                    </Typography>
                  </Box>
                </Stack>
              </Paper>

              {/* Notes */}
              {order.note && (
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="overline" color="text.secondary">
                    Notes
                  </Typography>
                  <Typography variant="body2">{order.note}</Typography>
                </Paper>
              )}

              {/* Status Actions */}
              {order.status !== 'completed' && order.status !== 'cancelled' && (
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="overline" color="text.secondary" gutterBottom>
                    Update Status
      </Typography>
                  <Stack spacing={1}>
                    {ORDER_STATUSES.filter(
                      (s) => s.value !== order.status
                    ).map((status) => (
                      <Button
                        key={status.value}
                        variant="outlined"
                        size="small"
                        fullWidth
                        onClick={() => handleOpenStatusDialog(status.value)}
                      >
                        Mark as {status.label}
                      </Button>
                    ))}
                  </Stack>
                </Paper>
              )}
            </Stack>
          </Box>
        )}
      </Drawer>

      {/* Status Update Confirmation */}
      <ConfirmDialog
        open={statusDialogOpen}
        title="Update Order Status"
        message={`Are you sure you want to update this order to "${newStatus}"?`}
        confirmLabel="Update"
        onConfirm={handleUpdateStatus}
        onCancel={() => setStatusDialogOpen(false)}
      />
    </Box>
  );
};

export default Orders;
