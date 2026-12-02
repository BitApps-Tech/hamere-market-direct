import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { RootState } from '../store/store';
import { logout } from '../store/slices/authSlice';
import { getViteApiUrl } from '../config/apiBaseUrl';

const API_URL = getViteApiUrl();

const baseQuery = fetchBaseQuery({
  baseUrl: API_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.token;
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

// Custom baseQuery wrapper that handles token expiration
const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await baseQuery(args, api, extraOptions);
  
  // Only 401 means the token is invalid/expired. Laravel uses 403 for "not allowed" (e.g. missing
  // permission) while the user is still authenticated — do not logout on 403 or admins lose the
  // session when opening a module they lack permission for.
  if (result.error && result.error.status === 401) {
    const isLoginRequest = typeof args === 'object' && 'url' in args && args.url === '/auth/login';

    if (!isLoginRequest) {
      api.dispatch(logout());
      window.location.href = '/login';
      import('sonner').then(({ toast }) => {
        toast.error('Session expired. Please login again.');
      });
    }
  }
  
  return result;
};

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    'Auth',
    'MenuCategory',
    'MenuItem',
    'Specialty',
    'Gallery',
    'Media',
    'Order',
    'SourcingRequest',
    'Message',
    'CustomerFeedback',
    'Customer',
    'Notification',
    'Setting',
    'User',
    'Role',
    'Profile',
  ],
  endpoints: (builder) => ({
    // Auth endpoints
    login: builder.mutation({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      invalidatesTags: ['Auth'],
    }),
    logout: builder.mutation({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
      invalidatesTags: ['Auth'],
    }),
    refreshToken: builder.mutation({
      query: () => ({
        url: '/auth/refresh',
        method: 'POST',
      }),
    }),
    getMe: builder.query({
      query: () => '/auth/me',
      providesTags: ['Auth'],
    }),
    getAbilities: builder.query({
      query: () => '/me/abilities',
      providesTags: ['Auth'],
    }),

    // Menu Categories
    getMenuCategories: builder.query({
      query: (params = {}) => ({
        url: '/menu-categories',
        params,
      }),
      providesTags: ['MenuCategory'],
    }),
    getMenuCategory: builder.query({
      query: (id) => `/menu-categories/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'MenuCategory', id }],
    }),
    createMenuCategory: builder.mutation({
      query: (data) => ({
        url: '/menu-categories',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['MenuCategory'],
    }),
    updateMenuCategory: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/menu-categories/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'MenuCategory', id }, 'MenuCategory'],
    }),
    deleteMenuCategory: builder.mutation({
      query: (id) => ({
        url: `/menu-categories/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['MenuCategory'],
    }),
    importMenuCategoriesCsv: builder.mutation<
      {
        success: boolean;
        message: string;
        data?: { created: number; skipped_existing: number; skipped_invalid: number };
      },
      FormData
    >({
      query: (formData) => ({
        url: '/menu-categories/import',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['MenuCategory'],
    }),

    // Menu Items
    getMenuItems: builder.query({
      query: (params = {}) => ({
        url: '/menu-items',
        params,
      }),
      providesTags: ['MenuItem'],
    }),
    getMenuItem: builder.query({
      query: (id) => `/menu-items/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'MenuItem', id }],
    }),
    createMenuItem: builder.mutation({
      query: (data) => ({
        url: '/menu-items',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['MenuItem', 'MenuCategory'],
    }),
    updateMenuItem: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/menu-items/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'MenuItem', id }, 'MenuItem'],
    }),
    deleteMenuItem: builder.mutation({
      query: (id) => ({
        url: `/menu-items/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['MenuItem'],
    }),
    importMenuItemsCsv: builder.mutation<
      {
        success: boolean;
        message: string;
        data?: { created: number; skipped_existing: number; skipped_invalid: number };
      },
      FormData
    >({
      query: (formData) => ({
        url: '/menu-items/import',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['MenuItem', 'MenuCategory'],
    }),

    // Specialties
    getSpecialties: builder.query({
      query: (params = {}) => ({
        url: '/specialties',
        params,
      }),
      providesTags: ['Specialty'],
    }),
    getSpecialty: builder.query({
      query: (id) => `/specialties/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Specialty', id }],
    }),
    createSpecialty: builder.mutation({
      query: (data) => ({
        url: '/specialties',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Specialty'],
    }),
    updateSpecialty: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/specialties/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Specialty', id }, 'Specialty'],
    }),
    deleteSpecialty: builder.mutation({
      query: (id) => ({
        url: `/specialties/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Specialty'],
    }),
    importSpecialtiesCsv: builder.mutation<
      {
        success: boolean;
        message: string;
        data?: { created: number; skipped_existing: number; skipped_invalid: number };
      },
      FormData
    >({
      query: (formData) => ({
        url: '/specialties/import',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['Specialty'],
    }),

    // Gallery
    getGallery: builder.query({
      query: (params = {}) => ({
        url: '/gallery',
        params,
      }),
      providesTags: ['Gallery'],
    }),
    getGalleryItem: builder.query({
      query: (id) => `/gallery/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Gallery', id }],
    }),
    createGalleryItem: builder.mutation({
      query: (data) => ({
        url: '/gallery',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Gallery'],
    }),
    updateGalleryItem: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/gallery/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Gallery', id }, 'Gallery'],
    }),
    deleteGalleryItem: builder.mutation({
      query: (id) => ({
        url: `/gallery/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Gallery'],
    }),

    // Media
    getMedia: builder.query({
      query: (params = {}) => ({
        url: '/media',
        params,
      }),
      providesTags: ['Media'],
    }),
    getMediaItem: builder.query({
      query: (id) => `/media/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Media', id }],
    }),
    uploadMedia: builder.mutation({
      query: (formData) => ({
        url: '/media',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['Media'],
    }),
    updateMedia: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/media/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Media', id }, 'Media'],
    }),
    deleteMedia: builder.mutation({
      query: (id) => ({
        url: `/media/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Media'],
    }),

    // Orders
    getOrders: builder.query({
      query: (params = {}) => ({
        url: '/orders',
        params,
      }),
      providesTags: ['Order'],
    }),
    getOrder: builder.query({
      query: (id) => `/orders/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Order', id }],
    }),
    createOrder: builder.mutation({
      query: (data) => ({
        url: '/orders',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Order'],
    }),
    updateOrder: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/orders/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Order', id }, 'Order'],
    }),
    updateOrderStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: `/orders/${id}/status`,
        method: 'PUT',
        body: { status },
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Order', id }, 'Order'],
    }),
    deleteOrder: builder.mutation({
      query: (id) => ({
        url: `/orders/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Order'],
    }),
    exportOrders: builder.query({
      query: (params = {}) => ({
        url: '/orders/export',
        params,
        responseHandler: (response) => response.blob(),
      }),
    }),

    // Messages
    getMessages: builder.query({
      query: (params = {}) => ({
        url: '/messages',
        params,
      }),
      providesTags: ['Message'],
    }),
    getMessage: builder.query({
      query: (id) => `/messages/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Message', id }],
    }),
    markMessageAsRead: builder.mutation({
      query: (id) => ({
        url: `/messages/${id}/read`,
        method: 'POST',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Message', id },
        'Message',
        'Notification',
      ],
    }),
    deleteMessage: builder.mutation({
      query: (id) => ({
        url: `/messages/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Message'],
    }),

    getCustomerFeedback: builder.query<
      { data: unknown[]; meta?: unknown; links?: unknown },
      Record<string, string | number | undefined>
    >({
      query: (params = {}) => ({
        url: '/customer-feedback',
        params,
      }),
      transformResponse: (response: unknown) => {
        if (!response || typeof response !== 'object') {
          return { data: [] };
        }
        const r = response as Record<string, unknown>;
        if (Array.isArray(r.data)) {
          return {
            data: r.data,
            meta: r.meta,
            links: r.links,
          };
        }
        return { data: [] };
      },
      providesTags: ['CustomerFeedback'],
    }),
    getCustomerFeedbackStats: builder.query<
      { success?: boolean; data?: unknown },
      Record<string, string | undefined>
    >({
      query: (params = {}) => ({
        url: '/customer-feedback/stats',
        params,
      }),
      transformResponse: (response: unknown) => {
        if (!response || typeof response !== 'object') {
          return {};
        }
        const r = response as { success?: boolean; data?: unknown };
        return { success: r.success, data: r.data };
      },
      providesTags: ['CustomerFeedback'],
    }),
    deleteCustomerFeedback: builder.mutation({
      query: (id: number) => ({
        url: `/customer-feedback/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['CustomerFeedback', 'Notification'],
    }),

    // Settings
    getSettings: builder.query({
      query: () => '/settings',
      providesTags: ['Setting'],
    }),
    getSettingsByGroup: builder.query({
      query: (group) => `/settings/${group}`,
      providesTags: ['Setting'],
    }),
    updateSettings: builder.mutation({
      query: (data) => ({
        url: '/settings',
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Setting'],
    }),
    deleteSettingsGroup: builder.mutation({
      query: (group) => ({
        url: `/settings/group/${group}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Setting'],
    }),
    deleteSetting: builder.mutation({
      query: ({ group, key }) => ({
        url: `/settings/${group}/${key}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Setting'],
    }),

    // Users
    getUsers: builder.query({
      query: (params = {}) => ({
        url: '/users',
        params,
      }),
      providesTags: ['User'],
    }),
    getUser: builder.query({
      query: (id) => `/users/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'User', id }],
    }),
    createUser: builder.mutation({
      query: (data) => ({
        url: '/users',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['User'],
    }),
    updateUser: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/users/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'User', id }, 'User'],
    }),
    deleteUser: builder.mutation({
      query: (id) => ({
        url: `/users/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['User'],
    }),

    // Roles
    getRoles: builder.query({
      query: (params = {}) => ({
        url: '/roles',
        params,
      }),
      providesTags: ['Role'],
    }),
    getRole: builder.query({
      query: (id) => `/roles/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Role', id }],
    }),
    createRole: builder.mutation({
      query: (data) => ({
        url: '/roles',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Role'],
    }),
    updateRole: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/roles/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Role', id }, 'Role'],
    }),
    deleteRole: builder.mutation({
      query: (id) => ({
        url: `/roles/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Role'],
    }),
    syncRolePermissions: builder.mutation({
      query: ({ roleId, permissions }) => ({
        url: `/roles/${roleId}/permissions`,
        method: 'POST',
        body: { permissions },
      }),
      invalidatesTags: ['Role'],
    }),

    // Permissions
    getPermissions: builder.query({
      query: (params = {}) => ({
        url: '/permissions',
        params,
      }),
      providesTags: ['Role'],
    }),
    createPermission: builder.mutation({
      query: (data) => ({
        url: '/permissions',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Role'],
    }),
    deletePermission: builder.mutation({
      query: (id) => ({
        url: `/permissions/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Role'],
    }),

    // Stats for dashboard badges
    getStats: builder.query({
      query: () => '/stats',
      providesTags: ['Order', 'Message', 'MenuItem', 'Gallery'],
    }),

    // Notifications for topbar + /notifications page
    getNotifications: builder.query({
      query: () => '/notifications',
      providesTags: ['Notification', 'Order', 'Message'],
    }),

    // Events
    getEvents: builder.query({
      query: (params = {}) => ({ url: '/events', params }),
    }),
    createEvent: builder.mutation({
      query: (body) => ({ url: '/events', method: 'POST', body }),
    }),
    updateEvent: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/events/${id}`, method: 'PUT', body }),
    }),
    deleteEvent: builder.mutation({
      query: (id) => ({ url: `/events/${id}`, method: 'DELETE' }),
    }),

    // Catering Requests
    getCateringRequests: builder.query({
      query: (params = {}) => ({ url: '/catering-requests', params }),
    }),
    createCateringRequest: builder.mutation({
      query: (body) => ({ url: '/catering-requests', method: 'POST', body }),
    }),
    updateCateringRequest: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/catering-requests/${id}`, method: 'PUT', body }),
    }),
    deleteCateringRequest: builder.mutation({
      query: (id) => ({ url: `/catering-requests/${id}`, method: 'DELETE' }),
    }),

    // Customers
    getCustomers: builder.query({
      query: (params = {}) => ({ url: '/customers', params }),
      providesTags: ['Customer'],
    }),
    createCustomer: builder.mutation({
      query: (body) => ({ url: '/customers', method: 'POST', body }),
      invalidatesTags: ['Customer'],
    }),
    updateCustomer: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/customers/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Customer'],
    }),
    deleteCustomer: builder.mutation({
      query: (id) => ({ url: `/customers/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Customer'],
    }),
    importCustomersCsv: builder.mutation<
      {
        success: boolean;
        message: string;
        data?: {
          created: number;
          restored: number;
          skipped_existing: number;
          skipped_invalid: number;
        };
      },
      FormData
    >({
      query: (formData) => ({
        url: '/customers/import',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['Customer'],
    }),

    // SMS Logs
    getSmsLogs: builder.query({
      query: (params = {}) => ({ url: '/sms-logs', params }),
    }),
    createSmsLog: builder.mutation({
      query: (body) => ({ url: '/sms-logs', method: 'POST', body }),
    }),
    deleteSmsLog: builder.mutation({
      query: (id) => ({ url: `/sms-logs/${id}`, method: 'DELETE' }),
    }),

    // Profile endpoints
    getProfile: builder.query({
      query: () => '/profile',
      providesTags: ['Profile'],
    }),
    updateProfile: builder.mutation({
      query: (data) => ({
        url: '/profile',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Profile'],
    }),
    deleteProfilePicture: builder.mutation({
      query: () => ({
        url: '/profile/picture',
        method: 'DELETE',
      }),
      invalidatesTags: ['Profile'],
    }),

    // SMS endpoints
    sendSms: builder.mutation({
      query: (data) => ({
        url: '/sms/send',
        method: 'POST',
        body: data,
      }),
    }),
    sendBulkSms: builder.mutation({
      query: (data) => ({
        url: '/sms/send-bulk',
        method: 'POST',
        body: data,
      }),
    }),
    getSmsStatus: builder.query({
      query: () => '/sms/status',
    }),

    // SMS Settings endpoints
    getSmsSettings: builder.query({
      query: () => '/sms-settings',
      providesTags: ['Setting'],
    }),
    updateSmsSettings: builder.mutation({
      query: (data) => ({
        url: '/sms-settings',
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Setting'],
    }),
    testSmsSettings: builder.mutation({
      query: (data) => ({
        url: '/sms-settings/test',
        method: 'POST',
        body: data,
      }),
    }),

    // Sourcing requests
    getSourcingRequests: builder.query({
      query: (params = {}) => ({
        url: '/sourcing-requests',
        params,
      }),
      providesTags: ['SourcingRequest'],
    }),
    getSourcingRequest: builder.query({
      query: (id) => `/sourcing-requests/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'SourcingRequest', id }],
    }),
    updateSourcingRequest: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/sourcing-requests/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['SourcingRequest'],
    }),
    deleteSourcingRequest: builder.mutation({
      query: (id) => ({
        url: `/sourcing-requests/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['SourcingRequest'],
    }),
  }),
});

export const {
  // Auth
  useLoginMutation,
  useLogoutMutation,
  useRefreshTokenMutation,
  useGetMeQuery,
  useGetAbilitiesQuery,
  // Menu Categories
  useGetMenuCategoriesQuery,
  useGetMenuCategoryQuery,
  useCreateMenuCategoryMutation,
  useUpdateMenuCategoryMutation,
  useDeleteMenuCategoryMutation,
  useImportMenuCategoriesCsvMutation,
  // Menu Items
  useGetMenuItemsQuery,
  useGetMenuItemQuery,
  useCreateMenuItemMutation,
  useUpdateMenuItemMutation,
  useDeleteMenuItemMutation,
  useImportMenuItemsCsvMutation,
  // Specialties
  useGetSpecialtiesQuery,
  useGetSpecialtyQuery,
  useCreateSpecialtyMutation,
  useUpdateSpecialtyMutation,
  useDeleteSpecialtyMutation,
  useImportSpecialtiesCsvMutation,
  // Gallery
  useGetGalleryQuery,
  useGetGalleryItemQuery,
  useCreateGalleryItemMutation,
  useUpdateGalleryItemMutation,
  useDeleteGalleryItemMutation,
  // Media
  useGetMediaQuery,
  useGetMediaItemQuery,
  useUploadMediaMutation,
  useUpdateMediaMutation,
  useDeleteMediaMutation,
  // Orders
  useGetOrdersQuery,
  useGetOrderQuery,
  useCreateOrderMutation,
  useUpdateOrderMutation,
  useUpdateOrderStatusMutation,
  useDeleteOrderMutation,
  useExportOrdersQuery,
  // Sourcing
  useGetSourcingRequestsQuery,
  useGetSourcingRequestQuery,
  useUpdateSourcingRequestMutation,
  useDeleteSourcingRequestMutation,
  // Messages
  useGetMessagesQuery,
  useGetMessageQuery,
  useMarkMessageAsReadMutation,
  useDeleteMessageMutation,
  useGetCustomerFeedbackQuery,
  useGetCustomerFeedbackStatsQuery,
  useDeleteCustomerFeedbackMutation,
  // Settings
  useGetSettingsQuery,
  useGetSettingsByGroupQuery,
  useUpdateSettingsMutation,
  useDeleteSettingsGroupMutation,
  useDeleteSettingMutation,
  // Users
  useGetUsersQuery,
  useGetUserQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  // Roles
  useGetRolesQuery,
  useGetRoleQuery,
  useCreateRoleMutation,
  useUpdateRoleMutation,
  useDeleteRoleMutation,
  useSyncRolePermissionsMutation,
  // Permissions
  useGetPermissionsQuery,
  useCreatePermissionMutation,
  useDeletePermissionMutation,
  // Stats
  useGetStatsQuery,
  // Notifications
  useGetNotificationsQuery,
  // Events
  useGetEventsQuery,
  useCreateEventMutation,
  useUpdateEventMutation,
  useDeleteEventMutation,
  // Catering
  useGetCateringRequestsQuery,
  useCreateCateringRequestMutation,
  useUpdateCateringRequestMutation,
  useDeleteCateringRequestMutation,
  // Customers
  useGetCustomersQuery,
  useCreateCustomerMutation,
  useUpdateCustomerMutation,
  useDeleteCustomerMutation,
  useImportCustomersCsvMutation,
  // SMS
  useGetSmsLogsQuery,
  useCreateSmsLogMutation,
  useDeleteSmsLogMutation,
  useGetProfileQuery,
  useUpdateProfileMutation,
  useDeleteProfilePictureMutation,
  // SMS
  useSendSmsMutation,
  useSendBulkSmsMutation,
  useGetSmsStatusQuery,
  // SMS Settings
  useGetSmsSettingsQuery,
  useUpdateSmsSettingsMutation,
  useTestSmsSettingsMutation,
} = apiSlice;

