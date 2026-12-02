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
  Stack,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  PersonAdd as PersonAddIcon,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { useGetUsersQuery } from '@/api/apiSlice';
import { userSchema, UserFormData } from '@/schemas';
import PageHeader from '@/components/shared/PageHeader';
import SearchBar from '@/components/shared/SearchBar';
import EmptyState from '@/components/shared/EmptyState';
import { TableLoadingSkeleton } from '@/components/shared/LoadingSkeleton';

const Users = () => {
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const { data, isLoading } = useGetUsersQuery({ search });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      role: 'viewer',
    },
  });

  const handleOpenDialog = (user?: any) => {
    if (user) {
      setEditingId(user.id);
      reset({
        name: user.name,
        email: user.email,
        password: '',
        role: user.role,
      });
    } else {
      setEditingId(null);
      reset({
        name: '',
        email: '',
        password: '',
        role: 'viewer',
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingId(null);
    reset();
  };

  const onSubmit = async (data: UserFormData) => {
    try {
      // TODO: Implement create/update user mutations
      toast.info('User management - to be fully implemented');
      handleCloseDialog();
    } catch (error: any) {
      toast.error(error?.data?.message || 'Operation failed');
    }
  };

  const users = data?.data || [];

  const getRoleColor = (role: string): any => {
    const colors: { [key: string]: any } = {
      superadmin: 'error',
      editor: 'primary',
      author: 'success',
      viewer: 'default',
    };
    return colors[role.toLowerCase()] || 'default';
  };

  return (
    <Box>
      <PageHeader
        title="Users & Roles"
        subtitle="Manage user accounts and permissions"
        action={{
          label: 'Add User',
          onClick: () => handleOpenDialog(),
          icon: <PersonAddIcon />,
        }}
      />

      <Paper sx={{ p: 3 }}>
        <Box sx={{ mb: 3 }}>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search users..."
          />
        </Box>

        {isLoading ? (
          <TableLoadingSkeleton />
        ) : users.length === 0 ? (
          <EmptyState
            title={search ? 'No users found' : 'No users yet'}
            description={
              search
                ? 'Try adjusting your search'
                : 'Add users to manage your application'
            }
            icon={search ? 'search' : 'inbox'}
            action={
              !search
                ? {
                    label: 'Add User',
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
                  <TableCell>Name</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Permissions</TableCell>
                  <TableCell width="150" align="right">
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((user: any) => (
                  <TableRow key={user.id} hover>
                    <TableCell>{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Chip
                        label={user.roles?.[0]?.name || 'No Role'}
                        size="small"
                        color={getRoleColor(user.roles?.[0]?.name || 'viewer')}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={`${user.permissions?.length || 0} permissions`}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <IconButton
                        size="small"
                        onClick={() => handleOpenDialog(user)}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton size="small" disabled>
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
            {editingId ? 'Edit User' : 'Add User'}
          </DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <Controller
                name="name"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Full Name"
                    fullWidth
                    error={!!errors.name}
                    helperText={errors.name?.message}
                  />
                )}
              />

              <Controller
                name="email"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Email"
                    type="email"
                    fullWidth
                    error={!!errors.email}
                    helperText={errors.email?.message}
                  />
                )}
              />

              <Controller
                name="password"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label={editingId ? 'New Password (optional)' : 'Password'}
                    type="password"
                    fullWidth
                    error={!!errors.password}
                    helperText={
                      errors.password?.message ||
                      (editingId ? 'Leave blank to keep current password' : '')
                    }
                  />
                )}
              />

              <Controller
                name="role"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth>
                    <InputLabel>Role</InputLabel>
                    <Select {...field} label="Role">
                      <MenuItem value="superadmin">SuperAdmin</MenuItem>
                      <MenuItem value="editor">Editor</MenuItem>
                      <MenuItem value="author">Author</MenuItem>
                      <MenuItem value="viewer">Viewer</MenuItem>
                    </Select>
                  </FormControl>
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
    </Box>
  );
};

export default Users;

