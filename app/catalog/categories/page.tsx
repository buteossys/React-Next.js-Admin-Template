'use client';
import React from 'react';
import AdminLayout from '../../../src/components/AdminLayout';
import CategoriesView from '../../../src/views/CategoriesView';

export default function CategoriesPage() {
    return (
        <AdminLayout>
            <CategoriesView />
        </AdminLayout>
    );
}

