'use client';
import React from 'react';
import AdminLayout from '../../../src/components/AdminLayout';
import ProductsView from '../../../src/views/ProductsView';

export default function ProductsPage() {
    return (
        <AdminLayout>
            <ProductsView />
        </AdminLayout>
    );
}

