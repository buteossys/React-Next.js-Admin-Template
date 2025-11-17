'use client';
import React from 'react';
import AdminLayout from '../../src/components/AdminLayout';
import CatalogView from '../../src/views/CatalogView';

export default function CatalogPage() {
    return (
        <AdminLayout>
            <CatalogView />
        </AdminLayout>
    );
}

