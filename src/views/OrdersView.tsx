import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ApiHelper } from '../utils/apiHelper';
const OrdersView: React.FC = () => {
  const [stats, setStats] = useState({ total: 0, pending: 0 });

  useEffect(() => {

    const fetchStats = async () => {
      try {
        const response = await ApiHelper.getOrders();
        if (response.success && response.data) {
          const total = response.data.length;
          const pending = response.data.filter(order => 
            order.status === 'pending' || order.status === 'processing'
          ).length;
          setStats({ total, pending });
        }
      } catch (_err) {
        console.error('Failed to fetch order stats:', _err);
      }
    };

    fetchStats();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Orders Management</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/orders/all" className="p-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow">
          <h3 className="text-lg font-semibold">All Orders</h3>
          <p className="text-gray-600">View all customer orders</p>
          <p className="text-sm text-blue-600 font-medium mt-2">{stats.total} orders</p>
        </Link>
        <Link href="/orders/pending" className="p-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow">
          <h3 className="text-lg font-semibold">Pending Orders</h3>
          <p className="text-gray-600">Orders awaiting processing</p>
          <p className="text-sm text-blue-600 font-medium mt-2">{stats.pending} pending</p>
        </Link>
        <Link href="/orders/shipments" className="p-6 bg-white rounded-lg shadow hover:shadow-md transition-shadow">
          <h3 className="text-lg font-semibold">Shipments</h3>
          <p className="text-gray-600">Track shipping status</p>
          <p className="text-sm text-blue-600 font-medium mt-2">Coming soon</p>
        </Link>
      </div>
    </div>
  );
};

export default OrdersView;