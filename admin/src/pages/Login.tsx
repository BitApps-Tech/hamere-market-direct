import * as React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useLoginMutation } from '../api/apiSlice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [loginMutation, { isLoading }] = useLoginMutation();
  
  const [formData, setFormData] = React.useState({
    email: '',
    password: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await loginMutation(formData).unwrap();
      
      if (response.success && response.data) {
        // Merge permissions into user object
        const userWithPermissions = {
          ...response.data.user,
          permissions: response.data.permissions || []
        };
        
        login(userWithPermissions, response.data.access_token);
        
        const from = (location.state as any)?.from?.pathname || '/dashboard';
        toast.success('Welcome back!');
        navigate(from, { replace: true });
      }
    } catch (err: any) {
      toast.error(err?.data?.message || 'Login failed. Please check your credentials.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 px-4 relative overflow-hidden">
      {/* Animated Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-0 -left-4 w-96 h-96 bg-white rounded-full mix-blend-multiply filter blur-3xl animate-pulse"></div>
        <div className="absolute top-0 -right-4 w-96 h-96 bg-gray-400 rounded-full mix-blend-multiply filter blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute -bottom-8 left-20 w-96 h-96 bg-gray-500 rounded-full mix-blend-multiply filter blur-3xl animate-pulse" style={{ animationDelay: '4s' }}></div>
      </div>

      <div className="relative w-full max-w-md">
        {/* Main Card */}
        <div className="bg-[#1F2937] rounded-2xl shadow-2xl border border-gray-700/50 backdrop-blur-sm">
          {/* Header with Logo */}
          <div className="p-8 pb-6 text-center border-b border-gray-700/50">
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center shadow-lg border border-gray-600/50">
                  <img
                    src="/logo.png"
                    alt="Hamere Market Logo"
                    className="w-14 h-14 object-contain"
                    onError={(e) => {
                      const img = e.currentTarget as HTMLImageElement;
                      img.style.display = 'none';
                      const fallback = img.nextElementSibling;
                      if (fallback) fallback.classList.remove('hidden');
                    }}
                  />
                  <span className="text-4xl hidden">🥐</span>
                </div>
                {/* Decorative ring */}
                <div className="absolute -inset-2 border-2 border-gray-600/30 rounded-2xl"></div>
              </div>
            </div>
            <h1 className="text-2xl font-bold text-white mb-1">
              Welcome Back
            </h1>
            <p className="text-gray-400 text-sm">
              Sign in to Hamere Market Admin
            </p>
          </div>

          {/* Form Section */}
          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-white text-sm">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@hamermarket.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  disabled={isLoading}
                  required
                  autoFocus
                  className="bg-gray-800/50 border-gray-600 text-white placeholder:text-gray-500 h-12"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-white text-sm">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  disabled={isLoading}
                  required
                  className="bg-gray-800/50 border-gray-600 text-white placeholder:text-gray-500 h-12"
                />
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gray-700 hover:bg-gray-600 text-white font-semibold h-12 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 mt-6"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Signing In...</span>
                  </div>
                ) : (
                  'Sign In'
                )}
              </Button>
            </form>
          </div>
        </div>

        {/* Subtle decorative elements */}
        <div className="absolute -z-10 -top-24 -left-24 w-48 h-48 bg-gray-700 rounded-full opacity-20 blur-3xl"></div>
        <div className="absolute -z-10 -bottom-24 -right-24 w-48 h-48 bg-gray-600 rounded-full opacity-20 blur-3xl"></div>
      </div>

      {/* Footer */}
      <footer className="absolute bottom-4 left-0 right-0 text-center">
        <p className="text-gray-500 text-sm">
          © 2026{' '}
          <a 
            href="https://bitappstech.com/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-gray-400 hover:text-white transition-colors"
          >
            BitApps Tech
          </a>
          . All rights reserved.
        </p>
      </footer>
    </div>
  );
};

export default Login;
