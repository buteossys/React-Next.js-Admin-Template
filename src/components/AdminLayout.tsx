// src/components/AdminLayout.tsx - Simplified (no project selection)
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import SidebarMenu from './SidebarMenu';
import { menuItems } from '../data/menuData';
import EditPanel from './EditPanel';
import { EditableRecord } from '../types/models';
import { useBackendAuth } from '../contexts/BackendAuthContext';

// A simple context to manage the state of the Edit Panel across the app
interface EditContextType {
    isEditPanelOpen: boolean;
    selectedRecord: EditableRecord;
    openEditPanel: (record: EditableRecord) => void;
    closeEditPanel: () => void;
    refreshData: () => void;
    setRefreshCallback: (callback: () => void) => void;
}

// Initialize the context with a default value
export const EditContext = React.createContext<EditContextType>({
    isEditPanelOpen: false,
    selectedRecord: null,
    openEditPanel: () => {},
    closeEditPanel: () => {},
    refreshData: () => {},
    setRefreshCallback: () => {},
});

const AdminLayout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
    const { isAuthenticated, isLoading, user } = useBackendAuth();
    const router = useRouter();
    
    // State for managing the visibility of the left Edit Panel
    const [isEditPanelOpen, setIsEditPanelOpen] = useState(false);
    // State for holding the data of the record to be edited
    const [selectedRecord, setSelectedRecord] = useState<EditableRecord>(null);
    // State for refresh callback
    const [refreshCallback, setRefreshCallback] = useState<(() => void) | null>(null);
    // State for mobile menu
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // ALL HOOKS MUST BE CALLED BEFORE ANY EARLY RETURNS
    // Redirect to login page if not authenticated
    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.push('/login');
        }
    }, [isAuthenticated, isLoading, router]);

    // Memoize callback functions BEFORE early returns
    const setRefreshCallbackFn = React.useCallback((callback: () => void) => {
        setRefreshCallback(() => callback);
    }, []);

    const openEditPanel = React.useCallback((record: EditableRecord) => {
        setSelectedRecord(record);
        setIsEditPanelOpen(true);
    }, []);
    
    const closeEditPanel = React.useCallback(() => {
        setIsEditPanelOpen(false);
        // Clear the record after the panel closes, to reset the form
        setTimeout(() => setSelectedRecord(null), 300); 
    }, []);
    
    const refreshData = React.useCallback(() => {
        if (refreshCallback) {
            refreshCallback();
        }
    }, [refreshCallback]);

    const editContextValue: EditContextType = React.useMemo(() => ({
        isEditPanelOpen,
        selectedRecord,
        openEditPanel,
        closeEditPanel,
        refreshData,
        setRefreshCallback: setRefreshCallbackFn,
    }), [isEditPanelOpen, selectedRecord, openEditPanel, closeEditPanel, refreshData, setRefreshCallbackFn]);

    // Show loading state while checking authentication
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--background)' }}>
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" style={{ borderColor: 'var(--primary)' }}></div>
                    <p style={{ color: 'var(--text-light)' }}>Loading...</p>
                </div>
            </div>
        );
    }

    // Don't render if not authenticated
    if (!isAuthenticated) {
        return null;
    }

    return (
        <EditContext.Provider value={editContextValue}>
            <div className="flex h-screen bg-gray-100">
                {/* 1. Left Section: Menu */}
                <div className="hidden lg:block w-72 flex-shrink-0">
                    <SidebarMenu items={menuItems} />
                </div>

                {/* Mobile Menu Overlay */}
                <div className={`lg:hidden fixed inset-0 z-30 bg-black bg-opacity-50 ${isMobileMenuOpen ? 'block' : 'hidden'}`} onClick={() => setIsMobileMenuOpen(false)}>
                    <div className="w-72 h-full bg-white" onClick={(e) => e.stopPropagation()}>
                        <SidebarMenu items={menuItems} />
                    </div>
                </div>

                {/* 2. Main Section: Details/Tables */}
                <main className="flex-grow p-2 sm:p-4 overflow-y-auto relative">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
                        <h1 className="text-xl sm:text-2xl font-semibold text-gray-900">Admin Dashboard</h1>
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                            {user && (
                                <Link 
                                    href="/profile"
                                    className="px-3 py-2 text-sm font-medium text-gray-700 hover:text-indigo-600 hover:underline transition-colors truncate flex-1 sm:flex-none"
                                >
                                    {user.first_name && user.last_name 
                                        ? `${user.first_name} ${user.last_name}`
                                        : user.first_name 
                                        ? user.first_name
                                        : user.email
                                    }
                                </Link>
                            )}
                            <button 
                                className="lg:hidden px-3 py-2 bg-gray-200 rounded-md font-medium text-sm whitespace-nowrap"
                                onClick={() => setIsMobileMenuOpen(true)}
                            >
                                Menu
                            </button>
                        </div>
                    </div>
                    {children}
                </main>

                {/* 3. Right Section: Edit Panel */}
                <div
                    className={`fixed top-0 right-0 h-full w-full sm:w-96 bg-white shadow-2xl z-20 
                                transition-transform duration-300 ease-in-out
                                ${isEditPanelOpen ? 'translate-x-0' : 'translate-x-full'}`}
                >
                    <EditPanel />
                </div>
            </div>
        </EditContext.Provider>
    );
};

export default AdminLayout;

// Custom hook to easily use the edit panel functions
export const useEditPanel = () => {
    const context = React.useContext(EditContext);
    return context; 
};

