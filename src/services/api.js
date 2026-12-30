/**
 * RS Holidays Admin Panel API Service
 * Connects directly to backend at http://localhost:5000/api
 */

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  (typeof window !== "undefined" && window.__API_BASE_URL__) ||
  "http://localhost:5000/api"
).replace(/\/+$/, "");

const TOKEN_KEY = "rs_admin_token";
const USER_KEY = "rs_admin_user";

export const getStoredToken = () => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY) || localStorage.getItem("token") || null;
};

export const setStoredToken = (token) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem("token", token);
  document.cookie = `token=${token}; path=/; max-age=86400; SameSite=Lax`;
};

export const getStoredUser = () => {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_KEY) || localStorage.getItem("user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const setStoredUser = (user) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  localStorage.setItem("user", JSON.stringify(user));
};

export const clearStoredAuth = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  document.cookie = "token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT";
};

async function request(endpoint, options = {}) {
  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = `${API_BASE_URL}${cleanEndpoint}`;

  const token = getStoredToken();
  const headers = {
    Accept: "application/json",
    ...(options.headers || {}),
  };

  // Only set Content-Type to JSON if body is NOT FormData
  if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  if (token && !headers["Authorization"]) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: "include",
  });

  const contentType = res.headers.get("content-type");
  let data;
  if (contentType && contentType.includes("application/json")) {
    data = await res.json();
  } else {
    const text = await res.text();
    data = { message: text };
  }

  if (!res.ok) {
    if ((res.status === 401 || res.status === 403) && !endpoint.includes("/login")) {
      clearStoredAuth();
      if (typeof window !== "undefined" && window.location.pathname !== "/") {
        window.location.replace("/");
      }
    }
    const firstIssue =
      Array.isArray(data?.errors) && data.errors.length > 0
        ? data.errors[0]?.message
        : null;
    const message = firstIssue
      ? `${data?.message || "Validation error"}: ${firstIssue}`
      : data?.message || `Request failed with status ${res.status}`;
    throw new Error(message);
  }

  return data;
}

/**
 * Dedicated Admin Auth API
 */
export const authApi = {
  /**
   * Admin Login: Authenticates against the dedicated /admin/login endpoint
   */
  async adminLogin(payload) {
    const res = await request("/admin/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (res.token) {
      setStoredToken(res.token);
    }
    if (res.user) {
      setStoredUser(res.user);
    }
    return res;
  },

  /**
   * Alias for adminLogin
   */
  async login(payload) {
    return this.adminLogin(payload);
  },

  /**
   * Admin Logout: Clears server cookie and local storage auth
   */
  async adminLogout() {
    try {
      await request("/admin/logout", { method: "POST" });
    } catch (err) {
      console.warn("Backend logout notification failed:", err);
    } finally {
      clearStoredAuth();
    }
  },

  /**
   * Alias for adminLogout
   */
  logout() {
    return this.adminLogout();
  },

  /**
   * Fetch current admin profile from backend (strictly verifies ADMIN session)
   */
  async getAdminProfile() {
    try {
      const res = await request("/admin/me", { method: "GET" });
      if (res.user && (res.user.role || "").toUpperCase() === "ADMIN") {
        setStoredUser(res.user);
        return res.user;
      }
      clearStoredAuth();
      return null;
    } catch {
      clearStoredAuth();
      return null;
    }
  },

  getCurrentUser() {
    return getStoredUser();
  },

  isAuthenticated() {
    const token = getStoredToken();
    if (!token) return false;
    const user = getStoredUser();
    if (!user) return false;
    const role = (user.role || "").toUpperCase();
    return role === "ADMIN";
  },
};

/**
 * Packages API
 */
export const packagesApi = {
  async getAll(params = {}) {
    const searchParams = new URLSearchParams();
    if (params.search) searchParams.append("search", params.search);
    if (params.category) searchParams.append("category", params.category);
    if (params.state) searchParams.append("state", params.state);
    if (params.country) searchParams.append("country", params.country);
    if (params.isLuxury !== undefined) searchParams.append("isLuxury", String(params.isLuxury));
    if (params.isLastMinute !== undefined) searchParams.append("isLastMinute", String(params.isLastMinute));
    if (params.isDomestic !== undefined) searchParams.append("isDomestic", String(params.isDomestic));
    if (params.isDevine !== undefined) searchParams.append("isDevine", String(params.isDevine));
    if (params.isRomantic !== undefined) searchParams.append("isRomantic", String(params.isRomantic));
    if (params.isHeritage !== undefined) searchParams.append("isHeritage", String(params.isHeritage));
    if (params.page) searchParams.append("page", String(params.page));
    if (params.limit) searchParams.append("limit", String(params.limit));

    const qs = searchParams.toString();
    return request(qs ? `/packages?${qs}` : "/packages", { method: "GET" });
  },

  async getById(id) {
    return request(`/packages/${id}`, { method: "GET" });
  },

  async create(data) {
    return request("/packages", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async update(id, data) {
    return request(`/packages/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async delete(id) {
    return request(`/packages/${id}`, { method: "DELETE" });
  },
};

/**
 * Blogs API
 */
export const blogsApi = {
  async getAll(params = {}) {
    const searchParams = new URLSearchParams();
    if (params.search) searchParams.append("search", params.search);
    if (params.category) searchParams.append("category", params.category);
    if (params.status) searchParams.append("status", params.status);
    if (params.destination) searchParams.append("destination", params.destination);
    if (params.featured !== undefined) searchParams.append("featured", String(params.featured));
    if (params.page) searchParams.append("page", String(params.page));
    if (params.limit) searchParams.append("limit", String(params.limit));

    const qs = searchParams.toString();
    return request(qs ? `/blogs?${qs}` : "/blogs", { method: "GET" });
  },

  async getById(idOrSlug) {
    return request(`/blogs/${idOrSlug}`, { method: "GET" });
  },

  async create(data) {
    return request("/blogs", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async update(id, data) {
    return request(`/blogs/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async delete(id) {
    return request(`/blogs/${id}`, { method: "DELETE" });
  },
};

/**
 * Bookings API
 */
export const bookingsApi = {
  async getAll(params = {}) {
    const searchParams = new URLSearchParams();
    if (params.packageId) searchParams.append("packageId", String(params.packageId));
    if (params.isWeekendTrip !== undefined) searchParams.append("isWeekendTrip", String(params.isWeekendTrip));
    if (params.isLastMinute !== undefined) searchParams.append("isLastMinute", String(params.isLastMinute));
    if (params.status) searchParams.append("status", params.status);
    if (params.search) searchParams.append("search", params.search);
    if (params.page) searchParams.append("page", String(params.page));
    if (params.limit) searchParams.append("limit", String(params.limit));

    const qs = searchParams.toString();
    return request(qs ? `/bookings?${qs}` : "/bookings", { method: "GET" });
  },

  async getById(id) {
    return request(`/bookings/${id}`, { method: "GET" });
  },

  async getManifest(id) {
    return request(`/bookings/${id}/manifest`, { method: "GET" });
  },

  async create(data) {
    return request("/bookings", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async update(id, data) {
    return request(`/bookings/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async delete(id) {
    return request(`/bookings/${id}`, { method: "DELETE" });
  },
};

/**
 * Customer Bookings Review & CRUD API
 */
export const customerBookingsApi = {
  async getAll(params = {}) {
    const searchParams = new URLSearchParams();
    if (params.userId) searchParams.append("userId", String(params.userId));
    if (params.packageId) searchParams.append("packageId", String(params.packageId));
    if (params.departureId) searchParams.append("departureId", String(params.departureId));
    if (params.status) searchParams.append("status", params.status);
    if (params.paymentStatus) searchParams.append("paymentStatus", params.paymentStatus);
    if (params.bookingReference) searchParams.append("bookingReference", params.bookingReference);
    if (params.search) searchParams.append("search", params.search);
    if (params.page) searchParams.append("page", String(params.page));
    if (params.limit) searchParams.append("limit", String(params.limit));

    const qs = searchParams.toString();
    return request(qs ? `/customer-bookings?${qs}` : "/customer-bookings", { method: "GET" });
  },

  async getById(id) {
    return request(`/customer-bookings/${id}`, { method: "GET" });
  },

  async create(data) {
    return request("/customer-bookings", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async update(id, data) {
    return request(`/customer-bookings/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async review(id, data) {
    return request(`/customer-bookings/${id}/review`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  async assignDeparture(id, departureId) {
    return request(`/customer-bookings/${id}/departure`, {
      method: "PATCH",
      body: JSON.stringify({ departureId }),
    });
  },

  async delete(id) {
    return request(`/customer-bookings/${id}`, { method: "DELETE" });
  },
};

/**
 * Upload API
 */
export const uploadApi = {
  async uploadSingle(file) {
    const formData = new FormData();
    formData.append("image", file);
    return request("/upload/single", {
      method: "POST",
      body: formData,
    });
  },

  async uploadMultiple(files) {
    const formData = new FormData();
    for (const file of files) {
      formData.append("images", file);
    }
    return request("/upload/multiple", {
      method: "POST",
      body: formData,
    });
  },
};

/**
 * Admin User & Agent Management API
 */
export const usersApi = {
  async getAll(params = {}) {
    const query = new URLSearchParams();
    if (params.search) query.append("search", params.search);
    if (params.role) query.append("role", params.role);
    if (params.status) query.append("status", params.status);
    if (params.accountStatus) query.append("accountStatus", params.accountStatus);
    if (params.page) query.append("page", params.page);
    if (params.limit) query.append("limit", params.limit);
    const qs = query.toString();
    return request(qs ? `/admin/users?${qs}` : "/admin/users", { method: "GET" });
  },

  async getById(userId) {
    return request(`/admin/users/${userId}`, { method: "GET" });
  },

  async approveAgent(agentId) {
    return request(`/admin/agents/${agentId}/approve`, { method: "PATCH" });
  },

  async rejectAgent(agentId, reason) {
    return request(`/admin/agents/${agentId}/reject`, {
      method: "PATCH",
      body: JSON.stringify({ reason }),
    });
  },

  async updateStatus(userId, status) {
    return request(`/admin/users/${userId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },

  async terminateSession(userId) {
    return request(`/admin/users/${userId}/logout`, {
      method: "POST",
    });
  },
};

/**
 * Discount Coupons API
 */
export const couponsApi = {
  async getAll(params = {}) {
    const searchParams = new URLSearchParams();
    if (params.discountType) searchParams.append("discountType", params.discountType);
    if (params.isActive !== undefined) searchParams.append("isActive", String(params.isActive));
    if (params.isApplicableToAll !== undefined) {
      searchParams.append("isApplicableToAll", String(params.isApplicableToAll));
    }
    if (params.search) searchParams.append("search", params.search);
    if (params.page) searchParams.append("page", String(params.page));
    if (params.limit) searchParams.append("limit", String(params.limit));
    const qs = searchParams.toString();
    return request(qs ? `/coupons?${qs}` : "/coupons", { method: "GET" });
  },

  async getById(id) {
    return request(`/coupons/${id}`, { method: "GET" });
  },

  async create(data) {
    return request("/coupons", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async update(id, data) {
    return request(`/coupons/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async delete(id) {
    return request(`/coupons/${id}`, { method: "DELETE" });
  },
};

/**
 * Admin Dashboard Aggregated Stats API
 */
export const dashboardApi = {
  async getStats() {
    return request("/admin/dashboard/stats", { method: "GET" });
  },
};

/**
 * Enquiries / Queries & Agent Assignment API
 */
export const enquiriesApi = {
  async getAll(params = {}) {
    const sp = new URLSearchParams();
    if (params.enquiryType && params.enquiryType !== "ALL") sp.append("enquiryType", params.enquiryType);
    if (params.status && params.status !== "ALL") sp.append("status", params.status);
    if (params.priority && params.priority !== "ALL") sp.append("priority", params.priority);
    if (params.assignedAgentId) sp.append("assignedAgentId", String(params.assignedAgentId));
    if (params.search) sp.append("search", params.search);
    if (params.page) sp.append("page", String(params.page));
    if (params.limit) sp.append("limit", String(params.limit));
    const qs = sp.toString();
    return request(qs ? `/enquiries?${qs}` : "/enquiries", { method: "GET" });
  },

  async getById(id) {
    return request(`/enquiries/${id}`, { method: "GET" });
  },

  async assign(id, payload) {
    return request(`/enquiries/${id}/assign`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  async update(id, payload) {
    return request(`/enquiries/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  async delete(id) {
    return request(`/enquiries/${id}`, { method: "DELETE" });
  },
};

