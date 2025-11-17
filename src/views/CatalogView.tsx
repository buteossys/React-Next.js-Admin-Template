import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ApiHelper } from '../utils/apiHelper';
const CatalogView: React.FC = () => {
  const [stats, setStats] = useState({ products: 0, categories: 0 });

  useEffect(() => {

    const fetchStats = async () => {
      try {
        const productsRes = await ApiHelper.getProducts();
        if (productsRes.success) {
          setStats({
            products: Array.isArray(productsRes.data) ? productsRes.data.length : 0,
            categories: 0 // Temporarily disable categories call
          });
        } else {
          // Backend error or not running - set to 0
          console.warn('Failed to fetch products:', productsRes.message);
          setStats({ products: 0, categories: 0 });
        }
      } catch (_err) {
        console.error('Failed to fetch catalog stats:', _err);
        setStats({ products: 0, categories: 0 });
      }
    };

    fetchStats();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Catalog Management</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/catalog/products" className="p-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow">
          <h3 className="text-lg font-semibold">Products</h3>
          <p className="text-gray-600">Manage product inventory</p>
          <p className="text-sm text-blue-600 font-medium mt-2">{stats.products} products</p>
        </Link>
        <Link href="/catalog/categories" className="p-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow">
          <h3 className="text-lg font-semibold">Categories</h3>
          <p className="text-gray-600">Organize product categories</p>
          <p className="text-sm text-blue-600 font-medium mt-2">{stats.categories} categories</p>
        </Link>
        <Link href="/catalog/attributes" className="p-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow">
          <h3 className="text-lg font-semibold">Attributes</h3>
          <p className="text-gray-600">Define product attributes</p>
          <p className="text-sm text-blue-600 font-medium mt-2">Coming soon</p>
        </Link>
      </div>
    </div>
  );
};

export default CatalogView;