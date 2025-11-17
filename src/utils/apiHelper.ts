// src/utils/apiHelper.ts - Simplified for admin template (no project selection)
import { 
  ProductModel, UserModel, OrderModel,
  CategoryModel, ShipmentModel,
  EditableRecord
} from '../types/models'; 

// Get API URL from environment variable - developers configure this
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
const BASE_PATH = `${API_BASE_URL}/api/v1`;

// Optional: Get tenant ID from environment variable (for multi-tenant setups)
// If not set, the backend may use a default tenant or the authenticated user's tenant
function getTenantId(): string | null {
  if (typeof window !== 'undefined') {
    // Check environment variable first, then localStorage as fallback
    return process.env.NEXT_PUBLIC_TENANT_ID || localStorage.getItem('tenant_id') || null;
  }
  return process.env.NEXT_PUBLIC_TENANT_ID || null;
}

// Standard headers for sending JSON data
const defaultHeaders = {
  'Content-Type': 'application/json',
};

/**
 * Interface for a standardized API response wrapper.
 */
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T | null;
  error?: any;
}

// Generic Fetch Utility
async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {},
  includeTenantId: boolean = true
): Promise<ApiResponse<T>> {
  let url = `${BASE_PATH}${endpoint}`;
  
  // Force HTTPS for production-like URLs
  if (url.includes('run.app') && url.startsWith('http://')) {
    url = url.replace('http://', 'https://');
  }
  
  // Add cache-busting query parameter
  const separator = url.includes('?') ? '&' : '?';
  const cacheBuster = `_t=${Date.now()}`;
  url = `${url}${separator}${cacheBuster}`;
  
  // Build headers
  const headers: Record<string, string> = {
    ...(options.body instanceof FormData ? {} : defaultHeaders),
    ...(options.headers as Record<string, string> || {}),
  };
  
  // Add X-Tenant-ID header if tenant ID is available
  if (includeTenantId) {
    const tenantId = getTenantId();
    if (tenantId) {
      headers['X-Tenant-ID'] = tenantId;
    }
  }
  
  // Add authorization header
  const token = getBackendAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  try {
    const response = await fetch(url, {
      ...options,
      headers,
      cache: 'no-store',
      credentials: 'include',
    });

    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
      } catch {
        return {
          success: false,
          message: `HTTP Error: ${response.status} ${response.statusText}. Backend may not be running.`,
          data: null,
          error: { status: response.status, statusText: response.statusText },
        };
      }
      
      // Check for authentication errors (401 Unauthorized)
      if (response.status === 401) {
        const errorMessage = errorData.detail || errorData.message || '';
        const isTokenExpired = errorMessage.toLowerCase().includes('expired') || 
                              errorMessage.toLowerCase().includes('token') ||
                              errorMessage.toLowerCase().includes('unauthorized');
        
        if (isTokenExpired) {
          setTimeout(() => {
            if (typeof window !== 'undefined') {
              localStorage.removeItem('backend_auth_token');
              localStorage.removeItem('backend_user_id');
              window.dispatchEvent(new CustomEvent('auth-token-expired'));
              window.location.href = '/login';
            }
          }, 100);
        }
      }
      
      return {
        success: false,
        message: errorData.detail || `HTTP Error: ${response.status} ${response.statusText}`,
        data: null,
        error: errorData,
      };
    }
    
    // Check for empty body (e.g., successful DELETE)
    const text = await response.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        return {
          success: false,
          message: 'Invalid JSON response from server',
          data: null,
          error: { responseText: text },
        };
      }
    }
    
    return {
      success: true,
      message: 'Request successful.',
      data: data as T,
    };

  } catch (error) {
    console.error("API Fetch failed:", error);
    return {
      success: false,
      message: `Network or parsing error: ${error instanceof Error ? error.message : 'Unknown error'}`,
      data: null,
      error: error,
    };
  }
}

// Helper function to get backend auth token from localStorage
function getBackendAuthToken(): string {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('backend_auth_token') || '';
  }
  return '';
}

// Export helper to set/get token
export const BackendAuth = {
  setToken: (token: string) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('backend_auth_token', token);
    }
  },
  getToken: (): string => {
    return getBackendAuthToken();
  },
  clearToken: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('backend_auth_token');
    }
  },
  isAuthenticated: (): boolean => {
    return !!getBackendAuthToken();
  }
};

export const ApiHelper = {
  
  // --- PRODUCTS ---
  getProducts: async (opts?: { skip?: number; limit?: number }): Promise<ApiResponse<ProductModel[]>> => {
    const skip = opts?.skip ?? 0;
    const limit = opts?.limit ?? 100;
    const response = await apiFetch<any[]>(`/products?skip=${skip}&limit=${limit}`);
    
    // Transform backend ProductModel to frontend ProductModel format
    if (response.success && response.data) {
      const transformedProducts = response.data.map((product: any) => {
        const stockValue = product.stock !== undefined ? product.stock : 0;
        return {
          ...product,
          price: product.base_price ?? product.price ?? 0,
          stock: stockValue,
        };
      });
      
      transformedProducts.forEach((product: any) => {
        Object.keys(product).forEach(key => {
          if (product[key] === undefined) {
            delete product[key];
          }
        });
      });
      
      return {
        ...response,
        data: transformedProducts as ProductModel[]
      };
    }
    
    return response as ApiResponse<ProductModel[]>;
  },
  
  getProduct: async (id: string): Promise<ApiResponse<ProductModel>> => {
    const response = await apiFetch<any>(`/products?id=${id}`);
    
    if (response.success && response.data) {
      const productData = Array.isArray(response.data) ? response.data[0] : response.data;
      if (productData) {
        const transformedProduct = {
          ...productData,
          price: productData.base_price ?? productData.price ?? 0,
          stock: productData.stock ?? 0,
        };
        delete transformedProduct.tenant_id;
        delete transformedProduct.base_price;
        
        return {
          ...response,
          data: transformedProduct as ProductModel
        };
      }
    }
    
    return response as ApiResponse<ProductModel>;
  },
  
  createProduct: async (data: any): Promise<ApiResponse<ProductModel>> => {
    const tenantId = getTenantId();
    if (!tenantId) {
      return {
        success: false,
        message: 'Tenant ID is required. Please set NEXT_PUBLIC_TENANT_ID environment variable or tenant_id in localStorage.',
        data: null,
        error: { detail: 'Missing tenant_id' }
      };
    }

    const backendData = {
      ...data,
      base_price: data.base_price ?? data.price ?? 0,
      tenant_id: tenantId,
    };
    delete backendData.price;
    
    const response = await apiFetch<any>('/products', {
      method: 'POST',
      body: JSON.stringify(backendData)
    });
    
    if (response.success && response.data) {
      const transformed = {
        ...response.data,
        price: response.data.base_price ?? response.data.price ?? 0,
        stock: response.data.stock ?? 0,
      };
      delete transformed.tenant_id;
      delete transformed.base_price;
      return {
        ...response,
        data: transformed as ProductModel
      };
    }
    
    return response as ApiResponse<ProductModel>;
  },
  
  updateProduct: async (id: string, data: any): Promise<ApiResponse<ProductModel>> => {
    const backendData = {
      ...data,
      base_price: data.base_price ?? data.price ?? 0,
    };
    delete backendData.price;
    
    const response = await apiFetch<any>(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(backendData)
    });
    
    if (response.success && response.data) {
      const productData = Array.isArray(response.data) ? response.data[0] : response.data;
      if (productData) {
        const transformed = {
          ...productData,
          price: productData.base_price ?? productData.price ?? 0,
          stock: productData.stock ?? 0,
        };
        delete transformed.tenant_id;
        delete transformed.base_price;
        return {
          ...response,
          data: transformed as ProductModel
        };
      }
    }
    
    return response as ApiResponse<ProductModel>;
  },
  
  deleteProduct: async (id: string): Promise<ApiResponse<void>> => {
    return apiFetch<void>(`/products?id=${id}`, {
      method: 'DELETE'
    });
  },
  
  bulkUploadProducts: async (file: File): Promise<ApiResponse<{
    message: string;
    success_count: number;
    failure_count: number;
    created_ids: string[];
    failed_rows: Array<{
      row_index: number;
      data: Record<string, any>;
      error: string;
    }>;
  }>> => {
    const formData = new FormData();
    formData.append('file', file);
    return apiFetch('/products/bulk-upload', {
      method: 'POST',
      body: formData,
    });
  },
  
  // --- USERS ---
  getUsers: async (): Promise<ApiResponse<UserModel[]>> => {
    return apiFetch<UserModel[]>('/users');
  },
  
  getUser: async (id: string): Promise<ApiResponse<UserModel>> => {
    return apiFetch<UserModel>(`/users?id=${id}`);
  },
  
  createUser: async (data: UserModel): Promise<ApiResponse<UserModel>> => {
    return apiFetch<UserModel>('/users', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  
  updateUser: async (id: string, data: UserModel): Promise<ApiResponse<UserModel>> => {
    return apiFetch<UserModel>(`/users?id=${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },
  
  deleteUser: async (id: string): Promise<ApiResponse<void>> => {
    return apiFetch<void>(`/users?id=${id}`, {
      method: 'DELETE'
    });
  },
  
  // --- ORDERS ---
  getOrders: async (): Promise<ApiResponse<OrderModel[]>> => {
    return apiFetch<OrderModel[]>('/orders');
  },
  
  getOrder: async (id: string): Promise<ApiResponse<OrderModel>> => {
    const res = await apiFetch<any>(`/orders?id=${id}`);
    if (res.success && Array.isArray(res.data)) {
      const first = res.data[0] ?? null;
      return { success: true, message: res.message, data: first } as ApiResponse<OrderModel>;
    }
    return res as ApiResponse<OrderModel>;
  },
  
  updateOrder: async (id: string, data: OrderModel): Promise<ApiResponse<OrderModel>> => {
    return apiFetch<OrderModel>(`/orders?id=${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },
  
  deleteOrder: async (id: string): Promise<ApiResponse<void>> => {
    return apiFetch<void>(`/orders?id=${id}`, {
      method: 'DELETE'
    });
  },
  
  // --- CATEGORIES ---
  getCategories: async (): Promise<ApiResponse<CategoryModel[]>> => {
    return apiFetch<CategoryModel[]>('/categories');
  },
  
  getCategory: async (id: string): Promise<ApiResponse<CategoryModel>> => {
    return apiFetch<CategoryModel>(`/categories?id=${id}`);
  },
  
  // --- SHIPPING ---
  getShippingRates: async (data: any): Promise<ApiResponse<any>> => {
    const url = `${API_BASE_URL}/api/v1/shipping/rates`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: defaultHeaders,
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return {
          success: false,
          message: errorData.detail || `HTTP Error: ${response.status} ${response.statusText}`,
          data: null,
          error: errorData,
        };
      }
      const json = await response.json();
      return { success: true, message: 'Request successful.', data: json };
    } catch (error) {
      return { success: false, message: 'Network error', data: null, error };
    }
  },
  
  purchaseShippingLabel: async (data: any): Promise<ApiResponse<any>> => {
    const url = `${API_BASE_URL}/api/v1/shipping/purchase-label`;
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: defaultHeaders,
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return {
          success: false,
          message: errorData.detail || `HTTP Error: ${response.status} ${response.statusText}`,
          data: null,
          error: errorData,
        };
      }
      const json = await response.json();
      return { success: true, message: 'Request successful.', data: json };
    } catch (error) {
      return { success: false, message: 'Network error', data: null, error };
    }
  },
  
  // --- UPLOAD ---
  uploadImage: async (file: File): Promise<ApiResponse<{url: string}>> => {
    const formData = new FormData();
    formData.append('image', file);
    return apiFetch<{url: string}>('/upload', {
      method: 'POST',
      body: formData,
    });
  },
  
  // --- SAVE METHODS (CREATE OR UPDATE) ---
  saveProduct: async (data: ProductModel): Promise<ApiResponse<ProductModel>> => {
    const tenantId = getTenantId();
    if (!tenantId) {
      return {
        success: false,
        message: 'Tenant ID is required. Please set NEXT_PUBLIC_TENANT_ID environment variable or tenant_id in localStorage.',
        data: null,
        error: { detail: 'Missing tenant_id' }
      };
    }

    const cleanData: any = {
      ...data,
      base_price: typeof data.price === 'number' ? data.price : 0,
      tenant_id: tenantId,
    };
    delete cleanData.price;
    
    // Remove undefined/empty optional fields
    if (cleanData.dimensions && Object.keys(cleanData.dimensions).length === 0) {
      delete cleanData.dimensions;
    }
    if (cleanData.package_dimensions && Object.keys(cleanData.package_dimensions).length === 0) {
      delete cleanData.package_dimensions;
    }
    if (cleanData.materials && cleanData.materials.length === 0) {
      delete cleanData.materials;
    }
    if (cleanData.metadata && Object.keys(cleanData.metadata).length === 0) {
      delete cleanData.metadata;
    }
    
    Object.keys(cleanData).forEach(key => {
      if (cleanData[key] === undefined) {
        delete cleanData[key];
      }
    });
    
    if (data.id) {
      return ApiHelper.updateProduct(data.id, cleanData);
    } else {
      return ApiHelper.createProduct(cleanData);
    }
  },
  
  saveUser: async (data: UserModel): Promise<ApiResponse<UserModel>> => {
    if (data.id) {
      return ApiHelper.updateUser(data.id, data);
    } else {
      return ApiHelper.createUser(data);
    }
  },
  
  saveOrder: async (data: OrderModel): Promise<ApiResponse<OrderModel>> => {
    if (data.id) {
      return ApiHelper.updateOrder(data.id, data);
    } else {
      throw new Error('Orders cannot be created directly');
    }
  },

  // --- BACKEND AUTH ---
  backendLogin: async (email: string, password: string): Promise<ApiResponse<any>> => {
    return apiFetch<any>('/backend/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }, false); // Don't include tenant ID for auth
  },

  // --- BACKEND USERS ---
  getBackendUsers: async (): Promise<ApiResponse<any[]>> => {
    return apiFetch<any[]>('/backend/users', {}, false); // Don't include tenant ID for admin endpoints
  },
  
  getBackendUser: async (userId: string): Promise<ApiResponse<any>> => {
    return apiFetch<any>(`/backend/users/${userId}`, {}, false);
  },
  
  updateBackendUser: async (userId: string, updates: {
    first_name?: string;
    last_name?: string;
    password?: string;
  }): Promise<ApiResponse<any>> => {
    return apiFetch<any>(`/backend/users/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify(updates)
    }, false);
  },
};

