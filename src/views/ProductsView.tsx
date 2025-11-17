'use client'; 

import React, { useState, useEffect, useRef } from 'react';
import { useEditPanel } from '../components/AdminLayout';
import { ProductModel } from '../types/models';
import { ApiHelper } from '../utils/apiHelper';
const ProductsView: React.FC = () => {
  const { openEditPanel, setRefreshCallback } = useEditPanel();
  const [products, setProducts] = useState<ProductModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      setProducts([]);
      
      const response = await ApiHelper.getProducts();
      if (response.success) {
        const fetchedProducts = Array.isArray(response.data) ? response.data : [];
        setProducts(fetchedProducts);
        if (fetchedProducts.length === 0) {
          setError(null);
        }
      } else {
        const errorMsg = response.message || 'Failed to fetch products';
        if (errorMsg.includes('404') || errorMsg.includes('Not Found')) {
          setError('Backend server may not be running. Please check your API URL configuration.');
        } else {
          setError(errorMsg);
        }
      }
    } catch (_err) {
      setError(_err instanceof Error ? _err.message : 'Failed to fetch products');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (setRefreshCallback) {
      setRefreshCallback(fetchProducts);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only set once on mount

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
    // Reset input so the same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileUpload = async (file: File) => {
    // Validate file type
    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    if (!fileExtension || !['csv', 'xlsx', 'xls'].includes(fileExtension)) {
      setError('Invalid file type. Please upload a .csv or .xlsx file.');
      setUploadMessage(null);
      return;
    }

    setUploading(true);
    setError(null);
    setUploadMessage(null);

    try {
      const response = await ApiHelper.bulkUploadProducts(file);
      
      if (response.success && response.data) {
        const { success_count, failure_count, message } = response.data;
        setUploadMessage(
          `Upload complete! ${success_count} product(s) created successfully.` +
          (failure_count > 0 ? ` ${failure_count} product(s) failed.` : '')
        );
        
        // Refresh products list
        await fetchProducts();
        
        // Clear message after 5 seconds
        setTimeout(() => {
          setUploadMessage(null);
        }, 5000);
      } else {
        setError(response.message || 'Upload failed. Please try again.');
        setUploadMessage(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed. Please try again.');
      setUploadMessage(null);
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-4 bg-white rounded shadow">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error && !products.length) {
    return (
      <div className="p-4 bg-white rounded shadow">
        <div className="text-red-600">Error: {error}</div>
      </div>
    );
  }


  return (
    <div className="p-4 bg-white rounded shadow animate-fade-in">
      <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Product Catalog Management</h2>
          <div className="flex gap-2">
              <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  accept=".csv,.xlsx,.xls"
                  className="hidden"
                  disabled={uploading}
              />
              <button
                  className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded transition-colors duration-200"
                  onClick={handleUploadClick}
                  disabled={uploading}
              >
                  {uploading ? 'Uploading...' : '📤 Bulk Upload'}
              </button>
              <button 
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition-colors duration-200"
                  // Pass null to indicate a 'new' record creation
                  onClick={() => openEditPanel(null)} 
              >
                  + Create New Product
              </button>
          </div>
      </div>
      
      {/* Upload status messages */}
      {uploadMessage && (
        <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">
          {uploadMessage}
        </div>
      )}
      
      {error && !loading && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}
      
      {/* Product Data Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID / SKU</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {products.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                  No products found
                </td>
              </tr>
            ) : products.map(product => (
              <tr key={product.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {product.item_number || product.id}
                    <span className="text-gray-400 block text-xs">{product.sku}</span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.category}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">
                    ${(product.price ?? 0).toFixed(2)}
                </td>
                <td className={`px-6 py-4 whitespace-nowrap text-center text-sm font-semibold ${(product.stock ?? 0) === 0 ? 'text-red-500' : 'text-green-600'}`}>
                    {product.stock ?? 0}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button 
                    className="text-indigo-600 hover:text-indigo-900 transition-colors"
                    onClick={() => openEditPanel(product)} // Pass the full product object here
                  >
                    Edit Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProductsView;