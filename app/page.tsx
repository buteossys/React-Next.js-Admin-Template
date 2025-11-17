'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import { useBackendAuth } from '../src/contexts/BackendAuthContext';

export default function HomePage() {
    const { isAuthenticated, isLoading } = useBackendAuth();
    const router = useRouter();

    React.useEffect(() => {
        if (!isLoading) {
            if (isAuthenticated) {
                router.push('/catalog/products');
            } else {
                router.push('/login');
            }
        }
    }, [isAuthenticated, isLoading, router]);

    return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4 border-gray-900"></div>
                <p className="text-gray-600">Loading...</p>
            </div>
        </div>
    );
}
