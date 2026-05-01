import axios from 'axios';

const API = axios.create({
    baseURL: 'http://localhost:3001/api',
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json'
    }
});

API.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        console.log(`🔄 ${config.method?.toUpperCase()} ${config.url}`);
        return config;
    },
    (error) => Promise.reject(error)
);

API.interceptors.response.use(
    (response) => response,
    (error) => {
        console.error('❌ API Error:', error.response?.data?.message || error.message);
        return Promise.reject(error);
    }
);

export const commandesService = {
    getAll: (params) => API.get('/commandes', { params }),
    getById: (id) => API.get(`/commandes/${id}`),
    create: (data) => API.post('/commandes', data),
    updateStatut: (id, statut) => API.patch(`/commandes/${id}/statut`, { statut }),
    delete: (id) => API.delete(`/commandes/${id}`)
};

export const clientsService = {
    getAll: () => API.get('/clients'),
    getById: (id) => API.get(`/clients/${id}`),
    create: (data) => API.post('/clients', data),
    update: (id, data) => API.put(`/clients/${id}`, data)
};

export const articlesService = {
    getAll: () => API.get('/articles'),
    getById: (id) => API.get(`/articles/${id}`),
    create: (data) => API.post('/articles', data),
    update: (id, data) => API.put(`/articles/${id}`, data),
    delete: (id) => API.delete(`/articles/${id}`)
};

export default API;
