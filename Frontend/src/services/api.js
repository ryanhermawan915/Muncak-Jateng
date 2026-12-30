
const API_BASE_URL = 'http://127.0.0.1:5000/api';

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || 'Terjadi kesalahan pada server');
  }

  return result;
}

// API DATA GUNUNG
export const mountainAPI = {
  getAll: () => apiRequest('/mountains'),
  getById: (id) => apiRequest(`/mountains/${id}`),

  create: (data) =>
    apiRequest('/mountains', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id, data) =>
    apiRequest(`/mountains/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  delete: (id) =>
    apiRequest(`/mountains/${id}`, {
      method: 'DELETE',
    }),
};

// API DATA JALUR PENDAKIAN
export const trailAPI = {
  getAll: () => apiRequest('/trails'),
  getById: (id) => apiRequest(`/trails/${id}`),

  create: (data) =>
    apiRequest('/trails', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id, data) =>
    apiRequest(`/trails/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  delete: (id) =>
    apiRequest(`/trails/${id}`, {
      method: 'DELETE',
    }),
};
