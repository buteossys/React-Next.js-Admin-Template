'use client';
import React from 'react';
import AdminLayout from '../../../src/components/AdminLayout';
import UsersAdminsView from '../../../src/views/UsersAdminsView';

export default function UsersAdminsPage() {
    return (
        <AdminLayout>
            <UsersAdminsView />
        </AdminLayout>
    );
}

