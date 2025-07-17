import axios from 'axios';

const instance = axios.create({
  baseURL: 'http://localhost:5000/api', // Change this if your backend runs elsewhere
});

// Auto-add token to headers if present
instance.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default instance;
