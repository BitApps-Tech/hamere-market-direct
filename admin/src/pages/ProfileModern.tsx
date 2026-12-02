import { useState, useRef } from 'react';
import { toast } from 'sonner';
import { useGetProfileQuery, useUpdateProfileMutation, useDeleteProfilePictureMutation } from '@/api/apiSlice';
import { getStorageUrl } from '@/utils/storageUrl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { User, Mail, Lock, Upload, X, Eye, EyeOff } from 'lucide-react';

export function ProfileModern() {
  const { data: profileData, isLoading, refetch } = useGetProfileQuery(undefined);
  const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();
  const [deleteProfilePicture] = useDeleteProfilePictureMutation();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    current_password: '',
    password: '',
    password_confirmation: '',
  });

  const [profilePicture, setProfilePicture] = useState<File | null>(null);
  const [profilePicturePreview, setProfilePicturePreview] = useState<string>('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const user = profileData?.data;

  // Initialize form data when user data is loaded
  useState(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        name: user.name || '',
        email: user.email || '',
      }));
    }
  });

  // Loading animation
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
        <p className="text-gray-400 animate-pulse">Loading profile...</p>
      </div>
    );
  }

  const handleProfilePictureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProfilePicture(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePicturePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePreview = () => {
    setProfilePicture(null);
    setProfilePicturePreview('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDeleteProfilePicture = async () => {
    if (!confirm('Are you sure you want to remove your profile picture?')) return;

    try {
      await deleteProfilePicture(undefined).unwrap();
      toast.success('Profile picture removed successfully');
      refetch();
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to remove profile picture');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (formData.password && formData.password !== formData.password_confirmation) {
      toast.error('Passwords do not match');
      return;
    }

    if (formData.password && !formData.current_password) {
      toast.error('Current password is required to set a new password');
      return;
    }

    try {
      const formDataToSend = new FormData();
      
      // Only append fields that have values
      if (formData.name !== user?.name) {
        formDataToSend.append('name', formData.name);
      }
      if (formData.email !== user?.email) {
        formDataToSend.append('email', formData.email);
      }
      if (formData.current_password) {
        formDataToSend.append('current_password', formData.current_password);
      }
      if (formData.password) {
        formDataToSend.append('password', formData.password);
        formDataToSend.append('password_confirmation', formData.password_confirmation);
      }
      if (profilePicture) {
        formDataToSend.append('profile_picture', profilePicture);
      }

      await updateProfile(formDataToSend).unwrap();
      toast.success('Profile updated successfully');
      
      // Clear password fields
      setFormData(prev => ({
        ...prev,
        current_password: '',
        password: '',
        password_confirmation: '',
      }));
      setProfilePicture(null);
      setProfilePicturePreview('');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      
      refetch();
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to update profile');
    }
  };

  const getProfilePictureUrl = () => {
    if (profilePicturePreview) {
      return profilePicturePreview;
    }
    if (user?.profile_picture) {
      return getStorageUrl(user.profile_picture);
    }
    return null;
  };

  const getInitials = () => {
    if (!user?.name) return 'U';
    return user.name
      .split(' ')
      .map((n: string) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-gray-900 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">My Profile</h1>
        <p className="text-gray-400">Manage your account settings and preferences</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Picture Card */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <h2 className="text-xl font-semibold text-white">Profile Picture</h2>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Current/Preview Picture */}
              <div className="flex flex-col items-center">
                <div className="relative w-40 h-40 rounded-full overflow-hidden bg-gradient-to-br from-gold to-amber-600 flex items-center justify-center shadow-lg">
                  {getProfilePictureUrl() ? (
                    <img
                      src={getProfilePictureUrl()!}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-6xl font-bold text-white">
                      {getInitials()}
                    </span>
                  )}
                </div>
                
                {/* User Info */}
                <div className="mt-4 text-center">
                  <h3 className="text-xl font-bold text-white">{user?.name}</h3>
                  <p className="text-sm text-gray-400 mt-1">{user?.email}</p>
                  {user?.roles && user.roles.length > 0 && (
                    <span className="inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold bg-gold/20 text-gold border border-gold/30">
                      {typeof user.roles[0] === 'object' ? user.roles[0].name : user.roles[0]}
                    </span>
                  )}
                </div>
              </div>

              {/* Upload/Delete Actions */}
              <div className="space-y-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/gif"
                  onChange={handleProfilePictureChange}
                  className="hidden"
                  id="profile-picture-input"
                />
                
                <Button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full"
                  variant="outline"
                >
                  <Upload className="mr-2" size={16} />
                  {profilePicture || profilePicturePreview ? 'Change Picture' : 'Upload Picture'}
                </Button>

                {profilePicturePreview && (
                  <Button
                    type="button"
                    onClick={handleRemovePreview}
                    className="w-full"
                    variant="outline"
                  >
                    <X className="mr-2" size={16} />
                    Cancel Upload
                  </Button>
                )}

                {user?.profile_picture && !profilePicturePreview && (
                  <Button
                    type="button"
                    onClick={handleDeleteProfilePicture}
                    className="w-full bg-red-600 hover:bg-red-700 text-white"
                  >
                    <X className="mr-2" size={16} />
                    Remove Picture
                  </Button>
                )}
              </div>

              <p className="text-xs text-gray-500 text-center">
                JPG, PNG or GIF. Max size 2MB.
              </p>
            </CardContent>
          </Card>

          {/* Profile Information Card */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <h2 className="text-xl font-semibold text-white">Profile Information</h2>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Account Information */}
              <div className="space-y-5">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Account Information</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="flex items-center gap-2">
                      <User size={16} className="text-gray-400" />
                      Full Name
                    </Label>
                    <Input
                      id="name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="flex items-center gap-2">
                      <Mail size={16} className="text-gray-400" />
                      Email Address
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="Enter your email"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Change Password */}
              <div className="space-y-5 pt-6 border-t border-gray-700">
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Change Password</h3>
                <p className="text-sm text-gray-500">Leave blank to keep current password</p>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="current_password" className="flex items-center gap-2">
                      <Lock size={16} className="text-gray-400" />
                      Current Password
                    </Label>
                    <div className="relative">
                      <Input
                        id="current_password"
                        type={showCurrentPassword ? 'text' : 'password'}
                        value={formData.current_password}
                        onChange={(e) => setFormData({ ...formData, current_password: e.target.value })}
                        placeholder="Enter current password"
                        className="pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                      >
                        {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <Label htmlFor="password" className="flex items-center gap-2">
                        <Lock size={16} className="text-gray-400" />
                        New Password
                      </Label>
                      <div className="relative">
                        <Input
                          id="password"
                          type={showNewPassword ? 'text' : 'password'}
                          value={formData.password}
                          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                          placeholder="Enter new password"
                          className="pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                        >
                          {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="password_confirmation" className="flex items-center gap-2">
                        <Lock size={16} className="text-gray-400" />
                        Confirm Password
                      </Label>
                      <div className="relative">
                        <Input
                          id="password_confirmation"
                          type={showConfirmPassword ? 'text' : 'password'}
                          value={formData.password_confirmation}
                          onChange={(e) => setFormData({ ...formData, password_confirmation: e.target.value })}
                          placeholder="Confirm new password"
                          className="pr-10"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                        >
                          {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end pt-6 border-t border-gray-700">
                <Button
                  type="submit"
                  disabled={isUpdating}
                  variant="transparent"
                >
                  {isUpdating ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Updating...</span>
                    </div>
                  ) : (
                    'Update Profile'
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </form>
    </div>
  );
}

export default ProfileModern;

