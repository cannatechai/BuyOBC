import { apiRequest } from "./queryClient";

/**
 * API Client for backend communication
 */
export const api = {
  // Auth
  login: async (email: string, password: string) => {
    const res = await apiRequest("POST", "/api/auth/login", { email, password });
    return res.json();
  },
  
  register: async (userData: any) => {
    const res = await apiRequest("POST", "/api/auth/register", userData);
    return res.json();
  },
  
  logout: async () => {
    const res = await apiRequest("POST", "/api/auth/logout");
    return res.json();
  },
  
  // Products
  getProducts: async (filters?: { category?: string; featured?: boolean }) => {
    const queryParams = new URLSearchParams();
    if (filters?.category) queryParams.append("category", filters.category);
    if (filters?.featured !== undefined) queryParams.append("featured", filters.featured.toString());
    
    const res = await apiRequest("GET", `/api/products?${queryParams.toString()}`);
    return res.json();
  },
  
  getFeaturedProducts: async () => {
    const res = await apiRequest("GET", "/api/products/featured");
    return res.json();
  },
  
  getCategories: async () => {
    const res = await apiRequest("GET", "/api/products/categories");
    return res.json();
  },
  
  getProduct: async (id: number) => {
    const res = await apiRequest("GET", `/api/products/${id}`);
    return res.json();
  },
  
  createProduct: async (productData: any) => {
    const res = await apiRequest("POST", "/api/products", productData);
    return res.json();
  },
  
  updateProduct: async (id: number, productData: any) => {
    const res = await apiRequest("PUT", `/api/products/${id}`, productData);
    return res.json();
  },
  
  deleteProduct: async (id: number) => {
    const res = await apiRequest("DELETE", `/api/products/${id}`);
    return res.json();
  },
  
  // Weedmaps
  getWeedmapsMenu: async () => {
    const res = await apiRequest("GET", "/api/weedmaps/menu");
    return res.json();
  },
  
  // Orders
  getOrders: async (userId: number) => {
    const res = await apiRequest("GET", `/api/orders?userId=${userId}`);
    return res.json();
  },
  
  createOrder: async (orderData: any, orderItems: any[]) => {
    const res = await apiRequest("POST", "/api/orders", { order: orderData, items: orderItems });
    return res.json();
  },
  
  getOrder: async (id: number) => {
    const res = await apiRequest("GET", `/api/orders/${id}`);
    return res.json();
  },
  
  updateOrderStatus: async (id: number, status: string) => {
    const res = await apiRequest("PATCH", `/api/orders/${id}/status`, { status });
    return res.json();
  },
  
  // Loyalty
  getUserLoyalty: async (userId: number) => {
    const res = await apiRequest("GET", `/api/loyalty/user?userId=${userId}`);
    return res.json();
  },
  
  redeemReward: async (userId: number, rewardId: number) => {
    const res = await apiRequest("POST", `/api/loyalty/redeem/${rewardId}`, { userId });
    return res.json();
  },
  
  // Radio
  getRadioChannels: async () => {
    const res = await apiRequest("GET", "/api/radio/channels");
    return res.json();
  },
  
  getCurrentRadioTrack: async (channelId?: number) => {
    const query = channelId ? `?channelId=${channelId}` : "";
    const res = await apiRequest("GET", `/api/radio/current${query}`);
    return res.json();
  },
  
  // Videos
  getFeaturedVideos: async () => {
    const res = await apiRequest("GET", "/api/videos/featured");
    return res.json();
  },
  
  getVideos: async () => {
    const res = await apiRequest("GET", "/api/videos");
    return res.json();
  },
  
  getVideo: async (id: number) => {
    const res = await apiRequest("GET", `/api/videos/${id}`);
    return res.json();
  },
  
  // Notifications
  getNotifications: async (userId: number) => {
    const res = await apiRequest("GET", `/api/notifications?userId=${userId}`);
    return res.json();
  },
  
  createNotification: async (notificationData: any) => {
    const res = await apiRequest("POST", "/api/notifications", notificationData);
    return res.json();
  },
  
  markNotificationAsRead: async (id: number) => {
    const res = await apiRequest("PATCH", `/api/notifications/${id}/read`);
    return res.json();
  },
  
  markAllNotificationsAsRead: async (userId: number) => {
    const res = await apiRequest("POST", "/api/notifications/mark-all-read", { userId });
    return res.json();
  },
  
  // Supplier
  getSupplierProducts: async (supplierId: number) => {
    const res = await apiRequest("GET", `/api/supplier/products?supplierId=${supplierId}`);
    return res.json();
  },
  
  getTopSellingProducts: async (supplierId: number) => {
    const res = await apiRequest("GET", `/api/supplier/products/top?supplierId=${supplierId}`);
    return res.json();
  },
  
  getRecentOrders: async (supplierId: number) => {
    const res = await apiRequest("GET", `/api/supplier/orders/recent?supplierId=${supplierId}`);
    return res.json();
  },
  
  getAnalyticsSummary: async (supplierId: number) => {
    const res = await apiRequest("GET", `/api/supplier/analytics/summary?supplierId=${supplierId}`);
    return res.json();
  },
  
  getSalesData: async (supplierId: number, period: string) => {
    const res = await apiRequest("GET", `/api/supplier/analytics/sales?supplierId=${supplierId}&period=${period}`);
    return res.json();
  },
  
  getInventoryAlerts: async (supplierId: number) => {
    const res = await apiRequest("GET", `/api/supplier/inventory/alerts?supplierId=${supplierId}`);
    return res.json();
  },
  
  resolveInventoryAlert: async (id: number, action: "restock" | "view") => {
    const res = await apiRequest("POST", `/api/supplier/inventory/alerts/${id}/${action}`);
    return res.json();
  },
  
  // Push Notifications
  registerPushToken: async (userId: number, fcmToken: string) => {
    const res = await apiRequest("POST", "/api/push/register", { userId, fcmToken });
    return res.json();
  }
};

export default api;
