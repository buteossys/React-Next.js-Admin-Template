import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ProductModel, ImageModel, CategoryModel, ProductType, ServiceBillingType } from '../types/models'; 
import { useEditPanel } from './AdminLayout';
import { ApiHelper } from '../utils/apiHelper';
import { 
  convertWeightToImperial, 
  convertWeightFromImperial,
  convertDimensionsToImperial,
  convertDimensionsFromImperial
} from '../utils/unitConversions';

interface ProductEditFormProps {
  initialData: ProductModel | null;
  onSave: (data: ProductModel) => void;
  mode: 'create' | 'edit';
  onDelete?: (id: string) => void;
}

// Helper to initialize form state from the selected record
const getInitialState = (data: ProductModel | null): ProductModel => {
    if (data) return {
        ...data,
        dimensions: data.dimensions || {},
        package_dimensions: data.package_dimensions || {},
        materials: data.materials || [],
        metadata: data.metadata || {},
        options: data.options || {},
        available_colors: data.available_colors || [],
        available_sizes: data.available_sizes || [],
        search_keywords: data.search_keywords || [],
        upsell_product_ids: data.upsell_product_ids || [],
        cross_sell_product_ids: data.cross_sell_product_ids || [],
        related_product_ids: data.related_product_ids || [],
        bundle_components: data.bundle_components || [],
        is_active: data.is_active !== undefined ? data.is_active : true,
        is_bundle: data.is_bundle || false
    };
    // Base structure for a new product (leave created_at and modified_at as empty strings)
    return {
        name: '',
        description: '',
        price: 0,
        images: [],
        category: '',
        subcategory: '',
        product_type: 'physical',
        digital_product_access_url: undefined,
        service_billing_type: undefined,
        stock: 0,
        dimensions: {},
        package_dimensions: {},
        materials: [],
        metadata: {},
        options: {},
        available_colors: [],
        available_sizes: [],
        search_keywords: [],
        upsell_product_ids: [],
        cross_sell_product_ids: [],
        related_product_ids: [],
        bundle_components: [],
        created_at: '',
        modified_at: '',
        item_number: '',
        sku: '',
        weight: undefined,
        manufacturer: '',
        is_active: true,
        is_bundle: false
    };
};

const ProductEditForm: React.FC<ProductEditFormProps> = ({ initialData, onSave, mode, onDelete }) => {
  const [formData, setFormData] = useState<ProductModel>(getInitialState(initialData));
  const [categories, setCategories] = useState<CategoryModel[]>([]);
  const [catLoading, setCatLoading] = useState<boolean>(false);
  const [catError, setCatError] = useState<string | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [categoryInputMode, setCategoryInputMode] = useState<'existing' | 'new'>('existing');
  const [subcategoryInputMode, setSubcategoryInputMode] = useState<'existing' | 'new'>('existing');
  const [unitSystem, setUnitSystem] = useState<'metric' | 'imperial'>('imperial');
  const userSelectedNewCategory = useRef<boolean>(false);
  // Store original File objects for upload (maps blob URL to File)
  const fileMapRef = useRef<Map<string, File>>(new Map());

  // Sync state when a different product is selected (initialData changes)
  useEffect(() => {
    // Clean up blob URLs from previous product
    formData.images.forEach(img => {
      const url = typeof img === 'string' ? img : img.image_url;
      if (url.startsWith('blob:')) {
        URL.revokeObjectURL(url);
        fileMapRef.current.delete(url);
      }
    });
    
    const newFormData = getInitialState(initialData);
    
    // Convert weight and dimensions from imperial (database) to selected unit system for display
    if (newFormData.product_type === 'physical') {
      if (newFormData.weight !== undefined) {
        newFormData.weight = convertWeightFromImperial(newFormData.weight, unitSystem);
      }
      if (newFormData.dimensions) {
        newFormData.dimensions = convertDimensionsFromImperial(newFormData.dimensions, unitSystem);
      }
      if (newFormData.package_dimensions) {
        newFormData.package_dimensions = convertDimensionsFromImperial(newFormData.package_dimensions, unitSystem);
      }
    }
    
    setFormData(newFormData);
    userSelectedNewCategory.current = false; // Reset when switching products
  }, [initialData, unitSystem]);

  // Cleanup blob URLs on unmount
  useEffect(() => {
    return () => {
      // Clean up all blob URLs when component unmounts
      // Use fileMapRef keys to find all blob URLs
      fileMapRef.current.forEach((file, blobUrl) => {
        URL.revokeObjectURL(blobUrl);
      });
      fileMapRef.current.clear();
    };
  }, []);

  // Fetch categories for current project
  useEffect(() => {
    let isMounted = true;
    const fetchCategories = async () => {
      try {
        setCatLoading(true);
        setCatError(null);
        const res = await ApiHelper.getCategories();
        if (!isMounted) return;
        if (res.success && res.data) {
          // Ensure array of CategoryModel
          setCategories(res.data as unknown as CategoryModel[]);
        } else {
          setCategories([]);
          setCatError(res.message || 'Failed to load categories');
        }
      } catch (e: any) {
        if (!isMounted) return;
        setCatError(e?.message || 'Failed to load categories');
        setCategories([]);
      } finally {
        if (isMounted) setCatLoading(false);
      }
    };
    fetchCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  // Derive top-level categories and subcategories for current selection
  const topLevelCategories = useMemo(() => {
    return (categories || []).filter(c => !c.parent_id);
  }, [categories]);

  const subcategoriesForSelected = useMemo(() => {
    if (!selectedCategoryId) return [];
    return (categories || []).filter(c => c.parent_id === selectedCategoryId);
  }, [categories, selectedCategoryId]);

  // Initialize selectedCategoryId/categoryInputMode from formData on load
  // Only runs when categories are first loaded or when initialData changes (different product selected)
  useEffect(() => {
    // Don't override user's explicit "new category" selection
    if (userSelectedNewCategory.current) {
      return;
    }
    
    if (!formData?.category) {
      setSelectedCategoryId(null);
      setCategoryInputMode('existing');
      return;
    }
    // Try to find a category by name to select
    const match = categories.find(c => (c.name || '').toLowerCase() === formData.category.toLowerCase() && !c.parent_id);
    if (match) {
      setSelectedCategoryId(match.id || null);
      setCategoryInputMode('existing');
    } else if (formData.category.trim()) {
      // Not found in existing categories but has a value -> treat as "new"
      setSelectedCategoryId(null);
      setCategoryInputMode('new');
    }
  }, [categories, initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    // Convert numeric inputs to number type
    let finalValue: string | number = value;
    if (type === 'number') {
        finalValue = parseFloat(value);
        if (isNaN(finalValue)) finalValue = 0;
    }

    setFormData(prev => ({
      ...prev,
      [name]: finalValue,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Upload any blob URLs to Firebase Storage first
    // Map original image objects to their uploaded URLs
    const imageUploadMap = new Map<string | ImageModel, string>();
    
    for (const imageItem of formData.images) {
      const imageUrl = typeof imageItem === 'string' ? imageItem : imageItem.image_url;
      if (imageUrl.startsWith('blob:')) {
        try {
          // Try to get the original File object from our map first (more reliable on mobile)
          let file: File | null = fileMapRef.current.get(imageUrl) || null;
          
          if (!file) {
            // Fallback: try to fetch blob URL and convert to File (for backwards compatibility)
            try {
              const response = await fetch(imageUrl);
              const blob = await response.blob();
              // Try to get filename from the image item if available
              const filename = typeof imageItem === 'object' && imageItem.image_metadata?.filename 
                ? imageItem.image_metadata.filename 
                : 'image.jpg';
              file = new File([blob], filename, { type: blob.type });
            } catch (fetchError) {
              console.error('Error fetching blob URL:', fetchError);
              // Skip this image if we can't get the file
              continue;
            }
          }
          
          if (file) {
            // Use ApiHelper to upload image
            const { ApiHelper } = await import('../utils/apiHelper');
            const uploadResponse = await ApiHelper.uploadImage(file);
            
            if (uploadResponse.success && uploadResponse.data) {
              imageUploadMap.set(imageItem, uploadResponse.data.url);
              // Clean up blob URL after successful upload
              URL.revokeObjectURL(imageUrl);
              fileMapRef.current.delete(imageUrl);
            } else {
              console.error('Failed to upload image:', uploadResponse.message);
              imageUploadMap.set(imageItem, imageUrl); // Keep original if upload fails
            }
          }
        } catch (error) {
          console.error('Error uploading image:', error);
          imageUploadMap.set(imageItem, imageUrl); // Keep original if upload fails
        }
      } else {
        imageUploadMap.set(imageItem, imageUrl); // Already a proper URL
      }
    }
    
    // Remove fields that should be auto-generated by the backend and clean undefined values
    const { created_at, modified_at, ...rawData } = formData;
    // Ensure required fields are present and valid
    const payload = {
      ...(rawData.id && { id: rawData.id }), // Keep id for updates
      name: rawData.name?.trim() || '',
      description: rawData.description?.trim() || '',
      price: typeof rawData.price === 'number' ? rawData.price : 0,
      images: formData.images
        .filter((img) => {
          // Filter out any images that failed to upload (still blob URLs)
          const uploadedUrl = imageUploadMap.get(img);
          return uploadedUrl && !uploadedUrl.startsWith('blob:');
        })
        .map((img, index) => {
          // Get the uploaded URL from the map
          const finalUrl = imageUploadMap.get(img) || (typeof img === 'string' ? img : img.image_url);
          
          // Preserve existing image data if it's an ImageModel object
          const existingImg = typeof img === 'string' ? null : img;
          return {
            image_url: finalUrl,
            image_priority: existingImg?.image_priority ?? index,
            product_item_number: existingImg?.product_item_number ?? rawData.item_number,
            tag: existingImg?.tag,
            image_metadata: existingImg?.image_metadata,
            image_size: existingImg?.image_size
          };
        }),
      category: rawData.category?.trim() || '',
        subcategory: rawData.subcategory?.trim() || undefined,
      product_type: rawData.product_type || 'physical',
      digital_product_access_url: rawData.digital_product_access_url || undefined,
      service_billing_type: rawData.service_billing_type || undefined,
      stock: typeof rawData.stock === 'number' ? Math.max(0, Math.floor(rawData.stock)) : 0,
      // Optional fields
      item_number: rawData.item_number,
      sku: rawData.sku,
      // image_metadata is on ImageModel, not ProductModel
      metadata: rawData.metadata,
      // Convert dimensions and weight to imperial before saving (database stores in imperial)
      dimensions: rawData.product_type === 'digital' ? undefined : convertDimensionsToImperial(rawData.dimensions, unitSystem),
      weight: rawData.product_type === 'digital' ? undefined : convertWeightToImperial(rawData.weight, unitSystem),
      package_dimensions: rawData.product_type === 'digital' ? undefined : convertDimensionsToImperial(rawData.package_dimensions, unitSystem),
      materials: rawData.materials,
      manufacturer: rawData.manufacturer,
      // Product status
      is_active: rawData.is_active !== undefined ? rawData.is_active : true,
      // Denormalized fields
      options: rawData.options,
      available_colors: rawData.available_colors,
      available_sizes: rawData.available_sizes,
      search_keywords: rawData.search_keywords,
      // Merchandising
      upsell_product_ids: rawData.upsell_product_ids,
      cross_sell_product_ids: rawData.cross_sell_product_ids,
      related_product_ids: rawData.related_product_ids,
      // Bundles
      is_bundle: rawData.is_bundle || false,
      bundle_components: rawData.bundle_components
    };
    // Remove undefined optional fields (fix TS lint error)
    Object.keys(payload).forEach(key => {
      if ((payload as any)[key] === undefined) delete (payload as any)[key];
    });
    console.log('Submitting product payload:', payload); // <-- Debug log
    onSave(payload as unknown as ProductModel);
  };
  
  const handleDelete = () => {
    if (mode === 'edit' && formData.id && onDelete) {
      onDelete(formData.id);
    }
  };

  // Basic input field component - moved outside to prevent recreation
  const renderFormInput = (label: string, name: keyof ProductModel, type: string = 'text', required: boolean = false) => (
    <div className="mb-4" key={name as string}>
        <label className="block text-sm font-medium text-gray-700">{label}{required && <span className="text-red-500">*</span>}</label>
        <input
            type={type}
            name={name as string}
            value={(formData[name] as string | number | undefined) || ''}
            onChange={handleChange}
            required={required}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border bg-white text-gray-900"
        />
    </div>
  );

  // Store previous unit system to detect changes
  const prevUnitSystemRef = useRef<'metric' | 'imperial'>(unitSystem);
  
  // Convert displayed values when unit system changes (but not on initial load)
  useEffect(() => {
    if (formData.product_type === 'physical' && prevUnitSystemRef.current !== unitSystem) {
      const oldUnit = prevUnitSystemRef.current;
      setFormData(prev => {
        const updated = { ...prev };
        if (prev.weight !== undefined && prev.weight !== null) {
          // Convert from old unit to imperial, then to new unit
          const imperialWeight = convertWeightToImperial(prev.weight, oldUnit);
          updated.weight = convertWeightFromImperial(imperialWeight, unitSystem);
        }
        if (prev.dimensions) {
          const imperialDims = convertDimensionsToImperial(prev.dimensions, oldUnit);
          updated.dimensions = convertDimensionsFromImperial(imperialDims, unitSystem);
        }
        if (prev.package_dimensions) {
          const imperialPkgDims = convertDimensionsToImperial(prev.package_dimensions, oldUnit);
          updated.package_dimensions = convertDimensionsFromImperial(imperialPkgDims, unitSystem);
        }
        return updated;
      });
      prevUnitSystemRef.current = unitSystem;
    }
  }, [unitSystem, formData.product_type]);

  const isPhysical = formData.product_type === 'physical' || !formData.product_type;
  const isDigital = formData.product_type === 'digital';
  const isService = formData.product_type === 'service';

  return (
    <div className="bg-blue-50 p-3 sm:p-6 rounded-lg overflow-x-hidden">
    <form id="product-edit-form" onSubmit={handleSubmit} className="space-y-4 max-w-full">
      {/* Product Type Selector */}
      <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-white rounded-lg border border-gray-200">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Product Type<span className="text-red-500">*</span>
        </label>
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="product_type"
              value="physical"
              checked={isPhysical}
              onChange={(e) => {
                setFormData(prev => ({
                  ...prev,
                  product_type: 'physical',
                  digital_product_access_url: undefined
                }));
              }}
              className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
            />
            <span className="text-sm text-gray-700">Physical Product</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="product_type"
              value="digital"
              checked={isDigital}
              onChange={(e) => {
                setFormData(prev => ({
                  ...prev,
                  product_type: 'digital',
                  weight: undefined,
                  dimensions: undefined,
                  package_dimensions: undefined
                }));
              }}
              className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
            />
            <span className="text-sm text-gray-700">Digital Product</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="product_type"
              value="service"
              checked={isService}
              onChange={(e) => {
                setFormData(prev => ({
                  ...prev,
                  product_type: 'service',
                  weight: undefined,
                  dimensions: undefined,
                  package_dimensions: undefined,
                  digital_product_access_url: undefined
                }));
              }}
              className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
            />
            <span className="text-sm text-gray-700">Service</span>
          </label>
        </div>
      </div>

      <h4 className="text-base sm:text-lg font-bold border-b pb-2 mb-3 sm:mb-4">Core Information</h4>
      
      {/* Digital Product Access URL (only for digital products) */}
      {isDigital && (
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">
            Digital Product Access URL<span className="text-red-500">*</span>
          </label>
          <input
            type="url"
            name="digital_product_access_url"
            value={formData.digital_product_access_url || ''}
            onChange={handleChange}
            placeholder="https://example.com/download/product.zip or /storage/products/file.pdf"
            required={isDigital}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border bg-white text-gray-900"
          />
          <p className="text-xs text-gray-500 mt-1">URL or path where customers can access/download the digital product</p>
        </div>
      )}

      {/* Service Billing Type (only for service products) */}
      {isService && (
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Service Billing Type<span className="text-red-500">*</span>
          </label>
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="service_billing_type"
                value="one_time"
                checked={formData.service_billing_type === 'one_time'}
                onChange={(e) => {
                  setFormData(prev => ({
                    ...prev,
                    service_billing_type: 'one_time'
                  }));
                }}
                className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-sm text-gray-700">One-Time Payment</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="service_billing_type"
                value="recurring"
                checked={formData.service_billing_type === 'recurring'}
                onChange={(e) => {
                  setFormData(prev => ({
                    ...prev,
                    service_billing_type: 'recurring'
                  }));
                }}
                className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-sm text-gray-700">Recurring Payment</span>
            </label>
          </div>
          <p className="text-xs text-gray-500 mt-1">Select whether this service is billed once or on a recurring basis</p>
        </div>
      )}
      
      {/* Name and Price */}
      <div className="flex flex-col sm:flex-row gap-4">
        {renderFormInput("Product Name", "name", "text", true)}
        {renderFormInput("Price ($)", "price", "number", true)}
      </div>

      {/* Item Number and SKU */}
      <div className="flex flex-col sm:flex-row gap-4">
        {renderFormInput("Item Number", "item_number")}
        {renderFormInput("SKU", "sku")}
      </div>

      {/* Description */}
      <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">Description<span className="text-red-500">*</span></label>
          <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              required
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
          />
      </div>

      <h4 className="text-base sm:text-lg font-bold border-b pb-2 mb-3 sm:mb-4">Inventory & Categorization</h4>
      
      {/* Category and Stock */}
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Category selector */}
        <div className="mb-4 flex-1 w-full sm:w-auto">
          <label className="block text-sm font-medium text-gray-700">
            Category<span className="text-red-500">*</span>
          </label>
          {/* If no categories, fall back to new category input */}
          {(!topLevelCategories || topLevelCategories.length === 0) ? (
            <input
              type="text"
              name="category"
              value={formData.category || ''}
              onChange={handleChange}
              required
              placeholder="Enter new category"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border bg-white text-gray-900"
            />
          ) : (
            <>
              <select
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border bg-white text-gray-900"
                value={
                  categoryInputMode === 'new'
                    ? '__new__'
                    : (selectedCategoryId || '')
                }
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '__new__') {
                    userSelectedNewCategory.current = true;
                    setCategoryInputMode('new');
                    setSelectedCategoryId(null);
                    // Clear category for manual entry
                    setFormData(prev => ({ ...prev, category: '', subcategory: '' }));
                  } else {
                    userSelectedNewCategory.current = false;
                    setCategoryInputMode('existing');
                    setSelectedCategoryId(val || null);
                    // Set category name from selected option
                    const selected = topLevelCategories.find(c => (c.id || '') === val);
                    setFormData(prev => ({
                      ...prev,
                      category: selected?.name || '',
                      // Reset subcategory if it doesn't belong to this category
                      subcategory: ''
                    }));
                    setSubcategoryInputMode('existing'); // Reset subcategory mode when category changes
                  }
                }}
              >
                <option value="__new__">New category</option>
                {topLevelCategories.map(cat => (
                  <option key={cat.id || cat.name} value={cat.id || ''}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {categoryInputMode === 'new' && (
                <div className="mt-2">
                  <input
                    type="text"
                    name="category"
                    value={formData.category || ''}
                    onChange={handleChange}
                    required
                    placeholder="Enter new category name"
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border bg-white text-gray-900"
                    autoFocus
                  />
                  <p className="text-xs text-gray-500 mt-1">Type the name of your new category</p>
                </div>
              )}
            </>
          )}
          {catLoading && <p className="text-xs text-gray-500 mt-1">Loading categories...</p>}
          {catError && <p className="text-xs text-red-600 mt-1">{catError}</p>}
        </div>

        {/* Subcategory selector (enabled only when category is selected from existing or a new category is entered) */}
        <div className="mb-4 flex-1 w-full sm:w-auto">
          <label className="block text-sm font-medium text-gray-700">Subcategory</label>
          {/* If new category is selected, always show text input for subcategory */}
          {categoryInputMode === 'new' ? (
            <input
              type="text"
              name="subcategory"
              value={formData.subcategory || ''}
              onChange={handleChange}
              placeholder="Enter subcategory (optional)"
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border bg-white text-gray-900"
            />
          ) : categoryInputMode === 'existing' && selectedCategoryId ? (
            <>
              <select
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border bg-white text-gray-900"
                value={subcategoryInputMode === 'new' ? '__new__' : (formData.subcategory || '')}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '__new__') {
                    setSubcategoryInputMode('new');
                    setFormData(prev => ({ ...prev, subcategory: '' }));
                  } else {
                    setSubcategoryInputMode('existing');
                    setFormData(prev => ({ ...prev, subcategory: val || '' }));
                  }
                }}
              >
                <option value="">-- None --</option>
                <option value="__new__">New subcategory</option>
                {subcategoriesForSelected.map(sc => (
                  <option key={sc.id || sc.name} value={sc.name}>
                    {sc.name}
                  </option>
                ))}
              </select>
              {subcategoryInputMode === 'new' && (
                <div className="mt-2">
                  <input
                    type="text"
                    name="subcategory"
                    value={formData.subcategory || ''}
                    onChange={handleChange}
                    placeholder="Enter new subcategory name"
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border bg-white text-gray-900"
                    autoFocus
                  />
                  <p className="text-xs text-gray-500 mt-1">Type the name of your new subcategory</p>
                </div>
              )}
            </>
          ) : (
            <input
              type="text"
              name="subcategory"
              value={formData.subcategory || ''}
              onChange={handleChange}
              placeholder="Select a category first"
              disabled
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border bg-gray-100 text-gray-500 cursor-not-allowed"
            />
          )}
        </div>

        {renderFormInput("Stock Quantity", "stock", "number", true)}
      </div>
      
      {/* Active Status */}
      <div className="mb-4">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            name="is_active"
            checked={formData.is_active !== undefined ? formData.is_active : true}
            onChange={(e) => {
              setFormData(prev => ({ ...prev, is_active: e.target.checked }));
            }}
            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span className="text-sm font-medium text-gray-700">Product is Active</span>
        </label>
        <p className="text-xs text-gray-500 mt-1">Inactive products won't be visible to customers</p>
      </div>
      
      {/* Search Keywords */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700">Search Keywords</label>
        <input
          type="text"
          placeholder="Enter keywords separated by commas (e.g., summer, beach, vacation)"
          value={formData.search_keywords?.join(', ') || ''}
          onChange={(e) => {
            setFormData(prev => ({
              ...prev,
              search_keywords: e.target.value ? e.target.value.split(',').map(s => s.trim()).filter(s => s.length > 0) : []
            }));
          }}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
        />
        <p className="text-xs text-gray-500 mt-1">Keywords help customers find this product in search</p>
      </div>
      
      {/* Weight and Manufacturer (only for physical products) */}
      {isPhysical && (
        <>
          <div className="mb-4 p-3 bg-white rounded border border-gray-200">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-2">
              <label className="block text-sm font-medium text-gray-700">Measurement Units</label>
              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setUnitSystem('imperial')}
                  className={`px-3 py-1 text-sm rounded ${
                    unitSystem === 'imperial'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Imperial (lb, in)
                </button>
                <button
                  type="button"
                  onClick={() => setUnitSystem('metric')}
                  className={`px-3 py-1 text-sm rounded ${
                    unitSystem === 'metric'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Metric (kg, cm)
                </button>
              </div>
            </div>
            <p className="text-xs text-gray-500">Values will be converted to imperial before saving</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="mb-4 flex-1 w-full sm:w-auto">
              <label className="block text-sm font-medium text-gray-700">
                Weight ({unitSystem === 'metric' ? 'kg' : 'lb'})
              </label>
              <input
                type="number"
                name="weight"
                value={formData.weight || ''}
                onChange={handleChange}
                step="0.01"
                placeholder={`Enter weight in ${unitSystem === 'metric' ? 'kilograms' : 'pounds'}`}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border bg-white text-gray-900"
              />
            </div>
            <div className="mb-4 flex-1 w-full sm:w-auto">
              <label className="block text-sm font-medium text-gray-700">Manufacturer</label>
              <input
                type="text"
                name="manufacturer"
                value={(formData.manufacturer as string | undefined) || ''}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border bg-white text-gray-900"
              />
            </div>
          </div>
        </>
      )}
      
      {/* Materials */}
      <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">Materials</label>
          <input
              type="text"
              placeholder="Enter materials separated by commas (e.g., Cotton, Polyester)"
              value={formData.materials?.join(', ') || ''}
              onChange={(e) => {
                  setFormData(prev => ({
                      ...prev,
                      materials: e.target.value ? e.target.value.split(',').map(s => s.trim()).filter(s => s.length > 0) : undefined
                  }));
              }}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
          />
      </div>
      
      {/* Dimensions & Packaging (only for physical products) */}
      {isPhysical && (
        <>
          <h4 className="text-base sm:text-lg font-bold border-b pb-2 mb-3 sm:mb-4">Dimensions & Packaging</h4>
          
          {/* Dimensions */}
          <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Dimensions ({unitSystem === 'metric' ? 'cm' : 'in'})
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                      type="number"
                      placeholder={`Length (${unitSystem === 'metric' ? 'cm' : 'in'})`}
                      value={formData.dimensions?.length || ''}
                      onChange={(e) => {
                          setFormData(prev => ({
                              ...prev,
                              dimensions: {
                                  ...prev.dimensions,
                                  length: e.target.value ? parseFloat(e.target.value) : undefined
                              }
                          }));
                      }}
                      step="0.01"
                      className="p-2 border rounded text-sm w-full"
                  />
                  <input
                      type="number"
                      placeholder={`Width (${unitSystem === 'metric' ? 'cm' : 'in'})`}
                      value={formData.dimensions?.width || ''}
                      onChange={(e) => {
                          setFormData(prev => ({
                              ...prev,
                              dimensions: {
                                  ...prev.dimensions,
                                  width: e.target.value ? parseFloat(e.target.value) : undefined
                              }
                          }));
                      }}
                      step="0.01"
                      className="p-2 border rounded text-sm w-full"
                  />
                  <input
                      type="number"
                      placeholder={`Height (${unitSystem === 'metric' ? 'cm' : 'in'})`}
                      value={formData.dimensions?.height || ''}
                      onChange={(e) => {
                          setFormData(prev => ({
                              ...prev,
                              dimensions: {
                                  ...prev.dimensions,
                                  height: e.target.value ? parseFloat(e.target.value) : undefined
                              }
                          }));
                      }}
                      step="0.01"
                      className="p-2 border rounded text-sm w-full"
                  />
              </div>
              <p className="text-xs text-gray-500 mt-1">Length × Width × Height ({unitSystem === 'metric' ? 'centimeters' : 'inches'})</p>
          </div>
          
          {/* Package Dimensions */}
          <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Package Dimensions ({unitSystem === 'metric' ? 'cm' : 'in'})
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                      type="number"
                      placeholder={`Length (${unitSystem === 'metric' ? 'cm' : 'in'})`}
                      value={formData.package_dimensions?.length || ''}
                      onChange={(e) => {
                          setFormData(prev => ({
                              ...prev,
                              package_dimensions: {
                                  ...prev.package_dimensions,
                                  length: e.target.value ? parseFloat(e.target.value) : undefined
                              }
                          }));
                      }}
                      step="0.01"
                      className="p-2 border rounded text-sm w-full"
                  />
                  <input
                      type="number"
                      placeholder={`Width (${unitSystem === 'metric' ? 'cm' : 'in'})`}
                      value={formData.package_dimensions?.width || ''}
                      onChange={(e) => {
                          setFormData(prev => ({
                              ...prev,
                              package_dimensions: {
                                  ...prev.package_dimensions,
                                  width: e.target.value ? parseFloat(e.target.value) : undefined
                              }
                          }));
                      }}
                      step="0.01"
                      className="p-2 border rounded text-sm w-full"
                  />
                  <input
                      type="number"
                      placeholder={`Height (${unitSystem === 'metric' ? 'cm' : 'in'})`}
                      value={formData.package_dimensions?.height || ''}
                      onChange={(e) => {
                          setFormData(prev => ({
                              ...prev,
                              package_dimensions: {
                                  ...prev.package_dimensions,
                                  height: e.target.value ? parseFloat(e.target.value) : undefined
                              }
                          }));
                      }}
                      step="0.01"
                      className="p-2 border rounded text-sm w-full"
                  />
              </div>
              <p className="text-xs text-gray-500 mt-1">Shipping package dimensions ({unitSystem === 'metric' ? 'centimeters' : 'inches'})</p>
          </div>
        </>
      )}
      
      <h4 className="text-base sm:text-lg font-bold border-b pb-2 mb-3 sm:mb-4">Product Options & Variants</h4>
      
      {/* Available Colors */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700">Available Colors</label>
        <input
          type="text"
          placeholder="Enter colors separated by commas (e.g., Red, Blue, Green)"
          value={formData.available_colors?.join(', ') || ''}
          onChange={(e) => {
            setFormData(prev => ({
              ...prev,
              available_colors: e.target.value ? e.target.value.split(',').map(s => s.trim()).filter(s => s.length > 0) : []
            }));
          }}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
        />
        <p className="text-xs text-gray-500 mt-1">List of available colors for this product</p>
      </div>
      
      {/* Available Sizes */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700">Available Sizes</label>
        <input
          type="text"
          placeholder="Enter sizes separated by commas (e.g., S, M, L, XL)"
          value={formData.available_sizes?.join(', ') || ''}
          onChange={(e) => {
            setFormData(prev => ({
              ...prev,
              available_sizes: e.target.value ? e.target.value.split(',').map(s => s.trim()).filter(s => s.length > 0) : []
            }));
          }}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
        />
        <p className="text-xs text-gray-500 mt-1">List of available sizes for this product</p>
      </div>
      
      {/* Options (Advanced - JSON format) */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700">Product Options (Advanced - JSON)</label>
        <textarea
          placeholder='{"Size": ["S", "M", "L"], "Color": ["Red", "Blue"]}'
          value={formData.options ? JSON.stringify(formData.options, null, 2) : ''}
          onChange={(e) => {
            try {
              const parsed = e.target.value ? JSON.parse(e.target.value) : {};
              setFormData(prev => ({ ...prev, options: parsed }));
            } catch {
              // Invalid JSON, don't update
            }
          }}
          rows={3}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border font-mono text-xs"
        />
        <p className="text-xs text-gray-500 mt-1">Product options/variants in JSON format. Usually auto-generated from variants.</p>
      </div>
      
      <h4 className="text-base sm:text-lg font-bold border-b pb-2 mb-3 sm:mb-4">Merchandising</h4>
      
      {/* Upsell Products */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700">Upsell Product IDs</label>
        <input
          type="text"
          placeholder="Enter product IDs separated by commas"
          value={formData.upsell_product_ids?.join(', ') || ''}
          onChange={(e) => {
            setFormData(prev => ({
              ...prev,
              upsell_product_ids: e.target.value ? e.target.value.split(',').map(s => s.trim()).filter(s => s.length > 0) : []
            }));
          }}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
        />
        <p className="text-xs text-gray-500 mt-1">Product IDs to suggest as upgrades (e.g., premium versions)</p>
      </div>
      
      {/* Cross-sell Products */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700">Cross-sell Product IDs</label>
        <input
          type="text"
          placeholder="Enter product IDs separated by commas"
          value={formData.cross_sell_product_ids?.join(', ') || ''}
          onChange={(e) => {
            setFormData(prev => ({
              ...prev,
              cross_sell_product_ids: e.target.value ? e.target.value.split(',').map(s => s.trim()).filter(s => s.length > 0) : []
            }));
          }}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
        />
        <p className="text-xs text-gray-500 mt-1">Product IDs to suggest as complementary items</p>
      </div>
      
      {/* Related Products */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700">Related Product IDs</label>
        <input
          type="text"
          placeholder="Enter product IDs separated by commas"
          value={formData.related_product_ids?.join(', ') || ''}
          onChange={(e) => {
            setFormData(prev => ({
              ...prev,
              related_product_ids: e.target.value ? e.target.value.split(',').map(s => s.trim()).filter(s => s.length > 0) : []
            }));
          }}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
        />
        <p className="text-xs text-gray-500 mt-1">Product IDs for related/similar products</p>
      </div>
      
      <h4 className="text-base sm:text-lg font-bold border-b pb-2 mb-3 sm:mb-4">Bundles</h4>
      
      {/* Is Bundle */}
      <div className="mb-4">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            name="is_bundle"
            checked={formData.is_bundle || false}
            onChange={(e) => {
              setFormData(prev => ({ ...prev, is_bundle: e.target.checked }));
            }}
            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span className="text-sm font-medium text-gray-700">This is a Bundle Product</span>
        </label>
        <p className="text-xs text-gray-500 mt-1">Bundle products contain multiple items sold together</p>
      </div>
      
      {/* Bundle Components (Advanced - JSON format) */}
      {formData.is_bundle && (
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">Bundle Components (JSON)</label>
          <textarea
            placeholder='[{"variantId": "variant-123", "quantity": 2}, {"variantId": "variant-456", "quantity": 1}]'
            value={formData.bundle_components ? JSON.stringify(formData.bundle_components, null, 2) : ''}
            onChange={(e) => {
              try {
                const parsed = e.target.value ? JSON.parse(e.target.value) : [];
                setFormData(prev => ({ ...prev, bundle_components: parsed }));
              } catch {
                // Invalid JSON, don't update
              }
            }}
            rows={4}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border font-mono text-xs"
          />
          <p className="text-xs text-gray-500 mt-1">Array of variant IDs and quantities included in this bundle</p>
        </div>
      )}
      
      <h4 className="text-base sm:text-lg font-bold border-b pb-2 mb-3 sm:mb-4">Additional Information</h4>
      
      {/* Metadata */}
      <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">Metadata (JSON)</label>
          <textarea
              placeholder='{"color": "red", "size": "large"}'
              value={formData.metadata ? JSON.stringify(formData.metadata, null, 2) : ''}
              onChange={(e) => {
                  try {
                      const parsed = e.target.value ? JSON.parse(e.target.value) : undefined;
                      setFormData(prev => ({ ...prev, metadata: parsed }));
                  } catch {
                      // Invalid JSON, don't update
                  }
              }}
              rows={3}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border font-mono text-xs"
          />
          <p className="text-xs text-gray-500 mt-1">Additional product metadata in JSON format</p>
      </div>
      
      {/* Image Upload */}
      <h4 className="text-base sm:text-lg font-bold border-b pb-2 mb-3 sm:mb-4">Media (Images)</h4>
      
      {/* File Upload */}
      <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Upload Images</label>
          <input
              type="file"
              accept="image/*"
              multiple
              onChange={async (e) => {
                  const files = Array.from(e.target.files || []);
                  if (files.length === 0) return;
                  
                  // Create ImageModel objects with blob URLs for preview
                  // Store original File objects for upload
                  const newImages = files.map((file, index) => {
                      const blobUrl = URL.createObjectURL(file);
                      // Store the File object mapped to its blob URL
                      fileMapRef.current.set(blobUrl, file);
                      return {
                          image_url: blobUrl,
                          image_priority: formData.images.length + index,
                          product_item_number: formData.item_number,
                          tag: undefined // User can add tag after upload
                      };
                  });
                  
                  setFormData(prev => ({
                      ...prev,
                      images: [...prev.images, ...newImages]
                  }));
              }}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
          <p className="text-xs text-gray-500 mt-1">Select multiple images to upload</p>
      </div>
      
      {/* Current Images Display */}
      {formData.images.length > 0 && (
          <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Current Images</label>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {formData.images.map((imageItem, index) => {
                      const imageUrl = typeof imageItem === 'string' ? imageItem : imageItem.image_url;
                      const imageTag = typeof imageItem === 'string' ? undefined : imageItem.tag;
                      const imagePriority = typeof imageItem === 'string' ? index : (imageItem.image_priority ?? index);
                      
                      return (
                          <div key={index} className="relative border border-gray-200 rounded-lg p-2 bg-gray-50">
                              <div className="relative mb-2">
                                  <img 
                                      src={imageUrl} 
                                      alt={`Product image ${index + 1}`}
                                      className="w-full h-32 object-cover rounded border"
                                  />
                                  <button
                                      type="button"
                                      onClick={() => {
                                          const imageToRemove = formData.images[index];
                                          const imageUrlToRemove = typeof imageToRemove === 'string' 
                                            ? imageToRemove 
                                            : imageToRemove.image_url;
                                          
                                          // Clean up blob URL if it's a blob URL
                                          if (imageUrlToRemove.startsWith('blob:')) {
                                              URL.revokeObjectURL(imageUrlToRemove);
                                              fileMapRef.current.delete(imageUrlToRemove);
                                          }
                                          
                                          setFormData(prev => ({
                                              ...prev,
                                              images: prev.images.filter((_, i) => i !== index)
                                          }));
                                      }}
                                      className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-6 h-6 text-xs hover:bg-red-600 flex items-center justify-center"
                                      title="Remove image"
                                  >
                                      ×
                                  </button>
                                  {imageTag && (
                                      <span className="absolute bottom-1 left-1 px-2 py-0.5 bg-blue-600 text-white text-xs rounded">
                                          {imageTag}
                                      </span>
                                  )}
                              </div>
                              <div className="space-y-2">
                                  <div>
                                      <label className="block text-xs font-medium text-gray-600 mb-1">
                                          Tag (e.g., thumbnail, gallery, detail)
                                      </label>
                                      <input
                                          type="text"
                                          value={imageTag || ''}
                                          onChange={(e) => {
                                              const newTag = e.target.value.trim();
                                              setFormData(prev => {
                                                  const newImages = [...prev.images];
                                                  const currentImg = newImages[index];
                                                  if (typeof currentImg === 'string') {
                                                      newImages[index] = {
                                                          image_url: currentImg,
                                                          image_priority: index,
                                                          product_item_number: prev.item_number,
                                                          tag: newTag || undefined
                                                      };
                                                  } else {
                                                      newImages[index] = {
                                                          ...currentImg,
                                                          tag: newTag || undefined
                                                      };
                                                  }
                                                  return { ...prev, images: newImages };
                                              });
                                          }}
                                          placeholder="e.g., thumbnail"
                                          className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                                      />
                                  </div>
                                  <div className="flex gap-1 flex-wrap">
                                      {['thumbnail', 'gallery', 'detail', 'main', 'variant'].map((suggestedTag) => (
                                          <button
                                              key={suggestedTag}
                                              type="button"
                                              onClick={() => {
                                                  setFormData(prev => {
                                                      const newImages = [...prev.images];
                                                      const currentImg = newImages[index];
                                                      if (typeof currentImg === 'string') {
                                                          newImages[index] = {
                                                              image_url: currentImg,
                                                              image_priority: index,
                                                              product_item_number: prev.item_number,
                                                              tag: suggestedTag
                                                          };
                                                      } else {
                                                          newImages[index] = {
                                                              ...currentImg,
                                                              tag: suggestedTag
                                                          };
                                                      }
                                                      return { ...prev, images: newImages };
                                                  });
                                              }}
                                              className={`px-2 py-0.5 text-xs rounded ${
                                                  imageTag === suggestedTag
                                                      ? 'bg-indigo-600 text-white'
                                                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                              }`}
                                          >
                                              {suggestedTag}
                                          </button>
                                      ))}
                                      {imageTag && (
                                          <button
                                              type="button"
                                              onClick={() => {
                                                  setFormData(prev => {
                                                      const newImages = [...prev.images];
                                                      const currentImg = newImages[index];
                                                      if (typeof currentImg === 'string') {
                                                          // Shouldn't happen if tag exists, but handle it
                                                          newImages[index] = {
                                                              image_url: currentImg,
                                                              image_priority: index,
                                                              product_item_number: prev.item_number
                                                          };
                                                      } else {
                                                          const { tag, ...rest } = currentImg;
                                                          newImages[index] = rest;
                                                      }
                                                      return { ...prev, images: newImages };
                                                  });
                                              }}
                                              className="px-2 py-0.5 text-xs rounded bg-red-100 text-red-700 hover:bg-red-200"
                                              title="Clear tag"
                                          >
                                              Clear
                                          </button>
                                      )}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                      Priority: {imagePriority}
                                  </div>
                              </div>
                          </div>
                      );
                  })}
              </div>
          </div>
      )}
      
      {/* Manual URL Input */}
      <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Or Add Image URLs</label>
          <div className="flex flex-col sm:flex-row gap-2">
              <input
                  type="text"
                  id="image-url-input"
                  placeholder="Enter image URL and press Enter"
                  onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                          e.preventDefault();
                          const url = e.currentTarget.value.trim();
                          const tagInput = document.getElementById('image-url-tag') as HTMLInputElement;
                          const tag = tagInput?.value.trim() || undefined;
                          if (url) {
                              setFormData(prev => ({
                                  ...prev,
                                  images: [...prev.images, {
                                      image_url: url,
                                      image_priority: prev.images.length,
                                      product_item_number: prev.item_number,
                                      tag: tag
                                  }]
                              }));
                              e.currentTarget.value = '';
                              if (tagInput) tagInput.value = '';
                          }
                      }
                  }}
                  className="flex-1 w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
              />
              <input
                  type="text"
                  id="image-url-tag"
                  placeholder="Tag (optional)"
                  className="w-full sm:w-32 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                  onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                          e.preventDefault();
                          const urlInput = document.getElementById('image-url-input') as HTMLInputElement;
                          const url = urlInput?.value.trim();
                          const tag = e.currentTarget.value.trim() || undefined;
                          if (url) {
                              setFormData(prev => ({
                                  ...prev,
                                  images: [...prev.images, {
                                      image_url: url,
                                      image_priority: prev.images.length,
                                      product_item_number: prev.item_number,
                                      tag: tag
                                  }]
                              }));
                              urlInput.value = '';
                              e.currentTarget.value = '';
                          }
                      }
                  }}
              />
          </div>
          <p className="text-xs text-gray-500 mt-1">
              Enter image URL and optionally add a tag (e.g., thumbnail, gallery, detail)
          </p>
      </div>

      {mode === 'edit' && onDelete && formData.id && (
        <button
          type="button"
          onClick={handleDelete}
          className="mt-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
        >
          Delete Product
        </button>
      )}
    </form>
    </div>
  );
};

export default ProductEditForm;