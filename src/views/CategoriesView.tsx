'use client'; 

import React, { useState, useEffect } from 'react';
import { useEditPanel } from '../components/AdminLayout';
import { CategoryModel } from '../types/models';
import { ApiHelper } from '../utils/apiHelper';

const CategoriesView: React.FC = () => {
  const { openEditPanel, setRefreshCallback } = useEditPanel();
  const [categories, setCategories] = useState<CategoryModel[]>([]);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [productsByCategory, setProductsByCategory] = useState<Record<string, any[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    }

    try {
      setLoading(true);
      // Fetch both categories and products in parallel
      const [categoriesResponse, productsResponse] = await Promise.all([
        ApiHelper.getCategories(),
        ApiHelper.getProducts()
      ]);

      if (categoriesResponse.success && categoriesResponse.data) {
        setCategories(categoriesResponse.data);
      } else {
        setError(categoriesResponse.message || 'Failed to fetch categories');
      }

      if (productsResponse.success && productsResponse.data) {
        setAllProducts(productsResponse.data);
        
        // Organize products by category
        const organized: Record<string, any[]> = {};
        productsResponse.data.forEach((product: any) => {
          if (product.category) {
            const catName = product.category;
            if (!organized[catName]) {
              organized[catName] = [];
            }
            organized[catName].push(product);
          }
        });
        setProductsByCategory(organized);
      }

      setError(null);
    } catch (_err) {
      setError('Failed to fetch data');
      console.error('Error:', _err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []); // Re-fetch when project changes

  useEffect(() => {
    if (setRefreshCallback) {
      setRefreshCallback(fetchData);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only set once on mount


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

  if (error) {
    return (
      <div className="p-4 bg-white rounded shadow">
        <div className="text-red-600">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Header */}
      <div className="p-4 bg-white rounded shadow">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-xl font-bold">Products by Category</h2>
          <div className="text-sm text-gray-600">
            {categories.length} {categories.length === 1 ? 'category' : 'categories'} • {allProducts.length} {allProducts.length === 1 ? 'product' : 'products'} total
          </div>
        </div>
        <p className="text-sm text-gray-500">
          Products are automatically organized by their assigned category from the database.
        </p>
      </div>

      {/* Products organized by category */}
      {categories.length === 0 ? (
        <div className="p-4 bg-white rounded shadow text-center text-gray-500">
          No categories found. Products will appear here once they are assigned categories.
        </div>
      ) : (
        categories.map(category => {
          const categoryProducts = productsByCategory[category.name] || [];
          return (
            <div key={category.id || category.name} className="p-4 bg-white rounded shadow animate-fade-in">
              <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">
                  {category.name}
                  <span className="ml-2 text-sm font-normal text-gray-500">
                    ({categoryProducts.length} {categoryProducts.length === 1 ? 'product' : 'products'})
                  </span>
                </h3>
                {category.product_count !== undefined && (
                  <span className="text-xs text-gray-500">
                    Product Count: {category.product_count}
                  </span>
                )}
              </div>

              {categoryProducts.length === 0 ? (
                <div className="p-4 text-center text-gray-500 text-sm">
                  No products found in this category.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product Name</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item Number</th>
                        <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                        <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {categoryProducts.map(product => (
                        <tr key={product.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <p className="text-sm font-medium text-gray-900">{product.name}</p>
                            <p className="text-xs text-gray-500 truncate w-64" title={product.description}>
                              {product.description}
                            </p>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                            {product.item_number || 'N/A'}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700 text-center">
                            ${((product.price ?? product.base_price) ?? 0).toFixed(2)}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 text-center">
                            {product.stock ?? 0}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                            <button 
                              className="text-indigo-600 hover:text-indigo-900 transition-colors"
                              onClick={() => openEditPanel(product)}
                            >
                              Edit Product
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
};

export default CategoriesView;