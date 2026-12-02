import { useState } from 'react';
import {
  Box,
  Paper,
  Grid,
  Card,
  CardMedia,
  CardActions,
  IconButton,
  Typography,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Switch,
  FormControlLabel,
  Stack,
  Avatar,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Image as ImageIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  useGetGalleryQuery,
  useCreateGalleryItemMutation,
  useUpdateGalleryItemMutation,
  useDeleteGalleryItemMutation,
} from '@/api/apiSlice';
import { galleryItemSchema, GalleryItemFormData } from '@/schemas';
import PageHeader from '@/components/shared/PageHeader';
import SearchBar from '@/components/shared/SearchBar';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import EmptyState from '@/components/shared/EmptyState';
import ImagePicker from '@/components/shared/ImagePicker';
import { GridLoadingSkeleton } from '@/components/shared/LoadingSkeleton';

const Gallery = () => {
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [imagePickerOpen, setImagePickerOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<any>(null);

  const { data, isLoading } = useGetGalleryQuery({ search });
  const [createItem] = useCreateGalleryItemMutation();
  const [updateItem] = useUpdateGalleryItemMutation();
  const [deleteItem] = useDeleteGalleryItemMutation();

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<GalleryItemFormData>({
    resolver: zodResolver(galleryItemSchema),
    defaultValues: {
      title: '',
      caption: '',
      image_id: 0,
      is_active: true,
      order: 0,
    },
  });

  const watchImageId = watch('image_id');

  const handleOpenDialog = (item?: any) => {
    if (item) {
      setEditingId(item.id);
      setSelectedImage(item.image || null);
      reset({
        title: item.title,
        caption: item.caption || '',
        image_id: item.image_id,
        is_active: item.is_active,
        order: item.order,
      });
    } else {
      setEditingId(null);
      setSelectedImage(null);
      reset({
        title: '',
        caption: '',
        image_id: 0,
        is_active: true,
        order: 0,
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingId(null);
    setSelectedImage(null);
    reset();
  };

  const handleSelectImage = (media: any) => {
    setSelectedImage(media);
    setValue('image_id', media.id);
    if (!watch('title')) {
      setValue('title', media.title);
    }
  };

  const handleToggleActive = async (id: number, currentStatus: boolean) => {
    try {
      await updateItem({ id, is_active: !currentStatus }).unwrap();
      toast.success(`Gallery item ${!currentStatus ? 'activated' : 'deactivated'}`);
    } catch (error: any) {
      toast.error(error?.data?.message || 'Operation failed');
    }
  };

  const onSubmit = async (data: GalleryItemFormData) => {
    try {
      if (editingId) {
        await updateItem({ id: editingId, ...data }).unwrap();
        toast.success('Gallery item updated successfully');
      } else {
        await createItem(data).unwrap();
        toast.success('Gallery item added successfully');
      }
      handleCloseDialog();
    } catch (error: any) {
      toast.error(error?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteItem(deleteId).unwrap();
      toast.success('Gallery item deleted successfully');
      setDeleteId(null);
    } catch (error: any) {
      toast.error(error?.data?.message || 'Delete failed');
    }
  };

  const galleryItems = data?.data || [];

  return (
    <Box>
      <PageHeader
        title="Gallery"
        subtitle="Manage your photo gallery"
        action={{
          label: 'Add Photo',
          onClick: () => handleOpenDialog(),
        }}
      />

      <Paper sx={{ p: 3 }}>
        <Box sx={{ mb: 3 }}>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search gallery..."
          />
        </Box>

        {isLoading ? (
          <GridLoadingSkeleton items={12} />
        ) : galleryItems.length === 0 ? (
          <EmptyState
            title={search ? 'No images found' : 'No gallery images yet'}
            description={
              search
                ? 'Try adjusting your search'
                : 'Add your first photo to the gallery'
            }
            icon={search ? 'search' : 'inbox'}
            action={
              !search
                ? {
                    label: 'Add Photo',
                    onClick: () => handleOpenDialog(),
                  }
                : undefined
            }
          />
        ) : (
          <Grid container spacing={2}>
            {galleryItems.map((item: any) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={item.id}>
                <Card
                  sx={{
                    position: 'relative',
                    opacity: item.is_active ? 1 : 0.6,
                  }}
                >
                  <CardMedia
                    component="img"
                    height="200"
                    image={
                      item.image?.url ||
                      'https://via.placeholder.com/300x200?text=No+Image'
                    }
                    alt={item.title}
                    sx={{ objectFit: 'cover' }}
                  />
                  <Chip
                    icon={item.is_active ? <VisibilityIcon /> : <VisibilityOffIcon />}
                    label={item.is_active ? 'Visible' : 'Hidden'}
                    color={item.is_active ? 'success' : 'default'}
                    size="small"
                    sx={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                    }}
                    onClick={() => handleToggleActive(item.id, item.is_active)}
                  />
                  <Box sx={{ p: 1.5 }}>
                    <Typography
                      variant="subtitle2"
                      noWrap
                      sx={{ fontWeight: 600 }}
                    >
                      {item.title}
                    </Typography>
                    {item.caption && (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {item.caption}
                      </Typography>
                    )}
                  </Box>
                  <CardActions sx={{ justifyContent: 'flex-end', pt: 0 }}>
                    <IconButton
                      size="small"
                      onClick={() => handleOpenDialog(item)}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => setDeleteId(item.id)}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Paper>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogTitle>
            {editingId ? 'Edit Gallery Item' : 'Add to Gallery'}
          </DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              {/* Image Picker */}
              <Box>
                <Button
                  variant="outlined"
                  startIcon={<ImageIcon />}
                  onClick={() => setImagePickerOpen(true)}
                  fullWidth
                  color={errors.image_id ? 'error' : 'primary'}
                >
                  {selectedImage ? 'Change Image' : 'Select Image'}
                </Button>
                {errors.image_id && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                    {errors.image_id.message}
                  </Typography>
                )}
                {selectedImage && (
                  <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
                    <Avatar
                      src={selectedImage.url}
                      alt={selectedImage.title}
                      variant="rounded"
                      sx={{ width: '100%', height: 200 }}
                    />
                  </Box>
                )}
              </Box>

              <Controller
                name="title"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Title"
                    fullWidth
                    error={!!errors.title}
                    helperText={errors.title?.message}
                  />
                )}
              />

              <Controller
                name="caption"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Caption"
                    fullWidth
                    multiline
                    rows={2}
                    helperText="Optional description"
                  />
                )}
              />

              <Controller
                name="order"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Display Order"
                    type="number"
                    fullWidth
                    helperText="Lower numbers appear first"
                    onChange={(e) => field.onChange(parseInt(e.target.value))}
                  />
                )}
              />

              <Controller
                name="is_active"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Switch
                        checked={field.value}
                        onChange={(e) => field.onChange(e.target.checked)}
                      />
                    }
                    label="Visible in gallery"
                  />
                )}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editingId ? 'Update' : 'Add'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Image Picker Dialog */}
      <ImagePicker
        open={imagePickerOpen}
        onClose={() => setImagePickerOpen(false)}
        onSelect={handleSelectImage}
        selectedId={watchImageId || undefined}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteId}
        title="Delete Gallery Item"
        message="Are you sure you want to remove this image from the gallery? This action cannot be undone."
        confirmLabel="Delete"
        confirmColor="error"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </Box>
  );
};

export default Gallery;
