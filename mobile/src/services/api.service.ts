import axios from 'axios';
import { storageService } from './storage.service';

const API_URL = 'http://192.168.10.235:3000'; // Default Android emulator IP for localhost

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  async (config) => {
    const token = await storageService.getToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await storageService.removeToken();
      // Handle navigation to login or global signout here if necessary
    }
    return Promise.reject(error);
  }
);
