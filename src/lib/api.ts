import axios from "axios";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export const apiClient = axios.create({
  baseURL: `${BASE_URL}/api`,
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

// Attach access token from Zustand store (read from localStorage)
apiClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem("arctiq-auth");
      if (raw) {
        const parsed = JSON.parse(raw);
        const token = parsed?.state?.accessToken;
        if (token) {
          config.headers["Authorization"] = `Bearer ${token}`;
        }
      }
    } catch {
      // ignore
    }
  }
  return config;
});

// On 401: attempt silent token refresh, then retry once. If refresh fails, clear auth and redirect.
let isRefreshing = false;
let pendingQueue: Array<{ resolve: (token: string) => void; reject: (err: unknown) => void }> = [];

function processQueue(error: unknown, token: string | null) {
  pendingQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token!)));
  pendingQueue = [];
}

apiClient.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    if (err.response?.status !== 401 || original._retry || typeof window === "undefined") {
      return Promise.reject(err);
    }

    // Try to get stored refresh token
    let storedRefresh: string | null = null;
    try {
      const raw = localStorage.getItem("arctiq-auth");
      if (raw) storedRefresh = JSON.parse(raw)?.state?.refreshToken ?? null;
    } catch { /* ignore */ }

    if (!storedRefresh) {
      localStorage.removeItem("arctiq-auth");
      localStorage.removeItem("arctiq-cart");
      window.location.href = "/login";
      return Promise.reject(err);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pendingQueue.push({ resolve, reject });
      }).then((token) => {
        original.headers["Authorization"] = `Bearer ${token}`;
        return apiClient(original);
      });
    }

    original._retry = true;
    isRefreshing = true;

    try {
      const res = await axios.post(`${BASE_URL}/api/auth/refresh`, { refreshToken: storedRefresh });
      const { accessToken, refreshToken: newRefresh } = res.data.data;

      // Patch localStorage directly so the request interceptor picks it up
      const raw = localStorage.getItem("arctiq-auth");
      if (raw) {
        const parsed = JSON.parse(raw);
        parsed.state.accessToken = accessToken;
        parsed.state.refreshToken = newRefresh;
        localStorage.setItem("arctiq-auth", JSON.stringify(parsed));
      }

      apiClient.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`;
      original.headers["Authorization"] = `Bearer ${accessToken}`;
      processQueue(null, accessToken);
      return apiClient(original);
    } catch (refreshErr) {
      processQueue(refreshErr, null);
      localStorage.removeItem("arctiq-auth");
      localStorage.removeItem("arctiq-cart");
      window.location.href = "/login";
      return Promise.reject(refreshErr);
    } finally {
      isRefreshing = false;
    }
  }
);

// ─── Helper ──────────────────────────────────────────────────────────────────

function data<T>(res: { data: { data: T } }): T {
  return res.data.data;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarUrl: string | null;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  user: AuthUser;
}

export const authApi = {
  signup: (body: { name: string; email: string; password: string }) =>
    apiClient.post<{ data: AuthResponse }>("/auth/signup", body).then(data),

  login: (body: { email: string; password: string }) =>
    apiClient.post<{ data: AuthResponse }>("/auth/login", body).then(data),

  refresh: (refreshToken: string) =>
    apiClient.post<{ data: AuthResponse }>("/auth/refresh", { refreshToken }).then(data),

  logout: (refreshToken: string) =>
    apiClient.post("/auth/logout", { refreshToken }),
};

// ─── Products ─────────────────────────────────────────────────────────────────

export interface ProductVariant {
  id: string;
  size: string;
  color: string;
  stock: number;
  sku: string;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  badge: "BESTSELLER" | "NEW" | "LIMITED" | null;
  rating: number;
  reviewCount: number;
  collection: { id: string; name: string; slug: string } | null;
  category: { id: string; name: string; slug: string } | null;
  images: string[];
  variants: ProductVariant[];
}

export interface PageResponse<T> {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface CollectionData {
  id: string;
  name: string;
  slug: string;
  description: string;
  coverImage: string | null;
  categories: { id: string; name: string; slug: string }[];
}

export const productsApi = {
  list: (params: {
    collection?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    search?: string;
    sort?: string;
    page?: number;
    size?: number;
  }) =>
    apiClient
      .get<{ data: PageResponse<Product> }>("/products", { params })
      .then(data),

  bySlug: (slug: string) =>
    apiClient.get<{ data: Product }>(`/products/${slug}`).then(data),

  collections: () =>
    apiClient.get<{ data: CollectionData[] }>("/collections").then(data),
};

// ─── Cart ─────────────────────────────────────────────────────────────────────

export interface CartItem {
  id: string;
  productId: string;
  productTitle: string;
  productSlug: string;
  productImage: string | null;
  collection: string | null;
  price: number;
  size: string;
  color: string;
  quantity: number;
  lineTotal: number;
}

export interface CartData {
  cartId: string;
  items: CartItem[];
  subtotal: number;
  totalItems: number;
}

export const cartApi = {
  get: () => apiClient.get<{ data: CartData }>("/cart").then(data),

  add: (body: { productId: string; size: string; color: string; quantity: number }) =>
    apiClient.post<{ data: CartData }>("/cart/items", body).then(data),

  update: (itemId: string, quantity: number) =>
    apiClient.patch<{ data: CartData }>(`/cart/items/${itemId}`, { quantity }).then(data),

  remove: (itemId: string) =>
    apiClient.delete<{ data: CartData }>(`/cart/items/${itemId}`).then(data),

  clear: () => apiClient.delete("/cart"),
};

// ─── Wishlist ─────────────────────────────────────────────────────────────────

export const wishlistApi = {
  get: () => apiClient.get<{ data: Product[] }>("/wishlist").then(data),

  toggle: (productId: string) =>
    apiClient
      .post<{ data: { wishlisted: boolean } }>(`/wishlist/toggle/${productId}`)
      .then(data),

  remove: (productId: string) => apiClient.delete(`/wishlist/${productId}`),
};

// ─── Orders ──────────────────────────────────────────────────────────────────

export interface OrderItem {
  id: string;
  productId: string;
  productTitle: string;
  productImage: string | null;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface OrderData {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  couponCode: string | null;
  shippingAddress: {
    fullName: string;
    line1: string;
    line2: string | null;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  items: OrderItem[];
  trackingNumber: string | null;
  createdAt: string;
  shippedAt: string | null;
  deliveredAt: string | null;
}

export const ordersApi = {
  create: (body: {
    shippingAddress: {
      fullName: string;
      line1: string;
      line2?: string;
      city: string;
      state: string;
      postalCode: string;
      country?: string;
    };
    couponCode?: string;
    paymentMethod?: string;
  }) => apiClient.post<{ data: OrderData }>("/orders", body).then(data),

  list: (page = 0, size = 10) =>
    apiClient
      .get<{ data: PageResponse<OrderData> }>("/orders", { params: { page, size } })
      .then(data),

  get: (orderId: string) =>
    apiClient.get<{ data: OrderData }>(`/orders/${orderId}`).then(data),

  cancel: (orderId: string) =>
    apiClient.post<{ data: OrderData }>(`/orders/${orderId}/cancel`).then(data),
};

// ─── User ─────────────────────────────────────────────────────────────────────

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  provider: string;
  avatarUrl: string | null;
  createdAt: string;
}

export const userApi = {
  me: () => apiClient.get<{ data: UserProfile }>("/users/me").then(data),

  update: (body: { name: string; avatarUrl?: string }) =>
    apiClient.put<{ data: UserProfile }>("/users/me", body).then(data),

  changePassword: (body: { currentPassword: string; newPassword: string }) =>
    apiClient.put("/users/me/password", body),
};

// ─── Addresses ────────────────────────────────────────────────────────────────

export interface Address {
  id: string;
  fullName: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string | null;
  isDefault: boolean;
}

export const addressApi = {
  list: () => apiClient.get<{ data: Address[] }>("/users/me/addresses").then(data),

  create: (body: Omit<Address, "id" | "isDefault">) =>
    apiClient.post<{ data: Address }>("/users/me/addresses", body).then(data),

  update: (id: string, body: Partial<Omit<Address, "id">>) =>
    apiClient.put<{ data: Address }>(`/users/me/addresses/${id}`, body).then(data),

  delete: (id: string) => apiClient.delete(`/users/me/addresses/${id}`),

  setDefault: (id: string) =>
    apiClient.patch<{ data: Address }>(`/users/me/addresses/${id}/default`).then(data),
};

// ─── Google OAuth URL ──────────────────────────────────────────────────────────

export const oauthGoogleUrl = `${BASE_URL}/oauth2/authorization/google`;
