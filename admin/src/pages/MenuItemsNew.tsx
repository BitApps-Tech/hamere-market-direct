/**
 * Menu Items CRUD Page
 * Beautiful Hamere Market Themed
 */

import { useState } from 'react';
import { Plus, Search, DollarSign, Star } from 'lucide-react';
import { toast } from 'sonner';
import {
  useGetMenuItemsQuery,
  useCreateMenuItemMutation,
  useUpdateMenuItemMutation,
  useDeleteMenuItemMutation,
  useGetMenuCategoriesQuery,
} from '@/api/apiSlice';
import DataTable from '@/components/shared/DataTable';
import Modal from '@/components/shared/Modal';
import Button from '@/components/shared/Button';
import Input from '@/components/shared/Input';

interface MenuItemFormData {
  category_id: number;
  name: string;
  description: string;
  price: number;
  is_special: boolean;
  is_active: boolean;
  image_id: number | null;
  order: number;
}

const MenuItemsNew = () => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<number | ''>('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  
  const [formData, setFormData] = useState<MenuItemFormData>({
    category_id: 0,
    name: '',
    description: '',
    price: 0,
    is_special: false,
    is_active: true,
    image_id: null,
    order: 0,
  });

  const { data, isLoading } = useGetMenuItemsQuery({ search, category_id: categoryFilter || undefined });
  const { data: categoriesData } = useGetMenuCategoriesQuery({});
  const [createItem] = useCreateMenuItemMutation();
  const [updateItem] = useUpdateMenuItemMutation();
  const [deleteItem] = useDeleteMenuItemMutation();

  const items = data?.data || [];
  const categories = categoriesData?.data || [];

  const handleAdd = () => {
    setEditingId(null);
    setFormData({
      category_id: 0,
      name: '',
      description: '',
      price: 0,
      is_special: false,
      is_active: true,
      image_id: null,
      order: 0,
    });
    setIsModalOpen(true);
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    setFormData({
      category_id: item.category_id,
      name: item.name,
      description: item.description || '',
      price: item.price,
      is_special: item.is_special,
      is_active: item.is_active,
      image_id: item.image_id,
      order: item.order,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingId) {
        await updateItem({ id: editingId, ...formData }).unwrap();
        toast.success('Menu item updated successfully!');
      } else {
        await createItem(formData).unwrap();
        toast.success('Menu item created successfully!');
      }
      setIsModalOpen(false);
    } catch (error: any) {
      toast.error(error?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    
    try {
      await deleteItem(deleteConfirm).unwrap();
      toast.success('Menu item deleted successfully!');
      setDeleteConfirm(null);
    } catch (error: any) {
      toast.error(error?.data?.message || 'Delete failed');
    }
  };

  const columns = [
    {
      key: 'image',
      label: 'Image',
      render: (item: any) => (
        <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100">
          {item.image ? (
            <img
              src={item.image.thumb_url || item.image.url}
              alt={item.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              📷
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'name',
      label: 'Name',
      render: (item: any) => (
        <div>
          <div className="font-semibold text-brown flex items-center gap-2">
            {item.name}
            {item.is_special && (
              <Star size={14} className="text-amber-500 fill-amber-500" />
            )}
          </div>
          <div className="text-xs text-gray-500">{item.category?.name}</div>
        </div>
      ),
    },
    {
      key: 'description',
      label: 'Description',
      render: (item: any) => (
        <span className="text-gray-600 text-sm line-clamp-2">
          {item.description || '-'}
        </span>
      ),
    },
    {
      key: 'price',
      label: 'Price',
      render: (item: any) => (
        <span className="font-bold" style={{ color: '#C89F6A' }}>
          ${item.price.toFixed(2)}
        </span>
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
          Menu Items
        </h1>
        <p className="text-gray-600">Manage your menu items and products</p>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 flex-1 w-full">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search menu items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold transition-all"
            />
          </div>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value ? Number(e.target.value) : '')}
            className="px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold transition-all bg-white"
            style={{ color: '#5E3A1C' }}
          >
            <option value="">All Categories</option>
            {categories.map((cat: any) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Add Button */}
        <Button onClick={handleAdd} icon={Plus} variant="primary">
          Add Menu Item
        </Button>
      </div>

      {/* Data Table */}
      <DataTable
        data={items}
        columns={columns}
        onEdit={handleEdit}
        onDelete={(item) => setDeleteConfirm(item.id)}
        loading={isLoading}
      />

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? 'Edit Menu Item' : 'Add Menu Item'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Category Select */}
            <div className="space-y-1">
              <label className="block text-sm font-semibold" style={{ color: '#5E3A1C' }}>
                Category <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: Number(e.target.value) })}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold transition-all"
              >
                <option value="">Select category</option>
                {categories.map((cat: any) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Name */}
            <Input
              label="Item Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Chocolate Croissant"
              required
            />
          </div>

          {/* Description */}
          <Input
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Describe this menu item"
            multiline
            rows={3}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Price */}
            <Input
              label="Price"
              type="number"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
              placeholder="0.00"
              icon={<DollarSign size={18} />}
              required
            />

            {/* Order */}
            <Input
              label="Display Order"
              type="number"
              value={formData.order}
              onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
              placeholder="0"
            />
          </div>

          {/* Checkboxes */}
          <div className="flex gap-6">
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="is_special"
                checked={formData.is_special}
                onChange={(e) => setFormData({ ...formData, is_special: e.target.checked })}
                className="w-5 h-5 rounded accent-amber-500"
              />
              <label htmlFor="is_special" className="text-sm font-medium flex items-center gap-2" style={{ color: '#5E3A1C' }}>
                <Star size={16} className="text-amber-500" />
                Mark as Special
              </label>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="is_active_item"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                className="w-5 h-5 rounded accent-gold"
              />
              <label htmlFor="is_active_item" className="text-sm font-medium" style={{ color: '#5E3A1C' }}>
                Active
              </label>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t">
            <Button type="button" onClick={() => setIsModalOpen(false)} variant="outline" fullWidth>
              Cancel
            </Button>
            <Button type="submit" variant="primary" fullWidth>
              {editingId ? 'Update Item' : 'Create Item'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Menu Item"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Are you sure you want to delete this menu item? This action cannot be undone.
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

export default MenuItemsNew;

