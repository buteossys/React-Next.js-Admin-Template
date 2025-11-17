'use client';
import React from 'react';
import AdminLayout from '../../src/components/AdminLayout';
import UsersView from '../../src/views/UsersView';

export default function UsersPage() {
    return (
        <AdminLayout>
            <UsersView />
        </AdminLayout>
    );
}

