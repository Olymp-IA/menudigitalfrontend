// ============================================
// API CLIENT - Comunicación con backend
// ============================================

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

class ApiClient {
    constructor() {
        this.baseUrl = API_URL;
    }

    getToken() {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('token');
        }
        return null;
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        const token = this.getToken();

        const config = {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...(token && { Authorization: `Bearer ${token}` }),
                ...options.headers,
            },
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Error en la solicitud');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // Auth
    async login(username, password) {
        return this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password }),
        });
    }

    async getMe() {
        return this.request('/auth/me');
    }

    async getUsers(role) {
        const query = role ? `?role=${role}` : '';
        return this.request(`/auth/users${query}`);
    }

    async createUser(userData) {
        return this.request('/auth/users', {
            method: 'POST',
            body: JSON.stringify(userData),
        });
    }

    async updateUser(id, userData) {
        return this.request(`/auth/users/${id}`, {
            method: 'PUT',
            body: JSON.stringify(userData),
        });
    }

    async deleteUser(id) {
        return this.request(`/auth/users/${id}`, {
            method: 'DELETE',
        });
    }

    // Menu
    async getMenu() {
        return this.request('/menu');
    }

    async getCategories() {
        return this.request('/menu/categories');
    }

    async createCategory(data) {
        return this.request('/menu/categories', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async updateCategory(id, data) {
        return this.request(`/menu/categories/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    async deleteCategory(id) {
        return this.request(`/menu/categories/${id}`, {
            method: 'DELETE',
        });
    }

    async getMenuItems(categoryId) {
        const query = categoryId ? `?category=${categoryId}` : '';
        return this.request(`/menu/items${query}`);
    }

    async createMenuItem(data) {
        return this.request('/menu/items', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async updateMenuItem(id, data) {
        return this.request(`/menu/items/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    async deleteMenuItem(id) {
        return this.request(`/menu/items/${id}`, {
            method: 'DELETE',
        });
    }

    // Orders
    async getOrders(filters = {}) {
        const params = new URLSearchParams(filters).toString();
        return this.request(`/orders${params ? `?${params}` : ''}`);
    }

    async getOrder(id) {
        return this.request(`/orders/${id}`);
    }

    async createClientOrder(tableId, items, notes) {
        return this.request('/client/orders', {
            method: 'POST',
            body: JSON.stringify({ tableId, items, notes }),
        });
    }

    async validateOrder(id) {
        return this.request(`/orders/${id}/validate`, {
            method: 'PUT',
        });
    }

    async rejectOrder(id, reason) {
        return this.request(`/orders/${id}/reject`, {
            method: 'PUT',
            body: JSON.stringify({ reason }),
        });
    }

    async updateOrderStatus(id, status) {
        return this.request(`/orders/${id}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status }),
        });
    }

    async deliverOrder(id) {
        return this.request(`/orders/${id}/deliver`, {
            method: 'PUT',
        });
    }

    async requestBill(orderId) {
        return this.request(`/client/bill/${orderId}`, {
            method: 'POST',
        });
    }

    // Tables
    async getTables() {
        return this.request('/tables');
    }

    async getTable(id) {
        return this.request(`/tables/${id}`);
    }

    async createTable(data) {
        return this.request('/tables', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async updateTable(id, data) {
        return this.request(`/tables/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    async deleteTable(id) {
        return this.request(`/tables/${id}`, {
            method: 'DELETE',
        });
    }

    async assignTable(id, userId) {
        return this.request(`/tables/${id}/assign`, {
            method: 'PUT',
            body: JSON.stringify({ userId }),
        });
    }

    async getTableQR(id) {
        return this.request(`/tables/${id}/qr`);
    }

    async updateTableStatus(id, status) {
        return this.request(`/tables/${id}/status`, {
            method: 'PUT',
            body: JSON.stringify({ status }),
        });
    }
}

export const api = new ApiClient();
export default api;
