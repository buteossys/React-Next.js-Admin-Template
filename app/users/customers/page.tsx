'use client';
import React from 'react';
import AdminLayout from '../../../src/components/AdminLayout';
import UsersCustomersView from '../../../src/views/UsersCustomersView';

export default function UsersCustomersPage() {
    return (
        <AdminLayout>
            <UsersCustomersView />
        </AdminLayout>
    );
}

