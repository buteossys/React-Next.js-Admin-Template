'use client'; 

import React, { useState, useEffect } from 'react';
import { useEditPanel } from '../components/AdminLayout';
import { ShipmentModel } from '../types/models';
import { ApiHelper } from '../utils/apiHelper';

const getStatusClasses = (status: string | undefined): string => {
    switch (status) {
        case 'delivered': return 'bg-green-100 text-green-800';
        case 'in_transit': return 'bg-indigo-100 text-indigo-800';
        case 'pre_transit': return 'bg-yellow-100 text-yellow-800';
        default: return 'bg-gray-100 text-gray-800';
    }
};

const ShipmentsView: React.FC = () => {
  const { openEditPanel } = useEditPanel();
  const [shipments, setShipments] = useState<ShipmentModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchShipments = async () => {
      try {
        // Note: Shipments endpoint not implemented yet
        // For now, this will show empty state
        setShipments([]);
        setLoading(false);
      } catch (_err) {
        setError('Failed to fetch shipments');
        setLoading(false);
      }
    };

    fetchShipments();
  }, []);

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
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Shipments and Tracking Management</h2>
        <button 
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded transition-colors duration-200"
            onClick={() => openEditPanel(null)} // Open panel to create a new shipment
        >
            + Create New Shipment
        </button>
      </div>
      
      {/* Shipment Data Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tracking Code / ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Destination</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Carrier / Service</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {shipments.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                  No shipments found
                </td>
              </tr>
            ) : shipments.map(item => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                    <p className="text-sm font-medium text-gray-900">{item.tracking_code || 'N/A'}</p>
                    <p className="text-xs text-gray-500">{item.id}</p>
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                    {item.to_address.city}, {item.to_address.state} ({item.to_address.zip})
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                    {item.selected_rate?.carrier || 'N/A'} - {item.selected_rate?.service || 'N/A'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-center">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${getStatusClasses(item.status)}`}>
                        {item.status?.replace('_', ' ') || 'Unknown'}
                    </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button 
                    className="text-indigo-600 hover:text-indigo-900 transition-colors"
                    onClick={() => openEditPanel(item as unknown as any)}
                  >
                    Track/Edit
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

export default ShipmentsView;