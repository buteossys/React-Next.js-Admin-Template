import React, { useState, useEffect } from 'react';
import { CategoryModel } from '../types/models'; 

interface CategoryEditFormProps {
  initialData: CategoryModel | null;
  allCategories: CategoryModel[]; // Need all categories to populate the parent selection dropdown
  onSave: (data: CategoryModel) => void;
}

// Helper to initialize form state
const getInitialState = (data: CategoryModel | null): CategoryModel => {
    if (data) return data;
    return {
        name: '',
        slug: '',
        description: '',
        parent_id: null,
        created_at: new Date().toISOString(),
    } as CategoryModel; 
};

const CategoryEditForm: React.FC<CategoryEditFormProps> = ({ initialData, allCategories, onSave }) => {
  const [formData, setFormData] = useState<CategoryModel>(getInitialState(initialData));

  useEffect(() => {
    setFormData(getInitialState(initialData));
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Auto-generate slug from name if the slug field is currently empty
    if (name === 'name' && !formData.slug) {
        setFormData(prev => ({
            ...prev,
            name: value,
            slug: value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-*|-*$/g, '')
        }));
    } else {
        setFormData(prev => ({
            ...prev,
            [name]: name === 'parent_id' && value === '' ? null : value,
        }));
    }
  };
  
  // Exclude the current category from the parent list to prevent circular dependency
  const parentOptions = allCategories.filter(cat => cat.id !== formData.id);

  return (
    <div className="bg-blue-50 p-6 rounded-lg">
    <form id="category-edit-form" onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="space-y-4">
      <h4 className="text-lg font-bold border-b pb-2 mb-4">Core Details</h4>
      
      {/* Name and Slug */}
      <div className="flex gap-4">
        <div className="w-1/2">
            <label className="block text-sm font-medium text-gray-700">Category Name<span className="text-red-500">*</span></label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-sm p-2 border bg-white text-gray-900" />
        </div>
        <div className="w-1/2">
            <label className="block text-sm font-medium text-gray-700">Slug (URL Path)<span className="text-red-500">*</span></label>
            <input type="text" name="slug" value={formData.slug} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-sm p-2 border bg-white text-gray-900" />
        </div>
      </div>

      {/* Parent ID */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Parent Category</label>
        <select 
            name="parent_id" 
            value={formData.parent_id || ''} 
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-sm p-2 border bg-white text-gray-900"
        >
            <option value="">-- No Parent (Top Level) --</option>
            {parentOptions.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
        </select>
        <p className='text-xs text-gray-500 mt-1'>Categories listed here cannot be their own parent.</p>
      </div>

      {/* Description */}
      <div>
          <label className="block text-sm font-medium text-gray-700">Description<span className="text-red-500">*</span></label>
          <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              required
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-sm p-2 border bg-white text-gray-900"
          />
      </div>
      
      {/* Image URL (Simple input) */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Image URL</label>
        <input type="text" name="image_url" value={formData.image_url || ''} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-sm p-2 border bg-white text-gray-900" />
      </div>
      
    </form>
    </div>
  );
};

export default CategoryEditForm;