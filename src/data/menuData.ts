// src/data/menuData.ts - Simplified menu for admin template

export interface MenuItem {
  id: string;
  label: string;
  path: string;
  icon?: string;
  children?: MenuItem[];
}

export const menuItems: MenuItem[] = [
  {
    id: 'catalog',
    label: 'Catalog',
    path: '/catalog',
    children: [
      {
        id: 'products',
        label: 'Products',
        path: '/catalog/products',
      },
      {
        id: 'categories',
        label: 'Categories',
        path: '/catalog/categories',
      },
    ],
  },
  {
    id: 'orders',
    label: 'Orders',
    path: '/orders',
    children: [
      {
        id: 'allOrders',
        label: 'All Orders',
        path: '/orders/all',
      },
      {
        id: 'pendingOrders',
        label: 'Pending',
        path: '/orders/pending',
      },
      {
        id: 'shipments',
        label: 'Shipments',
        path: '/orders/shipments',
      },
    ],
  },
  {
    id: 'users',
    label: 'Users',
    path: '/users',
    children: [
      {
        id: 'customers',
        label: 'Customers',
        path: '/users/customers',
      },
      {
        id: 'admins',
        label: 'Admin Users',
        path: '/users/admins',
      },
    ],
  },
];

