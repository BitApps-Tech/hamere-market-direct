/**
 * Enhanced Topbar with Notifications, Messages, Profile, Dark Mode
 * Hamere Market Admin
 */

import { useState, useMemo, type CSSProperties } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Menu,
  Bell,
  Mail,
  Sun,
  Moon,
  User,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/contexts/ThemeContext';
import {
  useGetMessagesQuery,
  useGetNotificationsQuery,
  useGetProfileQuery,
  useMarkMessageAsReadMutation,
} from '@/api/apiSlice';
import { getStorageUrl } from '@/utils/storageUrl';
import { useNotificationInbox } from '@/hooks/useNotificationInbox';
import { applyNotificationAction } from '@/lib/notificationNavigation';

interface TopbarProps {
  onMenuClick: () => void;
}

/** Opaque panel bg (dropdowns were too transparent over content) */
const dropdownSurfaceStyle: CSSProperties = {
  backgroundColor: 'hsl(var(--card))',
};

const Topbar = ({ onMenuClick }: TopbarProps) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMessages, setShowMessages] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const { data: profileData } = useGetProfileQuery(undefined);
  const profileUser = profileData?.data;

  const { data: messagesData } = useGetMessagesQuery({ per_page: 5 });
  const unreadMessages = messagesData?.data?.filter((m: any) => !m.is_read).length || 0;
  const recentMessages = messagesData?.data?.slice(0, 5) || [];

  const { data: notificationsData, refetch: refetchNotifications } = useGetNotificationsQuery(undefined);
  const allNotifications = notificationsData?.data || [];
  const { dismissed, dismiss } = useNotificationInbox();
  const [markMessageRead] = useMarkMessageAsReadMutation();

  const notifications = useMemo(
    () => allNotifications.filter((n: { id: string }) => !dismissed.has(n.id)),
    [allNotifications, dismissed]
  );
  const unreadNotifications = notifications.length;

  // Check if user has permission
  const hasPermission = (permission: string): boolean => {
    // Admin/Super Admin always has access
    const userRoles = user?.roles || []
    const isAdmin = userRoles.some((role: any) => {
      const roleName = typeof role === 'string' ? role : role?.name || ''
      const normalizedRole = roleName.toLowerCase().trim()
      return normalizedRole === 'super admin' || normalizedRole === 'admin' || normalizedRole === 'superadmin'
    })
    
    if (isAdmin) {
      return true
    }
    
    // Check specific permission
    const userPermissions = user?.permissions || []
    return userPermissions.includes(permission)
  }

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleNotificationClick = async (notif: any) => {
    try {
      await applyNotificationAction(notif, (id) => markMessageRead(id).unwrap(), dismiss);
    } catch {
      // message read can fail; still open hub
    }
    setShowNotifications(false);
    void refetchNotifications();
    navigate('/notifications', { state: { focusId: notif.id } });
  };

  return (
    <header className="fixed top-0 right-0 left-0 lg:left-64 h-16 bg-card text-foreground border-b border-border z-40 transition-all duration-300 backdrop-blur-none" style={{ backgroundColor: 'hsl(var(--card))' }}>
      <div className="flex items-center justify-between h-full px-4">
        {/* Left: Menu button + Welcome Message */}
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-lg hover:bg-muted transition-colors"
            aria-label="Toggle menu"
          >
            <Menu size={24} className="text-foreground" />
          </button>
          <div className="hidden sm:block">
            <h1 className="text-lg font-bold text-foreground">
              Hello {user?.name || 'Admin'}, Welcome back!
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Where every moment is sweeter
            </p>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* Dark/Light Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-muted transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? (
              <Moon size={20} className="text-foreground" />
            ) : (
              <Sun size={20} className="text-foreground" />
            )}
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(!showNotifications);
                setShowMessages(false);
                setShowProfile(false);
              }}
              className="relative p-2 rounded-lg hover:bg-muted transition-colors"
              aria-label="Notifications"
            >
              <Bell size={20} className="text-foreground" />
              {unreadNotifications > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {unreadNotifications}
                </span>
              )}
            </button>

            {/* Notifications Dropdown */}
            {showNotifications && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowNotifications(false)}
                />
                <div
                  style={dropdownSurfaceStyle}
                  className="fixed sm:absolute left-2 right-2 sm:left-auto sm:right-0 top-16 sm:top-auto mt-1 sm:mt-2 w-auto sm:w-80 max-w-[calc(100vw-1rem)] sm:max-w-none bg-card text-card-foreground rounded-xl shadow-xl border border-border z-50 max-h-[70vh] sm:max-h-96 overflow-y-auto"
                >
                  <div
                    style={dropdownSurfaceStyle}
                    className="p-3 sm:p-4 border-b border-border flex items-center justify-between sticky top-0 z-10 bg-card"
                  >
                    <h3 className="font-semibold text-sm sm:text-base text-card-foreground">Notifications</h3>
                    <button
                      onClick={() => setShowNotifications(false)}
                      className="p-1 hover:bg-muted rounded text-card-foreground"
                    >
                      <X size={16} />
                    </button>
                  </div>
                    {notifications.length === 0 ? (
                    <div className="p-6 sm:p-8 text-center text-muted-foreground text-sm">
                      No notifications
                    </div>
                  ) : (
                    <div>
                      {notifications.map((notif: any) => (
                        <div
                          key={notif.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => void handleNotificationClick(notif)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              void handleNotificationClick(notif);
                            }
                          }}
                          className={`p-3 sm:p-4 border-b border-border hover:bg-muted cursor-pointer transition-colors ${
                            notif.unread ? 'bg-blue-900/10 dark:bg-blue-900/10' : ''
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            {notif.unread && (
                              <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 sm:mt-2 flex-shrink-0" />
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-xs sm:text-sm text-card-foreground">
                                {notif.title}
                              </p>
                              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                {notif.message}
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {notif.time}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="p-2 border-t border-border bg-card sticky bottom-0">
                    <Link
                      to="/notifications"
                      onClick={() => setShowNotifications(false)}
                      className="block w-full text-center text-sm font-medium text-primary py-2 rounded-lg hover:bg-muted transition-colors"
                    >
                      View all notifications
                    </Link>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Messages */}
          <div className="relative">
            <button
              onClick={() => {
                setShowMessages(!showMessages);
                setShowNotifications(false);
                setShowProfile(false);
              }}
              className="relative p-2 rounded-lg hover:bg-muted transition-colors"
              aria-label="Messages"
            >
              <Mail size={20} className="text-foreground" />
              {unreadMessages > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {unreadMessages}
                </span>
              )}
            </button>

            {/* Messages Dropdown */}
            {showMessages && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowMessages(false)}
                />
                <div
                  style={dropdownSurfaceStyle}
                  className="fixed sm:absolute left-2 right-2 sm:left-auto sm:right-0 top-16 sm:top-auto mt-1 sm:mt-2 w-auto sm:w-80 max-w-[calc(100vw-1rem)] sm:max-w-none bg-card text-card-foreground rounded-xl shadow-xl border border-border z-50 max-h-[70vh] sm:max-h-96 overflow-y-auto"
                >
                  <div
                    style={dropdownSurfaceStyle}
                    className="p-3 sm:p-4 border-b border-border flex items-center justify-between sticky top-0 z-10 bg-card"
                  >
                    <h3 className="font-semibold text-sm sm:text-base text-card-foreground">Messages</h3>
                    <button
                      onClick={() => setShowMessages(false)}
                      className="p-1 hover:bg-muted rounded text-card-foreground"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  {recentMessages.length === 0 ? (
                    <div className="p-6 sm:p-8 text-center text-muted-foreground text-sm">
                      No messages yet
                    </div>
                  ) : (
                    <div>
                      {recentMessages.map((message: any) => (
                        <div
                          key={message.id}
                          className={`p-3 sm:p-4 border-b border-border hover:bg-muted cursor-pointer transition-colors ${
                            !message.is_read ? 'bg-blue-900/10 dark:bg-blue-900/10' : ''
                          }`}
                          onClick={() => {
                            navigate('/messages');
                            setShowMessages(false);
                          }}
                        >
                          <div className="flex items-start gap-2">
                            {!message.is_read && (
                              <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 sm:mt-2 flex-shrink-0" />
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-xs sm:text-sm text-card-foreground truncate">
                                {message.name}
                              </p>
                              <p className="text-xs text-muted-foreground truncate">
                                {message.subject}
                              </p>
                              <p className="text-xs text-muted-foreground mt-1">
                                {new Date(message.created_at).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                      <button
                        onClick={() => {
                          navigate('/messages');
                          setShowMessages(false);
                        }}
                        style={dropdownSurfaceStyle}
                        className="w-full p-2.5 sm:p-3 text-center text-xs sm:text-sm text-primary hover:bg-muted font-medium transition-colors sticky bottom-0 bg-card"
                      >
                        View All Messages
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Profile */}
          <div className="relative">
            <button
              onClick={() => {
                setShowProfile(!showProfile);
                setShowNotifications(false);
                setShowMessages(false);
              }}
              className="flex items-center gap-2 p-1 rounded-lg hover:bg-muted transition-colors"
              aria-label="Profile menu"
            >
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center text-primary-foreground font-semibold text-sm overflow-hidden border-2 border-primary/30"
                style={{ backgroundColor: '#C89F6A' }}
              >
                {profileUser?.profile_picture ? (
                  <img
                    src={getStorageUrl(profileUser.profile_picture)}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{user?.name?.[0]?.toUpperCase() || 'U'}</span>
                )}
              </div>
            </button>

            {/* Profile Dropdown */}
            {showProfile && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowProfile(false)}
                />
                <div
                  style={dropdownSurfaceStyle}
                  className="fixed sm:absolute right-2 sm:right-0 top-16 sm:top-auto mt-1 sm:mt-2 w-[calc(100vw-1rem)] sm:w-64 max-w-xs sm:max-w-none bg-card text-card-foreground rounded-xl shadow-xl border border-border z-50"
                >
                  <div className="p-3 sm:p-4 border-b border-border bg-card">
                    <p className="font-semibold text-sm sm:text-base text-card-foreground truncate">
                      {user?.name || 'User'}
                    </p>
                    <p className="text-xs sm:text-sm text-muted-foreground truncate">
                      {user?.email || ''}
                    </p>
                    <p className="text-xs text-primary mt-1">
                      {user?.roles && user.roles.length > 0
                        ? typeof user.roles[0] === 'object'
                          ? user.roles[0].name
                          : user.roles[0]
                        : 'Admin'}
                    </p>
                  </div>
                  <div className="py-2 bg-card">
                    <button
                      onClick={() => {
                        navigate('/profile');
                        setShowProfile(false);
                      }}
                      className="w-full px-3 sm:px-4 py-2 text-left flex items-center gap-3 hover:bg-muted text-card-foreground text-sm transition-colors"
                    >
                      <User size={16} className="sm:w-[18px] sm:h-[18px]" />
                      <span>Profile</span>
                    </button>
                    
                    {/* Settings - Only show if user has permission */}
                    {hasPermission('settings.view') && (
                      <button
                        onClick={() => {
                          navigate('/settings');
                          setShowProfile(false);
                        }}
                        className="w-full px-3 sm:px-4 py-2 text-left flex items-center gap-3 hover:bg-muted text-card-foreground text-sm transition-colors"
                      >
                        <Settings size={16} className="sm:w-[18px] sm:h-[18px]" />
                        <span>Settings</span>
                      </button>
                    )}
                    
                    <hr className="my-2 border-border" />
                    <button
                      onClick={handleLogout}
                      className="w-full px-3 sm:px-4 py-2 text-left flex items-center gap-3 hover:bg-muted text-destructive text-sm transition-colors"
                    >
                      <LogOut size={16} className="sm:w-[18px] sm:h-[18px]" />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Topbar;

