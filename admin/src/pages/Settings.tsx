import { useState } from 'react';
import {
  Box,
  Paper,
  Tabs,
  Tab,
  TextField,
  Button,
  Stack,
  Typography,
  Divider,
  Grid,
  Switch,
  FormControlLabel,
  Avatar,
} from '@mui/material';
import {
  Save as SaveIcon,
  Image as ImageIcon,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { toast } from 'sonner';
import {
  useGetSettingsByGroupQuery,
  useUpdateSettingsMutation,
} from '@/api/apiSlice';
import PageHeader from '@/components/shared/PageHeader';
import ImagePicker from '@/components/shared/ImagePicker';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`settings-tabpanel-${index}`}
      aria-labelledby={`settings-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const Settings = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [imagePickerOpen, setImagePickerOpen] = useState(false);
  const [imagePickerTarget, setImagePickerTarget] = useState<string>('');
  const [selectedImages, setSelectedImages] = useState<{ [key: string]: any }>({});

  // Fetch settings for each group
  const { data: siteSettings } = useGetSettingsByGroupQuery('site');
  const { data: seoSettings } = useGetSettingsByGroupQuery('seo');
  const { data: socialSettings } = useGetSettingsByGroupQuery('social');
  const { data: ordersSettings } = useGetSettingsByGroupQuery('orders');

  const [updateSettings] = useUpdateSettingsMutation();

  // Forms for each group
  const {
    control: siteControl,
    handleSubmit: handleSiteSubmit,
    reset: resetSite,
  } = useForm();

  const {
    control: seoControl,
    handleSubmit: handleSeoSubmit,
    reset: resetSeo,
  } = useForm();

  const {
    control: socialControl,
    handleSubmit: handleSocialSubmit,
    reset: resetSocial,
  } = useForm();

  const {
    control: ordersControl,
    handleSubmit: handleOrdersSubmit,
    reset: resetOrders,
  } = useForm();

  const handleOpenImagePicker = (target: string) => {
    setImagePickerTarget(target);
    setImagePickerOpen(true);
  };

  const handleSelectImage = (media: any) => {
    setSelectedImages((prev) => ({
      ...prev,
      [imagePickerTarget]: media,
    }));
    setImagePickerOpen(false);
  };

  const onSubmitSite = async (data: any) => {
    try {
      await updateSettings({ group: 'site', settings: data }).unwrap();
      toast.success('Site settings updated successfully');
    } catch (error: any) {
      toast.error(error?.data?.message || 'Update failed');
    }
  };

  const onSubmitSeo = async (data: any) => {
    try {
      await updateSettings({ group: 'seo', settings: data }).unwrap();
      toast.success('SEO settings updated successfully');
    } catch (error: any) {
      toast.error(error?.data?.message || 'Update failed');
    }
  };

  const onSubmitSocial = async (data: any) => {
    try {
      await updateSettings({ group: 'social', settings: data }).unwrap();
      toast.success('Social settings updated successfully');
    } catch (error: any) {
      toast.error(error?.data?.message || 'Update failed');
    }
  };

  const onSubmitOrders = async (data: any) => {
    try {
      await updateSettings({ group: 'orders', settings: data }).unwrap();
      toast.success('Order settings updated successfully');
    } catch (error: any) {
      toast.error(error?.data?.message || 'Update failed');
    }
  };

  return (
    <Box>
      <PageHeader
        title="Settings"
        subtitle="Configure your application settings"
      />

      <Paper>
        <Tabs
          value={activeTab}
          onChange={(_, newValue) => setActiveTab(newValue)}
          sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}
        >
          <Tab label="Site Information" />
          <Tab label="SEO" />
          <Tab label="Social Media" />
          <Tab label="Orders" />
        </Tabs>

        {/* Site Information Tab */}
        <TabPanel value={activeTab} index={0}>
          <Box sx={{ px: 3 }}>
            <form onSubmit={handleSiteSubmit(onSubmitSite)}>
              <Stack spacing={3}>
                <Typography variant="h6">Site Information</Typography>
                <Divider />

                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <Controller
                      name="site_name"
                      control={siteControl}
                      defaultValue=""
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="Site Name"
                          fullWidth
                          placeholder="Hamere Market"
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Controller
                      name="site_tagline"
                      control={siteControl}
                      defaultValue=""
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="Tagline"
                          fullWidth
                          placeholder="Fresh pastries daily"
                        />
                      )}
                    />
                  </Grid>
                </Grid>

                <Controller
                  name="address"
                  control={siteControl}
                  defaultValue=""
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Address"
                      fullWidth
                      multiline
                      rows={2}
                    />
                  )}
                />

                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <Controller
                      name="phone"
                      control={siteControl}
                      defaultValue=""
                      render={({ field }) => (
                        <TextField {...field} label="Phone" fullWidth />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Controller
                      name="email"
                      control={siteControl}
                      defaultValue=""
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="Email"
                          type="email"
                          fullWidth
                        />
                      )}
                    />
                  </Grid>
                </Grid>

                <Controller
                  name="hours"
                  control={siteControl}
                  defaultValue=""
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Business Hours"
                      fullWidth
                      multiline
                      rows={3}
                      placeholder="Mon-Fri: 8:00 AM - 6:00 PM&#10;Sat-Sun: 9:00 AM - 4:00 PM"
                    />
                  )}
                />

                {/* Logo Picker */}
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Site Logo
                  </Typography>
                  <Button
                    variant="outlined"
                    startIcon={<ImageIcon />}
                    onClick={() => handleOpenImagePicker('site_logo')}
                  >
                    {selectedImages['site_logo'] ? 'Change Logo' : 'Select Logo'}
                  </Button>
                  {selectedImages['site_logo'] && (
                    <Box sx={{ mt: 2 }}>
                      <Avatar
                        src={selectedImages['site_logo'].url}
                        alt="Logo"
                        variant="rounded"
                        sx={{ width: 120, height: 120 }}
                      />
                    </Box>
                  )}
                </Box>

                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<SaveIcon />}
                  sx={{ alignSelf: 'flex-start' }}
                >
                  Save Site Settings
                </Button>
              </Stack>
            </form>
          </Box>
        </TabPanel>

        {/* SEO Tab */}
        <TabPanel value={activeTab} index={1}>
          <Box sx={{ px: 3 }}>
            <form onSubmit={handleSeoSubmit(onSubmitSeo)}>
              <Stack spacing={3}>
                <Typography variant="h6">SEO Settings</Typography>
                <Divider />

                <Controller
                  name="meta_title"
                  control={seoControl}
                  defaultValue=""
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Meta Title"
                      fullWidth
                      placeholder="Hamere Market - Fresh Pastries"
                    />
                  )}
                />

                <Controller
                  name="meta_description"
                  control={seoControl}
                  defaultValue=""
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Meta Description"
                      fullWidth
                      multiline
                      rows={3}
                      placeholder="Visit our bakery for fresh pastries..."
                    />
                  )}
                />

                <Controller
                  name="meta_keywords"
                  control={seoControl}
                  defaultValue=""
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Keywords (comma-separated)"
                      fullWidth
                      placeholder="bakery, pastries, cakes, desserts"
                    />
                  )}
                />

                {/* OG Image Picker */}
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Open Graph Image
                  </Typography>
                  <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                    Recommended size: 1200x630px
                  </Typography>
                  <Button
                    variant="outlined"
                    startIcon={<ImageIcon />}
                    onClick={() => handleOpenImagePicker('og_image')}
                    sx={{ mt: 1 }}
                  >
                    {selectedImages['og_image'] ? 'Change Image' : 'Select Image'}
                  </Button>
                  {selectedImages['og_image'] && (
                    <Box sx={{ mt: 2 }}>
                      <Avatar
                        src={selectedImages['og_image'].url}
                        alt="OG Image"
                        variant="rounded"
                        sx={{ width: 240, height: 126 }}
                      />
                    </Box>
                  )}
                </Box>

                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<SaveIcon />}
                  sx={{ alignSelf: 'flex-start' }}
                >
                  Save SEO Settings
                </Button>
              </Stack>
            </form>
          </Box>
        </TabPanel>

        {/* Social Media Tab */}
        <TabPanel value={activeTab} index={2}>
          <Box sx={{ px: 3 }}>
            <form onSubmit={handleSocialSubmit(onSubmitSocial)}>
              <Stack spacing={3}>
                <Typography variant="h6">Social Media Links</Typography>
                <Divider />

                <Controller
                  name="facebook"
                  control={socialControl}
                  defaultValue=""
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Facebook URL"
                      fullWidth
                      placeholder="https://facebook.com/yourpage"
                    />
                  )}
                />

                <Controller
                  name="instagram"
                  control={socialControl}
                  defaultValue=""
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Instagram URL"
                      fullWidth
                      placeholder="https://instagram.com/yourprofile"
                    />
                  )}
                />

                <Controller
                  name="twitter"
                  control={socialControl}
                  defaultValue=""
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Twitter/X URL"
                      fullWidth
                      placeholder="https://twitter.com/yourhandle"
                    />
                  )}
                />

                <Controller
                  name="youtube"
                  control={socialControl}
                  defaultValue=""
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="YouTube URL"
                      fullWidth
                      placeholder="https://youtube.com/@yourchannel"
                    />
                  )}
                />

                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<SaveIcon />}
                  sx={{ alignSelf: 'flex-start' }}
                >
                  Save Social Settings
                </Button>
              </Stack>
            </form>
          </Box>
        </TabPanel>

        {/* Orders Tab */}
        <TabPanel value={activeTab} index={3}>
          <Box sx={{ px: 3 }}>
            <form onSubmit={handleOrdersSubmit(onSubmitOrders)}>
              <Stack spacing={3}>
                <Typography variant="h6">Order Settings</Typography>
                <Divider />

                <Controller
                  name="orders_enabled"
                  control={ordersControl}
                  defaultValue={true}
                  render={({ field }) => (
                    <FormControlLabel
                      control={
                        <Switch
                          checked={field.value}
                          onChange={(e) => field.onChange(e.target.checked)}
                        />
                      }
                      label="Enable Online Ordering"
                    />
                  )}
                />

                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <Controller
                      name="min_order_amount"
                      control={ordersControl}
                      defaultValue=""
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="Minimum Order Amount ($)"
                          type="number"
                          fullWidth
                          placeholder="15.00"
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Controller
                      name="lead_time_minutes"
                      control={ordersControl}
                      defaultValue=""
                      render={({ field }) => (
                        <TextField
                          {...field}
                          label="Lead Time (minutes)"
                          type="number"
                          fullWidth
                          placeholder="30"
                        />
                      )}
                    />
                  </Grid>
                </Grid>

                <Controller
                  name="pickup_instructions"
                  control={ordersControl}
                  defaultValue=""
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Pickup Instructions"
                      fullWidth
                      multiline
                      rows={3}
                      placeholder="Please come to the front counter..."
                    />
                  )}
                />

                <Controller
                  name="delivery_instructions"
                  control={ordersControl}
                  defaultValue=""
                  render={({ field }) => (
                    <TextField
                      {...field}
                      label="Delivery Instructions"
                      fullWidth
                      multiline
                      rows={3}
                      placeholder="Delivery available within 5 miles..."
                    />
                  )}
                />

                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<SaveIcon />}
                  sx={{ alignSelf: 'flex-start' }}
                >
                  Save Order Settings
                </Button>
              </Stack>
            </form>
          </Box>
        </TabPanel>
      </Paper>

      {/* Image Picker Dialog */}
      <ImagePicker
        open={imagePickerOpen}
        onClose={() => setImagePickerOpen(false)}
        onSelect={handleSelectImage}
      />
    </Box>
  );
};

export default Settings;
