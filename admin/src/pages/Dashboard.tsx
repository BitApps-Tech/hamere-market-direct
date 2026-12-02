import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Stack,
  LinearProgress,
} from '@mui/material';
import {
  ShoppingCart as OrderIcon,
  Message as MessageIcon,
  Restaurant as MenuIcon,
  Star as SpecialtyIcon,
  Image as GalleryIcon,
  TrendingUp as TrendingIcon,
} from '@mui/icons-material';
import {
  useGetOrdersQuery,
  useGetMessagesQuery,
  useGetMenuItemsQuery,
  useGetSpecialtiesQuery,
  useGetGalleryQuery,
} from '@/api/apiSlice';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
  subtitle?: string;
  loading?: boolean;
}

const StatCard = ({ title, value, icon, color, subtitle, loading }: StatCardProps) => (
  <Card>
    <CardContent>
      <Box display="flex" alignItems="center" justifyContent="space-between">
        <Box>
          <Typography color="textSecondary" variant="body2" gutterBottom>
            {title}
          </Typography>
          {loading ? (
            <LinearProgress sx={{ width: 80, mt: 1 }} />
          ) : (
            <Typography variant="h4" fontWeight="600">
              {value}
            </Typography>
          )}
          {subtitle && (
            <Typography variant="caption" color="textSecondary">
              {subtitle}
            </Typography>
          )}
        </Box>
        <Box
          sx={{
            bgcolor: `${color}.lighter`,
            color: `${color}.main`,
            p: 1.5,
            borderRadius: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {icon}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

const Dashboard = () => {
  const { data: ordersData, isLoading: ordersLoading } = useGetOrdersQuery({ per_page: 10 });
  const { data: messagesData, isLoading: messagesLoading } = useGetMessagesQuery({ per_page: 5 });
  const { data: menuItemsData } = useGetMenuItemsQuery({ per_page: 1 });
  const { data: specialtiesData } = useGetSpecialtiesQuery({ per_page: 1 });
  const { data: galleryData } = useGetGalleryQuery({ per_page: 1 });

  const totalOrders = ordersData?.meta?.total || 0;
  const recentOrders = ordersData?.data || [];
  
  const totalMessages = messagesData?.meta?.total || 0;
  const unreadMessages = messagesData?.data?.filter((m: any) => !m.is_read).length || 0;
  const recentMessages = messagesData?.data || [];

  const totalMenuItems = menuItemsData?.meta?.total || 0;
  const totalSpecialties = specialtiesData?.meta?.total || 0;
  const totalGalleryItems = galleryData?.meta?.total || 0;

  // Calculate order statistics
  const pendingOrders = recentOrders.filter((o: any) => o.status === 'pending').length;
  const activeOrders = recentOrders.filter((o: any) =>
    ['confirmed', 'preparing', 'ready'].includes(o.status)
  ).length;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status: string): any => {
    const colors: { [key: string]: any } = {
      pending: 'warning',
      confirmed: 'info',
      preparing: 'primary',
      ready: 'success',
      completed: 'default',
      cancelled: 'error',
    };
    return colors[status] || 'default';
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="600">
        Dashboard
      </Typography>
      <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
        Welcome back! Here's what's happening today.
      </Typography>

      {/* Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Total Orders"
            value={totalOrders}
            icon={<OrderIcon sx={{ fontSize: 32 }} />}
            color="primary"
            subtitle={`${pendingOrders} pending, ${activeOrders} active`}
            loading={ordersLoading}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Messages"
            value={totalMessages}
            icon={<MessageIcon sx={{ fontSize: 32 }} />}
            color="info"
            subtitle={`${unreadMessages} unread`}
            loading={messagesLoading}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Menu Items"
            value={totalMenuItems}
            icon={<MenuIcon sx={{ fontSize: 32 }} />}
            color="success"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Specialties"
            value={totalSpecialties}
            icon={<SpecialtyIcon sx={{ fontSize: 32 }} />}
            color="warning"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Gallery Items"
            value={totalGalleryItems}
            icon={<GalleryIcon sx={{ fontSize: 32 }} />}
            color="secondary"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <StatCard
            title="Revenue (Today)"
            value="$0"
            icon={<TrendingIcon sx={{ fontSize: 32 }} />}
            color="error"
            subtitle="Feature coming soon"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Recent Orders */}
        <Grid item xs={12} lg={7}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Recent Orders
            </Typography>
            {ordersLoading ? (
              <LinearProgress />
            ) : recentOrders.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body2" color="textSecondary">
                  No orders yet
                </Typography>
              </Box>
            ) : (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Order Code</TableCell>
                      <TableCell>Customer</TableCell>
                      <TableCell>Total</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Date</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {recentOrders.map((order: any) => (
                      <TableRow key={order.id} hover>
                        <TableCell>
                          <Typography variant="body2" fontWeight="600">
                            {order.code}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{order.customer_name}</Typography>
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
                          <Typography variant="body2" color="textSecondary">
                            {formatDate(order.created_at)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Paper>
        </Grid>

        {/* Recent Messages */}
        <Grid item xs={12} lg={5}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Recent Messages
            </Typography>
            {messagesLoading ? (
              <LinearProgress />
            ) : recentMessages.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body2" color="textSecondary">
                  No messages yet
                </Typography>
              </Box>
            ) : (
              <Stack spacing={2}>
                {recentMessages.map((message: any) => (
                  <Paper
                    key={message.id}
                    variant="outlined"
                    sx={{
                      p: 2,
                      bgcolor: message.is_read ? 'transparent' : 'action.hover',
                    }}
                  >
                    <Stack direction="row" alignItems="start" spacing={1}>
                      {!message.is_read && (
                        <Box
                          sx={{
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            bgcolor: 'primary.main',
                            mt: 1,
                          }}
                        />
                      )}
                      <Box sx={{ flex: 1 }}>
                        <Typography
                          variant="body2"
                          fontWeight={message.is_read ? 400 : 600}
                        >
                          {message.name}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="textSecondary"
                          sx={{
                            display: 'block',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {message.subject}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {formatDate(message.created_at)}
                        </Typography>
                      </Box>
                    </Stack>
                  </Paper>
                ))}
              </Stack>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
