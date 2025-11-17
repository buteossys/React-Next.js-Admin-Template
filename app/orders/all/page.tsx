'use client';
import React from 'react';
import AdminLayout from '../../../src/components/AdminLayout';
import OrdersAllView from '../../../src/views/OrdersAllView';

export default function OrdersAllPage() {
    return (
        <AdminLayout>
            <OrdersAllView />
        </AdminLayout>
    );
}

