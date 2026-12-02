/**
 * Dashboard Page
 * Beautiful Hamere Market Themed
 */

import { ShoppingBag, MessageSquare, Coffee, Star, Image as ImageIcon, TrendingUp } from 'lucide-react';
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
  subtitle?: string;
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  isLoading?: boolean;
}

const StatCard = ({ title, value, subtitle, icon: Icon, iconColor, iconBg, isLoading }: StatCardProps) => (
  <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gold/20 dark:border-gray-700 p-6 hover:shadow-md transition-all">
    <div className="flex items-start justify-between">
      <div className="flex-1">
        <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">{title}</div>
        {isLoading ? (
          <div className="h-9 w-20 bg-gray-200 dark:bg-gray-700 animate-pulse rounded mb-1"></div>
        ) : (
          <div className="text-3xl font-bold text-brown dark:text-gray-100 mb-1">{value}</div>
        )}
        {subtitle && <div className="text-xs text-gray-500 dark:text-gray-400">{subtitle}</div>}
      </div>
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center"
        style={{ backgroundColor: iconBg }}
      >
        <Icon size={24} style={{ color: iconColor }} />
      </div>
    </div>
  </div>
);

const DashboardNew = () => {
  const { data: ordersData, isLoading: ordersLoading, error: ordersError } = useGetOrdersQuery({ per_page: 5 });
  const { data: messagesData, isLoading: messagesLoading, error: messagesError } = useGetMessagesQuery({ per_page: 5 });
  const { data: menuData, isLoading: menuLoading, error: menuError } = useGetMenuItemsQuery({ per_page: 1 });
  const { data: specialtiesData, isLoading: specialtiesLoading, error: specialtiesError } = useGetSpecialtiesQuery({ per_page: 1 });
  const { data: galleryData, isLoading: galleryLoading, error: galleryError } = useGetGalleryQuery({ per_page: 1 });

  const totalOrders = ordersData?.meta?.total || 0;
  const recentOrders = ordersData?.data || [];
  const pendingOrders = recentOrders.filter((o: any) => o.status === 'pending').length;
  const activeOrders = recentOrders.filter((o: any) =>
    ['confirmed', 'preparing', 'ready'].includes(o.status)
  ).length;

  const totalMessages = messagesData?.meta?.total || 0;
  const unreadMessages = messagesData?.data?.filter((m: any) => !m.is_read).length || 0;
  const recentMessages = messagesData?.data || [];

  const totalMenuItems = menuData?.meta?.total || 0;
  const totalSpecialties = specialtiesData?.meta?.total || 0;
  const totalGallery = galleryData?.meta?.total || 0;

  const getStatusColor = (status: string) => {
    const colors: any = {
      pending: 'bg-yellow-500 text-white border-yellow-600',
      confirmed: 'bg-blue-500 text-white border-blue-600',
      preparing: 'bg-orange-500 text-white border-orange-600',
      ready: 'bg-purple-500 text-white border-purple-600',
      completed: 'bg-green-500 text-white border-green-600',
      cancelled: 'bg-red-600 text-white border-red-700',
    };
    return colors[status] || 'bg-gray-600 text-white border-gray-700';
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2 text-brown dark:text-gray-100">
          Dashboard
        </h1>
        <p className="text-gray-600 dark:text-gray-400">Welcome back! Here's what's happening today.</p>
      </div>

      {/* Error Messages */}
      {(ordersError || messagesError || menuError || specialtiesError || galleryError) && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <div className="text-red-600 dark:text-red-400">⚠️</div>
            <div className="flex-1">
              <h3 className="font-semibold text-red-900 dark:text-red-200 mb-1">Failed to load some data</h3>
              <p className="text-sm text-red-700 dark:text-red-300">
                {ordersError && <span>• Unable to fetch orders<br/></span>}
                {messagesError && <span>• Unable to fetch messages<br/></span>}
                {menuError && <span>• Unable to fetch menu items<br/></span>}
                {specialtiesError && <span>• Unable to fetch specialties<br/></span>}
                {galleryError && <span>• Unable to fetch gallery<br/></span>}
                Please check your API connection or try refreshing. In DevTools → Network, confirm requests go to <code className="text-xs bg-red-100 dark:bg-red-950 px-1 rounded">https://api.hananeelpastry.com</code> and note the response status (401 = session; blocked/CORS = API URL or server CORS).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard
          title="Total Orders"
          value={totalOrders}
          subtitle={`${pendingOrders} pending, ${activeOrders} active`}
          icon={ShoppingBag}
          iconColor="#C89F6A"
          iconBg="rgba(200, 159, 106, 0.1)"
          isLoading={ordersLoading}
        />
        <StatCard
          title="Messages"
          value={totalMessages}
          subtitle={`${unreadMessages} unread`}
          icon={MessageSquare}
          iconColor="#2196F3"
          iconBg="rgba(33, 150, 243, 0.1)"
          isLoading={messagesLoading}
        />
        <StatCard
          title="Menu Items"
          value={totalMenuItems}
          icon={Coffee}
          iconColor="#4CAF50"
          iconBg="rgba(76, 175, 80, 0.1)"
          isLoading={menuLoading}
        />
        <StatCard
          title="Specialties"
          value={totalSpecialties}
          icon={Star}
          iconColor="#FF9800"
          iconBg="rgba(255, 152, 0, 0.1)"
          isLoading={specialtiesLoading}
        />
        <StatCard
          title="Gallery Items"
          value={totalGallery}
          icon={ImageIcon}
          iconColor="#9C27B0"
          iconBg="rgba(156, 39, 176, 0.1)"
          isLoading={galleryLoading}
        />
        <StatCard
          title="Revenue (Today)"
          value="$0"
          subtitle="Feature coming soon"
          icon={TrendingUp}
          iconColor="#F44336"
          iconBg="rgba(244, 67, 54, 0.1)"
        />
      </div>

      {/* Recent Data */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gold/20 dark:border-gray-700 p-6">
          <h3 className="text-lg font-bold text-brown dark:text-gray-100 mb-4">Recent Orders</h3>
          {ordersLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-4 p-4">
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-24"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-32"></div>
                  </div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-16"></div>
                </div>
              ))}
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">No orders yet</div>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order: any) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-4 rounded-xl hover:bg-cream dark:hover:bg-gray-700 transition-colors"
                >
                  <div className="flex-1">
                    <div className="font-mono font-semibold text-gold dark:text-gold text-sm">
                      {order.code}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">{order.customer_name}</div>
                  </div>
                  <div className="text-right mr-4">
                    <div className="font-bold text-brown dark:text-gray-100">${order.total.toFixed(2)}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(order.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Messages */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gold/20 dark:border-gray-700 p-6">
          <h3 className="text-lg font-bold text-brown dark:text-gray-100 mb-4">Recent Messages</h3>
          {messagesLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="p-4 rounded-xl">
                  <div className="space-y-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-32"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-48"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-20"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : recentMessages.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">No messages yet</div>
          ) : (
            <div className="space-y-3">
              {recentMessages.map((message: any) => (
                <div
                  key={message.id}
                  className={`p-4 rounded-xl hover:bg-cream dark:hover:bg-gray-700 transition-colors ${
                    !message.is_read ? 'bg-gold/5 dark:bg-gold/10' : ''
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {!message.is_read && (
                      <div className="w-2 h-2 rounded-full bg-gold mt-2 flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className={`${message.is_read ? 'font-medium' : 'font-bold'} text-brown dark:text-gray-100 text-sm truncate`}>
                        {message.name}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 truncate">{message.subject}</div>
                      <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                        {new Date(message.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardNew;

