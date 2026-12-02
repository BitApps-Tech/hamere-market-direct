/**
 * Specialties CRUD Page
 * Beautiful Hamere Market Themed
 */

import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { toast } from 'sonner';
import {
  useGetSpecialtiesQuery,
  useCreateSpecialtyMutation,
  useUpdateSpecialtyMutation,
  useDeleteSpecialtyMutation,
} from '@/api/apiSlice';
import Modal from '@/components/shared/Modal';
import Button from '@/components/shared/Button';
import Input from '@/components/shared/Input';

interface SpecialtyFormData {
  title: string;
  excerpt: string;
  description: string;
  image_id: number | null;
  is_active: boolean;
  order: number;
}

const SpecialtiesNew = () => {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  
  const [formData, setFormData] = useState<SpecialtyFormData>({
    title: '',
    excerpt: '',
    description: '',
    image_id: null,
    is_active: true,
    order: 0,
  });

  const { data, isLoading } = useGetSpecialtiesQuery({ search });
  const [createSpecialty] = useCreateSpecialtyMutation();
  const [updateSpecialty] = useUpdateSpecialtyMutation();
  const [deleteSpecialty] = useDeleteSpecialtyMutation();

  const specialties = data?.data || [];

  const handleAdd = () => {
    setEditingId(null);
    setFormData({
      title: '',
      excerpt: '',
      description: '',
      image_id: null,
      is_active: true,
      order: 0,
    });
    setIsModalOpen(true);
  };

  const handleEdit = (specialty: any) => {
    setEditingId(specialty.id);
    setFormData({
      title: specialty.title,
      excerpt: specialty.excerpt || '',
      description: specialty.description || '',
      image_id: specialty.image_id,
      is_active: specialty.is_active,
      order: specialty.order,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingId) {
        await updateSpecialty({ id: editingId, ...formData }).unwrap();
        toast.success('Specialty updated successfully!');
      } else {
        await createSpecialty(formData).unwrap();
        toast.success('Specialty created successfully!');
      }
      setIsModalOpen(false);
    } catch (error: any) {
      toast.error(error?.data?.message || 'Operation failed');
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    
    try {
      await deleteSpecialty(deleteConfirm).unwrap();
      toast.success('Specialty deleted successfully!');
      setDeleteConfirm(null);
    } catch (error: any) {
      toast.error(error?.data?.message || 'Delete failed');
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 rounded w-64 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-80 bg-gray-200 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2" style={{ color: '#5E3A1C' }}>
          Specialties
        </h1>
        <p className="text-gray-600">Manage your featured specialty items</p>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search specialties..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold transition-all"
          />
        </div>

        {/* Add Button */}
        <Button onClick={handleAdd} icon={Plus} variant="primary">
          Add Specialty
        </Button>
      </div>

      {/* Grid Display */}
      {specialties.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gold/20 p-12 text-center">
          <div className="text-6xl mb-4">⭐</div>
          <h3 className="text-xl font-semibold text-brown mb-2">No specialties yet</h3>
          <p className="text-gray-500 mb-6">Create your first specialty item</p>
          <Button onClick={handleAdd} icon={Plus}>
            Add Specialty
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {specialties.map((specialty: any) => (
            <div
              key={specialty.id}
              className="bg-white rounded-2xl shadow-sm border border-gold/20 overflow-hidden hover:shadow-md transition-all"
            >
              {/* Image */}
              <div className="relative h-48 bg-gray-100">
                {specialty.image ? (
                  <img
                    src={specialty.image.url}
                    alt={specialty.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-6xl">
                    📷
                  </div>
                )}
                {/* Status Badge */}
                <span
                  className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-semibold ${
                    specialty.is_active
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-500 text-white'
                  }`}
                >
                  {specialty.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>

              {/* Content */}
              <div className="p-6">
                <h3 className="text-lg font-bold mb-2" style={{ color: '#5E3A1C' }}>
                  {specialty.title}
                </h3>
                {specialty.excerpt && (
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {specialty.excerpt}
                  </p>
                )}

                {/* Actions */}
                <div className="flex gap-2 pt-4 border-t border-gray-100">
                  <Button
                    onClick={() => handleEdit(specialty)}
                    variant="outline"
                    size="sm"
                    fullWidth
                  >
                    Edit
                  </Button>
                  <Button
                    onClick={() => setDeleteConfirm(specialty.id)}
                    variant="danger"
                    size="sm"
                    fullWidth
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? 'Edit Specialty' : 'Add Specialty'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g., Custom Wedding Cakes"
            required
          />

          <Input
            label="Excerpt"
            value={formData.excerpt}
            onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
            placeholder="Short summary"
            multiline
            rows={2}
          />

          <Input
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Full description"
            multiline
            rows={4}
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
              id="is_active_specialty"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="w-5 h-5 rounded accent-gold"
            />
            <label htmlFor="is_active_specialty" className="text-sm font-medium" style={{ color: '#5E3A1C' }}>
              Active
            </label>
          </div>

          <div className="flex gap-3 pt-4 border-t">
            <Button type="button" onClick={() => setIsModalOpen(false)} variant="outline" fullWidth>
              Cancel
            </Button>
            <Button type="submit" variant="primary" fullWidth>
              {editingId ? 'Update Specialty' : 'Create Specialty'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Specialty"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Are you sure you want to delete this specialty? This action cannot be undone.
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

export default SpecialtiesNew;

