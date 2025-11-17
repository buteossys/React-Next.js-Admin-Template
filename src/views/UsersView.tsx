import React from 'react';
import Link from 'next/link';

const UsersView: React.FC = () => {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Users Management</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/users/customers" className="p-6 bg-white rounded-lg shadow hover:shadow-md">
          <h3 className="text-lg font-semibold">Customers</h3>
          <p className="text-gray-600">Manage customer accounts</p>
        </Link>
        <Link href="/users/admins" className="p-6 bg-white rounded-lg shadow hover:shadow-md">
          <h3 className="text-lg font-semibold">Admins</h3>
          <p className="text-gray-600">Manage admin users</p>
        </Link>
        <Link href="/users/emails" className="p-6 bg-white rounded-lg shadow hover:shadow-md">
          <h3 className="text-lg font-semibold">Email Registrations</h3>
          <p className="text-gray-600">View email signups</p>
        </Link>
      </div>
    </div>
  );
};

export default UsersView;