import { useState } from 'react';
import {
  Box,
  Paper,
  Grid,
  Card,
  CardMedia,
  CardContent,
  IconButton,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Stack,
  Chip,
  LinearProgress,
  Pagination,
} from '@mui/material';
import {
  Delete as DeleteIcon,
  Edit as EditIcon,
  CloudUpload as CloudUploadIcon,
  Image as ImageIcon,
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  useGetMediaQuery,
  useUploadMediaMutation,
  useUpdateMediaMutation,
  useDeleteMediaMutation,
} from '@/api/apiSlice';
import { mediaSchema, MediaFormData } from '@/schemas';
import PageHeader from '@/components/shared/PageHeader';
import SearchBar from '@/components/shared/SearchBar';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import EmptyState from '@/components/shared/EmptyState';
import { GridLoadingSkeleton } from '@/components/shared/LoadingSkeleton';

const MediaLibrary = () => {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: number }>({});
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading } = useGetMediaQuery({ search, page, per_page: 24 });
  const [uploadMedia] = useUploadMediaMutation();
  const [updateMedia] = useUpdateMediaMutation();
  const [deleteMedia] = useDeleteMediaMutation();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MediaFormData>({
    resolver: zodResolver(mediaSchema),
    defaultValues: {
      title: '',
      alt: '',
    },
  });

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'image/*': ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    },
    multiple: true,
    onDrop: async (acceptedFiles) => {
      for (const file of acceptedFiles) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('title', file.name.split('.')[0]);

        const fileId = `${file.name}-${Date.now()}`;
        setUploadProgress((prev) => ({ ...prev, [fileId]: 0 }));

        try {
          // Simulate progress (in real app, use XMLHttpRequest or axios with onUploadProgress)
          setUploadProgress((prev) => ({ ...prev, [fileId]: 50 }));
          await uploadMedia(formData).unwrap();
          setUploadProgress((prev) => ({ ...prev, [fileId]: 100 }));
          toast.success(`Uploaded ${file.name}`);
          
          // Remove progress after a delay
          setTimeout(() => {
            setUploadProgress((prev) => {
              const newProgress = { ...prev };
              delete newProgress[fileId];
              return newProgress;
            });
          }, 1000);
        } catch (error) {
          toast.error(`Failed to upload ${file.name}`);
          setUploadProgress((prev) => {
            const newProgress = { ...prev };
            delete newProgress[fileId];
            return newProgress;
          });
        }
      }
    },
  });

  const handleOpenEditDialog = (media: any) => {
    setEditingId(media.id);
    reset({
      title: media.title,
      alt: media.alt || '',
    });
    setEditDialogOpen(true);
  };

  const handleCloseEditDialog = () => {
    setEditDialogOpen(false);
    setEditingId(null);
    reset();
  };

  const onSubmit = async (data: MediaFormData) => {
    if (!editingId) return;
    try {
      await updateMedia({ id: editingId, ...data }).unwrap();
      toast.success('Media updated successfully');
      handleCloseEditDialog();
    } catch (error: any) {
      toast.error(error?.data?.message || 'Update failed');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteMedia(deleteId).unwrap();
      toast.success('Media deleted successfully');
      setDeleteId(null);
    } catch (error: any) {
      toast.error(error?.data?.message || 'Delete failed');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const mediaItems = data?.data || [];
  const hasUploads = Object.keys(uploadProgress).length > 0;

  return (
    <Box>
      <PageHeader
        title="Media Library"
        subtitle="Manage your images and files"
      />

      <Paper sx={{ p: 3, mb: 3 }}>
        {/* Upload Area */}
        <Box
          {...getRootProps()}
          sx={{
            border: '2px dashed',
            borderColor: isDragActive ? 'primary.main' : 'divider',
            borderRadius: 2,
            p: 4,
            textAlign: 'center',
            cursor: 'pointer',
            bgcolor: isDragActive ? 'action.hover' : 'background.paper',
            transition: 'all 0.2s',
            '&:hover': {
              borderColor: 'primary.main',
              bgcolor: 'action.hover',
            },
          }}
        >
          <input {...getInputProps()} />
          <CloudUploadIcon
            sx={{ fontSize: 64, color: 'primary.main', mb: 2 }}
          />
          <Typography variant="h6" gutterBottom>
            {isDragActive
              ? 'Drop files here...'
              : 'Drag & drop files here, or click to select'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Supported formats: JPG, PNG, GIF, WebP
          </Typography>
        </Box>

        {/* Upload Progress */}
        {hasUploads && (
          <Box sx={{ mt: 3 }}>
            {Object.entries(uploadProgress).map(([fileId, progress]) => (
              <Box key={fileId} sx={{ mb: 2 }}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  sx={{ mb: 0.5 }}
                >
                  <Typography variant="body2">
                    {fileId.split('-')[0]}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {progress}%
                  </Typography>
                </Stack>
                <LinearProgress variant="determinate" value={progress} />
              </Box>
            ))}
          </Box>
        )}
      </Paper>

      <Paper sx={{ p: 3 }}>
        <Box sx={{ mb: 3 }}>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search media..."
          />
        </Box>

        {isLoading ? (
          <GridLoadingSkeleton items={24} />
        ) : mediaItems.length === 0 ? (
          <EmptyState
            title={search ? 'No media found' : 'No media yet'}
            description={
              search
                ? 'Try adjusting your search'
                : 'Upload your first file to get started'
            }
            icon={search ? 'search' : 'inbox'}
          />
        ) : (
          <>
            <Grid container spacing={2}>
              {mediaItems.map((media: any) => (
                <Grid item xs={6} sm={4} md={3} lg={2} key={media.id}>
                  <Card>
                    <CardMedia
                      component="img"
                      height="140"
                      image={media.thumb_url || media.url}
                      alt={media.alt || media.title}
                      sx={{ objectFit: 'cover' }}
                    />
                    <CardContent sx={{ p: 1 }}>
                      <Typography
                        variant="caption"
                        noWrap
                        sx={{ fontWeight: 600, display: 'block' }}
                      >
                        {media.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatFileSize(media.size)}
                      </Typography>
                      {media.width && media.height && (
                        <Chip
                          label={`${media.width}×${media.height}`}
                          size="small"
                          sx={{ mt: 0.5, height: 18, fontSize: '0.65rem' }}
                        />
                      )}
                      <Stack direction="row" spacing={0.5} sx={{ mt: 1 }}>
                        <IconButton
                          size="small"
                          onClick={() => handleOpenEditDialog(media)}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => setDeleteId(media.id)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {/* Pagination */}
            {data?.last_page > 1 && (
              <Box display="flex" justifyContent="center" mt={4}>
                <Pagination
                  count={data.last_page}
                  page={page}
                  onChange={(_, value) => setPage(value)}
                  color="primary"
                />
              </Box>
            )}
          </>
        )}
      </Paper>

      {/* Edit Dialog */}
      <Dialog
        open={editDialogOpen}
        onClose={handleCloseEditDialog}
        maxWidth="sm"
        fullWidth
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogTitle>Edit Media</DialogTitle>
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
                name="alt"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Alt Text"
                    fullWidth
                    helperText="Alternative text for accessibility and SEO"
                  />
                )}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseEditDialog}>Cancel</Button>
            <Button type="submit" variant="contained">
              Update
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteId}
        title="Delete Media"
        message="Are you sure you want to delete this file? This action cannot be undone and may break links where this file is used."
        confirmLabel="Delete"
        confirmColor="error"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </Box>
  );
};

export default MediaLibrary;
