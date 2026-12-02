import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  Card,
  CardMedia,
  CardActions,
  IconButton,
  Box,
  Typography,
  TextField,
  CircularProgress,
  Pagination,
} from '@mui/material';
import { CheckCircle, Upload as UploadIcon } from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import { useGetMediaQuery, useUploadMediaMutation } from '@/api/apiSlice';
import { toast } from 'sonner';

interface ImagePickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (media: any) => void;
  selectedId?: number | null;
}

const ImagePicker = ({ open, onClose, onSelect, selectedId }: ImagePickerProps) => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [localSelectedId, setLocalSelectedId] = useState<number | null>(selectedId || null);

  const { data: mediaData, isLoading } = useGetMediaQuery({
    page,
    search,
    per_page: 12,
  });

  const [uploadMedia, { isLoading: isUploading }] = useUploadMediaMutation();

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'image/*': ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    },
    multiple: true,
    onDrop: async (acceptedFiles) => {
      for (const file of acceptedFiles) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('title', file.name);

        try {
          await uploadMedia(formData).unwrap();
          toast.success(`Uploaded ${file.name}`);
        } catch (error) {
          toast.error(`Failed to upload ${file.name}`);
        }
      }
    },
  });

  const handleSelect = () => {
    if (localSelectedId) {
      const selectedMedia = mediaData?.data?.find((m: any) => m.id === localSelectedId);
      if (selectedMedia) {
        onSelect(selectedMedia);
        onClose();
      }
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>Select Image</DialogTitle>
      <DialogContent>
        {/* Upload Area */}
        <Box
          {...getRootProps()}
          sx={{
            border: '2px dashed',
            borderColor: isDragActive ? 'primary.main' : 'divider',
            borderRadius: 2,
            p: 3,
            mb: 3,
            textAlign: 'center',
            cursor: 'pointer',
            bgcolor: isDragActive ? 'action.hover' : 'background.paper',
          }}
        >
          <input {...getInputProps()} />
          <UploadIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
          <Typography>
            {isDragActive
              ? 'Drop images here...'
              : 'Drag & drop images here, or click to select'}
          </Typography>
          {isUploading && <CircularProgress size={24} sx={{ mt: 2 }} />}
        </Box>

        {/* Search */}
        <TextField
          fullWidth
          placeholder="Search images..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ mb: 3 }}
        />

        {/* Image Grid */}
        {isLoading ? (
          <Box display="flex" justifyContent="center" p={4}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            <Grid container spacing={2}>
              {mediaData?.data?.map((media: any) => (
                <Grid item xs={6} sm={4} md={3} key={media.id}>
                  <Card
                    sx={{
                      cursor: 'pointer',
                      border: localSelectedId === media.id ? '2px solid' : 'none',
                      borderColor: 'primary.main',
                      position: 'relative',
                    }}
                    onClick={() => setLocalSelectedId(media.id)}
                  >
                    <CardMedia
                      component="img"
                      height="140"
                      image={media.thumb_url || media.url}
                      alt={media.alt || media.title}
                    />
                    {localSelectedId === media.id && (
                      <CheckCircle
                        color="primary"
                        sx={{
                          position: 'absolute',
                          top: 8,
                          right: 8,
                          bgcolor: 'white',
                          borderRadius: '50%',
                        }}
                      />
                    )}
                    <CardActions>
                      <Typography variant="caption" noWrap>
                        {media.title}
                      </Typography>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {/* Pagination */}
            {mediaData?.last_page > 1 && (
              <Box display="flex" justifyContent="center" mt={3}>
                <Pagination
                  count={mediaData.last_page}
                  page={page}
                  onChange={(_, value) => setPage(value)}
                  color="primary"
                />
              </Box>
            )}
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          onClick={handleSelect}
          variant="contained"
          disabled={!localSelectedId}
        >
          Select
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ImagePicker;

