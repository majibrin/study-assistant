import axios from 'axios';
import { API as baseURL } from './constants';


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


// Shared Axios configuration

const defaultConfig = {
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
};


// Public API client

export const publicAxios = axios.create({
  ...defaultConfig,
  timeout: 120000,
});


// Authenticated API client

const authenticatedAxios = axios.create({
  ...defaultConfig,
  timeout: 90000,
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
      originalRequest._retry ||
      originalRequest.signal?.aborted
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
  extractFile: (authAxios, file, signal) => {
    const formData = new FormData();

    formData.append('file', file);

    return authAxios.post(
      '/study/extract/',
      formData,
      {
        headers: {
          'Content-Type': undefined,
        },
        timeout: 180000,
        signal,
      }
    );
  },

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

  getDetail: (authAxios, id) =>
    authAxios.get(`/saved/${id}/`),

  deleteStudy: (authAxios, id) =>
    authAxios.delete(`/saved/${id}/delete/`),
};


// Administrator endpoints

export const adminAPI = {
  getAnalytics: (authAxios) =>
    authAxios.get('/admin/analytics/'),
};


// Personal account endpoints

export const accountAPI = {
  get: (authAxios) =>
    authAxios.get('/account/'),

  update: (authAxios, data) =>
    authAxios.patch('/account/', data),
};


// Validation error formatting

const FIELD_LABELS = {
  username: 'Username',
  email: 'Email',
  first_name: 'First name',
  last_name: 'Last name',
  phone_number: 'Phone number',
  identifier: 'Username or email',
  password: 'Password',
  confirm_password: 'Confirm password',
  old_password: 'Current password',
  new_password: 'New password',
  note: 'Study material',
  file: 'Uploaded file',
};

const extractMessages = (value) => {
  if (typeof value === 'string') {
    return value.trim() ? [value.trim()] : [];
  }

  if (Array.isArray(value)) {
    return value.flatMap(extractMessages);
  }

  if (value && typeof value === 'object') {
    return Object.values(value).flatMap(extractMessages);
  }

  return [];
};

const formatValidationErrors = (data) => {
  if (Array.isArray(data)) {
    return extractMessages(data).join(' ');
  }

  if (!data || typeof data !== 'object') {
    return '';
  }

  return Object.entries(data)
    .flatMap(([field, value]) => {
      const messages = extractMessages(value);

      if (!messages.length) return [];

      if (['non_field_errors', 'detail', 'error', 'message'].includes(field)) {
        return messages;
      }

      const label =
        FIELD_LABELS[field] ||
        field.replace(/_/g, ' ');

      return messages.map(
        message => `${label}: ${message}`
      );
    })
    .join(' ');
};


// Centralized API error handling

export const getAPIError = (
  error,
  fallback = 'Something went wrong. Please try again.'
) => {
  const requestUrl = error?.config?.url || '';

  const isRegistration =
    requestUrl.endsWith('/register/');

  const isLogin =
    requestUrl.endsWith('/login/');

  const isFileExtraction =
    requestUrl.endsWith('/study/extract/');

  if (
    axios.isCancel(error) ||
    error?.code === 'ERR_CANCELED'
  ) {
    return 'Request cancelled.';
  }

  if (
    error?.code === 'ECONNABORTED' ||
    error?.code === 'ETIMEDOUT'
  ) {
    if (isRegistration) {
      return 'Registration could not be confirmed. Try signing in before registering again.';
    }

    if (isFileExtraction) {
      return 'File processing took too long. Try a smaller file or fewer pages.';
    }

    return 'The request timed out. Please try again.';
  }

  if (!error?.response) {
    if (isRegistration) {
      return 'Registration could not be confirmed. Check your connection and try signing in.';
    }

    return 'Unable to connect. Please try again.';
  }

  const { status, data } = error.response;

  if (status === 413) {
    return isFileExtraction
      ? 'The uploaded file is too large. Choose a smaller file.'
      : 'The request is too large.';
  }

  if (status === 429) {
    if (isFileExtraction) {
      return 'Too many file extraction requests. Please try again later.';
    }

    return 'Too many requests. Please try again later.';
  }

  if (status === 502 || status === 503) {
    return 'The service is temporarily unavailable. Please try again.';
  }

  if (status === 504) {
    if (isRegistration) {
      return 'Registration could not be confirmed. Try signing in before registering again.';
    }

    if (isFileExtraction) {
      return 'File processing took too long. Try a smaller file or fewer pages.';
    }

    return 'The service took too long to respond. Please try again.';
  }

  if (status >= 500) {
    return 'A server error occurred. Please try again later.';
  }

  if (typeof data?.detail === 'string') {
    return data.detail;
  }

  if (typeof data?.message === 'string') {
    return data.message;
  }

  if (typeof data?.error === 'string') {
    return data.error;
  }

  if (status === 400 || status === 422) {
    return formatValidationErrors(data) || fallback;
  }

  if (status === 401) {
    if (isLogin) {
      return 'Invalid login credentials.';
    }

    return 'Your session has expired. Please log in again.';
  }

  if (status === 403) {
    return 'You do not have permission to perform this action.';
  }

  return fallback;
};
