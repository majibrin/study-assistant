import axios from 'axios';
import { API } from './constants';


// Token storage

export const tokenStorage = {
  getAccess: () => localStorage.getItem('access'),

  getRefresh: () => localStorage.getItem('refresh'),

  setTokens: ({ access, refresh }) => {
    if (access) {
      localStorage.setItem('access', access);
    }

    if (refresh) {
      localStorage.setItem('refresh', refresh);
    }
  },

  clear: () => {
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
  },
};


// Public API client

export const publicAxios = axios.create({
  baseURL: API,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});


// Authenticated API client

const authenticatedAxios = axios.create({
  baseURL: API,
  timeout: 90000,
  headers: {
    'Content-Type': 'application/json',
  },
});


// Session management

let refreshPromise = null;

const expireSession = () => {
  tokenStorage.clear();

  window.dispatchEvent(
    new Event('auth:expired')
  );
};


// Refresh access token

const refreshAccessToken = async () => {
  const refresh = tokenStorage.getRefresh();

  if (!refresh) {
    expireSession();
    throw new Error('Your session has expired.');
  }

  if (!refreshPromise) {
    refreshPromise = publicAxios
      .post('/token/refresh/', { refresh })
      .then(({ data }) => {
        if (tokenStorage.getRefresh() !== refresh) {
          throw new Error('Session has changed.');
        }

        if (!data.access) {
          throw new Error('Invalid refresh response.');
        }

        tokenStorage.setTokens(data);

        return data.access;
      })
      .catch((error) => {
        const status = error.response?.status;

        if (
          [400, 401, 403].includes(status) &&
          tokenStorage.getRefresh() === refresh
        ) {
          expireSession();
        }

        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};


// Request interceptor

authenticatedAxios.interceptors.request.use(
  (config) => {
    const token = tokenStorage.getAccess();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      delete config.headers.Authorization;
    }

    return config;
  },

  (error) => Promise.reject(error)
);


// Response interceptor

authenticatedAxios.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (
      !originalRequest ||
      error.response?.status !== 401 ||
      originalRequest._retry
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const currentToken = tokenStorage.getAccess();

      const previousToken =
        originalRequest.headers?.Authorization;

      const accessToken =
        currentToken &&
        previousToken &&
        previousToken !== `Bearer ${currentToken}`
          ? currentToken
          : await refreshAccessToken();

      originalRequest.headers.Authorization =
        `Bearer ${accessToken}`;

      return authenticatedAxios(originalRequest);

    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  }
);


// Backward compatibility with App.jsx

export const makeAuthAxios = () => authenticatedAxios;


// Authentication endpoints

export const authAPI = {
  register: (data) =>
    publicAxios.post('/register/', data),

  login: (data) =>
    publicAxios.post('/login/', data),

  refresh: () =>
    refreshAccessToken(),

  logout: async (authAxios, refresh) => {
    try {
      const currentRefresh =
        tokenStorage.getRefresh() || refresh;

      if (!currentRefresh) return;

      return await authAxios.post('/logout/', {
        refresh: currentRefresh,
      });
    } finally {
      tokenStorage.clear();
    }
  },

  changePassword: (authAxios, data) =>
    authAxios.post('/change-password/', data),
};


// Profile endpoints

export const profileAPI = {
  get: (authAxios) =>
    authAxios.get('/stats/'),

  update: (authAxios, data) =>
    authAxios.patch('/profile/update/', data),
};


// Study endpoints

export const studyAPI = {
  explain: (authAxios, note) =>
    authAxios.post('/explain/', { note }),

  submitQuiz: (authAxios, note_id, answers) =>
    authAxios.post('/quiz/submit/', {
      note_id,
      answers,
    }),

  getHistory: (authAxios) =>
    authAxios.get('/saved/'),

  clearHistory: (authAxios) =>
    authAxios.delete('/clear/'),
};


// Administrator endpoints

export const adminAPI = {
  getAnalytics: (authAxios) =>
    authAxios.get('/admin/analytics/'),
};


// Centralized API error handling

export const getAPIError = (
  error,
  fallback = 'Something went wrong. Please try again.'
) => {
  if (error.code === 'ECONNABORTED') {
    return 'The request timed out. Please try again.';
  }

  if (!error.response) {
    return 'Unable to connect. Check your internet connection.';
  }

  const { status, data } = error.response;

  if (typeof data?.detail === 'string') {
    return data.detail;
  }

  if (typeof data?.message === 'string') {
    return data.message;
  }

  if (typeof data?.error === 'string') {
    return data.error;
  }

  if (status === 401) {
    return 'Your session has expired. Please log in again.';
  }

  if (status === 403) {
    return 'You do not have permission to perform this action.';
  }

  if (status === 429) {
    return 'Too many requests. Please try again later.';
  }

  if (status === 502 || status === 503) {
    return 'The service is temporarily unavailable.';
  }

  if (status === 504) {
    return 'The service took too long to respond.';
  }

  if (status >= 500) {
    return 'A server error occurred. Please try again later.';
  }

  return fallback;
};


// Personal account endpoints

export const accountAPI = {
  get: (authAxios) =>
    authAxios.get('/account/'),

  update: (authAxios, data) =>
    authAxios.patch('/account/', data),
};


// Individual study management

studyAPI.getDetail = (authAxios, id) =>
  authAxios.get(`/saved/${id}/`);

studyAPI.deleteStudy = (authAxios, id) =>
  authAxios.delete(`/saved/${id}/delete/`);
