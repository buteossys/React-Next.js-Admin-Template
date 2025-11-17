'use client';
import React from 'react';
import AdminLayout from '../../src/components/AdminLayout';
import OrdersView from '../../src/views/OrdersView';

export default function OrdersPage() {
    return (
        <AdminLayout>
            <OrdersView />
        </AdminLayout>
    );
}

