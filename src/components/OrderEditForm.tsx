import React, { useState, useEffect } from 'react';
import { OrderModel, OrderStatus, ShippingAddressModel, OrderItemModel } from '../types/models'; 

interface OrderEditFormProps {
  initialData: OrderModel | null;
  onSave: (data: OrderModel) => void;
}

// Helper function to format address for display
const formatAddress = (address: ShippingAddressModel) => {
    return [
        address.address_line_1,
        address.address_line_2,
        `${address.city}, ${address.state} ${address.postal_code}`,
        address.country,
    ].filter(line => line && line.trim()).join(', ');
}

const OrderEditForm: React.FC<OrderEditFormProps> = ({ initialData, onSave }) => {
  const [formData, setFormData] = useState<OrderModel | null>(initialData);

  useEffect(() => {
    setFormData(initialData);
  }, [initialData]);

  if (!formData) {
    return (
      <div className="p-4 text-center text-gray-500">
        No order data available
      </div>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { value } = e.target;
    setFormData(prev => {
      if (!prev) return null;
      return {
        ...prev,
        status: value as OrderStatus,
        updated_at: new Date().toISOString(), // Update timestamp on status change
      };
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => {
      if (!prev) return null;
      return {
        ...prev,
        [name]: value,
        updated_at: new Date().toISOString(),
      };
    });
  };
  
  // You would add logic here to update shipping/tracking info in a dedicated section

  return (
    <div className="bg-blue-50 p-6 rounded-lg">
    <form id="order-edit-form" onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="space-y-6">
      <h4 className="text-lg font-bold border-b pb-2 mb-4">Order #{formData.id} Details</h4>
      
      {/* Status Update Section */}
      <div className="p-4 bg-indigo-50 border-l-4 border-indigo-300 rounded-md">
        <label className="block text-sm font-medium text-indigo-800 mb-1">Update Status</label>
        <select 
            name="status" 
            value={formData.status} 
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border-indigo-300 shadow-sm sm:text-sm p-2 border bg-white text-gray-900 font-semibold"
        >
            {["pending", "processing", "shipped", "delivered", "cancelled"].map(status => (
                <option key={status} value={status} className="capitalize">{status}</option>
            ))}
        </select>
        <p className='text-xs text-indigo-600 mt-1'>Current Status: <span className="capitalize font-medium">{formData.status}</span></p>
      </div>

      {/* Customer and Dates */}
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
            <p className="font-semibold text-gray-700">Customer ID</p>
            <p className="font-mono bg-gray-100 p-1 rounded inline-block">{formData.user_id}</p>
        </div>
        <div>
            <p className="font-semibold text-gray-700">Order Date</p>
            <p>{new Date(formData.created_at).toLocaleString()}</p>
        </div>
        <div className="col-span-2">
            <p className="font-semibold text-gray-700">Total Price</p>
            <p className="text-xl font-bold text-green-700">${formData.total_price.toFixed(2)}</p>
        </div>
      </div>

      {/* Shipping Address */}
      <div>
        <h5 className="font-semibold text-gray-700 mt-4 mb-2 border-t pt-3">Shipping Address</h5>
        <p className="text-gray-800 text-sm whitespace-pre-line">
            {formatAddress(formData.shipping_address)}
        </p>
      </div>
      
      {/* Order Items */}
      <div>
        <h5 className="font-semibold text-gray-700 mt-4 mb-2 border-t pt-3">Items ({formData.items.length})</h5>
        <ul className="space-y-2 text-sm">
            {formData.items.map((item: OrderItemModel, index: number) => (
                <li key={index} className="flex justify-between p-2 bg-gray-50 border rounded">
                    <span>{item.name} (x{item.quantity})</span>
                    <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
                </li>
            ))}
        </ul>
      </div>

    </form>
    </div>
  );
};

export default OrderEditForm;