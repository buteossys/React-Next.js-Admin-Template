// src/components/EditPanel.tsx - Simplified (no project context)
'use client'; 

import React from 'react';
import { useEditPanel } from './AdminLayout';
import { 
    ProductModel, CategoryModel,
    OrderModel, ShipmentModel, UserModel,
    EditableRecord
} from '../types/models'; 

// IMPORT ALL FORMS
import ProductEditForm from './ProductEditForm'; 
import CategoryEditForm from './CategoryEditForm';
import OrderEditForm from './OrderEditForm'; 
import ShipmentEditForm from './ShipmentEditForm';
import UserEditForm from './UserEditForm'; 
import { ApiHelper } from '../utils/apiHelper';

// --- MOCK DATA ---
const mockCategories: CategoryModel[] = [
    { id: 'c001', name: 'Electronics', slug: 'electronics', description: '', parent_id: null, product_count: 45, created_at: '2024-01-01' },
    { id: 'c002', name: 'Laptops & PCs', slug: 'electronics-laptops', description: '', parent_id: 'c001', product_count: 20, created_at: '2024-01-05' },
    { id: 'c003', name: 'Accessories', slug: 'accessories', description: '', parent_id: null, product_count: 120, created_at: '2023-11-15' },
    { id: 'c004', name: 'Keyboards', slug: 'accessories-keyboards', description: '', parent_id: 'c003', product_count: 35, created_at: '2024-02-10' },
]; 

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T | null;
  error?: any;
}

// Helper function to determine the model type
const getModelType = (record: EditableRecord): 'Product' | 'Category' | 'Order' | 'Shipment' | 'User' | 'New Record' | 'Unknown' => {
    if (!record) return 'New Record';
    
    if ('price' in record && 'stock' in record && 'category' in record) return 'Product';
    if ('email' in record && 'role' in record && 'orders' in record) return 'User'; 
    if ('to_address' in record && 'parcel' in record && 'rates' in record) return 'Shipment'; 
    if ('user_id' in record && 'total_price' in record) return 'Order';
    if ('slug' in record && 'parent_id' in record) return 'Category';
    
    return 'Unknown';
}

const EditPanel: React.FC = () => {
    const { selectedRecord, closeEditPanel, refreshData } = useEditPanel();
    const [currentPath, setCurrentPath] = React.useState('');
    
    React.useEffect(() => {
        setCurrentPath(window.location.pathname);
    }, []);
    
    const recordType = getModelType(selectedRecord);
    const recordId = selectedRecord && 'id' in selectedRecord ? selectedRecord.id : 'N/A';
    const headerText = selectedRecord ? `Editing ${recordType} (${recordId})` : `Create ${recordType === 'New Record' ? 'Record' : recordType}`;

    const getFormId = () => {
        if (recordType === 'New Record') {
            if (currentPath.includes('/products')) return 'product-edit-form';
            if (currentPath.includes('/users')) return 'user-edit-form';
            if (currentPath.includes('/categories')) return 'category-edit-form';
            if (currentPath.includes('/orders')) return 'order-edit-form';
            return 'user-edit-form';
        }
        return recordType === 'Product' ? 'product-edit-form' : 
               recordType === 'Category' ? 'category-edit-form' : 
               recordType === 'Order' ? 'order-edit-form' :
               recordType === 'Shipment' ? 'shipment-edit-form' :
               recordType === 'User' ? 'user-edit-form' : 
               '';
    };
    const formId = getFormId();

    const handleSave = async (data: EditableRecord) => {
        if (!data) { 
             console.error("Attempted to save null data.");
             closeEditPanel();
             return;
        }

        let response: ApiResponse<any> = { success: false, message: 'No API call made.', data: null };

        switch (recordType) {
            case 'Product':
                response = await ApiHelper.saveProduct(data as ProductModel);
                break;
            case 'User':
                response = await ApiHelper.saveUser(data as UserModel);
                break;
            case 'Category':
                response = { success: false, message: 'Category save not yet implemented', data: null };
                break;
            case 'Order':
                response = await ApiHelper.saveOrder(data as OrderModel);
                break;
            case 'Shipment':
                response = { success: false, message: 'Shipment save not yet implemented', data: null };
                break;
            case 'New Record':
                if (currentPath.includes('/products')) {
                    response = await ApiHelper.saveProduct(data as ProductModel);
                } else if (currentPath.includes('/categories')) {
                    response = { success: false, message: 'Category save not yet implemented', data: null };
                } else if (currentPath.includes('/orders')) {
                    response = await ApiHelper.saveOrder(data as OrderModel);
                } else {
                    response = await ApiHelper.saveUser(data as UserModel);
                }
                break;
            default:
                console.warn(`No API handler defined for type: ${recordType}`);
                closeEditPanel();
                return;
        }
        
        if (response.success) {
            console.log(`${recordType} saved successfully!`, response.data);
            if (refreshData) {
                refreshData();
            }
        } else {
            console.error(`Failed to save ${recordType}:`, {
                message: response.message,
                error: response.error,
                fullResponse: response
            });
            alert(`Failed to save ${recordType}: ${response.message}`);
        }

        closeEditPanel();
    };
  
    const triggerFormSubmit = () => {
        if (formId) {
            document.getElementById(formId)?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
        }
    };

    const renderForm = () => {
        if (recordType === 'New Record' || !selectedRecord) {
            if (currentPath.includes('/products')) {
                return <ProductEditForm initialData={null} onSave={handleSave} mode="create" />;
            } else if (currentPath.includes('/users')) {
                return <UserEditForm initialData={null} onSave={handleSave} mode="create" />;
            } else if (currentPath.includes('/categories')) {
                return <CategoryEditForm initialData={null} allCategories={mockCategories} onSave={handleSave} />;
            } else if (currentPath.includes('/orders')) {
                return <OrderEditForm initialData={null} onSave={handleSave} />;
            }
            return <UserEditForm initialData={null} onSave={handleSave} mode="create" />;
        }
        
        switch (recordType) {
            case 'Product':
                return <ProductEditForm initialData={selectedRecord as ProductModel} onSave={handleSave} mode="edit" onDelete={async (id) => {
                    const resp = await ApiHelper.deleteProduct(id);
                    if (resp.success) {
                        refreshData();
                        closeEditPanel();
                    } else {
                        alert('Failed to delete product: ' + resp.message);
                    }
                }} />;
            case 'Category':
                return <CategoryEditForm initialData={selectedRecord as CategoryModel} allCategories={mockCategories} onSave={handleSave} />;
            case 'Order':
                return <OrderEditForm initialData={selectedRecord as OrderModel} onSave={handleSave} />;
            case 'Shipment':
                return <ShipmentEditForm initialData={selectedRecord as unknown as ShipmentModel} onSave={(data: ShipmentModel) => handleSave(data as unknown as EditableRecord)} />;
            case 'User':
                return <UserEditForm initialData={selectedRecord as UserModel} onSave={handleSave} mode="edit" onDelete={async (id) => {
                    const resp = await ApiHelper.deleteUser(id);
                    if (resp.success) {
                        refreshData();
                        closeEditPanel();
                    } else {
                        alert('Failed to delete user: ' + resp.message);
                    }
                }} />;
            default:
                return (
                    <div className="p-4 bg-yellow-50 border-l-4 border-yellow-500 text-yellow-800">
                        <p className="font-semibold">Form Not Found</p>
                        <p className="text-sm">Cannot identify or load the dedicated form for **{recordType}**.</p>
                    </div>
                );
        }
    };

    return (
      <div className="p-6 m-4 h-full flex flex-col">
        <div className="flex justify-between items-center border-b pb-4 mb-4">
          <h3 className="text-xl font-bold">{headerText}</h3>
          <div className="flex items-center gap-2">
            <button 
              type="button" 
              onClick={triggerFormSubmit}
              disabled={!formId}
              className={`font-bold py-2 px-4 rounded transition-colors ${formId ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}
            >
              {selectedRecord ? `Update ${recordType}` : `Create ${recordType}`}
            </button>
            <button className="text-gray-500 hover:text-gray-800 text-2xl" onClick={closeEditPanel}>&times;</button>
          </div>
        </div>
        
        <div className="flex-grow overflow-y-auto pr-2" style={{maxHeight: 'calc(100vh - 200px)'}}>
          {renderForm()}
        </div>
      </div>
    );
};

export default EditPanel;

