import React, { useState, useEffect } from 'react';
import { ShipmentModel, AddressModel, ParcelModel } from '../types/models'; 

interface ShipmentEditFormProps {
  initialData: ShipmentModel | null;
  onSave: (data: ShipmentModel) => void;
}

// Helper to initialize form state for a new shipment
const getInitialState = (data: ShipmentModel | null): ShipmentModel => {
    if (data) return data;
    const emptyAddress: AddressModel = { name: '', street1: '', city: '', state: '', zip: '', country: 'US' };
    const emptyParcel: ParcelModel = { length: 0, width: 0, height: 0, weight: 0 };
    return {
        to_address: emptyAddress,
        from_address: emptyAddress,
        parcel: emptyParcel,
        rates: [],
        created_at: new Date().toISOString(),
    } as ShipmentModel;
};

const ShipmentEditForm: React.FC<ShipmentEditFormProps> = ({ initialData, onSave }) => {
  const [formData, setFormData] = useState<ShipmentModel>(getInitialState(initialData));

  useEffect(() => {
    setFormData(getInitialState(initialData));
  }, [initialData]);

  // Generic handler for nested Address fields (e.g., to_address.city)
  const handleNestedChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    parentKey: 'to_address' | 'from_address' | 'parcel'
  ) => {
    const { name, value, type } = e.target;
    
    // For Parcel dimensions, ensure numbers are used
    let finalValue: string | number = value;
    if (type === 'number' && parentKey === 'parcel') {
        finalValue = parseFloat(value) || 0;
    }

    setFormData(prev => ({
        ...prev,
        [parentKey]: {
            ...prev[parentKey],
            [name]: finalValue,
        }
    }));
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      setFormData(prev => ({
          ...prev,
          status: e.target.value,
      }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setFormData(prev => ({
          ...prev,
          [name]: value,
      }));
  };
  
  // Input helper for address fields
  const AddressInput = ({ label, name, addressType }: { label: string, name: keyof AddressModel, addressType: 'to_address' | 'from_address' }) => (
    <div className="mb-2">
        <label className="block text-xs font-medium text-gray-700">{label}</label>
        <input
            type="text"
            name={name as string}
            value={(formData[addressType][name] as string) || ''}
            onChange={(e) => handleNestedChange(e, addressType)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-sm p-2 border bg-white text-gray-900"
        />
    </div>
  );
  
  // Input helper for parcel fields
  const ParcelInput = ({ label, name }: { label: string, name: keyof ParcelModel }) => (
    <div className="mb-2">
        <label className="block text-xs font-medium text-gray-700">{label}</label>
        <input
            type="number"
            name={name as string}
            value={(formData.parcel[name] as number) || 0}
            onChange={(e) => handleNestedChange(e as React.ChangeEvent<HTMLInputElement>, 'parcel')}
            step="any"
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-sm p-2 border bg-white text-gray-900"
        />
    </div>
  );

  return (
    <div className="bg-blue-50 p-6 rounded-lg">
    <form id="shipment-edit-form" onSubmit={(e) => { e.preventDefault(); onSave(formData); }} className="space-y-6">
      <h4 className="text-lg font-bold border-b pb-2 mb-4">Shipment Metadata</h4>
      
      {/* Status and Tracking */}
      <div className="flex gap-4">
        <div className="w-1/2">
            <label className="block text-sm font-medium text-gray-700">Shipment Status</label>
            <select name="status" value={formData.status || ''} onChange={handleStatusChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-sm p-2 border bg-white text-gray-900 capitalize">
                <option value="pre_transit">Pre-Transit</option>
                <option value="in_transit">In Transit</option>
                <option value="delivered">Delivered</option>
                <option value="failure">Failure</option>
            </select>
        </div>
        <div className="w-1/2">
            <label className="block text-sm font-medium text-gray-700">Tracking Code</label>
            <input type="text" name="tracking_code" value={formData.tracking_code || ''} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-sm p-2 border bg-white text-gray-900" />
        </div>
      </div>
      
      <h4 className="text-lg font-bold border-b pb-2 mt-6 mb-4">Parcel Details (L/W/H/Wgt)</h4>
      <div className="grid grid-cols-4 gap-4">
          <ParcelInput label="Length (in)" name="length" />
          <ParcelInput label="Width (in)" name="width" />
          <ParcelInput label="Height (in)" name="height" />
          <ParcelInput label="Weight (lbs)" name="weight" />
      </div>

      <div className="grid grid-cols-2 gap-6">
          {/* To Address */}
          <div>
              <h5 className="font-semibold text-gray-700 mb-2 border-b">To Address</h5>
              <AddressInput label="Recipient Name" name="name" addressType="to_address" />
              <AddressInput label="Street 1" name="street1" addressType="to_address" />
              <AddressInput label="City" name="city" addressType="to_address" />
              <div className="flex gap-2">
                  <AddressInput label="State" name="state" addressType="to_address" />
                  <AddressInput label="Zip" name="zip" addressType="to_address" />
              </div>
          </div>
          
          {/* From Address */}
          <div>
              <h5 className="font-semibold text-gray-700 mb-2 border-b">From Address</h5>
              <AddressInput label="Sender Name" name="name" addressType="from_address" />
              <AddressInput label="Street 1" name="street1" addressType="from_address" />
              <AddressInput label="City" name="city" addressType="from_address" />
              <div className="flex gap-2">
                  <AddressInput label="State" name="state" addressType="from_address" />
                  <AddressInput label="Zip" name="zip" addressType="from_address" />
              </div>
          </div>
      </div>

      {/* Rates section would go here in a final version */}
      <p className='mt-4 text-sm text-gray-500 border-t pt-4'>
          **Future Step:** This is where live rates from your shipping carrier would be fetched and displayed.
      </p>

    </form>
    </div>
  );
};

export default ShipmentEditForm;