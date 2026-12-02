/**
 * Menu Categories CRUD Page
 * Beautiful Hamere Market Themed
 */

import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { toast } from 'sonner';
import {
  useGetMenuCategoriesQuery,
  useCreateMenuCategoryMutation,
  useUpdateMenuCategoryMutation,
  useDeleteMenuCategoryMutation,
} from '@/api/apiSlice';
import DataTable from '@/components/shared/DataTable';
import Modal from '@/components/shared/Modal';
import Button from '@/components/shared/Button';
import Input from '@/components/shared/Input';

interface CategoryFormData {
  name: string;
  description: string;
  is_active: boolean;
  order: number;
}

const MenuCategoriesNew = () => {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  
  const [formData, setFormData] = useState<CategoryFormData>({
    name: '',
    description: '',
    is_active: true,
    order: 0,
  });

  const { data, isLoading } = useGetMenuCategoriesQuery({ search });
  const [createCategory] = useCreateMenuCategoryMutation();
  const [updateCategory] = useUpdateMenuCategoryMutation();
  const [deleteCategory] = useDeleteMenuCategoryMutation();

  const categories = data?.data || [];

  const handleAdd = () => {
    setEditingId(null);
    setFormData({ name: '', description: '', is_active: true, order: 0 });
    setIsModalOpen(true);
  };

  const handleEdit = (category: any) => {
    setEditingId(category.id);
    setFormData({
      name: category.name,
      description: category.description || '',
      is_active: category.is_active,
      order: category.order,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingId) {
        await updateCategory({ id: editingId, ...formData }).unwrap();
        toast.success('Category updated successfully!');
      } else {
        await createCategory(formData).unwrap();
        toast.success('Category created successfully!');
      }
      setIsModalOpen(false);
      setFormData({ name: '', description: '', is_active: true, order: 0 });
    } catch (error: any) {
      toast.error(error?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    
    try {
      await deleteCategory(deleteConfirm).unwrap();
      toast.success('Category deleted successfully!');
      setDeleteConfirm(null);
    } catch (error: any) {
      toast.error(error?.data?.message || 'Delete failed');
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Name',
      render: (item: any) => (
        <span className="font-semibold text-brown">{item.name}</span>
      ),
    },
    {
      key: 'description',
      label: 'Description',
      render: (item: any) => (
        <span className="text-gray-600">{item.description || '-'}</span>
      ),
    },
    {
      key: 'order',
      label: 'Order',
      render: (item: any) => (
        <span className="text-gray-600">{item.order}</span>
      ),
    },
    {
      key: 'is_active',
      label: 'Status',
      render: (item: any) => (
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold ${
            item.is_active
              ? 'bg-green-100 text-green-700'
              : 'bg-gray-100 text-gray-600'
          }`}
        >
          {item.is_active ? 'Active' : 'Inactive'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2" style={{ color: '#5E3A1C' }}>
          Menu Categories
        </h1>
        <p className="text-gray-600">Manage your menu categories</p>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold transition-all"
          />
        </div>

        {/* Add Button */}
        <Button onClick={handleAdd} icon={Plus} variant="primary">
          Add Category
        </Button>
      </div>

      {/* Data Table */}
      <DataTable
        data={categories}
        columns={columns}
        onEdit={handleEdit}
        onDelete={(item) => setDeleteConfirm(item.id)}
        loading={isLoading}
      />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? 'Edit Category' : 'Add Category'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Category Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g., Pastries, Cakes, Beverages"
            required
          />

          <Input
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Brief description"
            multiline
            rows={3}
          />

          <Input
            label="Display Order"
            type="number"
            value={formData.order}
            onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
            placeholder="0"
          />

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="is_active"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="w-5 h-5 rounded accent-gold"
            />
            <label htmlFor="is_active" className="text-sm font-medium" style={{ color: '#5E3A1C' }}>
              Active
            </label>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" onClick={() => setIsModalOpen(false)} variant="outline" fullWidth>
              Cancel
            </Button>
            <Button type="submit" variant="primary" fullWidth>
              {editingId ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Category"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Are you sure you want to delete this category? This action cannot be undone.
          </p>
          <div className="flex gap-3">
            <Button onClick={() => setDeleteConfirm(null)} variant="outline" fullWidth>
              Cancel
            </Button>
            <Button onClick={handleDelete} variant="danger" fullWidth>
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default MenuCategoriesNew;

