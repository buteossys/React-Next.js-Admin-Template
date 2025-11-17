'use client';
import React from 'react';
import AdminLayout from '../../../src/components/AdminLayout';
import ShipmentsView from '../../../src/views/ShipmentsView';

export default function ShipmentsPage() {
    return (
        <AdminLayout>
            <ShipmentsView />
        </AdminLayout>
    );
}

