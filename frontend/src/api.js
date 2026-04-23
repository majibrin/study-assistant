import axios from 'axios';

// One variable to rule them all. 
// Change this to your Termux/Local IP if testing on a physical phone.
const API_BASE_URL = 'http://127.0.0.1:8000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const studyAPI = {
  explainNote: (note) => apiClient.post('/explain/', { note }),
  getHistory: () => apiClient.get('/saved/'),
  clearHistory: () => apiClient.delete('/clear/'),
};

export default apiClient;
