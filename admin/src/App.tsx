import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { Toaster } from 'sonner';
import { store } from './store/store';
import { theme } from './theme/theme';
import { ThemeProvider as CustomThemeProvider } from './contexts/ThemeContext';
import { AuthGuard } from './components/AuthGuard';
import ErrorBoundary from './components/ErrorBoundary';
import AppLayout from './components/layout/AppLayout';
import Login from './pages/Login';
import Dashboard from './pages/DashboardNew';
import MenuCategories from './pages/MenuCategoriesModern';
import MenuItems from './pages/MenuItemsModern';
import Specialties from './pages/SpecialtiesModern';
import Gallery from './pages/GalleryModern';
import Orders from './pages/OrdersModern';
import Messages from './pages/MessagesModern';
import Feedback from './pages/FeedbackModern';
import Settings from './pages/SettingsModern';
import MediaLibrary from './pages/MediaLibraryModern';
import Users from './pages/UsersModern';
import Roles from './pages/RolesModern';
import Permissions from './pages/PermissionsModern';
import Events from './pages/EventsModern';
import Catering from './pages/CateringModern';
import Customers from './pages/CustomersModern';
import SmsLogs from './pages/SmsLogsModern';
import Sms from './pages/SmsModern';
import Profile from './pages/ProfileModern';
import NotFound from './pages/NotFound';
import NotificationsModern from './pages/NotificationsModern';
import SourcingModern from './pages/SourcingModern';
import Unauthorized from './pages/Unauthorized';

function App() {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <CustomThemeProvider>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            <Toaster 
              position="top-right" 
              toastOptions={{
                style: {
                  background: '#1F2937',
                  color: '#fff',
                  border: '1px solid #374151',
                },
              }}
            />
            <BrowserRouter>
              <Routes>
                <Route path="/login" element={<Login />} />
                
                <Route
                  path="/"
                  element={
                    <AuthGuard>
                      <AppLayout />
                    </AuthGuard>
                  }
                >
                <Route index element={<Navigate to="/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="notifications" element={<NotificationsModern />} />
                
                <Route path="menu" element={<MenuCategories />} />
                <Route path="menu/items" element={<MenuItems />} />
                <Route path="specialties" element={<Specialties />} />
                <Route path="gallery" element={<Gallery />} />
                <Route path="orders" element={<Orders />} />
                <Route path="sourcing" element={<SourcingModern />} />
                <Route path="messages" element={<Messages />} />
                <Route path="feedback" element={<Feedback />} />
                <Route path="settings" element={<Settings />} />
                <Route path="media" element={<MediaLibrary />} />
                <Route path="users" element={<Users />} />
                <Route path="roles" element={<Roles />} />
                <Route path="permissions" element={<Permissions />} />
                <Route path="events" element={<Events />} />
                <Route path="catering" element={<Catering />} />
                  <Route path="customers" element={<Customers />} />
                  <Route path="sms" element={<Sms />} />
                  <Route path="sms-logs" element={<SmsLogs />} />
                  <Route path="profile" element={<Profile />} />
                </Route>
              
              <Route path="/unauthorized" element={<Unauthorized />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
          </ThemeProvider>
        </CustomThemeProvider>
      </Provider>
    </ErrorBoundary>
  );
}

export default App;
