import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token') || localStorage.getItem('auth_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  parent_id?: number | null;
  is_active?: boolean;
  children_count?: number;
  products_count?: number;
}

export interface Vendor {
  id: number;
  name: string;
  email?: string;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  price: string;
  compare_at_price: string | null;
  stock: number;
  sku: string | null;
  is_active: boolean;
  category_id?: number;
  vendor_id?: number;
  image?: string | null;
  category?: Category;
  vendor?: Vendor;
}

export interface Address {
  name?: string;
  street?: string;
  city?: string;
  postal_code?: string;
  country?: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'vendor' | 'manager' | 'customer';
  email_verified_at?: string | null;
}

export interface OrderItem {
  id: number;
  product_id: number;
  product_name: string;
  unit_price: string;
  quantity: number;
  total: string;
  product_slug?: string;
  slug?: string;
}

export interface Order {
  id: number;
  number: string;
  status: string;
  subtotal: string;
  tax: string;
  shipping: string;
  discount: string;
  total: string;
  shipping_address?: Address | null;
  billing_address?: Address | null;
  notes?: string | null;
  items: OrderItem[];
  created_at: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta?: { current_page: number; last_page: number; per_page: number; total: number };
}

export interface AuthResponse { token: string; token_type: string; }
export interface LoginCredentials { email: string; password: string; }
export interface RegisterData { name: string; email: string; password: string; password_confirmation: string; }

export const productsApi = {
  list: (filters: Record<string, any> = {}) => api.get<PaginatedResponse<Product>>('/products', { params: filters }),
  show: (id: number | string) => api.get<Product>(`/products/${id}`),
};

export const categoriesApi = {
  list: () => api.get<{ data: Category[] }>('/categories'),
};

export const ordersApi = {
  list: () => api.get<PaginatedResponse<Order>>('/orders'),
  show: (id: number) => api.get<Order>(`/orders/${id}`),
  create: (data: { items: Array<{ product_id: number; quantity: number }>; shipping_address: Address; billing_address?: Address; notes?: string }) =>
    api.post<Order>('/orders', data),
};

export const meApi = {
  get: () => api.get<User>('/user'),
};

export const authApi = {
  login: (credentials: LoginCredentials) => api.post<AuthResponse>('/login', credentials),
  register: (data: RegisterData) => api.post<AuthResponse>('/register', data),
  logout: () => api.post('/logout'),
};
