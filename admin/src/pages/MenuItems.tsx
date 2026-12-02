import { useState } from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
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
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Avatar,
  FormHelperText,
  InputAdornment,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Star as StarIcon,
  Image as ImageIcon,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  useGetMenuItemsQuery,
  useCreateMenuItemMutation,
  useUpdateMenuItemMutation,
  useDeleteMenuItemMutation,
  useGetMenuCategoriesQuery,
} from '@/api/apiSlice';
import { menuItemSchema, MenuItemFormData } from '@/schemas';
import PageHeader from '@/components/shared/PageHeader';
import SearchBar from '@/components/shared/SearchBar';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import EmptyState from '@/components/shared/EmptyState';
import ImagePicker from '@/components/shared/ImagePicker';
import { TableLoadingSkeleton } from '@/components/shared/LoadingSkeleton';

const MenuItems = () => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<number | ''>('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [imagePickerOpen, setImagePickerOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<any>(null);

  const { data, isLoading } = useGetMenuItemsQuery({
    search,
    category_id: categoryFilter || undefined,
  });
  const { data: categoriesData } = useGetMenuCategoriesQuery({});
  const [createItem] = useCreateMenuItemMutation();
  const [updateItem] = useUpdateMenuItemMutation();
  const [deleteItem] = useDeleteMenuItemMutation();

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<MenuItemFormData>({
    resolver: zodResolver(menuItemSchema),
    defaultValues: {
      category_id: 0,
      name: '',
      description: '',
      price: 0,
      is_special: false,
      is_active: true,
      image_id: null,
      order: 0,
    },
  });

  const watchImageId = watch('image_id');

  const handleOpenDialog = (item?: any) => {
    if (item) {
      setEditingId(item.id);
      setSelectedImage(item.image || null);
      reset({
        category_id: item.category_id,
        name: item.name,
        description: item.description || '',
        price: item.price,
        is_special: item.is_special,
        is_active: item.is_active,
        image_id: item.image_id,
        order: item.order,
      });
    } else {
      setEditingId(null);
      setSelectedImage(null);
      reset({
        category_id: 0,
        name: '',
        description: '',
        price: 0,
        is_special: false,
        is_active: true,
        image_id: null,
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

  const onSubmit = async (data: MenuItemFormData) => {
    try {
      if (editingId) {
        await updateItem({ id: editingId, ...data }).unwrap();
        toast.success('Menu item updated successfully');
      } else {
        await createItem(data).unwrap();
        toast.success('Menu item created successfully');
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
      toast.success('Menu item deleted successfully');
      setDeleteId(null);
    } catch (error: any) {
      toast.error(error?.data?.message || 'Delete failed');
    }
  };

  const items = data?.data || [];
  const categories = categoriesData?.data || [];

  return (
    <Box>
      <PageHeader
        title="Menu Items"
        subtitle="Manage your menu items"
        action={{
          label: 'Add Item',
          onClick: () => handleOpenDialog(),
        }}
      />

      <Paper sx={{ p: 3 }}>
        <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search items..."
          />
          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel>Category</InputLabel>
            <Select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as number | '')}
              label="Category"
              size="small"
            >
              <MenuItem value="">All Categories</MenuItem>
              {categories.map((cat: any) => (
                <MenuItem key={cat.id} value={cat.id}>
                  {cat.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>

        {isLoading ? (
          <TableLoadingSkeleton />
        ) : items.length === 0 ? (
          <EmptyState
            title={search ? 'No items found' : 'No menu items yet'}
            description={
              search
                ? 'Try adjusting your search or filters'
                : 'Create your first menu item to get started'
            }
            icon={search ? 'search' : 'inbox'}
            action={
              !search
                ? {
                    label: 'Add Item',
                    onClick: () => handleOpenDialog(),
                  }
                : undefined
            }
          />
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell width="60">Image</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell width="100">Price</TableCell>
                  <TableCell width="100">Special</TableCell>
                  <TableCell width="100">Status</TableCell>
                  <TableCell width="150" align="right">
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((item: any) => (
                  <TableRow key={item.id} hover>
                    <TableCell>
                      <Avatar
                        src={item.image?.thumb_url || item.image?.url}
                        alt={item.name}
                        variant="rounded"
                      >
                        <ImageIcon />
                      </Avatar>
                    </TableCell>
                    <TableCell>{item.name}</TableCell>
                    <TableCell>{item.category?.name || '-'}</TableCell>
                    <TableCell>${item.price.toFixed(2)}</TableCell>
                    <TableCell>
                      {item.is_special && (
                        <Chip
                          icon={<StarIcon />}
                          label="Special"
                          color="warning"
                          size="small"
                        />
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={item.is_active ? 'Active' : 'Inactive'}
                        color={item.is_active ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        onClick={() => handleOpenDialog(item)}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => setDeleteId(item.id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogTitle>{editingId ? 'Edit Item' : 'Add Item'}</DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <Controller
                name="category_id"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.category_id}>
                    <InputLabel>Category</InputLabel>
                    <Select {...field} label="Category">
                      {categories.map((cat: any) => (
                        <MenuItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.category_id && (
                      <FormHelperText>{errors.category_id.message}</FormHelperText>
                    )}
                  </FormControl>
                )}
              />

              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Name"
                    fullWidth
                    error={!!errors.name}
                    helperText={errors.name?.message}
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
                    rows={3}
                  />
                )}
              />

              <Controller
                name="price"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Price"
                    type="number"
                    fullWidth
                    error={!!errors.price}
                    helperText={errors.price?.message}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">$</InputAdornment>
                      ),
                    }}
                    onChange={(e) => field.onChange(parseFloat(e.target.value))}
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
                  <Box sx={{ mt: 1, display: 'flex', justifyContent: 'center' }}>
                    <Avatar
                      src={selectedImage.thumb_url || selectedImage.url}
                      alt={selectedImage.title}
                      variant="rounded"
                      sx={{ width: 100, height: 100 }}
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
                    label="Order"
                    type="number"
                    fullWidth
                    onChange={(e) => field.onChange(parseInt(e.target.value))}
                  />
                )}
              />

              <Stack direction="row" spacing={2}>
                <Controller
                  name="is_special"
                  control={control}
                  render={({ field }) => (
                    <FormControlLabel
                      control={
                        <Switch
                          checked={field.value}
                          onChange={(e) => field.onChange(e.target.checked)}
                        />
                      }
                      label="Special"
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
        title="Delete Menu Item"
        message="Are you sure you want to delete this item? This action cannot be undone."
        confirmLabel="Delete"
        confirmColor="error"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </Box>
  );
};

export default MenuItems;
