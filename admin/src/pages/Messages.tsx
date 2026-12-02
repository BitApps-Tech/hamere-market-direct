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
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  Divider,
  Checkbox,
  Toolbar,
} from '@mui/material';
import {
  Visibility as ViewIcon,
  Delete as DeleteIcon,
  Email as EmailIcon,
  DraftsOutlined as ReadIcon,
} from '@mui/icons-material';
import { toast } from 'sonner';
import {
  useGetMessagesQuery,
  useMarkMessageAsReadMutation,
  useDeleteMessageMutation,
} from '@/api/apiSlice';
import PageHeader from '@/components/shared/PageHeader';
import SearchBar from '@/components/shared/SearchBar';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import EmptyState from '@/components/shared/EmptyState';
import { TableLoadingSkeleton } from '@/components/shared/LoadingSkeleton';

const Messages = () => {
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [bulkDeleteConfirm, setBulkDeleteConfirm] = useState(false);

  const { data, isLoading } = useGetMessagesQuery({ search });
  const [markMessageRead] = useMarkMessageAsReadMutation();
  const [deleteMessage] = useDeleteMessageMutation();

  const handleViewMessage = async (message: any) => {
    setSelectedMessage(message);
    setDetailDialogOpen(true);
    
    // Mark as read if unread
    if (!message.is_read) {
      try {
        await markMessageRead(message.id).unwrap();
      } catch (error) {
        console.error('Failed to mark as read:', error);
      }
    }
  };

  const handleCloseDialog = () => {
    setDetailDialogOpen(false);
    setSelectedMessage(null);
  };

  const handleToggleRead = async (id: number, currentStatus: boolean) => {
    try {
      await markMessageRead({ id, is_read: !currentStatus }).unwrap();
      toast.success(
        `Message marked as ${!currentStatus ? 'read' : 'unread'}`
      );
    } catch (error: any) {
      toast.error(error?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteMessage(deleteId).unwrap();
      toast.success('Message deleted successfully');
      setDeleteId(null);
    } catch (error: any) {
      toast.error(error?.data?.message || 'Delete failed');
    }
  };

  const handleBulkDelete = async () => {
    try {
      await Promise.all(
        selectedIds.map((id) => deleteMessage(id).unwrap())
      );
      toast.success(`${selectedIds.length} messages deleted`);
      setSelectedIds([]);
      setBulkDeleteConfirm(false);
    } catch (error: any) {
      toast.error(error?.data?.message || 'Bulk delete failed');
    }
  };

  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      setSelectedIds(messages.map((m: any) => m.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const messages = data?.data || [];
  const unreadCount = messages.filter((m: any) => !m.is_read).length;

  return (
    <Box>
      <PageHeader
        title="Messages"
        subtitle={`${unreadCount} unread message${unreadCount !== 1 ? 's' : ''}`}
      />

      <Paper sx={{ p: 3 }}>
        <Box sx={{ mb: 3 }}>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search messages by name, email, subject..."
          />
        </Box>

        {selectedIds.length > 0 && (
          <Toolbar
            sx={{
              mb: 2,
              borderRadius: 1,
              bgcolor: 'action.selected',
              px: 2,
              py: 1,
            }}
          >
            <Typography variant="body2" sx={{ flex: 1 }}>
              {selectedIds.length} selected
            </Typography>
            <Button
              size="small"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={() => setBulkDeleteConfirm(true)}
            >
              Delete Selected
            </Button>
          </Toolbar>
        )}

        {isLoading ? (
          <TableLoadingSkeleton />
        ) : messages.length === 0 ? (
          <EmptyState
            title={search ? 'No messages found' : 'No messages yet'}
            description={
              search
                ? 'Try adjusting your search'
                : 'Contact messages from your website will appear here'
            }
            icon={search ? 'search' : 'inbox'}
          />
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={selectedIds.length === messages.length}
                      indeterminate={
                        selectedIds.length > 0 &&
                        selectedIds.length < messages.length
                      }
                      onChange={handleSelectAll}
                    />
                  </TableCell>
                  <TableCell width="50">Status</TableCell>
                  <TableCell>From</TableCell>
                  <TableCell>Subject</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell width="150" align="right">
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {messages.map((message: any) => (
                  <TableRow
                    key={message.id}
                    hover
                    sx={{
                      bgcolor: message.is_read ? 'transparent' : 'action.hover',
                      cursor: 'pointer',
                    }}
                    onClick={() => handleViewMessage(message)}
                  >
                    <TableCell
                      padding="checkbox"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Checkbox
                        checked={selectedIds.includes(message.id)}
                        onChange={() => handleSelectOne(message.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleRead(message.id, message.is_read);
                        }}
                      >
                        {message.is_read ? (
                          <ReadIcon fontSize="small" />
                        ) : (
                          <EmailIcon fontSize="small" color="primary" />
                        )}
                      </IconButton>
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        fontWeight={message.is_read ? 400 : 600}
                      >
                        {message.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {message.email}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        fontWeight={message.is_read ? 400 : 600}
                        sx={{
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          maxWidth: 300,
                        }}
                      >
                        {message.subject}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {formatDate(message.created_at)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right" onClick={(e) => e.stopPropagation()}>
                      <IconButton
                        size="small"
                        onClick={() => handleViewMessage(message)}
                      >
                        <ViewIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => setDeleteId(message.id)}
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

      {/* Message Detail Dialog */}
      <Dialog
        open={detailDialogOpen}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
      >
        {selectedMessage && (
          <>
            <DialogTitle>
              <Stack direction="row" alignItems="center" spacing={1}>
                <EmailIcon />
                <Typography variant="h6">{selectedMessage.subject}</Typography>
              </Stack>
            </DialogTitle>
            <DialogContent>
              <Stack spacing={2}>
                <Paper variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="overline" color="text.secondary">
                    From
                  </Typography>
                  <Typography variant="body1" fontWeight="600">
                    {selectedMessage.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {selectedMessage.email}
                  </Typography>
                  {selectedMessage.phone && (
                    <Typography variant="body2" color="text.secondary">
                      {selectedMessage.phone}
                    </Typography>
                  )}
                  <Divider sx={{ my: 1 }} />
                  <Typography variant="caption" color="text.secondary">
                    {formatDate(selectedMessage.created_at)}
                  </Typography>
                </Paper>

                <Box>
                  <Typography variant="overline" color="text.secondary">
                    Message
                  </Typography>
                  <Paper variant="outlined" sx={{ p: 2, mt: 1 }}>
                    <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
                      {selectedMessage.message}
                    </Typography>
                  </Paper>
                </Box>
              </Stack>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseDialog}>Close</Button>
              <Button
                variant="outlined"
                startIcon={<DeleteIcon />}
                color="error"
                onClick={() => {
                  handleCloseDialog();
                  setDeleteId(selectedMessage.id);
                }}
              >
                Delete
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteId}
        title="Delete Message"
        message="Are you sure you want to delete this message? This action cannot be undone."
        confirmLabel="Delete"
        confirmColor="error"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />

      {/* Bulk Delete Confirmation */}
      <ConfirmDialog
        open={bulkDeleteConfirm}
        title="Delete Selected Messages"
        message={`Are you sure you want to delete ${selectedIds.length} message${selectedIds.length !== 1 ? 's' : ''}? This action cannot be undone.`}
        confirmLabel="Delete All"
        confirmColor="error"
        onConfirm={handleBulkDelete}
        onCancel={() => setBulkDeleteConfirm(false)}
      />
    </Box>
  );
};

export default Messages;
