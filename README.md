# Admin Template - Soar Commerce

A ready-to-use admin panel template for managing your Soar Commerce backend. This template provides a complete admin interface for managing products, orders, and users, following the same layout and schema as the Soar Commerce admin-desktop dashboard.

## Features

- **Catalog Management**: Products and categories management
- **Order Management**: View all orders, pending orders, and shipments
- **User Management**: Manage customers and admin users
- **Responsive Design**: Works on desktop and mobile devices
- **Edit Panel**: Side panel for creating and editing records
- **Authentication**: Built-in backend authentication

## Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- A Soar Commerce backend API (or compatible FastAPI e-commerce backend)
- Backend user credentials for authentication

## Quick Start

### Option 1: Use as Standalone Application

1. **Clone or copy the admin-template directory**:
   ```bash
   # If cloning from repo
   git clone <repository-url>
   cd admin-template
   
   # Or if copying locally
   cd admin-template
   ```

2. **Install dependencies**:
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Configure environment variables**:
   Create a `.env.local` file in the root directory:
   ```env
   # Required: Backend API URL
   NEXT_PUBLIC_API_URL=http://localhost:8080
   
   # Optional: Tenant ID (for multi-tenant setups)
   # If not provided, the backend will use the authenticated user's default tenant
   NEXT_PUBLIC_TENANT_ID=your-tenant-id-here
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

5. **Open your browser**:
   Navigate to [http://localhost:3000](http://localhost:3000)
   
   You'll be redirected to the login page. Use your backend user credentials to sign in.

### Option 2: Integrate into Existing Next.js App

1. **Copy the template into your project**:
   ```bash
   # Copy the admin-template folder into your Next.js app
   cp -r admin-template/src your-project/src/admin
   cp admin-template/app/globals.css your-project/app/admin-globals.css
   ```

2. **Install required dependencies** (if not already installed):
   ```bash
   npm install next@15.5.6 react@19.1.0 react-dom@19.1.0
   npm install -D tailwindcss@^4 @tailwindcss/postcss@^4
   ```

3. **Update your app structure**:
   - Ensure your Next.js app has the `app` directory structure
   - Copy the admin routes from `admin-template/app` to your project
   - Or integrate the components into your existing routes

4. **Configure environment variables** (same as Option 1)

5. **Update imports**:
   - Update import paths to match your project structure
   - For example, if you copied to `src/admin`, update:
     ```typescript
     // From:
     import { useBackendAuth } from '../contexts/BackendAuthContext';
     // To:
     import { useBackendAuth } from '@/admin/contexts/BackendAuthContext';
     ```

6. **Add admin routes**:
   Create admin routes in your Next.js app, for example:
   ```typescript
   // app/admin/page.tsx
   'use client';
   import { useRouter } from 'next/navigation';
   import { useBackendAuth } from '@/admin/contexts/BackendAuthContext';
   
   export default function AdminPage() {
     // Redirect logic here
   }
   ```

## Configuration

### Environment Variables

| Variable | Required | Description | Default |
|----------|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Yes | Backend API base URL | `http://localhost:8080` |
| `NEXT_PUBLIC_TENANT_ID` | No | Tenant ID for multi-tenant setups | None (uses user's default tenant) |

### Backend API Requirements

The admin template expects a Soar Commerce backend API with the following endpoints:

- Authentication: `/api/v1/backend/auth/login`
- Products: `/api/v1/products`
- Orders: `/api/v1/orders`
- Users: `/api/v1/users` and `/api/v1/backend/users`
- Categories: `/api/v1/categories`

All API requests include authentication via Bearer token in the `Authorization` header.

## Project Structure

```
admin-template/
├── app/                    # Next.js app directory
│   ├── catalog/           # Catalog routes
│   ├── orders/            # Order routes
│   ├── users/             # User routes
│   ├── login/             # Login page
│   ├── layout.tsx         # Root layout
│   ├── globals.css        # Global styles
│   └── page.tsx           # Home page (redirects)
├── src/
│   ├── components/        # React components
│   │   ├── AdminLayout.tsx
│   │   ├── EditPanel.tsx
│   │   ├── SidebarMenu.tsx
│   │   ├── Footer.tsx
│   │   └── [Form Components]
│   ├── contexts/          # React contexts
│   │   └── BackendAuthContext.tsx
│   ├── views/             # View components
│   │   ├── ProductsView.tsx
│   │   ├── OrdersView.tsx
│   │   └── UsersView.tsx
│   ├── utils/             # Utilities
│   │   └── apiHelper.ts   # API client
│   ├── types/             # TypeScript types
│   │   ├── models.ts
│   │   └── backendModels.ts
│   └── data/              # Static data
│       └── menuData.ts    # Menu configuration
├── public/                # Static assets
├── package.json
├── next.config.ts
└── README.md
```

## Customization

### Changing the Footer

Edit `src/components/Footer.tsx` to customize the footer text and links:

```typescript
<a href="https://soar-commerce.com">
  Soar Commerce
</a>
```

### Modifying Menu Items

Edit `src/data/menuData.ts` to add, remove, or reorder menu items:

```typescript
export const menuItems: MenuItem[] = [
  {
    id: 'catalog',
    label: 'Catalog',
    path: '/catalog',
    children: [...]
  },
  // Add your custom menu items here
];
```

### Styling

The template uses Tailwind CSS and CSS custom properties. Customize colors by editing `app/globals.css`:

```css
:root {
  --primary: #13699a;
  --primary-light: #3b82f6;
  /* Add your custom colors */
}
```

### API Configuration

The API client is in `src/utils/apiHelper.ts`. You can modify:
- API endpoint paths
- Request/response transformations
- Error handling
- Authentication logic

## Building for Production

```bash
npm run build
npm start
```

This creates an optimized production build and starts the production server.

## Deployment

### Docker

The template includes a Dockerfile for containerized deployment.

**Build the image:**
```bash
# Basic build
docker build -t admin-template .

# Build with environment variables
docker build \
  --build-arg NEXT_PUBLIC_API_URL=https://api.example.com \
  --build-arg NEXT_PUBLIC_TENANT_ID=your-tenant-id \
  -t admin-template .
```

**Run the container:**
```bash
# Basic run
docker run -p 3000:3000 admin-template

# Run with environment variables
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_API_URL=https://api.example.com \
  -e NEXT_PUBLIC_TENANT_ID=your-tenant-id \
  admin-template
```

**Using Docker Compose:**
```bash
# Create .env file (optional)
echo "NEXT_PUBLIC_API_URL=https://api.example.com" > .env
echo "NEXT_PUBLIC_TENANT_ID=your-tenant-id" >> .env

# Start with docker-compose
docker-compose up -d

# View logs
docker-compose logs -f

# Stop
docker-compose down
```

**Note:** For production, prefer passing environment variables at runtime rather than build time for flexibility.

### Vercel (Recommended)

1. Push your code to a Git repository
2. Import the project in Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Other Platforms

The template works with any platform that supports Next.js:
- Netlify
- Railway
- AWS Amplify
- Google Cloud Run
- Azure Container Apps

## Troubleshooting

### Authentication Issues

- Verify `NEXT_PUBLIC_API_URL` is correct
- Ensure backend is running and accessible
- Check browser console for API errors
- Verify backend user credentials

### API Connection Errors

- Check CORS settings on your backend
- Verify the API URL format (no trailing slash)
- Ensure backend is accepting requests from your frontend domain

### Tenant ID Issues

- If using multi-tenant setup, set `NEXT_PUBLIC_TENANT_ID`
- For single-tenant setups, leave it unset
- Verify tenant ID matches your backend configuration

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## License

This template is provided for use with Soar Commerce. See your Soar Commerce license for details.

## Support

For issues and questions:
- Check the [Soar Commerce documentation](https://soar-commerce.com)
- Review the API documentation
- Contact Soar Commerce support

## Powered by

[Soar Commerce](https://soar-commerce.com) - Headless e-commerce platform built with FastAPI.
