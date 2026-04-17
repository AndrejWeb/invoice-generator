import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
});

function normalizeId(obj: unknown): unknown {
  if (obj === null || obj === undefined) return obj;
  if (Array.isArray(obj)) return obj.map(normalizeId);
  if (typeof obj === 'object') {
    const record = obj as Record<string, unknown>;
    const result: Record<string, unknown> = {};
    for (const key of Object.keys(record)) {
      if (key === '_id') {
        result['id'] = record[key];
      } else {
        result[key] = normalizeId(record[key]);
      }
    }
    return result;
  }
  return obj;
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    // Skip normalization for blob responses (PDF downloads)
    if (response.config.responseType === 'blob') return response;

    let data = normalizeId(response.data);

    // Unwrap { data: ... } envelope from backend
    // Paginated responses have { data, meta } — keep the structure
    // Single-entity responses have { data: entity } — unwrap
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      const record = data as Record<string, unknown>;
      const keys = Object.keys(record);
      if (keys.length === 1 && keys[0] === 'data') {
        data = record.data;
      }
    }

    response.data = data;
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
