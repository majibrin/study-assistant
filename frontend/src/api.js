import axios from 'axios';
import { API } from './constants';

export const publicAxios = axios.create({ baseURL: API });

export const makeAuthAxios = (token) => axios.create({
  baseURL: API,
  headers: { Authorization: `Bearer ${token}` }
});

export const authAPI = {
  register: (data) => publicAxios.post('/register/', data),
  login: (data) => publicAxios.post('/login/', data),
  logout: (authAxios, refresh) => authAxios.post('/logout/', { refresh }),
  changePassword: (authAxios, data) => authAxios.post('/change-password/', data),
};

export const profileAPI = {
  get: (authAxios) => authAxios.get('/stats/'),
  update: (authAxios, data) => authAxios.patch('/profile/update/', data),
};

export const studyAPI = {
  explain: (authAxios, note) => authAxios.post('/explain/', { note }),
  submitQuiz: (authAxios, note_id, answers) => authAxios.post('/quiz/submit/', { note_id, answers }),
  getHistory: (authAxios) => authAxios.get('/saved/'),
  clearHistory: (authAxios) => authAxios.delete('/clear/'),
};

export const adminAPI = {
  getAnalytics: (authAxios) => authAxios.get('/admin/analytics/'),
};
