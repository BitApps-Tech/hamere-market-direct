/**
 * Gallery CRUD Page
 * Beautiful Hamere Market Themed
 */

import { useState } from 'react';
import { Plus, Search, Eye, EyeOff } from 'lucide-react';
import { toast } from 'sonner';
import {
  useGetGalleryQuery,
  useCreateGalleryItemMutation,
  useUpdateGalleryItemMutation,
  useDeleteGalleryItemMutation,
} from '@/api/apiSlice';
import Modal from '@/components/shared/Modal';
import Button from '@/components/shared/Button';
import Input from '@/components/shared/Input';

interface GalleryFormData {
  title: string;
  caption: string;
  image_id: number;
  is_active: boolean;
  order: number;
}

const GalleryNew = () => {
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [lightboxImage, setLightboxImage] = useState<any>(null);
  
  const [formData, setFormData] = useState<GalleryFormData>({
    title: '',
    caption: '',
    image_id: 0,
    is_active: true,
    order: 0,
  });

  const { data, isLoading } = useGetGalleryQuery({ search });
  const [createItem] = useCreateGalleryItemMutation();
  const [updateItem] = useUpdateGalleryItemMutation();
  const [deleteItem] = useDeleteGalleryItemMutation();

  const galleryItems = data?.data || [];

  const handleAdd = () => {
    setEditingId(null);
    setFormData({
      title: '',
      caption: '',
      image_id: 0,
      is_active: true,
      order: 0,
    });
    setIsModalOpen(true);
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    setFormData({
      title: item.title,
      caption: item.caption || '',
      image_id: item.image_id,
      is_active: item.is_active,
      order: item.order,
    });
    setIsModalOpen(true);
  };

  const handleToggleVisibility = async (id: number, currentStatus: boolean) => {
    try {
      await updateItem({ id, is_active: !currentStatus }).unwrap();
      toast.success(`Gallery item ${!currentStatus ? 'shown' : 'hidden'}`);
    } catch (error: any) {
      toast.error('Operation failed');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingId) {
        await updateItem({ id: editingId, ...formData }).unwrap();
        toast.success('Gallery item updated successfully!');
      } else {
        await createItem(formData).unwrap();
        toast.success('Gallery item added successfully!');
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
      toast.success('Gallery item deleted successfully!');
      setDeleteConfirm(null);
    } catch (error: any) {
      toast.error(error?.data?.message || 'Delete failed');
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 rounded w-64 animate-pulse" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-64 bg-gray-200 rounded-2xl animate-pulse" />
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
          Gallery
        </h1>
        <p className="text-gray-600">Manage your photo gallery</p>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search gallery..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gold/50 focus:border-gold transition-all"
          />
        </div>

        {/* Add Button */}
        <Button onClick={handleAdd} icon={Plus} variant="primary">
          Add Photo
        </Button>
      </div>

      {/* Gallery Grid */}
      {galleryItems.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-gold/20 p-12 text-center">
          <div className="text-6xl mb-4">🖼️</div>
          <h3 className="text-xl font-semibold text-brown mb-2">No gallery items yet</h3>
          <p className="text-gray-500 mb-6">Add your first photo to the gallery</p>
          <Button onClick={handleAdd} icon={Plus}>
            Add Photo
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {galleryItems.map((item: any) => (
            <div
              key={item.id}
              className="group relative bg-white rounded-2xl shadow-sm border border-gold/20 overflow-hidden hover:shadow-lg transition-all"
            >
              {/* Image */}
              <div
                className="relative h-48 bg-gray-100 cursor-pointer"
                onClick={() => setLightboxImage(item)}
              >
                {item.image ? (
                  <img
                    src={item.image.url}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-6xl">
                    📷
                  </div>
                )}
                
                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center">
                  <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    Click to view
                  </span>
                </div>

                {/* Visibility Toggle */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleVisibility(item.id, item.is_active);
                  }}
                  className="absolute top-3 left-3 p-2 rounded-lg bg-white/90 hover:bg-white transition-colors shadow-md"
                >
                  {item.is_active ? (
                    <Eye size={16} className="text-green-600" />
                  ) : (
                    <EyeOff size={16} className="text-gray-400" />
                  )}
                </button>
              </div>

              {/* Info */}
              <div className="p-4">
                <h4 className="font-semibold text-brown text-sm mb-1 truncate">
                  {item.title}
                </h4>
                {item.caption && (
                  <p className="text-xs text-gray-500 line-clamp-2">{item.caption}</p>
                )}

                {/* Actions */}
                <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
                  <Button onClick={() => handleEdit(item)} variant="outline" size="sm" fullWidth>
                    Edit
                  </Button>
                  <Button onClick={() => setDeleteConfirm(item.id)} variant="danger" size="sm" fullWidth>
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
        title={editingId ? 'Edit Gallery Item' : 'Add to Gallery'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g., Bakery Interior"
            required
          />

          <Input
            label="Caption"
            value={formData.caption}
            onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
            placeholder="Optional description"
            multiline
            rows={2}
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
              id="is_active_gallery"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="w-5 h-5 rounded accent-gold"
            />
            <label htmlFor="is_active_gallery" className="text-sm font-medium" style={{ color: '#5E3A1C' }}>
              Visible in Gallery
            </label>
          </div>

          <div className="flex gap-3 pt-4 border-t">
            <Button type="button" onClick={() => setIsModalOpen(false)} variant="outline" fullWidth>
              Cancel
            </Button>
            <Button type="submit" variant="primary" fullWidth>
              {editingId ? 'Update' : 'Add to Gallery'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div className="relative max-w-4xl w-full">
            <img
              src={lightboxImage.image.url}
              alt={lightboxImage.title}
              className="w-full h-auto rounded-lg"
            />
            {lightboxImage.caption && (
              <p className="text-white text-center mt-4">{lightboxImage.caption}</p>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Gallery Item"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Are you sure you want to remove this image from the gallery?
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

export default GalleryNew;

