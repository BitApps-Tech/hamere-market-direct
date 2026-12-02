import { useState } from 'react';
import {
  Box,
  Paper,
  Grid,
  Card,
  CardContent,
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
  DragIndicator as DragIcon,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  useGetSpecialtiesQuery,
  useCreateSpecialtyMutation,
  useUpdateSpecialtyMutation,
  useDeleteSpecialtyMutation,
} from '@/api/apiSlice';
import { specialtySchema, SpecialtyFormData } from '@/schemas';
import PageHeader from '@/components/shared/PageHeader';
import SearchBar from '@/components/shared/SearchBar';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import EmptyState from '@/components/shared/EmptyState';
import ImagePicker from '@/components/shared/ImagePicker';
import { GridLoadingSkeleton } from '@/components/shared/LoadingSkeleton';

const Specialties = () => {
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [imagePickerOpen, setImagePickerOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<any>(null);

  const { data, isLoading } = useGetSpecialtiesQuery({ search });
  const [createSpecialty] = useCreateSpecialtyMutation();
  const [updateSpecialty] = useUpdateSpecialtyMutation();
  const [deleteSpecialty] = useDeleteSpecialtyMutation();

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<SpecialtyFormData>({
    resolver: zodResolver(specialtySchema),
    defaultValues: {
      title: '',
      excerpt: '',
      description: '',
      image_id: null,
      is_active: true,
      order: 0,
    },
  });

  const watchImageId = watch('image_id');

  const handleOpenDialog = (specialty?: any) => {
    if (specialty) {
      setEditingId(specialty.id);
      setSelectedImage(specialty.image || null);
      reset({
        title: specialty.title,
        excerpt: specialty.excerpt || '',
        description: specialty.description || '',
        image_id: specialty.image_id,
        is_active: specialty.is_active,
        order: specialty.order,
      });
    } else {
      setEditingId(null);
      setSelectedImage(null);
      reset({
        title: '',
        excerpt: '',
        description: '',
        image_id: null,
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
  };

  const onSubmit = async (data: SpecialtyFormData) => {
    try {
      if (editingId) {
        await updateSpecialty({ id: editingId, ...data }).unwrap();
        toast.success('Specialty updated successfully');
      } else {
        await createSpecialty(data).unwrap();
        toast.success('Specialty created successfully');
      }
      handleCloseDialog();
    } catch (error: any) {
      toast.error(error?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteSpecialty(deleteId).unwrap();
      toast.success('Specialty deleted successfully');
      setDeleteId(null);
    } catch (error: any) {
      toast.error(error?.data?.message || 'Delete failed');
    }
  };

  const specialties = data?.data || [];

  return (
    <Box>
      <PageHeader
        title="Specialties"
        subtitle="Manage your specialty items and featured products"
        action={{
          label: 'Add Specialty',
          onClick: () => handleOpenDialog(),
        }}
      />

      <Paper sx={{ p: 3 }}>
        <Box sx={{ mb: 3 }}>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search specialties..."
          />
        </Box>

        {isLoading ? (
          <GridLoadingSkeleton />
        ) : specialties.length === 0 ? (
          <EmptyState
            title={search ? 'No specialties found' : 'No specialties yet'}
            description={
              search
                ? 'Try adjusting your search'
                : 'Create your first specialty item to get started'
            }
            icon={search ? 'search' : 'inbox'}
            action={
              !search
                ? {
                    label: 'Add Specialty',
                    onClick: () => handleOpenDialog(),
                  }
                : undefined
            }
          />
        ) : (
          <Grid container spacing={3}>
            {specialties.map((specialty: any) => (
              <Grid item xs={12} sm={6} md={4} key={specialty.id}>
                <Card>
                  <Box sx={{ position: 'relative' }}>
                    <CardMedia
                      component="img"
                      height="200"
                      image={
                        specialty.image?.url ||
                        'https://via.placeholder.com/400x300?text=No+Image'
                      }
                      alt={specialty.title}
                    />
                    <IconButton
                      sx={{
                        position: 'absolute',
                        top: 8,
                        left: 8,
                        bgcolor: 'background.paper',
                      }}
                      size="small"
                    >
                      <DragIcon />
                    </IconButton>
                    <Chip
                      label={specialty.is_active ? 'Active' : 'Inactive'}
                      color={specialty.is_active ? 'success' : 'default'}
                      size="small"
                      sx={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                      }}
                    />
                  </Box>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {specialty.title}
                    </Typography>
                    {specialty.excerpt && (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {specialty.excerpt}
                      </Typography>
                    )}
                  </CardContent>
                  <CardActions sx={{ justifyContent: 'flex-end' }}>
                    <IconButton
                      size="small"
                      onClick={() => handleOpenDialog(specialty)}
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => setDeleteId(specialty.id)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </Paper>

      {/* Create/Edit Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogTitle>
            {editingId ? 'Edit Specialty' : 'Add Specialty'}
          </DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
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
                name="excerpt"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Excerpt"
                    fullWidth
                    multiline
                    rows={2}
                    helperText="A short summary (optional)"
                  />
                )}
              />

              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Description"
                    fullWidth
                    multiline
                    rows={4}
                    helperText="Full description (optional)"
                  />
                )}
              />

              {/* Image Picker */}
              <Box>
                <Button
                  variant="outlined"
                  startIcon={<ImageIcon />}
                  onClick={() => setImagePickerOpen(true)}
                  fullWidth
                >
                  {selectedImage ? 'Change Image' : 'Select Image'}
                </Button>
                {selectedImage && (
                  <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
                    <Avatar
                      src={selectedImage.thumb_url || selectedImage.url}
                      alt={selectedImage.title}
                      variant="rounded"
                      sx={{ width: 150, height: 150 }}
                    />
                  </Box>
                )}
              </Box>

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
                    label="Active"
                  />
                )}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editingId ? 'Update' : 'Create'}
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
        title="Delete Specialty"
        message="Are you sure you want to delete this specialty? This action cannot be undone."
        confirmLabel="Delete"
        confirmColor="error"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </Box>
  );
};

export default Specialties;
