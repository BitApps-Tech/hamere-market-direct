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
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  DragIndicator as DragIcon,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  useGetMenuCategoriesQuery,
  useCreateMenuCategoryMutation,
  useUpdateMenuCategoryMutation,
  useDeleteMenuCategoryMutation,
} from '@/api/apiSlice';
import { menuCategorySchema, MenuCategoryFormData } from '@/schemas';
import PageHeader from '@/components/shared/PageHeader';
import SearchBar from '@/components/shared/SearchBar';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import EmptyState from '@/components/shared/EmptyState';
import { TableLoadingSkeleton } from '@/components/shared/LoadingSkeleton';

const MenuCategories = () => {
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading } = useGetMenuCategoriesQuery({ search });
  const [createCategory] = useCreateMenuCategoryMutation();
  const [updateCategory] = useUpdateMenuCategoryMutation();
  const [deleteCategory] = useDeleteMenuCategoryMutation();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MenuCategoryFormData>({
    resolver: zodResolver(menuCategorySchema),
    defaultValues: {
      name: '',
      description: '',
      is_active: true,
      order: 0,
    },
  });

  const handleOpenDialog = (category?: any) => {
    if (category) {
      setEditingId(category.id);
      reset({
        name: category.name,
        description: category.description || '',
        is_active: category.is_active,
        order: category.order,
      });
    } else {
      setEditingId(null);
      reset({
        name: '',
        description: '',
        is_active: true,
        order: 0,
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingId(null);
    reset();
  };

  const onSubmit = async (data: MenuCategoryFormData) => {
    try {
      if (editingId) {
        await updateCategory({ id: editingId, ...data }).unwrap();
        toast.success('Category updated successfully');
      } else {
        await createCategory(data).unwrap();
        toast.success('Category created successfully');
      }
      handleCloseDialog();
    } catch (error: any) {
      toast.error(error?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteCategory(deleteId).unwrap();
      toast.success('Category deleted successfully');
      setDeleteId(null);
    } catch (error: any) {
      toast.error(error?.data?.message || 'Delete failed');
    }
  };

  const categories = data?.data || [];

  return (
    <Box>
      <PageHeader
        title="Menu Categories"
        subtitle="Manage your menu categories"
        action={{
          label: 'Add Category',
          onClick: () => handleOpenDialog(),
        }}
      />

      <Paper sx={{ p: 3 }}>
        <Box sx={{ mb: 3 }}>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search categories..."
          />
        </Box>

        {isLoading ? (
          <TableLoadingSkeleton />
        ) : categories.length === 0 ? (
          <EmptyState
            title={search ? 'No categories found' : 'No categories yet'}
            description={
              search
                ? 'Try adjusting your search'
                : 'Create your first menu category to get started'
            }
            icon={search ? 'search' : 'inbox'}
            action={
              !search
                ? {
                    label: 'Add Category',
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
                  <TableCell width="50">Order</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell width="100">Status</TableCell>
                  <TableCell width="150" align="right">
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {categories.map((category: any) => (
                  <TableRow key={category.id} hover>
                    <TableCell>
                      <IconButton size="small">
                        <DragIcon />
                      </IconButton>
                      {category.order}
                    </TableCell>
                    <TableCell>{category.name}</TableCell>
                    <TableCell>{category.description || '-'}</TableCell>
                    <TableCell>
                      <Chip
                        label={category.is_active ? 'Active' : 'Inactive'}
                        color={category.is_active ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        onClick={() => handleOpenDialog(category)}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => setDeleteId(category.id)}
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
          <DialogTitle>
            {editingId ? 'Edit Category' : 'Add Category'}
          </DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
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
                    error={!!errors.description}
                    helperText={errors.description?.message}
                  />
                )}
              />

              <Controller
                name="order"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Order"
                    type="number"
                    fullWidth
                    error={!!errors.order}
                    helperText={errors.order?.message}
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

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteId}
        title="Delete Category"
        message="Are you sure you want to delete this category? This action cannot be undone."
        confirmLabel="Delete"
        confirmColor="error"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </Box>
  );
};

export default MenuCategories;
