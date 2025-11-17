'use client'; 

import React, { useState, useEffect } from 'react';
import { useEditPanel } from '../components/AdminLayout';
import { UserModel, UserRole, AddressModel } from '../types/models';
import { ApiHelper } from '../utils/apiHelper';

// Helper function to format address for display
const formatAddress = (address?: AddressModel): string => {
  if (!address) return 'No Address';
  const parts = [
    address.street1,
    address.street2,
    address.city,
    address.state,
    address.zip
  ].filter(Boolean);
  return parts.join(', ');
};

const getRoleClasses = (role: UserRole): string => {
    switch (role) {
        case 'admin':
            return 'bg-red-100 text-red-800';
        case 'staff':
            return 'bg-blue-100 text-blue-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
};

const UsersAdminsView: React.FC = () => {
  const { openEditPanel, setRefreshCallback } = useEditPanel();
  const [adminUsers, setAdminUsers] = useState<UserModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAdminUsers = async () => {
    }

    try {
      setLoading(true);
      const response = await ApiHelper.getUsers();
      if (response.success && response.data) {
        // Filter for admin and staff users only
        const adminsAndStaff = response.data.filter(user => user.role === 'admin' || user.role === 'staff');
        setAdminUsers(adminsAndStaff);
        setError(null);
      } else {
        setError(response.message);
      }
    } catch (_err) {
      setError('Failed to fetch admin users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminUsers();
  }, []); // Re-fetch when project changes

  useEffect(() => {
    if (setRefreshCallback) {
      setRefreshCallback(fetchAdminUsers);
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
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Admin & Staff Management</h2>
        <button 
            className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded transition-colors duration-200"
            onClick={() => openEditPanel(null)} // Create a new privileged account
        >
            + New Admin/Staff
        </button>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name / ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Last Login</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {adminUsers.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-4 text-center text-gray-500">
                  No admin users found
                </td>
              </tr>
            ) : adminUsers.map(user => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                    <p className="text-sm font-medium text-gray-900">{user.first_name} {user.last_name}</p>
                    <p className="text-xs text-gray-500 truncate w-40" title={formatAddress(user.address)}>
                        {formatAddress(user.address)}
                    </p>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{user.email}</td>
                <td className="px-6 py-4 whitespace-nowrap text-center">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full capitalize ${getRoleClasses(user.role)}`}>
                        {user.role}
                    </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                    {new Date(user.updated_at || user.created_at).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button 
                    className="text-indigo-600 hover:text-indigo-900 transition-colors"
                    onClick={() => openEditPanel(user)} // Pass the user object
                  >
                    Edit Access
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

export default UsersAdminsView;