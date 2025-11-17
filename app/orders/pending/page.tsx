'use client';
import React from 'react';
import AdminLayout from '../../../src/components/AdminLayout';
import OrdersPendingView from '../../../src/views/OrdersPendingView';

export default function OrdersPendingPage() {
    return (
        <AdminLayout>
            <OrdersPendingView />
        </AdminLayout>
    );
}

