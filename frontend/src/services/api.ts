import axios from 'axios';

export const apiClient = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('sv_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshingPromise: Promise<string | null> | null = null;

apiClient.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    const refreshToken = localStorage.getItem('sv_refresh_token');
    if (err.response?.status === 401 && refreshToken && !original._retry && !String(original.url).includes('/auth/')) {
      original._retry = true;
      try {
        if (!refreshingPromise) {
          refreshingPromise = axios
            .post('/api/v1/auth/refresh', { refreshToken })
            .then((resp) => {
              const d = resp.data?.data;
              if (d?.accessToken && d?.refreshToken) {
                localStorage.setItem('sv_access_token', d.accessToken);
                localStorage.setItem('sv_refresh_token', d.refreshToken);
                return d.accessToken as string;
              }
              return null;
            })
            .catch(() => null)
            .finally(() => {
              refreshingPromise = null;
            });
        }
        const nextAccess = await refreshingPromise;
        if (nextAccess) {
          original.headers.Authorization = `Bearer ${nextAccess}`;
          return apiClient(original);
        }
      } catch {
        // fall through
      }
    }
    return Promise.reject(err);
  }
);
