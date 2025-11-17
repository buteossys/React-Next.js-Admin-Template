'use client'; 

import React, { useState, useEffect } from 'react';
import { useEditPanel } from '../components/AdminLayout';
import { OrderModel, OrderStatus } from '../types/models';
import { ApiHelper } from '../utils/apiHelper';

const getStatusClasses = (status: OrderStatus): string => {
    switch (status) {
        case 'pending': return 'bg-yellow-100 text-yellow-800';
        case 'processing': return 'bg-blue-100 text-blue-800';
        default: return 'bg-gray-100 text-gray-800';
    }
};

const OrdersPendingView: React.FC = () => {
  const { openEditPanel, setRefreshCallback } = useEditPanel();
  const [pendingOrders, setPendingOrders] = useState<OrderModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPendingOrders = async () => {
    try {
      const response = await ApiHelper.getOrders();
      if (response.success && response.data) {
        const pending = response.data.filter(order => 
          order.status === 'pending' || order.status === 'processing'
        );
        setPendingOrders(pending);
        setError(null);
      } else {
        setError(response.message);
      }
    } catch (_err) {
      setError('Failed to fetch pending orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingOrders();
  }, []);

  useEffect(() => {
    if (setRefreshCallback) {
      setRefreshCallback(fetchPendingOrders);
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
    <div className="p-4 bg-white rounded shadow animate-fade-in">
      <h2 className="text-xl font-bold mb-4">Pending Fulfillment Queue</h2>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order / Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Shipping City</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {pendingOrders.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                  No pending orders found
                </td>
              </tr>
            ) : pendingOrders.map(order => (
              <tr key={order.id} className="hover:bg-yellow-50">
                <td className="px-6 py-4">
                    <p className="text-sm font-medium text-gray-900">{order.id}</p>
                    <p className="text-xs text-gray-500">
                      Placed: {new Date(order.created_at).toLocaleDateString()}
                    </p>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                    {order.shipping_address.city}, {order.shipping_address.state}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 text-right">
                    ${order.total_price.toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-center">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${getStatusClasses(order.status)}`}>
                        {order.status}
                    </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button 
                    className="text-indigo-600 hover:text-indigo-900 transition-colors"
                    onClick={() => openEditPanel(order)} // Pass the order object
                  >
                    Fulfill Order
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {pendingOrders.length === 0 && !loading && (
          <p className="mt-6 p-4 text-center bg-green-50 text-green-700 border border-green-200 rounded">
            🎉 All orders are processed! Fulfillment queue is clear.
          </p>
      )}
    </div>
  );
};

export default OrdersPendingView;