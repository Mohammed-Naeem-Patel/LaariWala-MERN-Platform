import axios from 'axios';

// Dynamically uses current host (e.g., 192.168.31.13 or localhost) for backend port 5000
const API_BASE_URL = `http://${window.location.hostname}:5000/api`;

const API = axios.create({
  baseURL: API_BASE_URL,
});

// Attach Authorization Bearer token to every request automatically
API.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem('token');
    if (token && token !== 'undefined') {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (error) {
    console.error('Error attaching auth token:', error);
  }
  return config;
});

export default API;