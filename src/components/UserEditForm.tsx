import React, { useState, useEffect } from 'react';
import { UserModel, UserRole, AddressModel } from '../types/models'; 

interface UserEditFormProps {
  initialData: UserModel | null;
  onSave: (data: UserModel) => void;
  mode?: 'create' | 'edit';
  onDelete?: (id: string) => void;
}

// Helper to initialize form state
const getInitialState = (data: UserModel | null): UserModel => {
    if (data) return data;
    return {
        email: '',
        orders: [],
        role: 'customer',
        is_admin: false,
        created_at: new Date().toISOString(),
    } as UserModel; 
};

const UserEditForm: React.FC<UserEditFormProps> = ({ initialData, onSave, mode = 'create', onDelete }) => {
  const [formData, setFormData] = useState<UserModel>(getInitialState(initialData));
  const [password, setPassword] = useState('');

  useEffect(() => {
    setFormData(getInitialState(initialData));
    setPassword(''); // Reset password when initialData changes
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type, checked } = e.target as HTMLInputElement;

    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { created_at, updated_at, ...rawData } = formData;
    const payload = {
      ...(rawData.id && { id: rawData.id }),
      ...(password && { password }), // Include password only if provided
      email: rawData.email?.trim() || '',
      first_name: rawData.first_name?.trim() || '',
      last_name: rawData.last_name?.trim() || '',
      address: rawData.address,
      phone_number: rawData.phone_number?.trim() || '',
      role: rawData.role || 'customer',
      is_admin: rawData.is_admin || false,
      orders: rawData.orders || []
    };
    Object.keys(payload).forEach(key => {
      if ((payload as any)[key] === undefined || (payload as any)[key] === '') {
        delete (payload as any)[key];
      }
    });
    onSave(payload as UserModel);
  };

  const handleDelete = () => {
    if (mode === 'edit' && formData.id && onDelete) {
      onDelete(formData.id);
    }
  };

  const renderFormInput = (label: string, name: keyof UserModel, type: string = 'text', required: boolean = false) => (
    <div className="mb-4" key={name as string}>
        <label className="block text-sm font-medium text-gray-700">{label}{required && <span className="text-red-500">*</span>}</label>
        <input
            type={type}
            name={name as string}
            value={(formData[name] as string | number | undefined) || ''}
            onChange={handleChange}
            required={required}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border bg-white text-gray-900"
            readOnly={name === 'created_at' || name === 'id'}
        />
    </div>
  );

  return (
    <div className="bg-blue-50 p-6 rounded-lg">
    <form id="user-edit-form" onSubmit={handleSubmit} className="space-y-6">
      <h4 className="text-lg font-bold border-b pb-2 mb-4">Account Details</h4>
      
      {/* Email, Password (for new users), and Role */}
      <div className="flex gap-4">
        {renderFormInput("Email", "email", "text", true)}
        {mode === 'create' && (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">Password<span className="text-red-500">*</span></label>
            <input
              type="password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required={mode === 'create'}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
            />
          </div>
        )}
        <div>
            <label className="block text-sm font-medium text-gray-700">User Role</label>
            <select name="role" value={formData.role} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-sm p-2 border bg-white capitalize">
                {['customer', 'staff', 'admin'].map(role => (
                    <option key={role} value={role}>{role}</option>
                ))}
            </select>
        </div>
      </div>

      <h4 className="text-lg font-bold border-b pb-2 mt-6 mb-4">Personal Information</h4>

      {/* Name and Phone */}
      <div className="grid grid-cols-3 gap-4">
        {renderFormInput("First Name", "first_name")}
        {renderFormInput("Last Name", "last_name")}
        {renderFormInput("Phone Number", "phone_number")}
      </div>

      {/* Address - Optional field */}
      <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700">Address (Optional)</label>
          <input
              type="text"
              placeholder="Address will be collected separately for shipping"
              value={''}
              disabled
              className="mt-1 block w-full rounded-md border-gray-200 shadow-sm sm:text-sm p-2 border bg-gray-50 italic"
          />
          <p className="text-xs text-gray-500 mt-1">Users will provide address during checkout</p>
      </div>
      
      {/* Orders History (Display Only) */}
      <h4 className="text-lg font-bold border-b pb-2 mt-6 mb-4">Order History ({formData.orders.length})</h4>
      <ul className="space-y-2 text-sm max-h-40 overflow-y-auto">
          {formData.orders.length > 0 ? (
              formData.orders.map((order, index) => (
                  <li key={order.order_id || index} className="flex justify-between p-2 bg-gray-50 border rounded">
                      <span>Order <span className='font-mono text-xs'>{order.order_id}</span></span>
                      <span className="font-medium">${order.total.toFixed(2)} on {new Date(order.date_purchased).toLocaleDateString()}</span>
                  </li>
              ))
          ) : (
              <li className="text-gray-500 italic">No orders found for this user.</li>
          )}
      </ul>
      <p className='text-xs text-gray-500 mt-1'>
          **Note:** To modify order details, please use the Orders section.
      </p>

      {mode === 'edit' && onDelete && formData.id && (
        <button
          type="button"
          onClick={handleDelete}
          className="mt-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
        >
          Delete User
        </button>
      )}
    </form>
    </div>
  );
};

export default UserEditForm;